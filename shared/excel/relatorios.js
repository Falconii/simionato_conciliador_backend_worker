/*
  REGISTRO DOS RELATORIOS  (sigla da tarefa -> consulta + config de colunas)

  Fonte unica usada pelo processamento das tarefas (service/processamentoService.js) e pelo gerador de
  config (conciliador-backend/script/gerar_relatorios.js). Para criar um relatorio novo:
    1. acrescente a sigla aqui (servico + funcao de pesquisa, e "parametros" se o filtro salvo precisar de ajuste);
    2. rode  node script/gerar_relatorios.js <sigla>  (na pasta conciliador-backend) para gerar excel/config/<sigla>.js;
    3. ajuste as colunas a mao, se quiser (colunas existentes nao sao sobrescritas numa nova geracao).

  Sigla que nao esta aqui nao gera arquivo: a tarefa termina com erro (antes ficava "concluida" sem planilha).
  Colunas sensiveis (senha, token...) nunca saem na planilha.
  Os services so sao carregados quando o relatorio e usado (require preguicoso).
*/
const path = require("path");

/* raiz do shared */
const RAIZ = path.join(__dirname, "..");

/* colunas que nunca vao para a planilha, mesmo que a consulta as devolva */
const COLUNAS_PROIBIDAS = ["senha", "client_secret", "code", "tokens", "token"];

/* número do filtro salvo: inválido = 0 (0 = sem filtro nas consultas) */
const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/* campos de texto do filtro salvo que a consulta usa; o que não veio no JSON vira '' (sem filtro) */
const pick = (origem, campos) => {
  const r = {};
  for (const c of campos) r[c] = origem[c] === undefined || origem[c] === null ? "" : origem[c];
  return r;
};

const SITUACAO_CORRECAO = {
  "0": "Não Enviado",
  "1": "Aguardando Executor",
  "2": "Em Andamento",
  "3": "Aceita - Aguardando Ação",
  "4": "Aguardando Verificação",
  "9": "Encerrada",
};

/* DD/MM/AAAA HH:MM:SS -> DD/MM/AA HH:MM (igual à grid da tela) */
function dataHoraCurta(valor) {
  const m = /^(\d{2})\/(\d{2})\/\d{2}(\d{2}) (\d{2}):(\d{2})/.exec(valor ?? "");
  return m ? `${m[1]}/${m[2]}/${m[3]} ${m[4]}:${m[5]}` : (valor ?? "");
}

/* GRUPO CLIENTE (código 1): só vê usuários do próprio grupo, como a consulta da tela */
const GRUPO_CLIENTE = 1;

/*
  servico   = caminho a partir de shared/ ; funcao = pesquisa paginada do CRUD
  consulta  = alternativa a servico/funcao: async (params) => linhas
  amostra            = filtro extra usado só pelo gerador de config (script/gerar_relatorios.js)
  parametros(params) = ajusta o filtro salvo (+ id_empresa/id_usuario da tarefa) para a consulta
  linha(row)         = ajusta cada linha antes de ir para a planilha
*/
const RELATORIOS = {
  contrato_det01: {
    titulo: "Contratos",
    servico: "service/contrato_detService",
    funcao: "getContratos_Det",
    parametros: (p) => ({
      ...pick(p, [
        "competencia", "cod_cliente", "cliente", "cnpj_cliente", "doc_conciliador", "proposta", "acao",
        "tipo_de_verba", "tipo_de_pagamento", "status", "status_assinatura", "status_arquivos", "orderby",
      ]),
      id_empresa: p.id_empresa,
      id: num(p.id),
      cod_empresa: num(p.cod_empresa),
      id_paf: num(p.id_paf),
      id_sim: num(p.id_sim),
      id_email: num(p.id_email),
      id_arker: num(p.id_arker),
      pagina: p.pagina,
      tamPagina: p.tamPagina,
      contador: "N",
      sharp: p.sharp,
    }),
  },

  paf_cab01: {
    titulo: "PAFs",
    servico: "service/paf_cabService",
    funcao: "getPafs_Cab",
    parametros: (p) => ({
      ...pick(p, ["nome_arquivo", "status", "status_assinatura", "status_arquivos", "ass_obs", "ass_resposta", "orderby"]),
      id_empresa: p.id_empresa,
      id: num(p.id),
      processado: "",
      qtd_contratos: 0,
      total_valor: num(p.total_valor),
      pagina: p.pagina,
      tamPagina: p.tamPagina,
      contador: "N",
      sharp: p.sharp,
    }),
  },

  cab_correcao01: {
    titulo: "Correções",
    servico: "service/cabCorrecaoService",
    funcao: "getCabCorrecoes",
    parametros: (p) => ({
      ...pick(p, ["origem", "tarefa", "sim_nomcli", "cond_pagto", "cadastr", "status", "flag_acao", "orderby"]),
      id_empresa: p.id_empresa,
      id: num(p.id),
      id_origem: num(p.id_origem),
      id_sol: num(p.id_sol),
      id_exec: num(p.id_exec),
      id_aguardando_resposta: num(p.id_aguardando_resposta),
      pagina: p.pagina,
      tamPagina: p.tamPagina,
      contador: "N",
      sharp: p.sharp,
    }),
    linha: (c) => ({
      ...c,
      situacao: SITUACAO_CORRECAO[c.status] ?? c.status,
      cond_pagto:
        c.sim_possuipagtoliberado === null || c.sim_possuipagtoliberado === undefined
          ? ""
          : Number(c.sim_possuipagtoliberado) > 0
            ? "Outros"
            : "Abatimento",
    }),
  },

  atividade_correcao01: {
    titulo: "Atividades Dos Usuários - Correções",
    amostra: { data_ini: "01/01/2020", data_fim: "31/12/2099" }, // período para o gerador de config enxergar linhas
    consulta: async (p) => {
      const data = require(path.join(RAIZ, "data", "atividadeAuditorData"));
      const grupo = await data.getGrupoUsuario(p.id_empresa, p.id_usuario);
      return data.consultar({
        id_empresa: p.id_empresa,
        id_auditor: num(p.id_auditor),
        data_ini: p.data_ini,
        data_fim: p.data_fim,
        grupo: grupo === GRUPO_CLIENTE ? GRUPO_CLIENTE : 0,
        pagina: p.pagina,
        tamPagina: p.tamPagina,
      });
    },
    linha: (r) => ({ ...r, data_hora: dataHoraCurta(r.data_hora), situacao: SITUACAO_CORRECAO[r.status] ?? r.status }),
  },
};

function existe(sigla) {
  return Object.prototype.hasOwnProperty.call(RELATORIOS, sigla);
}

/* Devolve { titulo, config, consulta(params) } ou lança erro claro */
function obter(sigla) {
  if (!existe(sigla)) throw new Error(`Relatório desconhecido: "${sigla}"`);
  const r = RELATORIOS[sigla];

  let config;
  try {
    config = require(path.join(__dirname, "config", sigla));
  } catch (e) {
    if (e.code === "MODULE_NOT_FOUND") {
      throw new Error(`Config de colunas não encontrada para "${sigla}". Rode: node script/gerar_relatorios.js ${sigla}`);
    }
    throw e;
  }
  config = { ...config, columns: (config.columns || []).filter((c) => !COLUNAS_PROIBIDAS.includes(c.key)) };

  return { titulo: r.titulo, config, consulta: consultaDe(sigla) };
}

/* só a consulta (sem exigir o arquivo de config): usada também pelo gerador de config */
function consultaDe(sigla) {
  if (!existe(sigla)) throw new Error(`Relatório desconhecido: "${sigla}"`);
  const r = RELATORIOS[sigla];
  const consultar = r.consulta
    ? r.consulta
    : (p) => require(path.join(RAIZ, r.servico))[r.funcao](r.parametros ? r.parametros(p) : p);

  return async (params) => {
    const rows = await consultar(params);
    return r.linha && Array.isArray(rows) ? rows.map(r.linha) : rows;
  };
}

module.exports = { RELATORIOS, COLUNAS_PROIBIDAS, RAIZ, existe, obter, consultaDe };
