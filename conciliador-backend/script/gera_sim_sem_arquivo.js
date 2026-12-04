/* Lista os SIMs do filtro padrão (Aprovada + Ação Pontual) cuja empresa/proposta não tem nenhum arquivo nas pastas
   "D:\Anexo ASF Fernanda - AAAA". Somente leitura (banco LOCAL). Uso: node script/gera_sim_sem_arquivo.js [saida.xlsx] */
process.chdir(__dirname + '/..');
process.env.DATABASE_URL = require('../../shared/conexoes_local.json').database_url;
const fs = require('fs');
const ExcelJS = require('exceljs');
const db = require('../../shared/infra/database');
const SAIDA = process.argv[2] || 'C:/Repositorios/Simionato/Conciliador/SIMs_Sem_Arquivo_ASF.xlsx';
(async () => {
  const tem = new Set();
  for (let ano = 2019; ano <= 2024; ano++) for (const f of fs.readdirSync(`D:/Anexo ASF Fernanda - ${ano}`)) {
    const m = /^(\d+)-(\d+)-/.exec(f); if (m) tem.add(`${Number(m[1])}-${Number(m[2])}-${ano}`);
  }
  const rows = await db.manyOrNone(`select id, codemp, numpro, nomcli, to_char(datini,'MM/YYYY') comp, to_char(datini,'YYYY') ano,
      possuipagtoliberado p, segregado from sim_historicos
      where trim(descrpasso)='Aprovada' and trim(modoas)='Ação Pontual' order by codemp, numpro, id`);
  const sem = rows.filter(r => !tem.has(`${r.codemp}-${r.numpro}-${r.ano}`));
  const porAno = {}, porEmp = {}; let seg = 0;
  for (const r of sem) { porAno[r.ano] = (porAno[r.ano] || 0) + 1; porEmp[r.codemp] = (porEmp[r.codemp] || 0) + 1; if (r.segregado === 'S') seg++; }
  const wb = new ExcelJS.Workbook(); const ws = wb.addWorksheet('SIMs sem arquivo');
  ws.columns = [{ header: 'Id SIM', key: 'id', width: 10 }, { header: 'Empresa', key: 'codemp', width: 10 }, { header: 'Proposta', key: 'numpro', width: 10 },
    { header: 'Cliente', key: 'nomcli', width: 45 }, { header: 'Competência (Início)', key: 'comp', width: 20 },
    { header: 'Condição de Pagamento', key: 'cond', width: 24 }, { header: 'Segregado', key: 'seg', width: 11 }];
  for (const r of sem) ws.addRow({ ...r, nomcli: (r.nomcli || '').trim(), cond: r.p > 0 ? 'Depósito em conta' : 'Abatimento', seg: r.segregado });
  ws.views = [{ state: 'frozen', ySplit: 1 }]; ws.autoFilter = 'A1:G1';
  await wb.xlsx.writeFile(SAIDA);
  console.log({ simsNoFiltro: rows.length, semArquivo: sem.length, segregadosEntreEles: seg, porAnoDoSim: porAno,
    empresasTop: Object.entries(porEmp).sort((a, b) => b[1] - a[1]).slice(0, 8) });
  process.exit(0);
})().catch(e => { console.log('ERRO', e.message); process.exit(1); });
