// Config de colunas do relatorio atividade_correcao01. Gerado por script/gerar_relatorios.js e ajustavel a mao:
// colunas ja existentes NAO sao sobrescritas numa nova geracao.
module.exports = {
  "sheetName": "Atividades",
  "faixa": true,
  "freezeHeader": true,
  "autoFilter": true,
  "columns": [
    {
      "header": "Data/Hora",
      "key": "data_hora",
      "width": 20,
      "align": "left",
      "format": null
    },
    {
      "header": "Auditor",
      "key": "auditor_nome",
      "width": 32,
      "align": "left",
      "format": null
    },
    {
      "header": "Papel",
      "key": "papel",
      "width": 13,
      "align": "left",
      "format": null
    },
    {
      "header": "Atividade",
      "key": "atividade",
      "width": 26,
      "align": "left",
      "format": null
    },
    {
      "header": "Correção",
      "key": "id_correcao",
      "width": 11,
      "align": "right",
      "format": "0"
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
      "header": "Cliente",
      "key": "cliente",
      "width": 40,
      "align": "left",
      "format": null
    },
    {
      "header": "Detalhe",
      "key": "detalhe",
      "width": 70,
      "align": "left",
      "format": null
    },
    {
      "header": "Situação Atual",
      "key": "situacao",
      "width": 24,
      "align": "left",
      "format": null
    }
  ]
};
