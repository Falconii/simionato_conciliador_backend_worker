const acaoCorrecaoSrv = require('../service/acaoCorrecaoService');
const cabCorrecaoSrv = require('../service/cabCorrecaoService');
const erroDB = require('../util/userfunctiondb');
const shared = require('../util/shared');
/* REGRA DE NEGOCIO acao_correcao */
/* Ações só têm CRUD com a correção em andamento ('2'), aceita aguardando ação ('3') ou aguardando verificação ('4') */
async function validaSituacaoCorrecao(operacao, id_empresa, id_cab_correcoes) {
	const cab = await cabCorrecaoSrv.getCabCorrecao(id_empresa, id_cab_correcoes);
	if (cab == null) {
		throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"${operacao}" Correção Não Existe Na Base De Dados.!` }]);
	}
	if (cab.status != '2' && cab.status != '3' && cab.status != '4') {
		throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"${operacao}" Só Permitida Com A Correção Em Andamento, Aceita (Aguardando Ação) Ou Aguardando Verificação.!` }]);
	}
	return cab;
}

/* o executor da ação não é escolhido: Upload De Arquivos ('1') = executor da correção;
   Exclusão De Arquivos ('2') e Segregar Doc. SIM ('3') = solicitante da correção */
function aplicaExecutor(acao, cab) {
	if (String(acao.flag_acao) === '1') {
		acao.id_exec = cab.id_exec;
	} else if (String(acao.flag_acao) === '2' || String(acao.flag_acao) === '3') {
		acao.id_exec = cab.id_sol;
	}
}

/* Segregar Doc. SIM ('3'): só vale para correção de um SIM e não pode haver outra segregação pendente na mesma correção */
async function validaSegregacao(operacao, acao, cab, id_ignorar) {
	if (String(acao.flag_acao) !== '3') return;
	if (String(cab.origem ?? '').trim().toUpperCase() !== 'SIM') {
		throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"${operacao}" Segregar Doc. SIM Só Vale Para Correção De SIM.!` }]);
	}
	if (String(acao.status ?? '1') === '1') {
		const pendentes = await acaoCorrecaoSrv.getAcoesCorrecoes({ id_empresa: acao.id_empresa, id_cab_correcoes: acao.id_cab_correcoes, flag_acao: '3', status: '1' }).catch(() => []);
		if ((pendentes || []).some((p) => Number(p.id) !== Number(id_ignorar ?? 0))) {
			throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"${operacao}" Já Existe Uma Ação Segregar Doc. SIM Pendente Nesta Correção.!` }]);
		}
	}
}


exports.acaoCorrecao_Inclusao = async function(acao) {
	try {
		const obj = await acaoCorrecaoSrv.getAcaoCorrecao(acao.id_empresa,acao.id);
		if (obj != null) {
		   throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"INCLUSÃO" Registro Já Existe Na Base De Dados.!` }]);
		}
		const cab = await validaSituacaoCorrecao('INCLUSÃO', acao.id_empresa, acao.id_cab_correcoes);
		await validaSegregacao('INCLUSÃO', acao, cab, 0);
		aplicaExecutor(acao, cab);
	} catch (err) {
		throw err;
	}


	return;
}

exports.acaoCorrecao_Alteracao = async function(acao) {
	try {
		const obj = await acaoCorrecaoSrv.getAcaoCorrecao(acao.id_empresa,acao.id);
		if (obj == null) {
		   throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"ALTERAÇÃO" Registro Não Existe Na Base De Dados.!` }]);
		}
		const cab = await validaSituacaoCorrecao('ALTERAÇÃO', obj.id_empresa, obj.id_cab_correcoes);
		/* a segregação só é concluída pelo executor ao executar a ação (é isso que marca o SIM como segregado) */
		if (String(obj.flag_acao) === '3' && String(obj.status) === '1' && String(acao.status) === '2') {
			throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"ALTERAÇÃO" A Segregação Só É Concluída Pelo Executor Ao Executar A Ação.!` }]);
		}
		await validaSegregacao('ALTERAÇÃO', { ...acao, id_empresa: obj.id_empresa, id_cab_correcoes: obj.id_cab_correcoes }, cab, obj.id);
		aplicaExecutor(acao, cab);
	} catch (err) {
		throw err;
	}


	return;
}

exports.acaoCorrecao_Exclusao = async function(id_empresa,id) {
	try {
		const obj = await acaoCorrecaoSrv.getAcaoCorrecao(id_empresa,id);
		if (obj == null) {
		   throw new erroDB.UserException('Regra de negócio', [{ tabela: 'ACAO_CORRECAO', message: `"EXCLUSÃO" Registro Não Existe Na Base De Dados.!` }]);
		}
		await validaSituacaoCorrecao('EXCLUSÃO', obj.id_empresa, obj.id_cab_correcoes);
	} catch (err) {
		throw err;
	}


	return;
}
