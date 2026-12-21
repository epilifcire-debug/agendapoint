#!/usr/bin/env node
/**
 * Copia tudo da Agenda Point no Supabase para o Postgres da Shard (schema do app).
 * Roda DENTRO do app na Shard (o banco efcsys é privado):  npm run importar
 *
 * Lê do Supabase só com GET (não muda nada lá). No banco novo, APAGA o que houver
 * no schema do app e copia de novo, então pode rodar quantas vezes precisar.
 *
 * Variáveis: DATABASE_URL, DB_SCHEMA (agendapoint), SUPABASE_URL,
 * SUPABASE_SERVICE_ROLE_KEY, MASTER_EMAIL e MASTER_SENHA (conta do Eric),
 * SENHA_PROVISORIA (demais contas; padrão 123mudar).
 *
 * Senhas: o Supabase não entrega as senhas. Cada conta entra com a senha
 * provisória e cria a dela no primeiro acesso (a tela "Crie sua senha" já existe).
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import postgres from "postgres";
import bcrypt from "bcryptjs";

const env = process.env;
const SB = (env.SUPABASE_URL || "").replace(/\/+$/, "");
const KEY = env.SUPABASE_SERVICE_ROLE_KEY || "";
const SCHEMA = (env.DB_SCHEMA || "agendapoint").replace(/[^a-z0-9_]/gi, "").toLowerCase();
const MASTER_EMAIL = (env.MASTER_EMAIL || "").trim().toLowerCase();
const MASTER_SENHA = env.MASTER_SENHA || "";
const PROVISORIA = env.SENHA_PROVISORIA || "123mudar";
const BUCKET = "avatars";

const faltam = [!env.DATABASE_URL && "DATABASE_URL", !SB && "SUPABASE_URL", !KEY && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean);
if (faltam.length) {
  console.error(`Faltam variáveis: ${faltam.join(", ")}`);
  process.exit(1);
}

const headers = { apikey: KEY, accept: "application/json", ...(KEY.startsWith("eyJ") ? { authorization: `Bearer ${KEY}` } : {}) };

async function sbJson(path, init = {}) {
  const r = await fetch(`${SB}${path}`, { ...init, headers: { ...headers, ...(init.headers || {}) } });
  if (!r.ok) throw new Error(`Supabase ${path.split("?")[0]} → ${r.status} ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

const dbUrl = new URL(env.DATABASE_URL);
const wantsSsl = ["true", "require", "1"].includes(dbUrl.searchParams.get("ssl") ?? dbUrl.searchParams.get("sslmode") ?? "") || env.DATABASE_SSL === "true";
dbUrl.searchParams.delete("ssl");
dbUrl.searchParams.delete("sslmode");
const sql = postgres(dbUrl.toString(), { ssl: wantsSsl ? { rejectUnauthorized: false } : false, max: 2, prepare: false, onnotice: () => {}, connection: { search_path: `${SCHEMA},public`, TimeZone: "UTC" } });

// Valor guardado como link do Storage do Supabase vira só o caminho do arquivo.
function storagePath(v) {
  if (typeof v !== "string" || !/^https?:\/\//i.test(v)) return v;
  const m = v.match(/\/storage\/v1\/object\/(?:sign|public|authenticated)\/([^/]+)\/(.+)$/i);
  return m && m[1] === BUCKET ? decodeURIComponent(m[2].split("?")[0]) : v;
}
const PATH_COLUMNS = new Set(["avatar_path", "cover_path", "cover_mobile_path", "banner_path", "storage_path", "avatar_url", "cover_url"]);

async function localColumns(table) {
  const rows = await sql`SELECT column_name, data_type, udt_name FROM information_schema.columns WHERE table_schema = ${SCHEMA} AND table_name = ${table}`;
  return new Map(rows.map((r) => [r.column_name, r.data_type === "ARRAY" ? `${r.udt_name.replace(/^_/, "")}[]` : r.udt_name]));
}

async function remoteRows(table) {
  const all = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await sbJson(`/rest/v1/${table}?select=*&order=created_at.asc&limit=1000&offset=${offset}`).catch(async (e) => {
      // Tabela sem created_at: tenta sem ordem.
      if (/created_at/.test(String(e.message))) return sbJson(`/rest/v1/${table}?select=*&limit=1000&offset=${offset}`);
      throw e;
    });
    all.push(...page);
    if (page.length < 1000) break;
  }
  return all;
}

async function insertRows(table, rows, { fixRow } = {}) {
  const cols = await localColumns(table);
  let ok = 0;
  const falhas = [];
  for (const raw of rows) {
    const row = {};
    for (const [k, v] of Object.entries(raw)) {
      if (!cols.has(k)) continue;
      row[k] = PATH_COLUMNS.has(k) ? storagePath(v) : v;
    }
    if (fixRow) fixRow(row);
    const keys = Object.keys(row);
    try {
      await sql.unsafe(
        `INSERT INTO "${table}" (${keys.map((k) => `"${k}"`).join(", ")}) VALUES (${keys.map((k, i) => `$${i + 1}::${cols.get(k)}`).join(", ")})`,
        keys.map((k) => row[k] ?? null),
      );
      ok++;
    } catch (e) {
      falhas.push(`${raw.id ?? "?"}: ${e.message}`);
    }
  }
  return { ok, falhas };
}

async function listAll(prefix = "") {
  const files = [];
  for (let offset = 0; ; offset += 1000) {
    const items = await sbJson(`/storage/v1/object/list/${BUCKET}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prefix, limit: 1000, offset, sortBy: { column: "name", order: "asc" } }),
    });
    for (const it of items) {
      const full = prefix ? `${prefix}/${it.name}` : it.name;
      if (it.id === null || it.id === undefined) files.push(...(await listAll(full)));
      else if (it.name !== ".emptyFolderPlaceholder") files.push({ path: full, size: it.metadata?.size ?? 0, type: it.metadata?.mimetype });
    }
    if (items.length < 1000) break;
  }
  return files;
}

const report = [];
const line = (nome, supabase, shard, obs = "") => {
  report.push({ nome, supabase, shard, obs });
  console.log(`${nome.padEnd(26)} Supabase ${String(supabase).padStart(5)}   Shard ${String(shard).padStart(5)}  ${obs}`);
};

try {
  console.log(`[importar] Schema ${SCHEMA} no banco da Shard; origem ${SB}`);
  const here = dirname(fileURLToPath(import.meta.url));
  await sql.unsafe(`CREATE SCHEMA IF NOT EXISTS "${SCHEMA}"`);
  await sql.unsafe(readFileSync(join(here, "..", "db", "schema.sql"), "utf8"));
  await sql.unsafe(`TRUNCATE usuarios, sessoes, arquivos, profiles, user_roles, app_user_connections, google_calendar_consents, admin_agenda_access, agenda_shares, managed_artists, managed_artist_events, managed_artist_media CASCADE`);

  // 1) Contas
  const users = [];
  for (let page = 1; page <= 100; page++) {
    const r = await sbJson(`/auth/v1/admin/users?page=${page}&per_page=200`);
    const list = r.users ?? r;
    users.push(...list);
    if (list.length < 200) break;
  }
  const provHash = await bcrypt.hash(PROVISORIA, 10);
  const masterHash = MASTER_SENHA.length >= 8 ? await bcrypt.hash(MASTER_SENHA, 10) : null;
  let masterId = null;
  for (const u of users) {
    const meta = u.user_metadata ?? {};
    const isMaster = !!MASTER_EMAIL && (String(u.email ?? "").toLowerCase() === MASTER_EMAIL || String(meta.contact_email ?? "").toLowerCase() === MASTER_EMAIL);
    if (isMaster) masterId = u.id;
    const { provider, providers, ...appMeta } = u.app_metadata ?? {};
    await sql`
      INSERT INTO usuarios (id, email, encrypted_password, user_metadata, app_metadata, banned_until, email_confirmed_at, last_sign_in_at, created_at)
      VALUES (${u.id}::uuid, ${String(u.email ?? `${u.id}@sem-email.local`).toLowerCase()}, ${isMaster && masterHash ? masterHash : provHash},
        ${sql.json(meta)}, ${sql.json({ ...appMeta, must_change_password: true })},
        ${u.banned_until ?? null}::timestamptz, ${u.email_confirmed_at ?? null}::timestamptz, ${u.last_sign_in_at ?? null}::timestamptz, ${u.created_at ?? new Date().toISOString()}::timestamptz)`;
  }
  const [{ n: nUsers }] = await sql`SELECT count(*)::int AS n FROM usuarios`;
  line("contas", users.length, nUsers, masterId ? "Master encontrado" : MASTER_EMAIL ? "Master NÃO encontrado" : "");
  const userIds = new Set(users.map((u) => u.id));

  // 2) Tabelas (ordem das chaves estrangeiras)
  const tables = ["profiles", "user_roles", "app_user_connections", "google_calendar_consents", "admin_agenda_access", "agenda_shares", "managed_artists", "managed_artist_events", "managed_artist_media"];
  for (const t of tables) {
    let rows;
    try {
      rows = await remoteRows(t);
    } catch (e) {
      line(t, "erro", 0, e.message.slice(0, 120));
      continue;
    }
    const fixRow = (row) => {
      if ("producer_id" in row && row.producer_id && !userIds.has(row.producer_id)) row.producer_id = null;
      if ("created_by" in row && row.created_by && !userIds.has(row.created_by)) row.created_by = null;
    };
    const { ok, falhas } = await insertRows(t, rows, { fixRow });
    line(t, rows.length, ok, falhas.length ? `${falhas.length} não copiadas: ${falhas.slice(0, 3).join(" | ")}` : "");
  }

  // Master garantido (caso a conta dele não tivesse o papel)
  if (masterId) await sql`INSERT INTO user_roles (user_id, role) VALUES (${masterId}::uuid, 'admin_master') ON CONFLICT DO NOTHING`;

  // 3) Imagens
  const files = await listAll("");
  let copied = 0, bytes = 0;
  const falhasArq = [];
  for (const f of files) {
    try {
      const r = await fetch(`${SB}/storage/v1/object/${BUCKET}/${f.path.split("/").map(encodeURIComponent).join("/")}`, { headers });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = Buffer.from(await r.arrayBuffer());
      const type = (r.headers.get("content-type") || f.type || "application/octet-stream").split(";")[0];
      await sql`INSERT INTO arquivos (bucket, path, content_type, size, data) VALUES (${BUCKET}, ${f.path}, ${type}, ${data.byteLength}, ${data})
        ON CONFLICT (bucket, path) DO UPDATE SET content_type = EXCLUDED.content_type, size = EXCLUDED.size, data = EXCLUDED.data`;
      copied++;
      bytes += data.byteLength;
    } catch (e) {
      falhasArq.push(`${f.path}: ${e.message}`);
    }
  }
  line("imagens", files.length, copied, `${(bytes / 1048576).toFixed(1)} MB${falhasArq.length ? ` · falhas: ${falhasArq.slice(0, 3).join(" | ")}` : ""}`);

  // Imagens citadas no banco que não vieram do Storage
  const refs = await sql`
    SELECT p FROM (
      SELECT avatar_path AS p FROM managed_artists UNION ALL SELECT cover_path FROM managed_artists UNION ALL SELECT cover_mobile_path FROM managed_artists
      UNION ALL SELECT banner_path FROM managed_artist_events UNION ALL SELECT storage_path FROM managed_artist_media
      UNION ALL SELECT avatar_url FROM profiles UNION ALL SELECT cover_url FROM profiles) x
    WHERE p IS NOT NULL AND p <> '' AND p !~* '^https?://' AND NOT EXISTS (SELECT 1 FROM arquivos a WHERE a.bucket = ${BUCKET} AND a.path = x.p)`;
  const links = await sql`
    SELECT count(*)::int AS n FROM (
      SELECT avatar_path AS p FROM managed_artists UNION ALL SELECT cover_path FROM managed_artists UNION ALL SELECT banner_path FROM managed_artist_events
      UNION ALL SELECT storage_path FROM managed_artist_media UNION ALL SELECT avatar_url FROM profiles UNION ALL SELECT cover_url FROM profiles) x
    WHERE p ~* 'supabase\\.co'`;
  console.log(`[importar] Imagens citadas e ausentes: ${refs.length}${refs.length ? ` (${refs.slice(0, 5).map((r) => r.p).join(", ")})` : ""}`);
  console.log(`[importar] Links que ainda apontam para o Supabase: ${links[0].n}`);
  console.log(`[importar] Senha das contas: provisória "${PROVISORIA}" (troca no 1º acesso)${masterId && masterHash ? "; Master com MASTER_SENHA (troca no 1º acesso)" : ""}.`);
  console.log("[importar] Pronto.");
} catch (e) {
  console.error("[importar] Falhou:", e.message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
