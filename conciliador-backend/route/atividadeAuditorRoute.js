/* ROUTE atividade do auditor nas correções (consulta).
   O relatório (Excel / e-mail) não passa por aqui: sai pelo worker, tarefa atividade_correcao01 */
const express = require('express');
const router = express.Router();
const { autenticarToken } = require('../../shared/middleware/autenticartoken');
const atividadeData = require('../../shared/data/atividadeAuditorData');
const response = require('../../shared/util/respostaPadrao.js');

router.use(autenticarToken);

/* grupo CLIENTE (código 1): quem é desse grupo só enxerga os auditores do próprio grupo; os demais grupos não têm filtro.
   Devolve o grupo a restringir (0 = sem restrição) */
const GRUPO_CLIENTE = 1;
async function grupoRestrito(req) {
	const grupo = await atividadeData.getGrupoUsuario(req.id_empresa, req.id_usuario);
	return grupo === GRUPO_CLIENTE ? GRUPO_CLIENTE : 0;
}

function erro(res, err) {
	if (err.name == 'MyExceptionDB') {
		res.status(409).json(err);
	} else {
		res.status(500).json({ erro: 'BAK-END', tabela: 'atividade-auditor', message: err.message });
	}
}

/* auditores que participam de alguma correção (para o filtro) */
router.get('/auditores', async function (req, res) {
	try {
		res.status(200).json(await atividadeData.getAuditores(req.id_empresa, await grupoRestrito(req)));
	} catch (err) {
		erro(res, err);
	}
});

/* consulta. Corpo: { id_auditor, data_ini, data_fim (DD/MM/AAAA ou AAAA-MM-DD), pagina, tamPagina, contador }
   Resposta: lista das atividades (da página) ou { total } quando contador = 'S' */
router.post('/consulta', async function (req, res) {
	try {
		const b = req.body ?? {};
		const id_auditor = Number(b.id_auditor ?? 0);
		const invalidos = [];
		if (!Number.isInteger(id_auditor) || id_auditor < 0) invalidos.push('id_auditor');
		const ini = atividadeData.dataParaIso(b.data_ini);
		const fim = atividadeData.dataParaIso(b.data_fim);
		if (!ini) invalidos.push('data_ini');
		if (!fim) invalidos.push('data_fim');
		if (ini && fim && ini > fim) invalidos.push('data_ini maior que data_fim');
		if (invalidos.length > 0) {
			return response.validationError(res, invalidos);
		}

		const r = await atividadeData.consultar({
			id_empresa: req.id_empresa,
			id_auditor,
			data_ini: ini,
			data_fim: fim,
			grupo: await grupoRestrito(req),
			pagina: b.pagina,
			tamPagina: b.tamPagina,
			contador: b.contador,
		});
		res.status(200).json(r);
	} catch (err) {
		erro(res, err);
	}
});

module.exports = router;
