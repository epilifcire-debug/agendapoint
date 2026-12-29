/**
 * Recuperar a senha por código (padrão EFCsys, skill recuperar-senha) e limites de tentativas no banco.
 * Dois caminhos (Eric, 29/12/2026): com as duas etapas ativas, o código do Google Authenticator (ou um de reserva);
 * sem elas, o código de 6 números vai pelo WhatsApp da conta, pelo bot da Agenda (rota /integracao/codigo-senha,
 * token próprio da Agenda). Vale 10 min, uma vez, 5 erros; no banco só o HMAC.
 * Conta sem WhatsApp e sem duas etapas: o Master redefine e entrega a senha provisória de 6 números (vale 48 h).
 */
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type postgres from "postgres";
import { appSecret, findUserByEmail, findUserById, hashPassword, isBanned } from "./authCore.server";

type Sql = ReturnType<typeof postgres>;
type Conta = NonNullable<Awaited<ReturnType<typeof findUserById>>>;

const LOGIN_DOMAIN = "login.agendapoint.efcsys.com";
export const VALIDADE_CODIGO_MS = 10 * 60_000;
export const VALIDADE_PROVISORIA_MS = 48 * 3600_000;
export const AVISO_CODIGO = "Se a conta tiver WhatsApp cadastrado e não usar o Authenticator, o código chega em instantes.";

// ---------- limites de tentativas (no banco: valem para todos os processos e não zeram ao reiniciar) ----------
export async function excedeu(sql: Sql, chave: string, max: number, janelaSeg: number) {
  const [r] = await sql<{ n: number }[]>`
    SELECT n FROM limites WHERE chave = ${chave} AND inicio > now() - make_interval(secs => ${janelaSeg})`;
  return !!r && r.n >= max;
}
export async function contar(sql: Sql, chave: string, janelaSeg: number) {
  await sql`
    INSERT INTO limites (chave, n, inicio) VALUES (${chave}, 1, now())
    ON CONFLICT (chave) DO UPDATE SET
      n = CASE WHEN limites.inicio <= now() - make_interval(secs => ${janelaSeg}) THEN 1 ELSE limites.n + 1 END,
      inicio = CASE WHEN limites.inicio <= now() - make_interval(secs => ${janelaSeg}) THEN now() ELSE limites.inicio END`;
  if (Math.random() < 0.02) await sql`DELETE FROM limites WHERE inicio < now() - interval '1 day'`.catch(() => undefined);
}
export async function zerar(sql: Sql, chave: string) {
  await sql`DELETE FROM limites WHERE chave = ${chave}`;
}

// ---------- WhatsApp ----------
/** Só dígitos, com DDD (10 a 13). Vazio vira null; inválido lança erro com texto para a tela. */
export function whatsappOk(v: unknown): string | null {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  const d = String(v).replace(/\D/g, "");
  if (d.length < 10 || d.length > 13) throw new Error("WhatsApp inválido: use DDD + número.");
  return d;
}

/** Acha a conta pelo usuário, e-mail de login ou e-mail de contato. */
export async function contaPorLogin(sql: Sql, login: string): Promise<Conta | null> {
  const v = String(login ?? "").trim().toLowerCase().slice(0, 200);
  if (!v) return null;
  const email = v.includes("@") ? v : `${v}@${LOGIN_DOMAIN}`;
  const direto = await findUserByEmail(sql, email);
  if (direto || !v.includes("@")) return direto;
  const [c] = await sql<{ id: string }[]>`
    SELECT id FROM usuarios WHERE lower(trim(coalesce(user_metadata->>'contact_email', ''))) = ${v} ORDER BY created_at LIMIT 1`;
  return c ? findUserById(sql, c.id) : null;
}

const hashCodigo = (id: string, codigo: string) => createHmac("sha256", process.env.SEGREDO_CODIGO || appSecret()).update(`codigo:${id}:${codigo}`).digest("hex");
const iguais = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

async function mandarPeloBot(telefone: string, codigo: string) {
  const url = (process.env.BOT_URL || "").replace(/\/+$/, "");
  const token = process.env.BOT_INTEGRACAO_TOKEN || "";
  if (!url || token.length < 32) throw new Error("não configurado");
  const r = await fetch(`${url}/integracao/codigo-senha`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ telefone, codigo }), // o bot põe o nome da Agenda na mensagem pelo token (bot v0.8.0+)
    signal: AbortSignal.timeout(10_000),
  });
  if (!r.ok) throw new Error(`bot respondeu ${r.status}`);
}

/** Motivo em palavras simples para o Master quando o WhatsApp não sai (sem token nem código). */
export const motivoFalha = (e: unknown) => {
  const m = e instanceof Error ? e.message : String(e);
  return /configurad/.test(m) ? "o envio pelo WhatsApp não está configurado no servidor"
    : /503/.test(m) ? "o WhatsApp do bot está desconectado"
    : /401/.test(m) ? "o token entre a Agenda e o bot não confere"
    : /429/.test(m) ? "o limite de códigos por hora do bot foi atingido"
    : "o bot não respondeu";
};

/** Gera o código (só o último vale), grava o HMAC e manda pelo bot. Lança erro se o bot não aceitar. */
export async function enviarCodigo(sql: Sql, userId: string, whatsapp: string) {
  const codigo = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await sql.begin(async (t) => {
    await t`UPDATE codigos_senha SET usado = true WHERE user_id = ${userId}::uuid AND NOT usado`;
    await t`INSERT INTO codigos_senha (user_id, codigo_hash, expira_em) VALUES (${userId}::uuid, ${hashCodigo(userId, codigo)}, ${new Date(Date.now() + VALIDADE_CODIGO_MS).toISOString()}::timestamptz)`;
  });
  await mandarPeloBot(whatsapp, codigo);
}

export class ErroCodigo extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Confere sem gastar: erro conta tentativa (5 erros e o código morre). */
export async function conferirCodigo(sql: Sql, login: string, codigo: string) {
  if (!/^\d{6}$/.test(String(codigo ?? ""))) throw new ErroCodigo(400, "O código tem 6 números.");
  const conta = await contaPorLogin(sql, login);
  const [c] = conta
    ? await sql<{ id: string; codigo_hash: string; expira_em: string; tentativas: number }[]>`
        SELECT id, codigo_hash, expira_em, tentativas FROM codigos_senha WHERE user_id = ${conta.id}::uuid AND NOT usado ORDER BY created_at DESC LIMIT 1`
    : [];
  if (!conta || isBanned(conta) || !c || new Date(c.expira_em).getTime() < Date.now() || c.tentativas >= 5) throw new ErroCodigo(400, "Código vencido ou inválido. Peça um novo.");
  if (!iguais(c.codigo_hash, hashCodigo(conta.id, String(codigo)))) {
    await sql`UPDATE codigos_senha SET tentativas = tentativas + 1, usado = (tentativas + 1 >= 5) WHERE id = ${c.id}`;
    throw new ErroCodigo(400, c.tentativas + 1 >= 5 ? "Código errado 5 vezes. Peça um novo." : "Código errado. Confira e tente de novo.");
  }
  return { conta, codigoId: c.id };
}

/** Grava a senha nova, gasta o código do WhatsApp (se houver) e derruba as sessões antigas. */
export async function trocarComCodigo(sql: Sql, conta: Conta, codigoId: string | null, senha: string) {
  await sql.begin(async (t) => {
    if (codigoId) await t`UPDATE codigos_senha SET usado = true WHERE id = ${codigoId}`;
    await t`UPDATE usuarios SET encrypted_password = ${await hashPassword(senha)},
      app_metadata = app_metadata - 'must_change_password' - 'provisoria_expira' WHERE id = ${conta.id}::uuid`;
    await t`DELETE FROM sessoes WHERE user_id = ${conta.id}::uuid`;
  });
}

/** Senha provisória: 6 números aleatórios. */
export const senhaProvisoria = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

/**
 * Conta nova ou senha redefinida pelo Master: com WhatsApp, o código vai sozinho e a provisória fica secreta.
 * Sem WhatsApp (ou se o envio falhar), a provisória aparece uma vez para o Master, com o motivo.
 */
export async function codigoOuProvisoria(sql: Sql, userId: string, whatsapp: string | null, senha: string) {
  if (!whatsapp) return { senha_provisoria: senha };
  try {
    await enviarCodigo(sql, userId, whatsapp);
    return { codigo_enviado: true as const };
  } catch (e) {
    console.error("[agendapoint] código pelo WhatsApp (Master):", e instanceof Error ? e.message : e);
    return { senha_provisoria: senha, falha_whatsapp: motivoFalha(e) };
  }
}
