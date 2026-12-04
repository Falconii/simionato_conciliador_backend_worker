/* ROUTE sim_historicos */
const db = require('../../shared/infra/database');
const express = require('express');
const router = express.Router(); 
const { autenticarToken} = require('../../shared/middleware/autenticartoken');
const sim_historicoSrv = require('../../shared/service/sim_historicoService');
const sim_historicoData = require('../../shared/data/sim_historicoData');
const atividadeAuditorData = require('../../shared/data/atividadeAuditorData');
router.use(autenticarToken); 
/* ROTA GETONE sim_historico */
router.get("/:id_empresa/:id",async function(req, res) {
try 
	{
		const lsLista = await sim_historicoSrv.getSim_Historico(req.params.id_empresa,req.params.id);
		if (lsLista == null) 
		{
			res.status(409).json({ message: 'Sim_Historico Não Encontrada.' });
		}
	else
		{
			res.status(200).json(lsLista);
		}
	}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'sim_historico', message: err.message });
		}
	}
})
/* ROTA GETALL sim_historico */
router.get("/",async function(req, res) {
try 
	{
		const lsLista = await sim_historicoSrv.getSim_Historicos();
		if (lsLista.length == 0) 
		{
			res.status(409).json({ message: 'Nehuma Informação Para Esta Consulta.'} );
		}
	else
		{
			res.status(200).json(lsLista);
		}
	}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'sim_historico', message: err.message });
		}
	}
})
/* ROTA INSERT sim_historico */
router.post("/",async function(req, res) {
try 
	{
		const sim_historico = req.body;
		const registro = await sim_historicoSrv.insertSim_Historico(sim_historico);
		if (registro == null)
		{
			res.status(409).json({ message: 'Sim_Historico Cadastrado!' });
		}
		else
		{
			res.status(200).json(registro);
		}
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Sim_Historico', message: err.message });
		}
	}
})
/* ROTA UPDATE sim_historico */
router.put("/",async function(req, res) {
try 
	{
		const sim_historico = req.body;
		const registro = await sim_historicoSrv.updateSim_Historico(sim_historico);
		if (registro == null)
		{
			res.status(409).json({ message: 'Sim_Historico Alterado Com Sucesso!' });
		}
		else
		{
			res.status(200).json(registro);
		}
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Sim_Historico', message: err.message });
		}
	}
})
/* ROTA DELETE sim_historico */
router.delete("/:id_empresa/:id",async function(req, res) {
try 
	{
		await sim_historicoSrv.deleteSim_Historico(req.params.id_empresa,req.params.id);
		res.status(200).json({ message: 'Sim_Historico Excluído Com Sucesso!' });
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Sim_Historico', message: err.message });
		}
	}
})
/* ROTA CONSULTA POST sim_historicos */
router.post("/sim_historicos",async function(req, res) {
/*
	{
	  "id_empresa":0,  
	  id: "",
      codemp: "",
      numpro: "",
      cod_cli_sim: "",
      datini: "",
      id_contrato: "",
      acordo: "",
      status_conciliador: '',
      status_arquivos: '',
      status_assinatura: 'F',
      obs_assinatura:'SEM FILTRO',
      cond_pagto:'-1',
      id_aguardando_resposta:0,
      flag_acao:'',
      assinatura_correcao:'',
      modoas:'',
      descrpasso:'',
      pagina: 0 ,
      tamPagina: 50 ,
      contador:'N' ,
      orderby: '000001' ,
      sharp: false
	}
*/
try 
	{
		console.log("estou aqui");
		const params = req.body;
		const lsRegistros = await sim_historicoSrv.getSim_Historicos(params);
		if (lsRegistros.length == 0)
		{
			res.status(409).json({ message: 'Sim_Historico Nenhum Registro Encontrado!' });
		}
		else
		{
			res.status(200).json(lsRegistros);
		}
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Sim_Historico', message: err.message });
		}
	}
})

/* ROTA CANCELAR SEGREGAÇÃO (desfazer_segregacao): o SIM segregado ('S', ação Segregar Doc. SIM das correções) volta a ser normal ('N') e
   volta para os processamentos. Só usuário fora do grupo CLIENTE (código 1). Corpo: { "id": 1 } */
router.post("/desfazer_segregacao",async function(req, res) {
try
	{
		const id = Number(req.body?.id);
		if (!Number.isInteger(id) || id <= 0) {
			return res.status(400).json({ message: 'Informe O Id Do SIM.' });
		}
		const grupo = await atividadeAuditorData.getGrupoUsuario(req.id_empresa, req.id_usuario);
		if (grupo === 1) {
			return res.status(403).json({ message: 'Usuário Do Grupo CLIENTE Não Pode Cancelar A Segregação.' });
		}
		const atual = await sim_historicoSrv.getSim_Historico(req.id_empresa, id);
		if (!atual) {
			return res.status(404).json({ message: 'SIM Não Encontrado.' });
		}
		if (String(atual.segregado) !== 'S') {
			return res.status(400).json({ message: 'Este SIM Não Está Segregado.' });
		}
		const r = await sim_historicoData.setSegregado(req.id_empresa, id, 'N', req.id_usuario);
		res.status(200).json({ message: 'Segregação Cancelada Com Sucesso!', id: r.id, segregado: r.segregado });
	}
catch (err)
	{
		res.status(500).json({ erro: 'BAK-END', tabela: 'Sim_Historico', message: err.message });
	}
})

module.exports = router;
