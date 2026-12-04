// Config de colunas do relatorio pst_anexo01. Gerado por script/gerar_relatorios.js e ajustavel a mao:
// colunas ja existentes NAO sao sobrescritas numa nova geracao. "hidden": true tira a coluna da planilha.
module.exports = {
  "sheetName": "E-Mails Anexos",
  "freezeHeader": true,
  "autoFilter": true,
  "columns": [
    {
      "header": "id_empresa",
      "key": "id_empresa",
      "width": 12,
      "align": "right",
      "format": "0",
      "hidden": true
    },
    {
      "header": "ID",
      "key": "id",
      "width": 8,
      "align": "right",
      "format": "0"
    },
    {
      "header": "ID E-Mail PST",
      "key": "id_email_pst",
      "width": 14,
      "align": "right",
      "format": "0"
    },
    {
      "header": "ID PAF Det.",
      "key": "id_pafs_det",
      "width": 13,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Acordo",
      "key": "acordo",
      "width": 21,
      "align": "left",
      "format": null
    },
    {
      "header": "Arquivo PST",
      "key": "nome_arquivo_pst",
      "width": 20,
      "align": "left",
      "format": null
    },
    {
      "header": "Caminho Arquivo PST",
      "key": "caminho_arquivo_pst",
      "width": 60,
      "align": "left",
      "format": null
    },
    {
      "header": "Assunto E-Mail",
      "key": "assunto_email",
      "width": 55,
      "align": "left",
      "format": null
    },
    {
      "header": "Remetente",
      "key": "remetente_email",
      "width": 60,
      "align": "left",
      "format": null
    },
    {
      "header": "Data E-Mail",
      "key": "data_email",
      "width": 18,
      "align": "left",
      "format": null
    },
    {
      "header": "Índice Anexo",
      "key": "indice_anexo",
      "width": 14,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Nome Original Do Anexo",
      "key": "nome_original_anexo",
      "width": 52,
      "align": "left",
      "format": null
    },
    {
      "header": "Nome Do Anexo Salvo",
      "key": "nome_anexo_salvo",
      "width": 54,
      "align": "left",
      "format": null
    },
    {
      "header": "Caminho Do Anexo",
      "key": "caminho_anexo",
      "width": 60,
      "align": "left",
      "format": null
    },
    {
      "header": "Pasta Do Acordo",
      "key": "pasta_acordo",
      "width": 60,
      "align": "left",
      "format": null
    },
    {
      "header": "Tamanho (Bytes)",
      "key": "tamanho_anexo_bytes",
      "width": 21,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Data Criação",
      "key": "data_criacao",
      "width": 27,
      "align": "left",
      "format": null
    },
    {
      "header": "Data Atualização",
      "key": "data_atualizacao",
      "width": 27,
      "align": "left",
      "format": null
    },
    {
      "header": "Situação Arquivos",
      "key": "status_arquivos",
      "width": 17,
      "align": "left",
      "format": null
    },
    {
      "header": "Assinado",
      "key": "status_assinatura",
      "width": 19,
      "align": "left",
      "format": null
    },
    {
      "header": "user_insert",
      "key": "user_insert",
      "width": 13,
      "align": "right",
      "format": "0",
      "hidden": true
    },
    {
      "header": "user_update",
      "key": "user_update",
      "width": 13,
      "align": "right",
      "format": "0",
      "hidden": true
    },
    {
      "header": "ID PAF",
      "key": "paf_det_id_cab",
      "width": 16,
      "align": "right",
      "format": "0"
    },
    {
      "header": "Data Emissão PAF",
      "key": "paf_det_data_emissao",
      "width": 22,
      "align": "left",
      "format": null
    },
    {
      "header": "Valor Bruto PAF",
      "key": "paf_det_valor_bruto",
      "width": 21,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Acordo PAF",
      "key": "paf_det_acordo",
      "width": 21,
      "align": "left",
      "format": null
    }
  ],
  "faixa": true
};
