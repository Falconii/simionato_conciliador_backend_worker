/*
  SERVICE de processamento da fila de relatorios (tabela "tarefas") - roda no worker

    - A cada INTERVALO_SEGUNDOS procura tarefas pendentes (status '0').
    - Quando uma tarefa e criada, a rota do worker chama solicitarCiclo(): o relatorio comeca em
      instantes, sem esperar o proximo intervalo.
    - Um ciclo nunca sobrepoe outro. As tarefas sao processadas uma de cada vez.
    - Ao iniciar, devolve para a fila o que ficou "processando" por queda do servidor.
    - Apaga as planilhas que ninguem baixou ha mais de DIAS_RETENCAO dias.

  Como cada tarefa vira um relatorio:  sigla -> shared/excel/relatorios.js (consulta + config de colunas).
  Sigla desconhecida ou consulta que falha = tarefa com erro (status '3'); consulta vazia = sem dados (status '4').
*/
const fs = require("fs");
const path = require("path");
const db = require("../../shared/infra/database");
const shared = require("../../shared/util/shared.js");
const relatorios = require("../../shared/excel/relatorios");
const { gerarExcelGenerico } = require("../../shared/excel/excelgenarator");

const LOTE = 10; // tarefas reservadas por vez
const DIAS_RETENCAO = 7; // dias que a planilha nao baixada fica no disco
const LIMPEZA_A_CADA_MS = 6 * 60 * 60 * 1000;

const PASTA = path.join(__dirname, "..", "planilhas");

/* PENDENTE -> PROCESSANDO -> CONCLUIDA | ERRO | SEM_DADOS ; o status '4' tambem e gravado pela tela quando o usuario cancela */
const STATUS = { PENDENTE: "0", PROCESSANDO: "1", CONCLUIDA: "2", ERRO: "3", SEM_DADOS: "4" };

/* caminho seguro: so o nome do arquivo, nunca um caminho vindo de fora */
function caminhoArquivo(nameFile) {
  return path.join(PASTA, path.basename(String(nameFile)));
}

/* ---------- uma tarefa ---------- */
function montarParametros(tarefa) {
  let params;
  try {
    params = JSON.parse(String(tarefa.parametros).trim().replace(/^"|"$/g, ""));
  } catch {
    throw new Error("Parâmetros da tarefa não são um JSON válido.");
  }
  if (params === null || typeof params !== "object" || Array.isArray(params)) {
    throw new Error("Parâmetros da tarefa inválidos.");
  }
  return {
    ...params,
    id_empresa: tarefa.id_empresa, // sempre a da tarefa (vem do token), nunca a enviada pelo cliente
    id_usuario: tarefa.id_usuario, // quem pediu (relatorios que restringem por grupo)
    pagina: Number(params.pagina) || 0, // 0 = toda a consulta
    tamPagina: Number(params.tamPagina) || 50,
    contador: "N",
    sharp: params.sharp === true,
    orderby: params.orderby ?? "",
  };
}

/* gera a planilha da tarefa; devolve { status, mensagem } */
async function gerar(tarefa) {
  const relatorio = relatorios.obter(tarefa.sigla); // sigla desconhecida lanca erro
  const params = montarParametros(tarefa);

  const rows = await relatorio.consulta(params);
  if (!Array.isArray(rows) || rows.length === 0) {
    return { status: STATUS.SEM_DADOS, mensagem: "Consulta sem resultados" };
  }

  await gerarExcelGenerico(rows, { ...relatorio.config, titulo: relatorio.titulo }, caminhoArquivo(tarefa.name_file));
  return { status: STATUS.CONCLUIDA, mensagem: "" };
}

/* grava o resultado; se o banco ainda nao tem a coluna "mensagem" (migracao nao rodada), grava so o status */
async function gravarResultado(id, status, mensagem) {
  const msg = String(mensagem ?? "").slice(0, 500);
  try {
    await db.none(`update tarefas set status = $1, data_conclusao = $2, mensagem = $3 where id = $4`, [
      status,
      shared.dataHoraSaoPaulo(),
      msg,
      id,
    ]);
  } catch (err) {
    if (err.code !== "42703") throw err; // 42703 = coluna inexistente
    await db.none(`update tarefas set status = $1, data_conclusao = $2 where id = $3`, [status, shared.dataHoraSaoPaulo(), id]);
  }
}

async function processar(tarefa) {
  let resultado;
  try {
    console.log(`Processando tarefa ${tarefa.id} (${tarefa.sigla})`);
    resultado = await gerar(tarefa);
  } catch (err) {
    console.error(`Tarefa ${tarefa.id} (${tarefa.sigla}) falhou:`, err);
    resultado = { status: STATUS.ERRO, mensagem: err.message || "Falha ao gerar o relatório" };
  }
  const { status, mensagem } = resultado;

  try {
    /* o usuario pode ter cancelado enquanto processava (status '4' gravado pela tela): nao sobrescreve */
    const atual = await db.oneOrNone(`select status from tarefas where id = $1`, [tarefa.id]);
    if (atual && atual.status === STATUS.SEM_DADOS && status !== STATUS.SEM_DADOS) {
      console.log("Tarefa cancelada pelo usuario:", tarefa.id);
      return;
    }
    await gravarResultado(tarefa.id, status, mensagem);
  } catch (err) {
    console.error(`Tarefa ${tarefa.id}: não consegui gravar o resultado:`, err);
  }
}

/* ---------- ciclo ---------- */
let rodando = false;

/* reserva um lote (status '0' -> '1') e devolve as tarefas reservadas */
function reservarPendentes() {
  return db.any(
    `update tarefas set status = '1'
      where id in (select id from tarefas where status = '0' order by id limit $1 for update skip locked)
      returning *`,
    [LOTE],
  );
}

async function ciclo() {
  if (rodando) return;
  rodando = true;
  try {
    let tarefas;
    do {
      tarefas = await reservarPendentes();
      for (const tarefa of tarefas) await processar(tarefa);
    } while (tarefas.length === LOTE); // lote cheio: pode haver mais na fila
  } catch (err) {
    console.error("Erro no ciclo de processamento de tarefas:", err);
  } finally {
    rodando = false;
  }
}

/* chamada pela rota logo apos criar a tarefa */
function solicitarCiclo() {
  if (!rodando) setImmediate(ciclo);
}

/* ---------- recuperacao e limpeza ---------- */

/* tarefa que ficou "processando" por queda do servidor volta para a fila */
async function recuperarTravadas() {
  const r = await db.result(`update tarefas set status = '0' where status = '1'`);
  return r.rowCount;
}

/* planilhas geradas e nunca baixadas ocupam disco: remove as mais antigas que DIAS_RETENCAO */
async function limparExpiradas() {
  try {
    const limite = Date.now() - DIAS_RETENCAO * 24 * 60 * 60 * 1000;
    const arquivos = await fs.promises.readdir(PASTA).catch(() => []);
    let removidos = 0;
    for (const nome of arquivos) {
      /* so as planilhas dos relatorios: <sigla>_<uuid>.xlsx */
      if (!/^[a-z0-9_]+_[0-9a-f-]{36}\.xlsx(\.tmp)?$/i.test(nome)) continue;
      const arquivo = path.join(PASTA, nome);
      const info = await fs.promises.stat(arquivo);
      if (info.mtimeMs < limite) {
        await fs.promises.rm(arquivo, { force: true });
        removidos++;
      }
    }
    if (removidos) console.log(`Planilhas expiradas removidas: ${removidos}`);
  } catch (err) {
    console.error("Erro ao limpar planilhas expiradas:", err);
  }
}

/* ---------- inicio ---------- */
let timer = null;

async function startProcessamentoTarefas(intervaloSegundos = 30) {
  if (timer) return; // ja iniciado

  const devolvidas = await recuperarTravadas().catch((e) => {
    console.error("Erro ao recuperar tarefas travadas:", e);
    return 0;
  });
  if (devolvidas) console.log(`Tarefas que estavam em processamento voltaram para a fila: ${devolvidas}`);

  const agendar = () => {
    timer = setTimeout(async () => {
      await ciclo();
      agendar();
    }, intervaloSegundos * 1000);
    timer.unref?.(); // o timer sozinho nao impede o processo de encerrar
  };

  agendar();
  ciclo();
  limparExpiradas();
  setInterval(limparExpiradas, LIMPEZA_A_CADA_MS).unref();

  console.log(`Processamento de tarefas ativo (a cada ${intervaloSegundos}s).`);
}

function stopProcessamentoTarefas() {
  if (timer) clearTimeout(timer);
  timer = null;
}

module.exports = {
  startProcessamentoTarefas,
  stopProcessamentoTarefas,
  solicitarCiclo,
  processar, // usado nos testes
  STATUS,
};
