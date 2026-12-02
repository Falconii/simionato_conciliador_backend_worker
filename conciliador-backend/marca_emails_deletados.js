/* Marca como deletado (docs_gdrives.deletado = true) os arquivos de e-mail que deixaram de ser relevantes
   (fotos de assinatura, logos etc.), listados numa planilha.
   Planilha: coluna A = Nome do arquivo (igual a docs_gdrives.file_name), B = Repositório, C = Extensão, D = Tamanho.
   O resultado de CADA arquivo vai na coluna E ("Resultado"): "OK ..." ou "Falha - motivo".
   A exclusão é lógica: o arquivo no Google Drive não é apagado e dá para desfazer (deletado = false).

   Por padrão só SIMULA (não grava no banco). Para gravar: --aplicar.
   Banco: --banco local (padrão, shared/conexoes_local.json) ou --banco nuvem (exige --aplicar-nuvem para gravar).
   A planilha original NUNCA é alterada: o resultado vai para uma cópia (--saida).
   Com --aplicar também é gravado um .json com os ids alterados (para reverter).

   Uso (na pasta conciliador-backend):
     node marca_emails_deletados.js --arquivo "D:\Planilha Com Arquivos Email Irelevantes\emails_delatados.xlsx"
     node marca_emails_deletados.js --arquivo "..." --aplicar
     node marca_emails_deletados.js --arquivo "..." --banco nuvem                      (só simula na nuvem)
     node marca_emails_deletados.js --arquivo "..." --banco nuvem --aplicar --aplicar-nuvem */
const fs = require("fs");
const path = require("path");
const { Command } = require("commander");

const program = new Command();
program
    .name("marca_emails_deletados")
    .requiredOption("--arquivo <caminho>", "planilha .xlsx")
    .option("--saida <caminho>", "planilha com a coluna Resultado (padrão: ao lado da original, com sufixo)")
    .option("--empresa <id>", "empresa", (v) => parseInt(v, 10), 1)
    .option("--usuario <id>", "usuário gravado em user_update", (v) => parseInt(v, 10), 0)
    .option("--banco <banco>", "local ou nuvem", "local")
    .option("--aplicar", "grava de verdade (sem isso só simula)")
    .option("--aplicar-nuvem", "confirma a gravação no banco da nuvem (Railway)");
program.parse();
const opts = program.opts();

// o banco precisa ser escolhido ANTES de carregar o módulo de conexão
if (!process.env.DATABASE_URL) {
    const arq = opts.banco === "local" ? "conexoes_local.json" : opts.banco === "nuvem" ? "conexoes_nuvem.json" : null;
    if (!arq) {
        console.log("--banco deve ser local ou nuvem");
        process.exit(1);
    }
    process.env.DATABASE_URL = JSON.parse(fs.readFileSync(path.join(__dirname, "../shared", arq), "utf8")).database_url;
}
const ExcelJS = require("exceljs");
const db = require("../shared/infra/database");

const LOTE = 2000;
const COL_NOME = 1;
const COL_REPOSITORIO = 2;
const COL_RESULTADO = 5;

function textoCelula(c) {
    let v = c.value;
    if (v && typeof v === "object") {
        if (Array.isArray(v.richText)) v = v.richText.map((r) => r.text).join("");
        else if ("result" in v) v = v.result;
        else if ("text" in v) v = v.text;
    }
    return v === null || v === undefined ? "" : String(v);
}

function lotes(lista, tam) {
    const r = [];
    for (let i = 0; i < lista.length; i += tam) r.push(lista.slice(i, i + tam));
    return r;
}

(async () => {
    const u = new URL(process.env.DATABASE_URL);
    const gravar = !!opts.aplicar && (opts.banco !== "nuvem" || !!opts.aplicarNuvem);
    console.log(`Banco: ${u.hostname}:${u.port}${u.pathname} (${opts.banco})`);
    if (opts.aplicar && !gravar) console.log("Banco da nuvem: para gravar use também --aplicar-nuvem. Rodando só a simulação.");
    console.log(gravar ? "MODO: GRAVAÇÃO" : "MODO: SIMULAÇÃO (nada será gravado)");

    // 1. planilha
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(opts.arquivo);
    const ws = wb.worksheets[0];
    const itens = []; // { linha, nome }
    ws.eachRow((row, n) => {
        if (n === 1) return;
        const nome = textoCelula(row.getCell(COL_NOME));
        const repo = textoCelula(row.getCell(COL_REPOSITORIO));
        if (nome.trim() === "" || repo.trim() === "") return; // rodapé, total e linhas de lixo
        itens.push({ linha: n, nome });
    });
    console.log(`Planilha: ${itens.length} linhas com arquivo.`);

    // 2. banco: localiza cada nome (origem EMAIL)
    const nomesUnicos = [...new Set(itens.map((i) => i.nome))];
    const noBanco = new Map(); // nome -> [{id, deletado}]
    for (const lote of lotes(nomesUnicos, 5000)) {
        const rs = await db.manyOrNone(
            "select id, file_name, deletado from docs_gdrives where id_empresa = $1 and origem = 'EMAIL' and file_name = any($2)",
            [opts.empresa, lote],
        );
        for (const r of rs) {
            if (!noBanco.has(r.file_name)) noBanco.set(r.file_name, []);
            noBanco.get(r.file_name).push({ id: r.id, deletado: r.deletado });
        }
    }

    // 3. plano: resultado de cada linha
    const resultado = new Map(); // linha -> texto
    const aAlterar = new Map(); // id -> [linhas]
    const vistos = new Set();
    for (const it of itens) {
        const regs = noBanco.get(it.nome);
        if (!regs) {
            resultado.set(it.linha, "Falha - arquivo não encontrado no banco (origem EMAIL)");
        } else if (regs.length > 1) {
            resultado.set(it.linha, `Falha - nome duplicado no banco (${regs.length} registros: ids ${regs.map((r) => r.id).join(", ")}); nada alterado`);
        } else if (vistos.has(it.nome)) {
            resultado.set(it.linha, "OK - nome repetido na planilha (já tratado em outra linha)");
        } else {
            vistos.add(it.nome);
            const r = regs[0];
            if (r.deletado) {
                resultado.set(it.linha, `OK - já estava deletado (id ${r.id})`);
            } else {
                aAlterar.set(r.id, it.linha);
                resultado.set(it.linha, `OK - será marcado como deletado (id ${r.id})`); // ajustado após a gravação
            }
        }
    }

    // 4. gravação (um lote por transação; falha num lote não desfaz os outros)
    const idsAlterados = [];
    if (gravar) {
        for (const lote of lotes([...aAlterar.keys()], LOTE)) {
            try {
                const feitos = await db.tx((t) =>
                    t.manyOrNone(
                        "update docs_gdrives set deletado = true, user_update = $3 where id_empresa = $1 and origem = 'EMAIL' and id = any($2) and deletado = false returning id",
                        [opts.empresa, lote, opts.usuario],
                    ),
                );
                const ok = new Set(feitos.map((f) => f.id));
                for (const id of lote) {
                    const linha = aAlterar.get(id);
                    if (ok.has(id)) {
                        idsAlterados.push(id);
                        resultado.set(linha, `OK - marcado como deletado (id ${id})`);
                    } else {
                        resultado.set(linha, `Falha - registro não foi alterado (id ${id}; mudou durante o processamento)`);
                    }
                }
            } catch (e) {
                for (const id of lote) resultado.set(aAlterar.get(id), `Falha - erro ao gravar: ${e.message}`);
            }
        }
    } else {
        for (const [, linha] of aAlterar) resultado.set(linha, resultado.get(linha).replace("será marcado", "SIMULAÇÃO - seria marcado"));
    }

    // 5. coluna E da cópia da planilha
    ws.getRow(1).getCell(COL_RESULTADO).value = "Resultado";
    ws.getRow(1).getCell(COL_RESULTADO).font = { bold: true };
    for (const [linha, texto] of resultado) ws.getRow(linha).getCell(COL_RESULTADO).value = texto;
    ws.getColumn(COL_RESULTADO).width = 70;
    const base = opts.arquivo.replace(/\.xlsx$/i, "");
    const saida = opts.saida || `${base}_resultado${gravar ? "" : "_simulacao"}.xlsx`;
    await wb.xlsx.writeFile(saida);

    if (gravar) {
        const jsonIds = `${base}_ids_alterados_${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
        fs.writeFileSync(jsonIds, JSON.stringify({ banco: opts.banco, empresa: opts.empresa, ids: idsAlterados }));
        console.log(`Ids alterados (para reverter): ${jsonIds}`);
    }

    // 6. resumo
    const cont = {};
    for (const t of resultado.values()) {
        const k = t.replace(/\(.*$/, "").replace(/id \d+.*/, "").trim();
        cont[k] = (cont[k] || 0) + 1;
    }
    console.log("\nResumo:");
    for (const [k, v] of Object.entries(cont).sort((a, b) => b[1] - a[1])) console.log(`  ${String(v).padStart(7)}  ${k}`);
    console.log(`\nPlanilha com resultado: ${saida}`);
    process.exit(0);
})().catch((e) => {
    console.log("ERRO:", e.message);
    process.exit(1);
});
