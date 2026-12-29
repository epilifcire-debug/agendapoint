-- Agenda Point do Ingresso — banco próprio no Postgres da Shard (schema próprio).
-- Roda sozinho a cada início do app e no importador; pode rodar de novo sem erro.
-- Substitui o Supabase: as contas ficam em "usuarios"/"sessoes" e os arquivos em "arquivos".
-- O search_path da conexão aponta para o schema do app (DB_SCHEMA, padrão agendapoint).


-- ===== Contas e sessões (antes: Supabase Auth) =====
CREATE TABLE IF NOT EXISTS usuarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  encrypted_password text,
  user_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  app_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  banned_until timestamptz,
  email_confirmed_at timestamptz,
  last_sign_in_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS usuarios_email_key ON usuarios (lower(email));

CREATE TABLE IF NOT EXISTS sessoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessoes_user_id_idx ON sessoes (user_id);
-- Duas etapas: sessão de admin cobrado só vale se nasceu com o código do autenticador (tabelas do cadastro: src/server/duasEtapas.server.ts).
ALTER TABLE sessoes ADD COLUMN IF NOT EXISTS duas_etapas boolean NOT NULL DEFAULT false;

-- ===== Arquivos (antes: bucket "avatars" do Supabase Storage) =====
CREATE TABLE IF NOT EXISTS arquivos (
  bucket text NOT NULL,
  path text NOT NULL,
  content_type text NOT NULL DEFAULT 'application/octet-stream',
  size integer NOT NULL DEFAULT 0,
  data bytea NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (bucket, path)
);

-- ===== Funções de apoio =====
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ===== Tabelas do app (mesmas colunas do Supabase) =====
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  artist_name text NOT NULL DEFAULT '',
  handle text UNIQUE,
  bio text,
  avatar_url text,
  whatsapp text,
  contact_email text,
  instagram text,
  youtube text,
  spotify text,
  tiktok text,
  soundcloud text,
  twitter text,
  city text,
  genre text,
  phone text,
  show_whatsapp boolean NOT NULL DEFAULT false,
  cover_url text,
  cover_fit text NOT NULL DEFAULT 'cover',
  cover_zoom integer NOT NULL DEFAULT 100,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin', 'artist', 'admin_master', 'admin_producer', 'admin_point')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE TABLE IF NOT EXISTS app_user_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  connector_id text NOT NULL,
  connection_key_ciphertext text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, connector_id)
);

CREATE TABLE IF NOT EXISTS google_calendar_consents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  consented_at timestamptz NOT NULL DEFAULT now(),
  purpose text NOT NULL,
  action text NOT NULL,
  policy_version text NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS google_calendar_consents_user_idx ON google_calendar_consents (user_id, consented_at DESC);

CREATE TABLE IF NOT EXISTS admin_agenda_access (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  viewer_user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT admin_agenda_access_unique UNIQUE (owner_user_id, viewer_user_id),
  CONSTRAINT admin_agenda_access_not_self CHECK (owner_user_id <> viewer_user_id)
);

CREATE TABLE IF NOT EXISTS agenda_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  admin_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  month smallint NOT NULL,
  year smallint NOT NULL,
  artist_ids uuid[] NOT NULL DEFAULT '{}',
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS managed_artists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_admin_id uuid NOT NULL,
  producer_id uuid REFERENCES usuarios(id) ON DELETE SET NULL,
  legacy_auth_user_id uuid UNIQUE,
  artist_name text NOT NULL,
  slug text NOT NULL UNIQUE,
  bio text,
  genre text,
  city text,
  state text,
  phone text,
  whatsapp text,
  contact_email text,
  show_booking_contact boolean NOT NULL DEFAULT true,
  instagram text,
  spotify text,
  youtube text,
  tiktok text,
  sua_musica text,
  twitter text,
  soundcloud text,
  other_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  avatar_path text,
  cover_path text,
  cover_mobile_path text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'hidden', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS managed_artists_producer_id_idx ON managed_artists (producer_id);
CREATE INDEX IF NOT EXISTS managed_artists_owner_idx ON managed_artists (owner_admin_id);

CREATE TABLE IF NOT EXISTS managed_artist_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES managed_artists(id) ON DELETE CASCADE,
  owner_admin_id uuid NOT NULL,
  title text NOT NULL,
  slug text NOT NULL,
  banner_path text,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  venue text,
  city text,
  state text,
  address text,
  maps_url text,
  ticket_url text,
  description text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  is_published boolean NOT NULL DEFAULT false,
  google_event_id text,
  created_by uuid REFERENCES usuarios(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (artist_id, slug)
);
CREATE INDEX IF NOT EXISTS managed_artist_events_starts_idx ON managed_artist_events (starts_at);
CREATE INDEX IF NOT EXISTS managed_artist_events_created_idx ON managed_artist_events (created_at);

CREATE TABLE IF NOT EXISTS managed_artist_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES managed_artists(id) ON DELETE CASCADE,
  owner_admin_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'image' CHECK (kind IN ('image', 'video')),
  storage_path text,
  external_url text,
  caption text,
  position integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (storage_path IS NOT NULL OR external_url IS NOT NULL)
);

-- Recuperar a senha por código (6 números, só o HMAC fica aqui) e limites de tentativas (login, código).
CREATE TABLE IF NOT EXISTS codigos_senha (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  codigo_hash text NOT NULL,
  expira_em timestamptz NOT NULL,
  tentativas integer NOT NULL DEFAULT 0,
  usado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS codigos_senha_user_idx ON codigos_senha (user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS limites (
  chave text PRIMARY KEY,
  n integer NOT NULL DEFAULT 0,
  inicio timestamptz NOT NULL DEFAULT now()
);

-- Configurações do app que o Master muda em Configurações (ex.: e-mail de contato das páginas públicas).
CREATE TABLE IF NOT EXISTS configuracoes (
  chave text PRIMARY KEY,
  valor text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
-- valor inicial (o de antes da v3.3.0); o Master troca em Configurações
INSERT INTO configuracoes (chave, valor) VALUES ('contato_email', 'caixaspoint@gmail.com') ON CONFLICT (chave) DO NOTHING;

-- Show e galeria herdam o dono do artista (igual ao gatilho do Supabase).
CREATE OR REPLACE FUNCTION sync_managed_artist_child_owner()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE resolved_owner uuid;
BEGIN
  SELECT owner_admin_id INTO resolved_owner FROM managed_artists WHERE id = NEW.artist_id;
  IF resolved_owner IS NULL THEN RAISE EXCEPTION 'Artista inválido'; END IF;
  NEW.owner_admin_id := resolved_owner;
  RETURN NEW;
END;
$$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['usuarios', 'profiles', 'app_user_connections', 'admin_agenda_access', 'managed_artists', 'managed_artist_events', 'arquivos'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = t || '_updated_at' AND tgrelid = to_regclass(t)) THEN
      EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t || '_updated_at', t);
    END IF;
  END LOOP;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'sync_managed_event_owner' AND tgrelid = to_regclass('managed_artist_events')) THEN
    CREATE TRIGGER sync_managed_event_owner BEFORE INSERT OR UPDATE OF artist_id, owner_admin_id ON managed_artist_events
      FOR EACH ROW EXECUTE FUNCTION sync_managed_artist_child_owner();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'sync_managed_media_owner' AND tgrelid = to_regclass('managed_artist_media')) THEN
    CREATE TRIGGER sync_managed_media_owner BEFORE INSERT OR UPDATE OF artist_id, owner_admin_id ON managed_artist_media
      FOR EACH ROW EXECUTE FUNCTION sync_managed_artist_child_owner();
  END IF;
END $$;
