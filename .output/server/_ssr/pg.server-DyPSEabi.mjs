import { n as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import { t as src_default } from "../_libs/postgres.mjs";
// node_modules/.nitro/vite/services/ssr/assets/pg.server-DyPSEabi.js
var pg_server_DyPSEabi_exports = /* @__PURE__ */ __exportAll({ n: () => pg_server_exports });
var schema_default = "-- Agenda Point do Ingresso — banco próprio no Postgres da Shard (schema próprio).\n-- Roda sozinho a cada início do app e no importador; pode rodar de novo sem erro.\n-- Substitui o Supabase: as contas ficam em \"usuarios\"/\"sessoes\" e os arquivos em \"arquivos\".\n-- O search_path da conexão aponta para o schema do app (DB_SCHEMA, padrão agendapoint).\n\n\n-- ===== Contas e sessões (antes: Supabase Auth) =====\nCREATE TABLE IF NOT EXISTS usuarios (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  email text NOT NULL,\n  encrypted_password text,\n  user_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,\n  app_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,\n  banned_until timestamptz,\n  email_confirmed_at timestamptz,\n  last_sign_in_at timestamptz,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE UNIQUE INDEX IF NOT EXISTS usuarios_email_key ON usuarios (lower(email));\n\nCREATE TABLE IF NOT EXISTS sessoes (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  token_hash text NOT NULL UNIQUE,\n  expires_at timestamptz NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  last_seen_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX IF NOT EXISTS sessoes_user_id_idx ON sessoes (user_id);\n-- Duas etapas: sessão de admin cobrado só vale se nasceu com o código do autenticador (tabelas do cadastro: src/server/duasEtapas.server.ts).\nALTER TABLE sessoes ADD COLUMN IF NOT EXISTS duas_etapas boolean NOT NULL DEFAULT false;\n\n-- ===== Arquivos (antes: bucket \"avatars\" do Supabase Storage) =====\nCREATE TABLE IF NOT EXISTS arquivos (\n  bucket text NOT NULL,\n  path text NOT NULL,\n  content_type text NOT NULL DEFAULT 'application/octet-stream',\n  size integer NOT NULL DEFAULT 0,\n  data bytea NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now(),\n  PRIMARY KEY (bucket, path)\n);\n\n-- ===== Funções de apoio =====\nCREATE OR REPLACE FUNCTION update_updated_at_column()\nRETURNS trigger LANGUAGE plpgsql AS $$\nBEGIN\n  NEW.updated_at = now();\n  RETURN NEW;\nEND;\n$$;\n\n-- ===== Tabelas do app (mesmas colunas do Supabase) =====\nCREATE TABLE IF NOT EXISTS profiles (\n  id uuid PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,\n  artist_name text NOT NULL DEFAULT '',\n  handle text UNIQUE,\n  bio text,\n  avatar_url text,\n  whatsapp text,\n  contact_email text,\n  instagram text,\n  youtube text,\n  spotify text,\n  tiktok text,\n  soundcloud text,\n  twitter text,\n  city text,\n  genre text,\n  phone text,\n  show_whatsapp boolean NOT NULL DEFAULT false,\n  cover_url text,\n  cover_fit text NOT NULL DEFAULT 'cover',\n  cover_zoom integer NOT NULL DEFAULT 100,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS user_roles (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  role text NOT NULL CHECK (role IN ('admin', 'artist', 'admin_master', 'admin_producer', 'admin_point')),\n  created_at timestamptz NOT NULL DEFAULT now(),\n  UNIQUE (user_id, role)\n);\n\nCREATE TABLE IF NOT EXISTS app_user_connections (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  connector_id text NOT NULL,\n  connection_key_ciphertext text NOT NULL,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now(),\n  UNIQUE (user_id, connector_id)\n);\n\nCREATE TABLE IF NOT EXISTS google_calendar_consents (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  consented_at timestamptz NOT NULL DEFAULT now(),\n  purpose text NOT NULL,\n  action text NOT NULL,\n  policy_version text NOT NULL DEFAULT ''\n);\nCREATE INDEX IF NOT EXISTS google_calendar_consents_user_idx ON google_calendar_consents (user_id, consented_at DESC);\n\nCREATE TABLE IF NOT EXISTS admin_agenda_access (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  owner_user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  viewer_user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now(),\n  CONSTRAINT admin_agenda_access_unique UNIQUE (owner_user_id, viewer_user_id),\n  CONSTRAINT admin_agenda_access_not_self CHECK (owner_user_id <> viewer_user_id)\n);\n\nCREATE TABLE IF NOT EXISTS agenda_shares (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  token text NOT NULL UNIQUE,\n  admin_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  month smallint NOT NULL,\n  year smallint NOT NULL,\n  artist_ids uuid[] NOT NULL DEFAULT '{}',\n  expires_at timestamptz,\n  revoked_at timestamptz,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\n\nCREATE TABLE IF NOT EXISTS managed_artists (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  owner_admin_id uuid NOT NULL,\n  producer_id uuid REFERENCES usuarios(id) ON DELETE SET NULL,\n  legacy_auth_user_id uuid UNIQUE,\n  artist_name text NOT NULL,\n  slug text NOT NULL UNIQUE,\n  bio text,\n  genre text,\n  city text,\n  state text,\n  phone text,\n  whatsapp text,\n  contact_email text,\n  show_booking_contact boolean NOT NULL DEFAULT true,\n  instagram text,\n  spotify text,\n  youtube text,\n  tiktok text,\n  sua_musica text,\n  twitter text,\n  soundcloud text,\n  other_links jsonb NOT NULL DEFAULT '[]'::jsonb,\n  avatar_path text,\n  cover_path text,\n  cover_mobile_path text,\n  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'hidden', 'archived')),\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX IF NOT EXISTS managed_artists_producer_id_idx ON managed_artists (producer_id);\nCREATE INDEX IF NOT EXISTS managed_artists_owner_idx ON managed_artists (owner_admin_id);\n\nCREATE TABLE IF NOT EXISTS managed_artist_events (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  artist_id uuid NOT NULL REFERENCES managed_artists(id) ON DELETE CASCADE,\n  owner_admin_id uuid NOT NULL,\n  title text NOT NULL,\n  slug text NOT NULL,\n  banner_path text,\n  starts_at timestamptz NOT NULL,\n  ends_at timestamptz,\n  venue text,\n  city text,\n  state text,\n  address text,\n  maps_url text,\n  ticket_url text,\n  description text,\n  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),\n  is_published boolean NOT NULL DEFAULT false,\n  google_event_id text,\n  created_by uuid REFERENCES usuarios(id) ON DELETE SET NULL,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  updated_at timestamptz NOT NULL DEFAULT now(),\n  UNIQUE (artist_id, slug)\n);\nCREATE INDEX IF NOT EXISTS managed_artist_events_starts_idx ON managed_artist_events (starts_at);\nCREATE INDEX IF NOT EXISTS managed_artist_events_created_idx ON managed_artist_events (created_at);\n\nCREATE TABLE IF NOT EXISTS managed_artist_media (\n  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),\n  artist_id uuid NOT NULL REFERENCES managed_artists(id) ON DELETE CASCADE,\n  owner_admin_id uuid NOT NULL,\n  kind text NOT NULL DEFAULT 'image' CHECK (kind IN ('image', 'video')),\n  storage_path text,\n  external_url text,\n  caption text,\n  position integer NOT NULL DEFAULT 0,\n  is_published boolean NOT NULL DEFAULT true,\n  created_at timestamptz NOT NULL DEFAULT now(),\n  CHECK (storage_path IS NOT NULL OR external_url IS NOT NULL)\n);\n\n-- Recuperar a senha por código (6 números, só o HMAC fica aqui) e limites de tentativas (login, código).\nCREATE TABLE IF NOT EXISTS codigos_senha (\n  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n  user_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,\n  codigo_hash text NOT NULL,\n  expira_em timestamptz NOT NULL,\n  tentativas integer NOT NULL DEFAULT 0,\n  usado boolean NOT NULL DEFAULT false,\n  created_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX IF NOT EXISTS codigos_senha_user_idx ON codigos_senha (user_id, created_at DESC);\nCREATE TABLE IF NOT EXISTS limites (\n  chave text PRIMARY KEY,\n  n integer NOT NULL DEFAULT 0,\n  inicio timestamptz NOT NULL DEFAULT now()\n);\n\n-- Configurações do app que o Master muda em Configurações (ex.: e-mail de contato das páginas públicas).\nCREATE TABLE IF NOT EXISTS configuracoes (\n  chave text PRIMARY KEY,\n  valor text,\n  updated_at timestamptz NOT NULL DEFAULT now()\n);\n-- valor inicial (o de antes da v3.3.0); o Master troca em Configurações\nINSERT INTO configuracoes (chave, valor) VALUES ('contato_email', 'caixaspoint@gmail.com') ON CONFLICT (chave) DO NOTHING;\n\n-- Show e galeria herdam o dono do artista (igual ao gatilho do Supabase).\nCREATE OR REPLACE FUNCTION sync_managed_artist_child_owner()\nRETURNS trigger LANGUAGE plpgsql AS $$\nDECLARE resolved_owner uuid;\nBEGIN\n  SELECT owner_admin_id INTO resolved_owner FROM managed_artists WHERE id = NEW.artist_id;\n  IF resolved_owner IS NULL THEN RAISE EXCEPTION 'Artista inválido'; END IF;\n  NEW.owner_admin_id := resolved_owner;\n  RETURN NEW;\nEND;\n$$;\n\nDO $$\nDECLARE t text;\nBEGIN\n  FOREACH t IN ARRAY ARRAY['usuarios', 'profiles', 'app_user_connections', 'admin_agenda_access', 'managed_artists', 'managed_artist_events', 'arquivos'] LOOP\n    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = t || '_updated_at' AND tgrelid = to_regclass(t)) THEN\n      EXECUTE format('CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()', t || '_updated_at', t);\n    END IF;\n  END LOOP;\n  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'sync_managed_event_owner' AND tgrelid = to_regclass('managed_artist_events')) THEN\n    CREATE TRIGGER sync_managed_event_owner BEFORE INSERT OR UPDATE OF artist_id, owner_admin_id ON managed_artist_events\n      FOR EACH ROW EXECUTE FUNCTION sync_managed_artist_child_owner();\n  END IF;\n  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'sync_managed_media_owner' AND tgrelid = to_regclass('managed_artist_media')) THEN\n    CREATE TRIGGER sync_managed_media_owner BEFORE INSERT OR UPDATE OF artist_id, owner_admin_id ON managed_artist_media\n      FOR EACH ROW EXECUTE FUNCTION sync_managed_artist_child_owner();\n  END IF;\nEND $$;\n";
/**
* Conexão com o Postgres da Shard (banco efcsys), no schema próprio do app.
* Substitui o Supabase: tudo passa por aqui, só no servidor.
*/
var pg_server_exports = /* @__PURE__ */ __exportAll$1({ getSql: () => getSql });
var sql;
var ready;
function dbSchema() {
	return (process.env.DB_SCHEMA || "agendapoint").replace(/[^a-z0-9_]/gi, "").toLowerCase() || "agendapoint";
}
/** Datas com fuso viram texto ISO, como o Supabase devolvia. */
var isoTimestamp = (value) => {
	const d = new Date(value.includes("T") ? value : value.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00"));
	return Number.isNaN(d.getTime()) ? value : d.toISOString();
};
function connect() {
	const url = process.env.DATABASE_URL;
	if (!url) throw new Error("Falta a variável DATABASE_URL (banco efcsys da Shard).");
	const schema = dbSchema();
	const u = new URL(url);
	const wantsSsl = [
		"true",
		"require",
		"1"
	].includes(u.searchParams.get("ssl") ?? u.searchParams.get("sslmode") ?? "") || process.env.DATABASE_SSL === "true";
	u.searchParams.delete("ssl");
	u.searchParams.delete("sslmode");
	return src_default(u.toString(), {
		ssl: wantsSsl ? { rejectUnauthorized: false } : false,
		max: Number(process.env.DB_POOL_MAX || 5),
		idle_timeout: 30,
		connect_timeout: 15,
		prepare: false,
		onnotice: () => void 0,
		connection: {
			search_path: `${schema},public`,
			TimeZone: "UTC",
			application_name: "agendapoint"
		},
		types: {
			timestamptz: {
				to: 1184,
				from: [1184, 1114],
				serialize: (v) => v instanceof Date ? v.toISOString() : String(v),
				parse: isoTimestamp
			},
			date: {
				to: 1082,
				from: [1082],
				serialize: (v) => String(v),
				parse: (v) => v
			}
		}
	});
}
var limpeza;
/** Prazo dos dados (docs/dados.md): códigos de senha, sessões e limites vencidos saem uma vez por dia. */
function limpezaDiaria(s) {
	if (limpeza) return;
	const roda = async () => {
		try {
			const [c] = await s`WITH x AS (DELETE FROM codigos_senha WHERE expira_em < now() - interval '1 day' RETURNING 1) SELECT count(*)::int AS n FROM x`;
			const [se] = await s`WITH x AS (DELETE FROM sessoes WHERE expires_at < now() RETURNING 1) SELECT count(*)::int AS n FROM x`;
			await s`DELETE FROM limites WHERE inicio < now() - interval '1 day'`;
			console.log("[agendapoint] limpeza_diaria", {
				codigos: c?.n ?? 0,
				sessoes: se?.n ?? 0
			});
		} catch (e) {
			console.error("[agendapoint] limpeza_diaria falhou:", e instanceof Error ? e.message : e);
		}
	};
	setTimeout(roda, 6e4).unref();
	limpeza = setInterval(roda, 864e5);
	limpeza.unref();
}
/** Conexão pronta, com as tabelas criadas (roda o schema uma vez por processo). */
async function getSql() {
	if (!sql) sql = connect();
	if (!ready) {
		const s = sql;
		ready = (async () => {
			await s.unsafe(`CREATE SCHEMA IF NOT EXISTS "${dbSchema()}"`);
			await s.unsafe(schema_default);
			const { bootstrapMaster, duasEtapas } = await import("./authCore.server-tz82_78a.mjs").then((n) => n.a).then((n) => n.n);
			await s.unsafe(duasEtapas().ddl);
			await bootstrapMaster(s);
			limpezaDiaria(s);
		})().catch((error) => {
			ready = void 0;
			throw error;
		});
	}
	await ready;
	return sql;
}
export { pg_server_DyPSEabi_exports as n, getSql as t };
