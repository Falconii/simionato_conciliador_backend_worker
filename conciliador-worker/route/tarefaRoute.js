/* ROUTE tarefas (relatórios solicitados): lista, baixar de novo, reenviar por e-mail e excluir.
   Fica no worker porque é ele quem guarda as planilhas. Cada usuário só enxerga as próprias tarefas. */
const express = require("express");
const router = express.Router();
const fs = require("fs").promises;
const path = require("path");
const { autenticarToken } = require("../../shared/middleware/autenticartoken");
const tarefaData = require("../../shared/data/tarefaData");
const usuarioSrv = require("../../shared/service/usuarioService.js");
const funcoes = require("../../shared/email/funcoes");
const relatorios = require("../../shared/excel/relatorios");
const response = require("../../shared/util/respostaPadrao.js");

router.use(autenticarToken);

const PASTA = path.join(__dirname, "..", "..", "shared", "planilhas");

/* caminho seguro: só o nome do arquivo, nunca um caminho vindo de fora */
const caminhoArquivo = (nameFile) => path.join(PASTA, path.basename(String(nameFile)));

const existeArquivo = (nameFile) =>
  fs.access(caminhoArquivo(nameFile)).then(
    () => true,
    () => false,
  );

const tituloDe = (sigla) => relatorios.RELATORIOS[String(sigla).trim()]?.titulo ?? String(sigla).trim();

function erro(res, err) {
  console.error("tarefaRoute:", err);
  res.status(500).json({ erro: "BAK-END", tabela: "Tarefa", message: err.message });
}

/* siglas que geram relatório (para o filtro da tela) */
router.get("/relatorios", (req, res) => {
  res.status(200).json(Object.entries(relatorios.RELATORIOS).map(([sigla, r]) => ({ sigla, titulo: r.titulo })));
});

/* consulta. Corpo: { sigla, status, pagina, tamPagina, contador }
   Resposta: lista (da página) ou { total } quando contador = 'S' */
router.post("/consulta", async (req, res) => {
  try {
    const b = req.body ?? {};
    const r = await tarefaData.getTarefasDoUsuario({
      id_empresa: req.id_empresa,
      id_usuario: req.id_usuario,
      sigla: b.sigla,
      status: b.status,
      pagina: b.pagina,
      tamPagina: b.tamPagina,
      contador: b.contador,
    });
    if (b.contador === "S") return res.status(200).json(r);

    const lista = await Promise.all(
      r.map(async (t) => ({
        ...t,
        sigla: String(t.sigla).trim(),
        titulo: tituloDe(t.sigla),
        /* planilha só existe para tarefa concluída e enquanto não passar da retenção */
        arquivo_disponivel: t.status === "2" ? await existeArquivo(t.name_file) : false,
      })),
    );
    res.status(200).json(lista);
  } catch (err) {
    erro(res, err);
  }
});

/* tarefa do usuário com planilha pronta; senão já responde o motivo */
async function tarefaComArquivo(req, res) {
  const id = Number(req.body?.id);
  if (!Number.isInteger(id) || id <= 0) {
    response.validationError(res, ["id"]);
    return null;
  }
  const tarefa = await tarefaData.getTarefaDoUsuario(req.id_empresa, req.id_usuario, id);
  if (!tarefa) {
    response.notFound(res, "Tarefa", { id });
    return null;
  }
  if (tarefa.status !== "2") {
    res.status(400).json({ message: "Só tarefa concluída tem planilha." });
    return null;
  }
  if (!(await existeArquivo(tarefa.name_file))) {
    res.status(404).json({ message: "A planilha expirou e não está mais disponível. Solicite o relatório novamente." });
    return null;
  }
  return tarefa;
}

/* baixar a planilha de novo (o arquivo continua disponível até expirar) */
router.post("/download", async (req, res) => {
  try {
    const tarefa = await tarefaComArquivo(req, res);
    if (!tarefa) return;
    res.download(caminhoArquivo(tarefa.name_file), path.basename(tarefa.name_file));
  } catch (err) {
    erro(res, err);
  }
});

/* reenviar a planilha para o e-mail do usuário */
router.post("/email", async (req, res) => {
  try {
    const tarefa = await tarefaComArquivo(req, res);
    if (!tarefa) return;

    const usuario = await usuarioSrv.getUsuario(req.id_empresa, req.id_usuario);
    if (!usuario || !String(usuario.email ?? "").trim()) {
      return res.status(400).json({ message: "Usuário sem e-mail cadastrado." });
    }

    const envio = await funcoes.preparaEmailRelatorioEvento(usuario, relatorios.tituloEmail(tarefa.sigla) || tituloDe(tarefa.sigla), caminhoArquivo(tarefa.name_file));
    res.status(200).json({ message: envio.message, email: usuario.email });
  } catch (err) {
    erro(res, err);
  }
});

/* exclui a tarefa e a planilha (se ainda existir) */
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return response.validationError(res, ["id"]);

    const tarefa = await tarefaData.getTarefaDoUsuario(req.id_empresa, req.id_usuario, id);
    if (!tarefa) return response.notFound(res, "Tarefa", { id });
    if (tarefa.status === "1") {
      return res.status(400).json({ message: "A tarefa está em processamento e não pode ser excluída." });
    }

    await fs.rm(caminhoArquivo(tarefa.name_file), { force: true });
    await tarefaData.excluirTarefaDoUsuario(req.id_empresa, req.id_usuario, id);
    res.status(200).json({ message: "Tarefa excluída com sucesso!" });
  } catch (err) {
    erro(res, err);
  }
});

module.exports = router;
