// Config de colunas do relatorio cab_correcao01. Gerado por script/gerar_relatorios.js e ajustavel a mao:
// colunas ja existentes NAO sao sobrescritas numa nova geracao.
module.exports = {
  "sheetName": "Correções",
  "freezeHeader": true,
  "autoFilter": true,
  "columns": [
    {
      "header": "ID",
      "key": "id",
      "width": 8,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Cadastro",
      "key": "cadastr",
      "width": 12,
      "align": "left",
      "format": null
    },
    {
      "header": "Origem",
      "key": "origem",
      "width": 9,
      "align": "left",
      "format": null
    },
    {
      "header": "ID Origem",
      "key": "id_origem",
      "width": 11,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Tarefa",
      "key": "tarefa",
      "width": 60,
      "align": "left",
      "format": null
    },
    {
      "header": "Situação",
      "key": "situacao",
      "width": 24,
      "align": "left",
      "format": null
    },
    {
      "header": "Cliente",
      "key": "sim_nomcli",
      "width": 40,
      "align": "left",
      "format": null
    },
    {
      "header": "Cond. Pagto",
      "key": "cond_pagto",
      "width": 12,
      "align": "left",
      "format": null
    },
    {
      "header": "Solicitante",
      "key": "sol_nome",
      "width": 32,
      "align": "left",
      "format": null
    },
    {
      "header": "Executor",
      "key": "exec_nome",
      "width": 32,
      "align": "left",
      "format": null
    },
    {
      "header": "Aguardando Resposta",
      "key": "agu_nome",
      "width": 32,
      "align": "left",
      "format": null
    },
    {
      "header": "Upload Pendente",
      "key": "acoes_upload_pendentes",
      "width": 10,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Exclusão Pendente",
      "key": "acoes_exclusao_pendentes",
      "width": 10,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Assinatura Cliente",
      "key": "status_assinatura_cliente",
      "width": 12,
      "align": "center",
      "format": null
    },
    {
      "header": "Assinatura GP",
      "key": "status_assinatura_gp",
      "width": 12,
      "align": "center",
      "format": null
    },
    {
      "header": "Encerramento",
      "key": "dt_encerramento",
      "width": 20,
      "align": "left",
      "format": null
    }
  ],
  "faixa": true
};
