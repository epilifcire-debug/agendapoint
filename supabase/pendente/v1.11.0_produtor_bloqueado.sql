-- Agenda Point v1.11.0 — SQL pendente (rodar no SQL Editor do Supabase).
-- Só ajusta a regra; não apaga nem altera dados.
-- Produtor (admin_producer) bloqueado pelo Master deixa de ver e editar
-- os artistas e shows na hora, mesmo com a sessão ainda aberta.
CREATE OR REPLACE FUNCTION private.produces_artist(_artist_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.managed_artists a
    JOIN public.user_roles r ON r.user_id = a.producer_id
    WHERE a.id = _artist_id
      AND a.producer_id = (SELECT auth.uid())
      AND r.role::text = 'admin_producer'
  )
  AND NOT EXISTS (
    SELECT 1 FROM auth.users u
    WHERE u.id = (SELECT auth.uid())
      AND u.banned_until IS NOT NULL
      AND u.banned_until > now()
  );
$$;
REVOKE ALL ON FUNCTION private.produces_artist(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.produces_artist(uuid) TO authenticated, service_role;
