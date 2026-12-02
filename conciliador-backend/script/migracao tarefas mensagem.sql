/* Mensagem da tarefa (relatórios): motivo do erro ou "Consulta sem resultados".
   Rodar uma vez em cada banco (local e Railway). Seguro rodar de novo. */
ALTER TABLE public.tarefas ADD COLUMN IF NOT EXISTS mensagem varchar(500) NOT NULL DEFAULT '';
