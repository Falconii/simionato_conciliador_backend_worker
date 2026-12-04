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

const SITUACAO_ARQUIVOS = {
  "0": "Nenhum Arquivo",
  "1": "Arquivos OK",
  "2": "Erro No Upload",
  "3": "Ignorado (Não é PDF/Imagem)",
  "4": "Arquivo Não Encontrado",
};
const ASSINADO = { S: "SIM", N: "NÃO" };

/* troca os códigos de situação do arquivo e da assinatura pelo texto das telas */
const textoSituacoes = (r) => ({
  ...r,
  status_arquivos: SITUACAO_ARQUIVOS[String(r.status_arquivos).trim()] ?? r.status_arquivos,
  status_assinatura: ASSINADO[String(r.status_assinatura).trim()] ?? r.status_assinatura,
});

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
    tituloEmail: "PAFs",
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
    tituloEmail: "Correções",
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

  /* Documentos SIM: o filtro chega já convertido pela tela (mesmos campos da consulta); o que faltar vira "sem filtro"
     (a própria consulta normaliza status_assinatura/obs_assinatura vazios) */
  sim01: {
    titulo: "Documentos SIM",
    tituloEmail: "Documentos SIM",
    servico: "service/sim_historicoService",
    funcao: "getSim_Historicos",
    parametros: (p) => ({
      id: num(p.id),
      codemp: num(p.codemp),
      numpro: num(p.numpro),
      id_contrato: num(p.id_contrato),
      id_aguardando_resposta: num(p.id_aguardando_resposta),
      cond_pagto: p.cond_pagto === undefined || p.cond_pagto === null || p.cond_pagto === "" ? -1 : Number(p.cond_pagto),
      ...pick(p, [
        "cod_cli_sim", "datini", "acordo", "status_arquivos", "status_assinatura", "obs_assinatura", "modoas",
        "descrpasso", "flag_acao", "assinatura_correcao", "segregado", "orderby",
      ]),
      id_empresa: p.id_empresa,
      pagina: p.pagina,
      tamPagina: p.tamPagina,
      contador: "N",
      sharp: p.sharp,
    }),
    linha: (r) => {
      const faltaCliente = r.corr_status_assinatura_cliente === "N";
      const faltaGp = r.corr_status_assinatura_gp === "N";
      const acoes = [];
      if (r.acoes_upload_pendentes > 0) acoes.push(`Upload (${r.acoes_upload_pendentes})`);
      if (r.acoes_exclusao_pendentes > 0) acoes.push(`Exclusão (${r.acoes_exclusao_pendentes})`);
      if (r.acoes_segregacao_pendentes > 0) acoes.push(`Segregação (${r.acoes_segregacao_pendentes})`);
      return {
        ...r,
        status_arquivos: SITUACAO_ARQUIVOS[String(r.status_arquivos).trim()] ?? r.status_arquivos,
        segregado: r.segregado === "S" ? "SIM" : "NÃO",
        cond_pagto: r.possuipagtoliberado === null || r.possuipagtoliberado === undefined ? "" : Number(r.possuipagtoliberado) > 0 ? "Outros" : "Abatimento",
        /* mesma leitura da tela: sem correção não há pendência de assinatura */
        sit_assinatura: !(r.corr_id > 0) ? "Sem Correção" : faltaCliente && faltaGp ? "Falta Assinatura Do Cliente e Da GP" : faltaCliente ? "Falta Assinatura Do Cliente" : faltaGp ? "Falta Assinatura Da GP" : "Assinaturas OK",
        corr_status: r.corr_id > 0 ? (SITUACAO_CORRECAO[String(r.corr_status).trim()] ?? r.corr_status) : "",
        acoes_pendentes: acoes.join(" / "),
      };
    },
  },

  /* Documentos ARKER: o filtro chega já convertido pela tela (mesmos campos da consulta), valores ausentes viram "sem filtro" */
  arker01: {
    titulo: "Documentos ARKER",
    tituloEmail: "Documentos ARKER",
    servico: "service/arkerService",
    funcao: "getArkets",
    parametros: (p) => ({
      id: num(p.id),
      valor_liquido: p.valor_liquido === undefined || p.valor_liquido === null || p.valor_liquido === "" ? -1 : Number(p.valor_liquido),
      ...pick(p, [
        "no_acao", "no_acordo", "no_grupo", "data_lancamento", "cod_fornecedor_execucao", "denominacao_fornecedor_execucao",
        "cnpj_fornecedor_execucao", "denominacao_status_arker", "frm_pagto", "denominacao_bloqueio", "status_arquivos", "orderby",
      ]),
      /* na consulta do Arker "sem filtro" é 'F' (assinatura) e 'SEM FILTRO' (observação), não vazio */
      status_assinatura: String(p.status_assinatura ?? "").trim() || "F",
      obs_assinatura: String(p.obs_assinatura ?? "").trim() || "SEM FILTRO",
      id_empresa: p.id_empresa,
      pagina: p.pagina,
      tamPagina: p.tamPagina,
      contador: "N",
      sharp: p.sharp,
    }),
    linha: textoSituacoes,
  },

  /* Documentos E-Mails Anexos (pst_anexo) */
  pst_anexo01: {
    titulo: "Documentos E-Mails Anexos",
    tituloEmail: "Documentos E-Mails Anexos",
    servico: "service/pst_anexoService",
    funcao: "getPsts_Anexos",
    linha: textoSituacoes,
    parametros: (p) => ({
      id: num(p.id),
      id_email_pst: num(p.id_email_pst),
      id_pafs_det: num(p.id_pafs_det),
      ...pick(p, ["acordo", "nome_arquivo_pst", "assunto_email", "status_arquivos", "status_assinatura", "orderby"]),
      id_empresa: p.id_empresa,
      pagina: p.pagina,
      tamPagina: p.tamPagina,
      contador: "N",
      sharp: p.sharp,
    }),
  },

  atividade_correcao01: {
    titulo: "Atividades Dos Auditores (CORREÇÕES)",
    tituloEmail: "Atividades Dos Auditores (CORREÇÕES)",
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

/* texto do assunto/corpo do e-mail do relatório (o que aparece no lugar de "CONTRATOS"); vazio = não definido */
function tituloEmail(sigla) {
  return (existe(sigla) && RELATORIOS[sigla].tituloEmail) || "";
}

/* sigla do relatório a partir do nome do arquivo gerado: <sigla>_<uuid>.xlsx */
function siglaDoArquivo(nomeArquivo) {
  const m = /^([a-z0-9_]+)_[0-9a-f-]{36}\.xlsx$/i.exec(path.basename(String(nomeArquivo ?? "")));
  return m ? m[1] : "";
}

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

module.exports = { RELATORIOS, COLUNAS_PROIBIDAS, RAIZ, existe, obter, consultaDe, tituloEmail, siglaDoArquivo };
