import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { d as findUserByEmail, f as findUserById, h as isBanned, i as appSecret, p as hashPassword } from "./authCore.server-tz82_78a.mjs";
// node_modules/.nitro/vite/services/ssr/assets/recuperarSenha.server-op-AMu_S.js
/**
* Recuperar a senha por código (padrão EFCsys, skill recuperar-senha) e limites de tentativas no banco.
* Dois caminhos (Eric, 29/12/2026): com as duas etapas ativas, o código do Google Authenticator (ou um de reserva);
* sem elas, o código de 6 números vai pelo WhatsApp da conta, pelo bot da Agenda (rota /integracao/codigo-senha,
* token próprio da Agenda). Vale 10 min, uma vez, 5 erros; no banco só o HMAC.
* Conta sem WhatsApp e sem duas etapas: o Master redefine e entrega a senha provisória de 6 números (vale 48 h).
*/
var LOGIN_DOMAIN = "login.agendapoint.efcsys.com";
var VALIDADE_CODIGO_MS = 6e5;
var VALIDADE_PROVISORIA_MS = 1728e5;
var AVISO_CODIGO = "Se a conta tiver WhatsApp cadastrado e não usar o Authenticator, o código chega em instantes.";
async function excedeu(sql, chave, max, janelaSeg) {
	const [r] = await sql`
    SELECT n FROM limites WHERE chave = ${chave} AND inicio > now() - make_interval(secs => ${janelaSeg})`;
	return !!r && r.n >= max;
}
async function contar(sql, chave, janelaSeg) {
	await sql`
    INSERT INTO limites (chave, n, inicio) VALUES (${chave}, 1, now())
    ON CONFLICT (chave) DO UPDATE SET
      n = CASE WHEN limites.inicio <= now() - make_interval(secs => ${janelaSeg}) THEN 1 ELSE limites.n + 1 END,
      inicio = CASE WHEN limites.inicio <= now() - make_interval(secs => ${janelaSeg}) THEN now() ELSE limites.inicio END`;
	if (Math.random() < .02) await sql`DELETE FROM limites WHERE inicio < now() - interval '1 day'`.catch(() => void 0);
}
/** Só dígitos, com DDD (10 a 13). Vazio vira null; inválido lança erro com texto para a tela. */
function whatsappOk(v) {
	if (v === null || v === void 0 || String(v).trim() === "") return null;
	const d = String(v).replace(/\D/g, "");
	if (d.length < 10 || d.length > 13) throw new Error("WhatsApp inválido: use DDD + número.");
	return d;
}
/** Acha a conta pelo usuário, e-mail de login ou e-mail de contato. */
async function contaPorLogin(sql, login) {
	const v = String(login ?? "").trim().toLowerCase().slice(0, 200);
	if (!v) return null;
	const email = v.includes("@") ? v : `${v}@${LOGIN_DOMAIN}`;
	const direto = await findUserByEmail(sql, email);
	if (direto || !v.includes("@")) return direto;
	const [c] = await sql`
    SELECT id FROM usuarios WHERE lower(trim(coalesce(user_metadata->>'contact_email', ''))) = ${v} ORDER BY created_at LIMIT 1`;
	return c ? findUserById(sql, c.id) : null;
}
var hashCodigo = (id, codigo) => createHmac("sha256", process.env.SEGREDO_CODIGO || appSecret()).update(`codigo:${id}:${codigo}`).digest("hex");
var iguais = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
async function mandarPeloBot(telefone, codigo) {
	const url = (process.env.BOT_URL || "").replace(/\/+$/, "");
	const token = process.env.BOT_INTEGRACAO_TOKEN || "";
	if (!url || token.length < 32) throw new Error("não configurado");
	const r = await fetch(`${url}/integracao/codigo-senha`, {
		method: "POST",
		headers: {
			"content-type": "application/json",
			authorization: `Bearer ${token}`
		},
		body: JSON.stringify({
			telefone,
			codigo
		}),
		signal: AbortSignal.timeout(1e4)
	});
	if (!r.ok) throw new Error(`bot respondeu ${r.status}`);
}
/** Motivo em palavras simples para o Master quando o WhatsApp não sai (sem token nem código). */
var motivoFalha = (e) => {
	const m = e instanceof Error ? e.message : String(e);
	return /configurad/.test(m) ? "o envio pelo WhatsApp não está configurado no servidor" : /503/.test(m) ? "o WhatsApp do bot está desconectado" : /401/.test(m) ? "o token entre a Agenda e o bot não confere" : /429/.test(m) ? "o limite de códigos por hora do bot foi atingido" : "o bot não respondeu";
};
/** Gera o código (só o último vale), grava o HMAC e manda pelo bot. Lança erro se o bot não aceitar. */
async function enviarCodigo(sql, userId, whatsapp) {
	const codigo = String(randomInt(0, 1e6)).padStart(6, "0");
	await sql.begin(async (t) => {
		await t`UPDATE codigos_senha SET usado = true WHERE user_id = ${userId}::uuid AND NOT usado`;
		await t`INSERT INTO codigos_senha (user_id, codigo_hash, expira_em) VALUES (${userId}::uuid, ${hashCodigo(userId, codigo)}, ${new Date(Date.now() + VALIDADE_CODIGO_MS).toISOString()}::timestamptz)`;
	});
	await mandarPeloBot(whatsapp, codigo);
}
var ErroCodigo = class extends Error {
	status;
	constructor(status, message) {
		super(message);
		this.status = status;
	}
};
/** Confere sem gastar: erro conta tentativa (5 erros e o código morre). */
async function conferirCodigo(sql, login, codigo) {
	if (!/^\d{6}$/.test(String(codigo ?? ""))) throw new ErroCodigo(400, "O código tem 6 números.");
	const conta = await contaPorLogin(sql, login);
	const [c] = conta ? await sql`
        SELECT id, codigo_hash, expira_em, tentativas FROM codigos_senha WHERE user_id = ${conta.id}::uuid AND NOT usado ORDER BY created_at DESC LIMIT 1` : [];
	if (!conta || isBanned(conta) || !c || new Date(c.expira_em).getTime() < Date.now() || c.tentativas >= 5) throw new ErroCodigo(400, "Código vencido ou inválido. Peça um novo.");
	if (!iguais(c.codigo_hash, hashCodigo(conta.id, String(codigo)))) {
		await sql`UPDATE codigos_senha SET tentativas = tentativas + 1, usado = (tentativas + 1 >= 5) WHERE id = ${c.id}`;
		throw new ErroCodigo(400, c.tentativas + 1 >= 5 ? "Código errado 5 vezes. Peça um novo." : "Código errado. Confira e tente de novo.");
	}
	return {
		conta,
		codigoId: c.id
	};
}
/** Grava a senha nova, gasta o código do WhatsApp (se houver) e derruba as sessões antigas. */
async function trocarComCodigo(sql, conta, codigoId, senha) {
	await sql.begin(async (t) => {
		if (codigoId) await t`UPDATE codigos_senha SET usado = true WHERE id = ${codigoId}`;
		await t`UPDATE usuarios SET encrypted_password = ${await hashPassword(senha)},
      app_metadata = app_metadata - 'must_change_password' - 'provisoria_expira' WHERE id = ${conta.id}::uuid`;
		await t`DELETE FROM sessoes WHERE user_id = ${conta.id}::uuid`;
	});
}
/** Senha provisória: 6 números aleatórios. */
var senhaProvisoria = () => String(randomInt(0, 1e6)).padStart(6, "0");
/**
* Conta nova ou senha redefinida pelo Master: com WhatsApp, o código vai sozinho e a provisória fica secreta.
* Sem WhatsApp (ou se o envio falhar), a provisória aparece uma vez para o Master, com o motivo.
*/
async function codigoOuProvisoria(sql, userId, whatsapp, senha) {
	if (!whatsapp) return { senha_provisoria: senha };
	try {
		await enviarCodigo(sql, userId, whatsapp);
		return { codigo_enviado: true };
	} catch (e) {
		console.error("[agendapoint] código pelo WhatsApp (Master):", e instanceof Error ? e.message : e);
		return {
			senha_provisoria: senha,
			falha_whatsapp: motivoFalha(e)
		};
	}
}
export { AVISO_CODIGO, ErroCodigo, VALIDADE_PROVISORIA_MS, codigoOuProvisoria, conferirCodigo, contaPorLogin, contar, enviarCodigo, excedeu, senhaProvisoria, trocarComCodigo, whatsappOk };
