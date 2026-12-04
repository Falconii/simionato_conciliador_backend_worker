/* Gera planilha Empresa/Proposta/Condição de pagamento a partir das pastas "D:\Anexo ASF Fernanda - AAAA".
   Somente LEITURA: lê as pastas e consulta sim_historicos no banco LOCAL. Uso: node script/gera_condicao_anexos.js [saida.xlsx] */
process.chdir(__dirname + '/..');
process.env.DATABASE_URL = require('../../shared/conexoes_local.json').database_url;
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const db = require('../../shared/infra/database');

const SAIDA = process.argv[2] || 'C:/Repositorios/Simionato/Conciliador/Condicao_Pagamento_Anexos_ASF.xlsx';
const ANOS = [2019, 2020, 2021, 2022, 2023, 2024];
const cond = (n) => (Number(n) > 0 ? 'Depósito em conta' : 'Abatimento');
const uniq = (a) => [...new Set(a)];

(async () => {
  const rows = await db.manyOrNone(`select codemp, numpro, nomcli, possuipagtoliberado p,
      to_char(datini,'YYYY') ano, to_char(datini,'MM/YYYY') competencia, to_char(datfim,'MM/YYYY') fim from sim_historicos
      where trim(descrpasso) = 'Aprovada' and trim(modoas) = 'Ação Pontual'`); // mesmo filtro padrão da tela de Documentos SIM
  const todos = new Set((await db.manyOrNone('select distinct codemp, numpro from sim_historicos')).map(r => `${r.codemp}-${r.numpro}`));
  const mapa = new Map();
  for (const r of rows) { const k = `${r.codemp}-${r.numpro}-${r.ano}`; if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(r); }

  const wb = new ExcelJS.stream.xlsx.WorkbookWriter({ filename: SAIDA, useStyles: true });
  const COL = [
    { header: 'Pasta (Ano)', key: 'pasta', width: 12 }, { header: 'Arquivo', key: 'arq', width: 55 },
    { header: 'Empresa', key: 'emp', width: 10 }, { header: 'Proposta', key: 'prop', width: 10 },
    { header: 'Cliente', key: 'cli', width: 45 }, { header: 'Competência (Início)', key: 'comp', width: 20 },
    { header: 'Condição de Pagamento', key: 'cond', width: 24 }, { header: 'Pagtos Liberados', key: 'pl', width: 16 },
    { header: 'Observação', key: 'obs', width: 30 },
  ];
  const wsA = wb.addWorksheet('Arquivos'); wsA.columns = COL; wsA.views = [{ state: 'frozen', ySplit: 1 }];
  const props = new Map(); // chave -> {qtd, pastas}
  let total = 0, semSim = 0, diverg = 0;

  // O ano distingue a proposta: o arquivo da pasta AAAA só casa com SIM cujo início é em AAAA.
  const escolhe = (lista) => ({ l: lista, conds: uniq(lista.map(x => cond(x.p))), obs: '' });

  for (const ano of ANOS) {
    const dir = `D:/Anexo ASF Fernanda - ${ano}`;
    for (const f of fs.readdirSync(dir)) {
      const m = /^(\d+)-(\d+)-/.exec(f); if (!m) continue;
      const emp = Number(m[1]), prop = Number(m[2]), k = `${emp}-${prop}-${ano}`;
      total++;
      const p = props.get(k) || { emp, prop, ano, qtd: 0 }; p.qtd++; props.set(k, p);
      const lista = mapa.get(k);
      if (!lista) { semSim++; continue; } // fora do filtro ou sem SIM: não entra na planilha
      const { l, conds, obs } = escolhe(lista);
      let c = conds[0], o = obs;
      if (conds.length > 1) { c = 'CONDIÇÃO DIVERGENTE'; o = (o ? o + '; ' : '') + 'Mais de um SIM com condições diferentes'; diverg++; }
      wsA.addRow({
        pasta: ano, arq: f, emp, prop, cli: uniq(l.map(x => (x.nomcli || '').trim())).join(' | '),
        comp: uniq(l.map(x => x.competencia)).join(' | '), cond: c, pl: l.map(x => x.p).join(' | '), obs: o,
      }).commit();
    }
  }
  wsA.autoFilter = { from: 'A1', to: 'I1' }; wsA.commit();

  const wsP = wb.addWorksheet('Propostas');
  wsP.columns = [
    { header: 'Empresa', key: 'emp', width: 10 }, { header: 'Proposta', key: 'prop', width: 10 },
    { header: 'Cliente', key: 'cli', width: 45 }, { header: 'Competência (Início)', key: 'comp', width: 20 },
    { header: 'Condição de Pagamento', key: 'cond', width: 24 }, { header: 'Pagtos Liberados', key: 'pl', width: 16 },
    { header: 'Qtd Arquivos', key: 'qtd', width: 13 }, { header: 'Ano', key: 'pastas', width: 10 },
    { header: 'Observação', key: 'obs', width: 36 },
  ];
  wsP.views = [{ state: 'frozen', ySplit: 1 }];
  const ordem = [...props.values()].sort((a, b) => a.emp - b.emp || a.prop - b.prop || a.ano - b.ano);
  let propSem = 0, propDiv = 0;
  for (const p of ordem) {
    const lista = mapa.get(`${p.emp}-${p.prop}-${p.ano}`); const base = { emp: p.emp, prop: p.prop, qtd: p.qtd, pastas: p.ano };
    if (!lista) { propSem++; continue; }
    const conds = uniq(lista.map(x => cond(x.p)));
    let c = conds[0], o = lista.length > 1 ? 'Mais de um SIM para a proposta' : '';
    if (conds.length > 1) { c = 'CONDIÇÃO DIVERGENTE'; propDiv++; o = 'Mais de um SIM com condições diferentes'; }
    wsP.addRow({ ...base, cli: uniq(lista.map(x => (x.nomcli || '').trim())).join(' | '),
      comp: uniq(lista.map(x => x.competencia)).join(' | '), cond: c, pl: lista.map(x => x.p).join(' | '), obs: o }).commit();
  }
  wsP.autoFilter = { from: 'A1', to: 'I1' }; wsP.commit();
  await wb.commit();
  console.log({ saida: path.resolve(SAIDA), arquivos: total, arquivosExcluidos: semSim, arquivosDivergentes: diverg, propostasNaPlanilha: ordem.length - propSem, propostasExcluidas: propSem, propostasDivergentes: propDiv });
  process.exit(0);
})().catch(e => { console.log('ERRO', e.message); process.exit(1); });
