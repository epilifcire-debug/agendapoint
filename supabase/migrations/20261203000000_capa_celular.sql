-- Capa separada para o celular (foto em pé). A capa atual (cover_path) fica
-- como a do computador. Idempotente.
ALTER TABLE public.managed_artists ADD COLUMN IF NOT EXISTS cover_mobile_path text;
