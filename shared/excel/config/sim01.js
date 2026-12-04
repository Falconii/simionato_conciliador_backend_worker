// Config de colunas do relatorio sim01. Gerado por script/gerar_relatorios.js e ajustavel a mao:
// colunas ja existentes NAO sao sobrescritas numa nova geracao. "hidden": true tira a coluna da planilha.
module.exports = {
  "sheetName": "Documentos SIM",
  "freezeHeader": true,
  "autoFilter": true,
  "faixa": true,
  "columns": [
    {
      "header": "ID SIM",
      "key": "id",
      "width": 7,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Cód. Emp.",
      "key": "codemp",
      "width": 8,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Proposta",
      "key": "numpro",
      "width": 8,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Cód. Cliente",
      "key": "codcli",
      "width": 11,
      "align": "left",
      "format": null
    },
    {
      "header": "Cód. Cliente SIM",
      "key": "cod_cli_sim",
      "width": 13,
      "align": "left",
      "format": null
    },
    {
      "header": "Início",
      "key": "datini",
      "width": 12,
      "align": "left",
      "format": null
    },
    {
      "header": "Fim",
      "key": "datfim",
      "width": 12,
      "align": "left",
      "format": null
    },
    {
      "header": "Cliente",
      "key": "nomcli",
      "width": 41,
      "align": "left",
      "format": null
    },
    {
      "header": "Cidade",
      "key": "cidemp",
      "width": 32,
      "align": "left",
      "format": null
    },
    {
      "header": "Sit. Proposta",
      "key": "descrpasso",
      "width": 12,
      "align": "left",
      "format": null
    },
    {
      "header": "Modo AS",
      "key": "modoas",
      "width": 14,
      "align": "left",
      "format": null
    },
    {
      "header": "Ação",
      "key": "acao_descricao",
      "width": 29,
      "align": "left",
      "format": null
    },
    {
      "header": "Investimento",
      "key": "descrinvestimento",
      "width": 60,
      "align": "left",
      "format": null
    },
    {
      "header": "Valor Total",
      "key": "vltotal",
      "width": 9,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Valor Baixado",
      "key": "vlbaixado",
      "width": 11,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Valor Liberado",
      "key": "vlliberado",
      "width": 12,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Valor Parcela",
      "key": "vlparcela",
      "width": 11,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Total Investimento",
      "key": "vltotalinvestimento",
      "width": 21,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Saldo Investimento",
      "key": "vlsaldoinvestimento",
      "width": 21,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Valor Sazonal",
      "key": "valorsazonal",
      "width": 14,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Valor Acordos",
      "key": "vlr_acordos_pdf",
      "width": 17,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Qtd. Acordos",
      "key": "qtd_acordos_pdf",
      "width": 17,
      "align": "right",
      "format": "0"
    },
    {
      "key": "cond_pagto",
      "header": "Cond. Pagto",
      "width": 13,
      "align": "left",
      "format": null
    },
    {
      "key": "sit_assinatura",
      "header": "Sit. Assinatura",
      "width": 34,
      "align": "left",
      "format": null
    },
    {
      "header": "Obs. Assinatura",
      "key": "ass_obs",
      "width": 39,
      "align": "left",
      "format": null
    },
    {
      "header": "Sit. Arquivos",
      "key": "status_arquivos",
      "width": 17,
      "align": "left",
      "format": null
    },
    {
      "header": "Qtd. Contratos",
      "key": "qtd_contratos",
      "width": 15,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Correção",
      "key": "corr_id",
      "width": 9,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Tarefa Da Correção",
      "key": "corr_tarefa",
      "width": 13,
      "align": "left",
      "format": null
    },
    {
      "header": "Sit. Correção",
      "key": "corr_status",
      "width": 13,
      "align": "left",
      "format": null
    },
    {
      "key": "acoes_pendentes",
      "header": "Ações Pendentes",
      "width": 30,
      "align": "left",
      "format": null
    },
    {
      "header": "Segregado",
      "key": "segregado",
      "width": 11,
      "align": "left",
      "format": null
    }
  ]
};
