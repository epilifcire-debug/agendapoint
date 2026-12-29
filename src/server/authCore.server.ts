/**
 * Login próprio (substitui o Supabase Auth): contas em "usuarios", sessões em "sessoes".
 * Senhas com bcrypt (o mesmo formato do Supabase). O token da sessão é aleatório
 * e só o hash dele fica no banco.
 */
import bcrypt from "bcryptjs";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type postgres from "postgres";
import { criarDuasEtapas, lerModo } from "./duasEtapas.server";

type Sql = ReturnType<typeof postgres>;

export const SESSION_DAYS = 30;

export type AuthUser = {
  id: string;
  aud: "authenticated";
  role: "authenticated";
  email: string;
  user_metadata: Record<string, unknown>;
  app_metadata: Record<string, unknown>;
  banned_until: string | null;
  created_at: string;
  updated_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
};

type UserRow = {
  id: string;
  email: string;
  encrypted_password: string | null;
  user_metadata: Record<string, unknown> | null;
  app_metadata: Record<string, unknown> | null;
  banned_until: string | null;
  created_at: string;
  updated_at: string;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
};

export function toAuthUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    aud: "authenticated",
    role: "authenticated",
    email: row.email,
    user_metadata: row.user_metadata ?? {},
    app_metadata: { provider: "email", providers: ["email"], ...(row.app_metadata ?? {}) },
    banned_until: row.banned_until,
    created_at: row.created_at,
    updated_at: row.updated_at,
    last_sign_in_at: row.last_sign_in_at,
    email_confirmed_at: row.email_confirmed_at,
  };
}

export const isBanned = (row: { banned_until: string | null }) =>
  !!row.banned_until && new Date(row.banned_until).getTime() > Date.now();

export const hashPassword = (password: string) => bcrypt.hash(password, 10);

export async function checkPassword(password: string, hash: string | null) {
  if (!hash) return false;
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
/** Nome que aparece no Google Authenticator: o usuário (sem o domínio interno) ou o e-mail. */
export const usernameDe = (email: string) => email.replace(/@login\.agendapoint\.efcsys\.com$/, "");

/** Segredo para assinar links de arquivo e de envio. */
export function appSecret() {
  const s = process.env.APP_SECRET;
  if (s && s.length >= 16) return s;
  // Sem APP_SECRET: deriva do endereço do banco (estável e fora do navegador).
  return sha256(`agendapoint:${process.env.DATABASE_URL ?? ""}`);
}

export function sign(value: string) {
  return createHmac("sha256", appSecret()).update(value).digest("base64url");
}

export function verifySignature(value: string, signature: string) {
  const expected = Buffer.from(sign(value));
  const got = Buffer.from(String(signature));
  return expected.length === got.length && timingSafeEqual(expected, got);
}

export async function findUserByEmail(sql: Sql, email: string) {
  const [row] = await sql<UserRow[]>`SELECT * FROM usuarios WHERE lower(email) = lower(${email.trim()}) LIMIT 1`;
  return row ?? null;
}

export async function findUserById(sql: Sql, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [row] = await sql<UserRow[]>`SELECT * FROM usuarios WHERE id = ${id}::uuid LIMIT 1`;
  return row ?? null;
}

export type SessionPayload = {
  access_token: string;
  refresh_token: string;
  token_type: "bearer";
  expires_in: number;
  expires_at: number;
  user: AuthUser;
};

// ===== Duas etapas (Google Authenticator) — docs/projetos/duas-etapas.md =====
// Todo tipo de conta deste app é administrador (Master, Produtor, Point): todos são cobrados.
export const ADMIN_ROLES = ["admin_master", "admin", "admin_producer", "admin_point"];
let duas: ReturnType<typeof criarDuasEtapas> | undefined;
export const duasEtapas = () =>
  (duas ??= criarDuasEtapas({ prefixo: "", segredoApp: appSecret(), emissor: "Artistas Augustus", modo: lerModo(process.env.DUAS_ETAPAS) }));
/** Conexão do postgres.js com a cara do pg (c.query → { rows, rowCount }), como o núcleo espera. */
export const pgc = (s: Sql) => ({
  query: async (text: string, params: unknown[] = []) => {
    const rows = await s.unsafe(text, params as never[]);
    return { rows: [...rows] as any[], rowCount: rows.count ?? rows.length };
  },
});
export const tx = <T>(sql: Sql, fn: (c: ReturnType<typeof pgc>) => Promise<T>) => sql.begin((t) => fn(pgc(t as unknown as Sql))) as Promise<T>;
export async function isAdmin(sql: Sql, userId: string) {
  const [r] = await sql`SELECT 1 FROM user_roles WHERE user_id = ${userId}::uuid AND role = ANY(${ADMIN_ROLES}) LIMIT 1`;
  return !!r;
}
/** Senha certa: falta o código ("codigo"), cadastrar o celular ("cadastrar") ou nada (null). */
export async function etapaNecessaria(sql: Sql, userId: string) {
  const de = duasEtapas();
  if (de.modo === "desligada") return null;
  const cadastrado = await de.cadastrado(pgc(sql), userId);
  if (!de.cobrado(await isAdmin(sql, userId), cadastrado)) return null;
  return cadastrado ? "codigo" : "cadastrar";
}

export async function createSession(sql: Sql, row: UserRow, duasEtapasOk = false): Promise<SessionPayload> {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await sql`INSERT INTO sessoes (user_id, token_hash, expires_at, duas_etapas) VALUES (${row.id}::uuid, ${sha256(token)}, ${expires.toISOString()}::timestamptz, ${duasEtapasOk})`;
  const [updated] = await sql<UserRow[]>`UPDATE usuarios SET last_sign_in_at = now() WHERE id = ${row.id}::uuid RETURNING *`;
  // Limpa sessões vencidas de vez em quando.
  if (Math.random() < 0.05) await sql`DELETE FROM sessoes WHERE expires_at < now()`.catch(() => undefined);
  return {
    access_token: token,
    refresh_token: token,
    token_type: "bearer",
    expires_in: SESSION_DAYS * 86400,
    expires_at: Math.floor(expires.getTime() / 1000),
    user: toAuthUser(updated ?? row),
  };
}

/**
 * Confere e-mail de login e senha. Devolve a sessão, a etapa que falta (duas etapas) ou o motivo da recusa.
 * Com etapa: ainda não há sessão; o token da etapa vale 10 minutos e só serve para o código.
 */
export async function signInWithPassword(sql: Sql, email: string, password: string) {
  const row = await findUserByEmail(sql, email);
  if (!row || !(await checkPassword(password, row.encrypted_password))) return { error: "Invalid login credentials" as const };
  if (isBanned(row)) return { error: "Conta bloqueada. Fale com o Administrador Master." as const };
  const vence = row.app_metadata?.provisoria_expira;
  if (row.app_metadata?.must_change_password === true && typeof vence === "string" && new Date(vence).getTime() < Date.now()) {
    return { error: "A senha provisória venceu (vale 48 horas). Use \"Esqueci a senha\" ou peça uma nova ao Administrador Master." as const };
  }
  const etapa = await etapaNecessaria(sql, row.id);
  if (etapa) return { etapa, etapaToken: await tx(sql, (c) => duasEtapas().novaEtapa(c, row.id, etapa)) as string };
  return { session: await createSession(sql, row) };
}

/** Acha a conta dona do token (sessão válida e conta não bloqueada). */
export async function userFromToken(sql: Sql, token: string | null | undefined) {
  if (!token || token.length < 20 || token.length > 200) return null;
  const [row] = await sql<(UserRow & { session_id: string; duas_etapas: boolean; eh_admin: boolean; cadastrado: boolean })[]>`
    SELECT u.*, s.id AS session_id, s.duas_etapas,
      EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role = ANY(${ADMIN_ROLES})) AS eh_admin,
      EXISTS (SELECT 1 FROM duas_etapas d WHERE d.user_id = u.id::text AND d.ativo_em IS NOT NULL) AS cadastrado
    FROM sessoes s JOIN usuarios u ON u.id = s.user_id
    WHERE s.token_hash = ${sha256(token)} AND s.expires_at > now() LIMIT 1`;
  if (!row || isBanned(row)) return null;
  // toda rota passa por aqui: admin cobrado sem a segunda etapa não tem sessão
  if (duasEtapas().cobrado(row.eh_admin, row.cadastrado) && !row.duas_etapas) return null;
  // Marca uso sem pesar: no máximo uma escrita por sessão a cada pedido que passa.
  sql`UPDATE sessoes SET last_seen_at = now() WHERE id = ${row.session_id}::uuid AND last_seen_at < now() - interval '10 minutes'`.catch(() => undefined);
  return row;
}

export async function endSession(sql: Sql, token: string) {
  await sql`DELETE FROM sessoes WHERE token_hash = ${sha256(token)}`;
}

export async function endAllSessions(sql: Sql, userId: string) {
  await sql`DELETE FROM sessoes WHERE user_id = ${userId}::uuid`;
}

/**
 * Admin Master na primeira subida: se ainda não há nenhum Master e o .env tem
 * MASTER_EMAIL e MASTER_SENHA, cria (ou promove) essa conta. Nunca muda senha de
 * quem já existe.
 */
export async function bootstrapMaster(sql: Sql) {
  const email = (process.env.MASTER_EMAIL || "").trim().toLowerCase();
  const senha = process.env.MASTER_SENHA || "";
  if (!email || senha.length < 8) return;
  const [has] = await sql`SELECT 1 FROM user_roles WHERE role = 'admin_master' LIMIT 1`;
  if (has) return;
  let row = await findUserByEmail(sql, email);
  if (!row) {
    const [created] = await sql<UserRow[]>`
      INSERT INTO usuarios (email, encrypted_password, user_metadata, app_metadata, email_confirmed_at)
      VALUES (${email}, ${await hashPassword(senha)}, ${sql.json({ full_name: "Eric" })}, ${sql.json({ must_change_password: true })}, now())
      RETURNING *`;
    row = created!;
    await sql`INSERT INTO profiles (id, artist_name, contact_email) VALUES (${row.id}::uuid, '', ${email}) ON CONFLICT (id) DO NOTHING`;
  }
  await sql`INSERT INTO user_roles (user_id, role) VALUES (${row.id}::uuid, 'admin_master') ON CONFLICT DO NOTHING`;
  console.log(`[agendapoint] Admin Master pronto: ${email}`);
}
