/* ROUTE contratos_det */
const express = require("express");
const router = express.Router();
const { autenticarToken } = require("../../shared/middleware/autenticartoken");
const contrato_detSrv = require("../../shared/service/complementar/contrato_detService");
const tarefaSrv = require("../../shared/service/tarefaService");
const usuarioSrv = require("../../shared/service/usuarioService.js")
const response = require("../../shared/util/respostaPadrao.js");
const fs = require('fs').promises;
const path = require('path');
const funcoes = require("../../shared/email/funcoes");
const shared = require("../../shared/util/shared.js");
const relatorios = require("../../shared/excel/relatorios");
const {axiosWorker,workerURL} = require('../../shared/infra/conexao_http');


router.use(autenticarToken);


router.post("/checkfile", async function (req, res) {

  id_empresa = req.id_empresa;
  id_usuario = req.id_usuario;

  console.log("checkfile req.body:", req.body);

  const { fileName, tentativa, maxTentativas } = req.body;

  if (!fileName) {
    return res.status(400).json({ error: "fileName é obrigatório" });
  }

  const tarefa = await tarefaSrv.getTarefa(id_empresa, fileName);

  if (!tarefa) {
      return res.status(404).json({
      status: "failed",
      message: "Tarefa não encontrada"
    });
  }

  if (tarefa.status === '0') {
      return res.status(200).json({
      status: "pending",
      message: "Arquivo ainda não disponível"
    });
  }
  if (tarefa.status === '3') {
       return res.status(200).json({
      status: "failed",
      message: tarefa.mensagem ? `Erro na execução da tarefa: ${tarefa.mensagem}` : "Erro Na execução da tarefa"
    });
  } 

  if (tarefa.status === '4') {
       return res.status(200).json({
      status: "nodata",
      message: "Consulta Sem Resultados"
    });
  } 


   console.log("Tentativa:", tentativa, "Max Tentativas:", maxTentativas);

  
   console.log("Procurando Excel:", fileName);
   
   const caminhoArquivo = path.join(APP_ROOT, "..","shared","planilhas",path.basename(String(fileName)));

    console.log("shared ==> ",caminhoArquivo);
    
   // Controle de tentativas

  if (Number(tentativa) > Number(maxTentativas)) {
      return res.status(200).json({
      status: "FimTentativas",
      message: "Limite de tentativas excedido"
    });
  }

  try {
    
    await fs.access(caminhoArquivo);

    console.log("ACHEI O ARQUIVO !");

    return res.status(200).json({
      status: "ready",
      message: "Arquivo disponível"
    });

  } catch (err) {
        console.log("Deu erro no checkfile",err);
        return res.status(200).json({
          status: "pending",
          message: "Arquivo ainda não disponível"
        });
  }
});

  
router.post("/finalizarelatorio/email", async function (req, res) {
  try {
    const dados = {
      id_empresa: req.id_empresa,
      id_usuario: req.id_usuario,
      owner: req.body.owner,
      filename: req.body.filename
    };

    const camposObrigatorios = ["id_empresa", "id_usuario", "owner", "filename"];
    const camposAusentes = camposObrigatorios.filter(c => !dados[c]);

    if (camposAusentes.length > 0) {
      return response.validationError(res, camposAusentes);
    }

    const usuario = await usuarioSrv.getUsuario(dados.id_empresa, dados.id_usuario);
    if (!usuario) {
      return response.notFound(res, "Usuário", { usuario: dados.id_usuario });
    }

    
   const caminhoArquivo = path.join(APP_ROOT, "..","shared","planilhas",path.basename(String(dados.filename)));

   console.log("shared ==> ",caminhoArquivo);
 
   //const caminhoArquivo = path.join(__dirname, '..', '..', '..','shared/planilhas', dados.filename);

    try {
      await fs.access(caminhoArquivo);

      funcoes.preparaEmailRelatorioEvento(usuario, relatorios.tituloEmail(relatorios.siglaDoArquivo(dados.filename)) || dados.owner, caminhoArquivo)
        .then((data) => {
          return response.success(res, "E-Mail", { mensagem: data.message });
        })
        .catch((error) => {
          return response.error(res, "E-Mail", { erro: error.message });
        });
      /* a planilha não é mais apagada aqui: fica disponível na tela Tarefas até expirar */

    } catch (err) {
      return response.notFound(res, "Arquivo", { arquivo: dados.filename });
    }

  } catch (err) {
    console.log("erro:", err);
    res.status(500).json({ erro: 'BACK-END', tabela: 'Finalização De Relatório', message: err.message });
  }
});


router.post("/finalizarelatorio/download", async function (req, res) {
  try {
    const dados = {
      id_empresa: req.id_empresa,
      id_usuario: req.id_usuario,
      filename: req.body.filename
    };

    const camposObrigatorios = ["id_empresa", "id_usuario", "filename"];
    const camposAusentes = camposObrigatorios.filter(c => !dados[c]);

    if (camposAusentes.length > 0) {
      return response.validationError(res, camposAusentes);
    }

    const usuario = await usuarioSrv.getUsuario(dados.id_empresa, dados.id_usuario);
    if (!usuario) {
      return response.notFound(res, "Usuário", { usuario: dados.id_usuario });
    }
    
    const caminhoArquivo = path.join(APP_ROOT, "..","shared","planilhas",path.basename(String(dados.filename)));

    console.log("shared ==> ",caminhoArquivo);

    //const caminhoArquivo = path.join(__dirname, '..', '..', '..','shared/planilhas', dados.filename);
    
    try {
      await fs.access(caminhoArquivo);

     /* a planilha continua no disco até expirar (limpeza do processamento): a tela Tarefas baixa/reenvia de novo */
     res.sendFile(caminhoArquivo);

    } catch (err) {
      return response.notFound(res, "Arquivo", { arquivo: dados.filename });
    }

  } catch (err) {
    console.log("erro:", err);
    res.status(500).json({ erro: 'BACK-END', tabela: 'Finalização De Relatório', message: err.message });
  }
});



module.exports = router;
