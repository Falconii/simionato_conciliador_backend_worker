/* DATA atividade do auditor nas correções (consulta/relatório).
   Junta, por evento, o que cada auditor fez: abrir, mensagens, ações (criadas e executadas), encerrar e reabrir.
   Envio para aceite e aceite não têm data própria no banco, por isso não entram. */
const db = require('../../shared/infra/database');

/* tipos de atividade: chave -> texto (a ordem é a das colunas do resumo) */
const TIPOS = {
	ABERTURA: 'Abriu Correção',
	MENSAGEM: 'Enviou Mensagem',
	ACAO_UPLOAD_CRIADA: 'Criou Ação De Upload',
	ACAO_EXCLUSAO_CRIADA: 'Criou Ação De Exclusão',
	ACAO_SEGREGACAO_CRIADA: 'Criou Ação De Segregação',
	ACAO_UPLOAD_EXECUTADA: 'Executou Upload',
	ACAO_EXCLUSAO_EXECUTADA: 'Executou Exclusão',
	ACAO_SEGREGACAO_EXECUTADA: 'Executou Segregação',
	ENCERRAMENTO: 'Encerrou Correção',
	REABERTURA: 'Reabriu Correção',
};
exports.TIPOS = TIPOS;

/* grupo (usuarios.grupo) do usuário logado; 0 se não achar */
exports.getGrupoUsuario = async function(id_empresa, id_usuario){
	const r = await db.oneOrNone(`select grupo from usuarios where id_empresa = $1 and id = $2`, [id_empresa, id_usuario]);
	return Number(r?.grupo ?? 0);
};

/* usuários que participam de alguma correção (solicitante, executor ou autor de mensagem/ação).
   grupo <> 0: só os usuários desse grupo */
exports.getAuditores = function(id_empresa, grupo = 0){
	return db.manyOrNone(`select u.id, u.razao as nome
			from usuarios u
			where u.id_empresa = $1 and ($2::int = 0 or u.grupo = $2::int) and u.id in (
				select id_sol  from cab_correcoes  where id_empresa = $1
				union select id_exec from cab_correcoes  where id_empresa = $1 and id_exec is not null
				union select id_auditor from det_correcoes where id_empresa = $1
				union select id_auditor from acoes_correcoes where id_empresa = $1)
			order by u.razao`, [id_empresa, grupo]);
};

const SQL_EVENTOS = `
	with ev as (
		select 'ABERTURA' as tipo, c.id_sol as auditor, c.cadastr::timestamp as ts, c.id as cab, c.tarefa as detalhe
		  from cab_correcoes c where c.id_empresa = $1
		union all
		select case when d.mensagem like 'Correção reaberta por%' then 'REABERTURA' else 'MENSAGEM' end,
		       d.id_auditor, d.data, d.id_cab, left(d.mensagem, 300)
		  from det_correcoes d where d.id_empresa = $1
		union all
		select case a.flag_acao when '1' then 'ACAO_UPLOAD_CRIADA' when '3' then 'ACAO_SEGREGACAO_CRIADA' else 'ACAO_EXCLUSAO_CRIADA' end,
		       a.id_auditor, a.inicio, a.id_cab_correcoes, a.descricao
		  from acoes_correcoes a where a.id_empresa = $1
		union all
		select case a.flag_acao when '1' then 'ACAO_UPLOAD_EXECUTADA' when '3' then 'ACAO_SEGREGACAO_EXECUTADA' else 'ACAO_EXCLUSAO_EXECUTADA' end,
		       a.user_update, a.final, a.id_cab_correcoes, a.descricao
		  from acoes_correcoes a where a.id_empresa = $1 and a.status = '2' and a.final is not null
		union all
		select 'ENCERRAMENTO', c.id_sol, (c.dt_encerramento at time zone 'America/Sao_Paulo'), c.id, c.tarefa
		  from cab_correcoes c where c.id_empresa = $1 and c.status = '9' and c.dt_encerramento is not null
	)
	select ev.tipo, ev.auditor as id_auditor, u.razao as auditor_nome,
	       to_char(ev.ts, 'DD/MM/YYYY HH24:MI:SS') as data_hora,
	       ev.cab as id_correcao, c.status as status, c.origem as origem, c.id_origem as id_origem,
	       coalesce(sim.nomcli, '') as cliente, coalesce(ev.detalhe, '') as detalhe,
	       case when ev.auditor = c.id_sol then 'Solicitante' when ev.auditor = c.id_exec then 'Executor' else '' end as papel
	  from ev
	  inner join cab_correcoes c on c.id_empresa = $1 and c.id = ev.cab
	  inner join usuarios u on u.id_empresa = $1 and u.id = ev.auditor
	  left join sim_historicos sim on sim.id_empresa = c.id_empresa and sim.id = c.id_origem and c.origem = 'SIM'
	 where ev.ts >= $3::date and ev.ts < ($4::date + 1)
	   and ($2::int = 0 or ev.auditor = $2::int)
	   and ($5::int = 0 or u.grupo = $5::int)
	 order by ev.ts, ev.cab `;

/* data em DD/MM/AAAA (filtro salvo) ou AAAA-MM-DD -> AAAA-MM-DD; '' se inválida */
exports.dataParaIso = function(valor){
	const s = String(valor ?? '').trim();
	const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
	const iso = br ? `${br[3]}-${br[2]}-${br[1]}` : s;
	if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
	const d = new Date(`${iso}T00:00:00Z`);
	return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? '' : iso;
};

/* consulta das atividades do período (inclusive), da mais antiga para a mais nova.
   p = { id_empresa, id_auditor (0 = todos), data_ini, data_fim (DD/MM/AAAA ou AAAA-MM-DD), grupo (0 = sem restrição),
         pagina (0 = tudo), tamPagina, contador ('S' = só { total }) } */
exports.consultar = async function(p){
	const ini = exports.dataParaIso(p.data_ini);
	const fim = exports.dataParaIso(p.data_fim);
	if (!ini || !fim) {
		throw new Error('Período inválido: informe data inicial e final.');
	}

	const eventos = await db.manyOrNone(SQL_EVENTOS, [p.id_empresa, Number(p.id_auditor) || 0, ini, fim, Number(p.grupo) || 0]);

	if (p.contador === 'S') {
		return { total: eventos.length };
	}

	const pagina = Number(p.pagina) || 0;
	const tam = Number(p.tamPagina) || 50;
	const fatia = pagina > 0 ? eventos.slice((pagina - 1) * tam, pagina * tam) : eventos;
	return fatia.map((e) => ({ ...e, atividade: TIPOS[e.tipo] }));
};
