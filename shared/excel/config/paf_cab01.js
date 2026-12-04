// Config de colunas do relatorio paf_cab01. Gerado por script/gerar_relatorios.js e ajustavel a mao:
// colunas ja existentes NAO sao sobrescritas numa nova geracao.
module.exports = {
  "sheetName": "Relatório",
  "freezeHeader": true,
  "autoFilter": true,
  "columns": [
    {
      "header": "id_empresa",
      "key": "id_empresa",
      "width": 12,
      "align": "right",
      "format": "0"
    },
    {
      "header": "id",
      "key": "id",
      "width": 6,
      "align": "right",
      "format": "0"
    },
    {
      "header": "nome_arquivo",
      "key": "nome_arquivo",
      "width": 60,
      "align": "left",
      "format": null
    },
    {
      "header": "pasta_arquivo",
      "key": "pasta_arquivo",
      "width": 57,
      "align": "left",
      "format": null
    },
    {
      "header": "id_folder",
      "key": "id_folder",
      "width": 11,
      "align": "left",
      "format": null
    },
    {
      "header": "id_file",
      "key": "id_file",
      "width": 9,
      "align": "left",
      "format": null
    },
    {
      "header": "file_name",
      "key": "file_name",
      "width": 11,
      "align": "left",
      "format": null
    },
    {
      "header": "qtd_paginas_total",
      "key": "qtd_paginas_total",
      "width": 19,
      "align": "right",
      "format": "0"
    },
    {
      "header": "tamanho",
      "key": "tamanho",
      "width": 11,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "processado",
      "key": "processado",
      "width": 27,
      "align": "left",
      "format": null
    },
    {
      "header": "qtd_contratos",
      "key": "qtd_contratos",
      "width": 15,
      "align": "right",
      "format": "0"
    },
    {
      "header": "status",
      "key": "status",
      "width": 8,
      "align": "left",
      "format": null
    },
    {
      "header": "total_valor",
      "key": "total_valor",
      "width": 13,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "status_assinatura",
      "key": "status_assinatura",
      "width": 19,
      "align": "left",
      "format": null
    },
    {
      "header": "status_arquivos",
      "key": "status_arquivos",
      "width": 17,
      "align": "left",
      "format": null
    },
    {
      "header": "user_insert",
      "key": "user_insert",
      "width": 13,
      "align": "right",
      "format": "0"
    },
    {
      "header": "user_update",
      "key": "user_update",
      "width": 13,
      "align": "right",
      "format": "0"
    },
    {
      "header": "ass_obs",
      "key": "ass_obs",
      "width": 9,
      "align": "left",
      "format": null
    },
    {
      "header": "ass_resposta",
      "key": "ass_resposta",
      "width": 14,
      "align": "left",
      "format": null
    }
  ],
  "faixa": true
};
