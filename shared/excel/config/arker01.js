// Config de colunas do relatorio arker01. Gerado por script/gerar_relatorios.js e ajustavel a mao:
// colunas ja existentes NAO sao sobrescritas numa nova geracao. "hidden": true tira a coluna da planilha.
module.exports = {
  "sheetName": "Arker",
  "freezeHeader": true,
  "autoFilter": true,
  "columns": [
    {
      "header": "ID",
      "key": "id",
      "width": 4,
      "align": "right",
      "format": "0"
    },
    {
      "header": "id_empresa",
      "key": "id_empresa",
      "width": 12,
      "align": "right",
      "format": "0",
      "hidden": true
    },
    {
      "header": "Empresa",
      "key": "empresa",
      "width": 9,
      "align": "left",
      "format": null
    },
    {
      "header": "Nº Grupo",
      "key": "no_grupo",
      "width": 10,
      "align": "left",
      "format": null
    },
    {
      "header": "Nº Ação",
      "key": "no_acao",
      "width": 9,
      "align": "left",
      "format": null
    },
    {
      "header": "Nº Acordo",
      "key": "no_acordo",
      "width": 11,
      "align": "left",
      "format": null
    },
    {
      "header": "Doc. Lançamento",
      "key": "documento_lancamento",
      "width": 22,
      "align": "left",
      "format": null
    },
    {
      "header": "Exercício Doc. Lançamento",
      "key": "exercicio_documento_lancamento",
      "width": 32,
      "align": "left",
      "format": null
    },
    {
      "header": "Valor Original",
      "key": "valor_original",
      "width": 16,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Valor Líquido",
      "key": "valor_liquido",
      "width": 15,
      "align": "right",
      "format": "#,##0.00;#,##0.00;0"
    },
    {
      "header": "Data Base",
      "key": "data_base",
      "width": 11,
      "align": "left",
      "format": null
    },
    {
      "header": "Data Lançamento",
      "key": "data_lancamento",
      "width": 17,
      "align": "left",
      "format": null
    },
    {
      "header": "Data Documento",
      "key": "data_documento",
      "width": 16,
      "align": "left",
      "format": null
    },
    {
      "header": "Ordem De Pagamento",
      "key": "ordem_de_pagamento",
      "width": 20,
      "align": "left",
      "format": null
    },
    {
      "header": "Centro De Custo",
      "key": "centro_de_custo",
      "width": 17,
      "align": "left",
      "format": null
    },
    {
      "header": "Bloqueio",
      "key": "bloqueio",
      "width": 10,
      "align": "left",
      "format": null
    },
    {
      "header": "Denominação Bloqueio",
      "key": "denominacao_bloqueio",
      "width": 22,
      "align": "left",
      "format": null
    },
    {
      "header": "Usuário Criador Doc. Lcto",
      "key": "usuario_criador_doc_lcto",
      "width": 26,
      "align": "left",
      "format": null
    },
    {
      "header": "Data Criação Doc. Lcto",
      "key": "data_criacao_doc_lcto",
      "width": 23,
      "align": "left",
      "format": null
    },
    {
      "header": "Hora Criação Doc. Lcto",
      "key": "hora_criacao_doc_lcto",
      "width": 23,
      "align": "left",
      "format": null
    },
    {
      "header": "Cód. Forne. Exec.",
      "key": "cod_fornecedor_execucao",
      "width": 25,
      "align": "left",
      "format": null
    },
    {
      "header": "Razão Forne. Exec.",
      "key": "denominacao_fornecedor_execucao",
      "width": 33,
      "align": "left",
      "format": null
    },
    {
      "header": "CNPJ Forne. Exec.",
      "key": "cnpj_fornecedor_execucao",
      "width": 26,
      "align": "left",
      "format": null
    },
    {
      "header": "Status Arker",
      "key": "status_arker",
      "width": 14,
      "align": "left",
      "format": null
    },
    {
      "header": "Denominação Status Arker",
      "key": "denominacao_status_arker",
      "width": 26,
      "align": "left",
      "format": null
    },
    {
      "header": "Doc. Transf. Compensação",
      "key": "doc_transferencia_compensacao",
      "width": 31,
      "align": "left",
      "format": null
    },
    {
      "header": "Exercício Doc. Transf. Compensação",
      "key": "exercicio_doc_transferencia_compensacao",
      "width": 41,
      "align": "left",
      "format": null
    },
    {
      "header": "Usuário Criador Doc. Transf. Comp.",
      "key": "usuario_criador_doc_transf_compensacao",
      "width": 40,
      "align": "left",
      "format": null
    },
    {
      "header": "Data Criação Doc. Transf. Comp.",
      "key": "data_criacao_doc_tranf_compensacao",
      "width": 36,
      "align": "left",
      "format": null
    },
    {
      "header": "Hora Criação Doc. Transf. Comp.",
      "key": "hora_criacao_doc_transf_comp",
      "width": 30,
      "align": "left",
      "format": null
    },
    {
      "header": "Cód. Forne. Pagador",
      "key": "cod_fornecedor_pagador",
      "width": 24,
      "align": "left",
      "format": null
    },
    {
      "header": "Razão Forne. Pagador",
      "key": "denominacao_fornecedor_pagador",
      "width": 32,
      "align": "left",
      "format": null
    },
    {
      "header": "CNPJ Forne. Pagador",
      "key": "cnpj_fornecedor_pagador",
      "width": 25,
      "align": "left",
      "format": null
    },
    {
      "header": "Doc. Estorno",
      "key": "documento_estorno",
      "width": 19,
      "align": "left",
      "format": null
    },
    {
      "header": "Exercício Doc. Estorno",
      "key": "exercicio_doc_estorno",
      "width": 23,
      "align": "left",
      "format": null
    },
    {
      "header": "Usuário Criador Doc. Estorno",
      "key": "usuario_criador_doc_estorno",
      "width": 29,
      "align": "left",
      "format": null
    },
    {
      "header": "Data Criação Doc. Estorno",
      "key": "data_criacao_doc_estorno",
      "width": 26,
      "align": "left",
      "format": null
    },
    {
      "header": "Hora Criação Doc. Estorno",
      "key": "hora_criacao_doc_estorno",
      "width": 26,
      "align": "left",
      "format": null
    },
    {
      "header": "Código Agrupamento",
      "key": "codigo_agrupamento",
      "width": 20,
      "align": "left",
      "format": null
    },
    {
      "header": "Tipo Documento Arker",
      "key": "tipo_documento_arker",
      "width": 22,
      "align": "left",
      "format": null
    },
    {
      "header": "Tipo Processo Arker",
      "key": "tipo_processo_arker",
      "width": 21,
      "align": "left",
      "format": null
    },
    {
      "header": "Texto Tipo Processo Arker",
      "key": "tx_tipo_proc_arker",
      "width": 20,
      "align": "left",
      "format": null
    },
    {
      "header": "Forma De Pagto",
      "key": "frm_pagto",
      "width": 11,
      "align": "left",
      "format": null
    },
    {
      "header": "Conta Do Razão",
      "key": "conta_do_razao",
      "width": 16,
      "align": "left",
      "format": null
    },
    {
      "header": "Texto",
      "key": "texto",
      "width": 7,
      "align": "left",
      "format": null
    },
    {
      "header": "Texto Tipo Doc. Arker",
      "key": "tx_tip_doc_ark",
      "width": 16,
      "align": "left",
      "format": null
    },
    {
      "header": "Status",
      "key": "status",
      "width": 8,
      "align": "left",
      "format": null
    },
    {
      "header": "Status RC",
      "key": "status_rc",
      "width": 11,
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
      "header": "Resposta Assinatura",
      "key": "ass_resposta",
      "width": 14,
      "align": "left",
      "format": null
    },
    {
      "header": "Obs. Assinatura",
      "key": "ass_obs",
      "width": 9,
      "align": "left",
      "format": null
    },
    {
      "header": "Upload Cliente",
      "key": "ass_upload_cliente",
      "width": 20,
      "align": "left",
      "format": null
    }
  ],
  "faixa": true
};
