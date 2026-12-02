-- Tipos de conta a partir de 12/2026:
--  * admin_master   : Administrador Master — tudo, inclusive contas.
--  * admin_producer : Administrador Produtor — shows e galeria dos artistas que o
--                     Master liga a ele (managed_artists.producer_id).
--  * admin_point    : Administrador Point — vê todos os artistas e agendas, sem editar.
-- O antigo "admin" vira Produtor dos artistas que já cadastrou; a conta de Artista sai.
-- Idempotente: pode rodar de novo sem erro.

ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin_producer';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'admin_point';

ALTER TABLE public.managed_artists
  ADD COLUMN IF NOT EXISTS producer_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS managed_artists_producer_id_idx ON public.managed_artists (producer_id);

-- true quando quem está logado é produtor ativo deste artista.
-- Compara o papel como texto para funcionar na mesma transação do ADD VALUE.
CREATE OR REPLACE FUNCTION private.produces_artist(_artist_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.managed_artists a
    JOIN public.user_roles r ON r.user_id = a.producer_id
    WHERE a.id = _artist_id
      AND a.producer_id = (SELECT auth.uid())
      AND r.role::text = 'admin_producer'
  );
$$;
REVOKE ALL ON FUNCTION private.produces_artist(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.produces_artist(uuid) TO authenticated, service_role;

-- Artistas: o produtor só lê os dele.
DROP POLICY IF EXISTS "Producers can view their artists" ON public.managed_artists;
CREATE POLICY "Producers can view their artists"
ON public.managed_artists FOR SELECT TO authenticated
USING (private.produces_artist(id));

-- Shows: o produtor lê, cria, edita e exclui os shows dos artistas dele.
DROP POLICY IF EXISTS "Producers can view events" ON public.managed_artist_events;
CREATE POLICY "Producers can view events"
ON public.managed_artist_events FOR SELECT TO authenticated
USING (private.produces_artist(artist_id));
DROP POLICY IF EXISTS "Producers can create events" ON public.managed_artist_events;
CREATE POLICY "Producers can create events"
ON public.managed_artist_events FOR INSERT TO authenticated
WITH CHECK (private.produces_artist(artist_id));
DROP POLICY IF EXISTS "Producers can update events" ON public.managed_artist_events;
CREATE POLICY "Producers can update events"
ON public.managed_artist_events FOR UPDATE TO authenticated
USING (private.produces_artist(artist_id))
WITH CHECK (private.produces_artist(artist_id));
DROP POLICY IF EXISTS "Producers can delete events" ON public.managed_artist_events;
CREATE POLICY "Producers can delete events"
ON public.managed_artist_events FOR DELETE TO authenticated
USING (private.produces_artist(artist_id));

-- Galeria: mesmo acesso dos shows.
DROP POLICY IF EXISTS "Producers can view media" ON public.managed_artist_media;
CREATE POLICY "Producers can view media"
ON public.managed_artist_media FOR SELECT TO authenticated
USING (private.produces_artist(artist_id));
DROP POLICY IF EXISTS "Producers can create media" ON public.managed_artist_media;
CREATE POLICY "Producers can create media"
ON public.managed_artist_media FOR INSERT TO authenticated
WITH CHECK (private.produces_artist(artist_id));
DROP POLICY IF EXISTS "Producers can update media" ON public.managed_artist_media;
CREATE POLICY "Producers can update media"
ON public.managed_artist_media FOR UPDATE TO authenticated
USING (private.produces_artist(artist_id))
WITH CHECK (private.produces_artist(artist_id));
DROP POLICY IF EXISTS "Producers can delete media" ON public.managed_artist_media;
CREATE POLICY "Producers can delete media"
ON public.managed_artist_media FOR DELETE TO authenticated
USING (private.produces_artist(artist_id));

-- Administrador Point: leitura de tudo.
CREATE OR REPLACE FUNCTION private.is_point_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = (SELECT auth.uid()) AND role::text = 'admin_point'
  );
$$;
REVOKE ALL ON FUNCTION private.is_point_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_point_admin() TO authenticated, service_role;

DROP POLICY IF EXISTS "Point admins can view artists" ON public.managed_artists;
CREATE POLICY "Point admins can view artists"
ON public.managed_artists FOR SELECT TO authenticated USING (private.is_point_admin());
DROP POLICY IF EXISTS "Point admins can view events" ON public.managed_artist_events;
CREATE POLICY "Point admins can view events"
ON public.managed_artist_events FOR SELECT TO authenticated USING (private.is_point_admin());
DROP POLICY IF EXISTS "Point admins can view media" ON public.managed_artist_media;
CREATE POLICY "Point admins can view media"
ON public.managed_artist_media FOR SELECT TO authenticated USING (private.is_point_admin());

-- Antigo "Administrador" vira Produtor dos artistas que ele cadastrou.
UPDATE public.managed_artists a
SET producer_id = a.owner_admin_id
WHERE a.producer_id IS NULL
  AND EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = a.owner_admin_id AND r.role::text = 'admin')
  AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = a.owner_admin_id AND r.role::text = 'admin_master');
INSERT INTO public.user_roles (user_id, role)
SELECT r.user_id, 'admin_producer'::text::public.app_role
FROM public.user_roles r
WHERE r.role::text = 'admin'
  AND NOT EXISTS (SELECT 1 FROM public.user_roles m WHERE m.user_id = r.user_id AND m.role::text IN ('admin_master', 'admin_producer'));
DELETE FROM public.user_roles r
WHERE r.role::text = 'admin'
  AND NOT EXISTS (SELECT 1 FROM public.user_roles m WHERE m.user_id = r.user_id AND m.role::text = 'admin_master');
