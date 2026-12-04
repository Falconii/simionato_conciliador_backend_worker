/* SIM segregado: 'S' = documento SIM separado (ação "Segregar Doc. SIM" das correções); não entra nos processamentos
   (Verificar Assinatura SIM, upload de documentos SIM, importador da análise IA). 'N' = normal.
   Rodar uma vez em cada banco (local e Railway). Seguro rodar de novo. */
ALTER TABLE public.sim_historicos ADD COLUMN IF NOT EXISTS segregado char(1) NOT NULL DEFAULT 'N';
