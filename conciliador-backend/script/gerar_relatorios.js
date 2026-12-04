/*
  GERADOR DE CONFIG DE COLUNAS DOS RELATORIOS (Excel)

    node script/gerar_relatorios.js              -> lista as siglas
    node script/gerar_relatorios.js cab_correcao01   -> gera/atualiza shared/excel/config/cab_correcao01.js
    node script/gerar_relatorios.js --todos      -> gera todas as siglas
    node script/gerar_relatorios.js cab_correcao01 --dry     -> so imprime
    node script/gerar_relatorios.js cab_correcao01 --force   -> ignora ajustes manuais
    node script/gerar_relatorios.js cab_correcao01 --empresa 2

  (rode na pasta conciliador-backend; usa o banco local, conexoes_local.json, ou o DATABASE_URL se definido)

  Como funciona (mesma ideia do sistema de controle de despesas):
    1. Chama a MESMA consulta que o relatorio usa (shared/excel/relatorios.js), pagina 1, 200 linhas.
    2. O infra/database e trocado por um gravador que executa a consulta de verdade com db.result(),
       capturando as colunas (nome + tipo) e as linhas de amostra.
    3. Tipo da coluna -> alinhamento/formato; largura medida pelas linhas de amostra.
    4. Se o arquivo ja existe: MERGE. Colunas existentes mantem posicao e ajustes manuais, as novas sao
       acrescentadas no fim, e as que nao vieram da consulta so sao avisadas (colunas calculadas pela
       "linha" do registro, como "situacao", sao esperadas aqui).
    5. Colunas sensiveis (senha, token...) nunca entram.
*/
const fs = require("fs");
const path = require("path");
const { types } = require("pg");

const BACKEND = path.join(__dirname, "..");
process.chdir(BACKEND); /* infra/database le ../shared/conexoes_local.json a partir daqui */

const SHARED = path.join(BACKEND, "..", "shared");

/* o gerador só lê (select), mas usa SEMPRE o banco local: o padrão de infra/database.js pode estar apontando para a nuvem.
   Para usar outro banco, defina DATABASE_URL antes de rodar */
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = JSON.parse(fs.readFileSync(path.join(SHARED, "conexoes_local.json"), "utf8")).database_url;
}
const T = types.builtins;
const { RELATORIOS, COLUNAS_PROIBIDAS, consultaDe } = require(path.join(SHARED, "excel", "relatorios"));

const LARGURA_MAX = 60;

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const force = args.includes("--force");
const todos = args.includes("--todos");
const iEmp = args.indexOf("--empresa");
const idEmpresa = iEmp >= 0 ? Number(args[iEmp + 1]) : 1;
const siglas = todos ? Object.keys(RELATORIOS) : args.filter((a) => !a.startsWith("--") && a !== String(idEmpresa));

if (siglas.length === 0 || siglas.some((s) => !RELATORIOS[s])) {
  if (siglas.length) console.log(`Sigla desconhecida: ${siglas.filter((s) => !RELATORIOS[s]).join(", ")}\n`);
  console.log("Siglas disponiveis:");
  Object.keys(RELATORIOS).forEach((s) => console.log("  " + s));
  process.exit(siglas.length ? 1 : 0);
}

function regraPorTipo(oid) {
  switch (oid) {
    case T.INT2:
    case T.INT4:
    case T.INT8:
      return { align: "right", format: "0" };
    case T.FLOAT4:
    case T.FLOAT8:
    case T.NUMERIC:
      return { align: "right", format: "#,##0.00;#,##0.00;0" };
    case T.DATE:
    case T.TIMESTAMP:
    case T.TIMESTAMPTZ:
      return { align: "center", format: "dd/mm/yyyy" };
    default:
      return { align: "left", format: null };
  }
}

const exibicao = (v) => (v === null || v === undefined ? "" : v instanceof Date ? "dd/mm/yyyy" : String(v));

/* troca infra/database por um gravador que captura colunas e linhas da consulta */
const dbPath = require.resolve(path.join(SHARED, "infra", "database"));
const dbReal = require(dbPath);
let capturado = null;
require.cache[dbPath].exports = new Proxy(
  {},
  {
    get: () => async (sql, valores) => {
      if (typeof sql === "string" && /^\s*(select|with)/i.test(sql)) {
        const r = await dbReal.result(sql, valores);
        capturado = { fields: r.fields, rows: r.rows };
        return r.rows;
      }
      return [];
    },
  },
);

/* colunas existentes ficam como estao (ordem e ajustes manuais); as novas entram no fim */
function mesclar(existente, geradas) {
  const chavesExistentes = new Set(existente.columns.map((c) => c.key));
  const novas = geradas.filter((g) => !chavesExistentes.has(g.key));
  const chavesGeradas = new Set(geradas.map((g) => g.key));
  const sumidas = existente.columns.filter((c) => !chavesGeradas.has(c.key)).map((c) => c.key);
  return { config: { ...existente, columns: [...existente.columns, ...novas] }, novas: novas.map((n) => n.key), sumidas };
}

async function gerar(sigla) {
  capturado = null;
  const r = RELATORIOS[sigla];
  const consulta = consultaDe(sigla);
  await consulta({
    id_empresa: idEmpresa,
    id_usuario: 0,
    pagina: 1,
    tamPagina: 200,
    contador: "N",
    orderby: "",
    sharp: false,
    ...(r.amostra || {}),
  });
  if (!capturado) throw new Error("não consegui capturar a consulta");

  const geradas = capturado.fields
    .filter((f) => !COLUNAS_PROIBIDAS.includes(f.name))
    .map((f) => {
      const { align, format } = regraPorTipo(f.dataTypeID);
      let max = f.name.length;
      for (const linha of capturado.rows) max = Math.max(max, exibicao(linha[f.name]).length);
      return { header: f.name, key: f.name, width: Math.min(max + 2, LARGURA_MAX), align, format };
    });

  let config = { sheetName: "Relatório", freezeHeader: true, autoFilter: true, columns: geradas };
  const pasta = path.join(SHARED, "excel", "config");
  const arquivo = path.join(pasta, `${sigla}.js`);

  if (fs.existsSync(arquivo) && !force) {
    delete require.cache[require.resolve(arquivo)];
    const m = mesclar(require(arquivo), geradas);
    config = m.config;
    console.log(`  merge: ${m.novas.length} nova(s)${m.novas.length ? " (" + m.novas.join(", ") + ")" : ""}, ${m.sumidas.length} fora da consulta${m.sumidas.length ? " (" + m.sumidas.join(", ") + ")" : ""}`);
  }
  const conteudo =
    `// Gerado por script/gerar_relatorios.js (${sigla}). Pode ser ajustado a mao:\n` +
    `// colunas ja existentes NAO sao sobrescritas numa nova geracao.\n` +
    `module.exports = ${JSON.stringify(config, null, 2)};\n`;

  if (dry) console.log(JSON.stringify(config.columns.map((c) => c.key)));
  else {
    fs.mkdirSync(pasta, { recursive: true });
    fs.writeFileSync(arquivo, conteudo, "utf8");
  }
  console.log(`OK ${sigla}: ${config.columns.length} colunas${dry ? " (--dry)" : ""}`);
}

(async () => {
  let falhas = 0;
  for (const s of siglas) {
    try {
      await gerar(s);
    } catch (e) {
      falhas++;
      console.log(`FALHA ${s}: ${e.message}`);
    }
  }
  process.exit(falhas ? 1 : 0);
})();
