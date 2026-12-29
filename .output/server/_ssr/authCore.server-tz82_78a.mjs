import { n as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import { t as bcryptjs_default } from "../_libs/bcryptjs.mjs";
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { t as renderSVG } from "../_libs/uqr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/authCore.server-tz82_78a.js
var authCore_server_tz82_78a_exports = /* @__PURE__ */ __exportAll({ n: () => authCore_server_exports });
var B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
var PASSO = 30;
var sha = (t) => createHash("sha256").update(t).digest("hex");
function base32(buf) {
	let bits = 0, v = 0, s = "";
	for (const b of buf) {
		v = (v << 8 | b) & 4095;
		bits += 8;
		while (bits >= 5) {
			bits -= 5;
			s += B32[v >> bits & 31];
		}
	}
	return bits ? s + B32[v << 5 - bits & 31] : s;
}
function codigoTotp(segredo, passo) {
	const c = Buffer.alloc(8);
	c.writeBigUInt64BE(BigInt(passo));
	const h = createHmac("sha1", segredo).update(c).digest();
	return String((h.readUInt32BE(h[19] & 15) & 0x7fffffff) % 1e6).padStart(6, "0");
}
/** Passo que bateu (um para cada lado, por causa do relógio do celular) ou null. Passo já usado não vale de novo. */
function conferirTotp(segredo, codigo, ultimoPasso = 0, agora = Date.now()) {
	if (!/^\d{6}$/.test(codigo)) return null;
	const atual = Math.floor(agora / 1e3 / PASSO);
	for (const p of [
		atual,
		atual - 1,
		atual + 1
	]) if (p > Number(ultimoPasso) && timingSafeEqual(Buffer.from(codigoTotp(segredo, p)), Buffer.from(codigo))) return p;
	return null;
}
var RESERVA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
var novaReserva = () => Array.from({ length: 10 }, () => RESERVA[randomInt(31)]).join("");
var limparCodigo = (v) => String(v ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
var ErroDuasEtapas = class extends Error {
	status;
	constructor(status, msg) {
		super(msg);
		this.status = status;
	}
};
var ENTRE_DE_NOVO = "O tempo acabou. Entre de novo com a sua senha.";
var ERRADO = "Código incorreto ou já usado. Espere o próximo código.";
var MODOS = [
	"opcional",
	"obrigatoria",
	"desligada"
];
/** DUAS_ETAPAS: opcional (padrão), obrigatoria ou desligada. Valor errado: o app não sobe. */
function lerModo(valor) {
	const m = String(valor ?? "").trim().toLowerCase() || "opcional";
	if (!MODOS.includes(m)) throw new Error(`DUAS_ETAPAS aceita só: ${MODOS.join(", ")} (veio "${valor}").`);
	return m;
}
/**
* prefixo: nome das tabelas (ex.: "point_analytics." ou "precos_").
* segredoApp: segredo do servidor que cifra o segredo do autenticador (trocar invalida os cadastros).
* emissor: nome que aparece no Google Authenticator.
*/
function criarDuasEtapas({ prefixo, segredoApp, emissor, modo }) {
	if (!segredoApp || segredoApp.length < 16) throw new Error("Duas etapas: falta o segredo do servidor (16+ caracteres).");
	const T = (n) => `${prefixo}${n}`;
	const chave = Buffer.from(hkdfSync("sha256", segredoApp, "", "duas-etapas", 32));
	const hmac = (t) => createHmac("sha256", chave).update(t).digest("hex");
	const hashReserva = (userId, codigo) => hmac(`reserva:${userId}:${codigo}`);
	function cifrar(segredo, userId) {
		const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", chave, iv).setAAD(Buffer.from(String(userId)));
		const dados = Buffer.concat([c.update(segredo), c.final()]);
		return Buffer.concat([
			iv,
			c.getAuthTag(),
			dados
		]).toString("base64");
	}
	function decifrar(texto, userId) {
		const b = Buffer.from(texto, "base64");
		const d = createDecipheriv("aes-256-gcm", chave, b.subarray(0, 12)).setAAD(Buffer.from(String(userId))).setAuthTag(b.subarray(12, 28));
		return Buffer.concat([d.update(b.subarray(28)), d.final()]);
	}
	const ddl = `
    CREATE TABLE IF NOT EXISTS ${T("duas_etapas")} (
      user_id      text PRIMARY KEY,
      segredo      text,                        -- cifrado (AES-256-GCM)
      segredo_novo text,                        -- esperando o primeiro código; o antigo vale até lá
      novo_de      text,                        -- etapa que gerou o segredo_novo (nulo: veio do Perfil)
      ativo_em     timestamptz,
      ultimo_passo bigint NOT NULL DEFAULT 0    -- o mesmo código não vale duas vezes
    );
    CREATE TABLE IF NOT EXISTS ${T("codigos_reserva")} (
      user_id     text NOT NULL,
      codigo_hash text NOT NULL,
      usado_em    timestamptz,
      PRIMARY KEY (user_id, codigo_hash)
    );
    CREATE TABLE IF NOT EXISTS ${T("etapas_pendentes")} (  -- senha certa, falta o código
      token_hash text PRIMARY KEY,
      user_id    text NOT NULL,
      tipo       text NOT NULL CHECK (tipo IN ('codigo', 'cadastrar')),
      tentativas integer NOT NULL DEFAULT 0,
      expira_em  timestamptz NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ${T("erros_2fa")} (
      user_id   text NOT NULL,
      criado_em timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS ${prefixo.replace(/\W/g, "_")}erros_2fa_idx ON ${T("erros_2fa")} (user_id, criado_em);`;
	const cadastrado = async (c, userId) => (await c.query(`SELECT 1 FROM ${T("duas_etapas")} WHERE user_id = $1 AND ativo_em IS NOT NULL`, [String(userId)])).rowCount > 0;
	/** Admin que precisa do código para ter sessão. */
	const cobrado = (admin, jaCadastrado) => !!admin && modo !== "desligada" && (!!jaCadastrado || modo === "obrigatoria");
	async function novaEtapa(c, userId, tipo) {
		const token = randomBytes(32).toString("base64url");
		await c.query(`DELETE FROM ${T("etapas_pendentes")} WHERE expira_em < now()`);
		await c.query(`INSERT INTO ${T("etapas_pendentes")} (token_hash, user_id, tipo, expira_em) VALUES ($1, $2, $3, now() + interval '10 minutes')`, [
			sha(token),
			String(userId),
			tipo
		]);
		return token;
	}
	/** Etapa aberta por este navegador depois da senha certa, travada até o fim da transação. */
	async function lerEtapa(c, token, tipo) {
		if (!token || String(token).length > 100) return null;
		return (await c.query(`SELECT token_hash, user_id FROM ${T("etapas_pendentes")}
      WHERE token_hash = $1 AND tipo = $2 AND expira_em > now() AND tentativas < 5 FOR UPDATE`, [sha(String(token)), tipo])).rows[0] ?? null;
	}
	const errouEtapa = (c, e) => c.query(`UPDATE ${T("etapas_pendentes")} SET tentativas = tentativas + 1 WHERE token_hash = $1`, [e.token_hash]);
	const fecharEtapa = (c, e) => c.query(`DELETE FROM ${T("etapas_pendentes")} WHERE token_hash = $1`, [e.token_hash]);
	/** Senha nova, ativação ou cadastro zerado: etapas abertas da pessoa deixam de valer. */
	const limparEtapas = (c, userId) => c.query(`DELETE FROM ${T("etapas_pendentes")} WHERE user_id = $1`, [String(userId)]);
	/** Trava a pessoa (pedidos ao mesmo tempo não passam do limite) e devolve o cadastro dela. */
	async function travar(c, userId) {
		await c.query("SELECT pg_advisory_xact_lock(hashtext($1))", [`2fa:${userId}`]);
		return (await c.query(`SELECT segredo, segredo_novo, novo_de, ativo_em, ultimo_passo FROM ${T("duas_etapas")} WHERE user_id = $1`, [String(userId)])).rows[0] ?? null;
	}
	/** Confere e conta o erro: 10 em 15 min ou 30 em 24 h travam o autenticador (o código de reserva continua valendo). */
	async function conferir(c, userId, cifrado, codigo, ultimo) {
		const n = (await c.query(`SELECT count(*) FILTER (WHERE criado_em > now() - interval '15 minutes')::int AS curto, count(*)::int AS longo
      FROM ${T("erros_2fa")} WHERE user_id = $1 AND criado_em > now() - interval '24 hours'`, [String(userId)])).rows[0];
		if (n.curto >= 10 || n.longo >= 30) throw new ErroDuasEtapas(429, "Muitos códigos errados. Use um código de reserva ou tente mais tarde.");
		const passo = conferirTotp(decifrar(cifrado, userId), codigo, ultimo);
		if (passo === null) await c.query(`INSERT INTO ${T("erros_2fa")} (user_id) VALUES ($1)`, [String(userId)]);
		return passo;
	}
	const usarReserva = async (c, userId, codigo) => (await c.query(`UPDATE ${T("codigos_reserva")} SET usado_em = now() WHERE user_id = $1 AND codigo_hash = $2 AND usado_em IS NULL`, [String(userId), hashReserva(userId, codigo)])).rowCount === 1;
	async function usarAutenticador(c, userId, codigo) {
		const d = await travar(c, userId);
		if (!d?.ativo_em) return false;
		const passo = await conferir(c, userId, d.segredo, codigo, d.ultimo_passo);
		if (passo === null) return false;
		await c.query(`UPDATE ${T("duas_etapas")} SET ultimo_passo = $2 WHERE user_id = $1`, [String(userId), passo]);
		return true;
	}
	/** 6 números: autenticador. Qualquer outra coisa: código de reserva. */
	function segundaEtapa(c, userId, codigo) {
		const v = limparCodigo(codigo);
		if (!v) return false;
		return /^\d{6}$/.test(v) ? usarAutenticador(c, userId, v) : usarReserva(c, userId, v);
	}
	async function gerarReserva(c, userId) {
		const lista = Array.from({ length: 8 }, novaReserva);
		await c.query(`DELETE FROM ${T("codigos_reserva")} WHERE user_id = $1`, [String(userId)]);
		await c.query(`INSERT INTO ${T("codigos_reserva")} (user_id, codigo_hash) SELECT $1, unnest($2::text[])`, [String(userId), lista.map((x) => hashReserva(userId, x))]);
		return lista.map((x) => `${x.slice(0, 5)}-${x.slice(5)}`);
	}
	/**
	* Começa o cadastro. de = hash da etapa "cadastrar" (logo depois da senha) ou null (pelo Perfil, com a senha já conferida).
	* Já cadastrado: pelo Perfil pede o código atual (ou de reserva); em "desligada" a senha basta (saída de quem perdeu tudo).
	* Devolve { endereco, chave, svg } ou null (código atual errado).
	*/
	async function iniciar(c, userId, conta, { de = null, codigoAtual = void 0 } = {}) {
		const d = await travar(c, userId);
		if (d?.ativo_em) {
			if (de) throw new ErroDuasEtapas(400, ENTRE_DE_NOVO);
			if (modo !== "desligada" && !await segundaEtapa(c, userId, codigoAtual)) return null;
		}
		let segredo;
		if (de && d?.segredo_novo && d.novo_de === de) segredo = decifrar(d.segredo_novo, userId);
		else {
			segredo = randomBytes(20);
			await c.query(`INSERT INTO ${T("duas_etapas")} (user_id, segredo_novo, novo_de) VALUES ($1, $2, $3)
        ON CONFLICT (user_id) DO UPDATE SET segredo_novo = excluded.segredo_novo, novo_de = excluded.novo_de`, [
				String(userId),
				cifrar(segredo, userId),
				de
			]);
		}
		const endereco = `otpauth://totp/${encodeURIComponent(`${emissor}:${conta}`)}?secret=${base32(segredo)}&issuer=${encodeURIComponent(emissor)}`;
		return {
			endereco,
			chave: base32(segredo),
			svg: renderSVG(endereco, { border: 2 })
		};
	}
	/** Confere o primeiro código e ativa. Devolve os 8 códigos de reserva (mostrados uma vez) ou null. Quem chama cria a sessão nova. */
	async function ativar(c, userId, de, codigo) {
		const d = await travar(c, userId);
		if (!d?.segredo_novo || d.novo_de !== de || de && d.ativo_em) throw new ErroDuasEtapas(400, ENTRE_DE_NOVO);
		const passo = await conferir(c, userId, d.segredo_novo, limparCodigo(codigo), 0);
		if (passo === null) return null;
		await c.query(`UPDATE ${T("duas_etapas")} SET segredo = segredo_novo, segredo_novo = NULL, novo_de = NULL, ativo_em = now(), ultimo_passo = $2 WHERE user_id = $1`, [String(userId), passo]);
		await limparEtapas(c, userId);
		return gerarReserva(c, userId);
	}
	/** O Master apaga o cadastro de outro admin (perdeu o celular e os códigos de reserva). */
	async function zerar(c, userId) {
		await c.query(`DELETE FROM ${T("duas_etapas")} WHERE user_id = $1`, [String(userId)]);
		await c.query(`DELETE FROM ${T("codigos_reserva")} WHERE user_id = $1`, [String(userId)]);
		await limparEtapas(c, userId);
	}
	async function resumo(c, userId) {
		return {
			ativo: await cadastrado(c, userId),
			reserva: (await c.query(`SELECT count(*)::int AS n FROM ${T("codigos_reserva")} WHERE user_id = $1 AND usado_em IS NULL`, [String(userId)])).rows[0].n,
			modo
		};
	}
	const cadastrados = async (c) => (await c.query(`SELECT user_id FROM ${T("duas_etapas")} WHERE ativo_em IS NOT NULL`)).rows.map((r) => r.user_id);
	return {
		modo,
		ddl,
		cadastrado,
		cobrado,
		novaEtapa,
		lerEtapa,
		errouEtapa,
		fecharEtapa,
		limparEtapas,
		segundaEtapa,
		iniciar,
		ativar,
		zerar,
		resumo,
		cadastrados
	};
}
/**
* Login próprio (substitui o Supabase Auth): contas em "usuarios", sessões em "sessoes".
* Senhas com bcrypt (o mesmo formato do Supabase). O token da sessão é aleatório
* e só o hash dele fica no banco.
*/
var authCore_server_exports = /* @__PURE__ */ __exportAll$1({
	bootstrapMaster: () => bootstrapMaster,
	duasEtapas: () => duasEtapas,
	endAllSessions: () => endAllSessions,
	findUserById: () => findUserById,
	signInWithPassword: () => signInWithPassword,
	userFromToken: () => userFromToken
});
function toAuthUser(row) {
	return {
		id: row.id,
		aud: "authenticated",
		role: "authenticated",
		email: row.email,
		user_metadata: row.user_metadata ?? {},
		app_metadata: {
			provider: "email",
			providers: ["email"],
			...row.app_metadata ?? {}
		},
		banned_until: row.banned_until,
		created_at: row.created_at,
		updated_at: row.updated_at,
		last_sign_in_at: row.last_sign_in_at,
		email_confirmed_at: row.email_confirmed_at
	};
}
var isBanned = (row) => !!row.banned_until && new Date(row.banned_until).getTime() > Date.now();
var hashPassword = (password) => bcryptjs_default.hash(password, 10);
async function checkPassword(password, hash) {
	if (!hash) return false;
	try {
		return await bcryptjs_default.compare(password, hash);
	} catch {
		return false;
	}
}
var sha256 = (value) => createHash("sha256").update(value).digest("hex");
/** Nome que aparece no Google Authenticator: o usuário (sem o domínio interno) ou o e-mail. */
var usernameDe = (email) => email.replace(/@login\.agendapoint\.efcsys\.com$/, "");
/** Segredo para assinar links de arquivo e de envio. */
function appSecret() {
	const s = process.env.APP_SECRET;
	if (s && s.length >= 16) return s;
	return sha256(`agendapoint:${process.env.DATABASE_URL ?? ""}`);
}
function sign(value) {
	return createHmac("sha256", appSecret()).update(value).digest("base64url");
}
function verifySignature(value, signature) {
	const expected = Buffer.from(sign(value));
	const got = Buffer.from(String(signature));
	return expected.length === got.length && timingSafeEqual(expected, got);
}
async function findUserByEmail(sql, email) {
	const [row] = await sql`SELECT * FROM usuarios WHERE lower(email) = lower(${email.trim()}) LIMIT 1`;
	return row ?? null;
}
async function findUserById(sql, id) {
	if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
	const [row] = await sql`SELECT * FROM usuarios WHERE id = ${id}::uuid LIMIT 1`;
	return row ?? null;
}
var ADMIN_ROLES = [
	"admin_master",
	"admin",
	"admin_producer",
	"admin_point"
];
var duas;
var duasEtapas = () => duas ??= criarDuasEtapas({
	prefixo: "",
	segredoApp: appSecret(),
	emissor: "Artistas Augustus",
	modo: lerModo(process.env.DUAS_ETAPAS)
});
/** Conexão do postgres.js com a cara do pg (c.query → { rows, rowCount }), como o núcleo espera. */
var pgc = (s) => ({ query: async (text, params = []) => {
	const rows = await s.unsafe(text, params);
	return {
		rows: [...rows],
		rowCount: rows.count ?? rows.length
	};
} });
var tx = (sql, fn) => sql.begin((t) => fn(pgc(t)));
async function isAdmin(sql, userId) {
	const [r] = await sql`SELECT 1 FROM user_roles WHERE user_id = ${userId}::uuid AND role = ANY(${ADMIN_ROLES}) LIMIT 1`;
	return !!r;
}
/** Senha certa: falta o código ("codigo"), cadastrar o celular ("cadastrar") ou nada (null). */
async function etapaNecessaria(sql, userId) {
	const de = duasEtapas();
	if (de.modo === "desligada") return null;
	const cadastrado = await de.cadastrado(pgc(sql), userId);
	if (!de.cobrado(await isAdmin(sql, userId), cadastrado)) return null;
	return cadastrado ? "codigo" : "cadastrar";
}
async function createSession(sql, row, duasEtapasOk = false) {
	const token = randomBytes(32).toString("base64url");
	const expires = new Date(Date.now() + 2592e6);
	await sql`INSERT INTO sessoes (user_id, token_hash, expires_at, duas_etapas) VALUES (${row.id}::uuid, ${sha256(token)}, ${expires.toISOString()}::timestamptz, ${duasEtapasOk})`;
	const [updated] = await sql`UPDATE usuarios SET last_sign_in_at = now() WHERE id = ${row.id}::uuid RETURNING *`;
	if (Math.random() < .05) await sql`DELETE FROM sessoes WHERE expires_at < now()`.catch(() => void 0);
	return {
		access_token: token,
		refresh_token: token,
		token_type: "bearer",
		expires_in: 2592e3,
		expires_at: Math.floor(expires.getTime() / 1e3),
		user: toAuthUser(updated ?? row)
	};
}
/**
* Confere e-mail de login e senha. Devolve a sessão, a etapa que falta (duas etapas) ou o motivo da recusa.
* Com etapa: ainda não há sessão; o token da etapa vale 10 minutos e só serve para o código.
*/
async function signInWithPassword(sql, email, password) {
	const row = await findUserByEmail(sql, email);
	if (!row || !await checkPassword(password, row.encrypted_password)) return { error: "Invalid login credentials" };
	if (isBanned(row)) return { error: "Conta bloqueada. Fale com o Administrador Master." };
	const vence = row.app_metadata?.provisoria_expira;
	if (row.app_metadata?.must_change_password === true && typeof vence === "string" && new Date(vence).getTime() < Date.now()) return { error: "A senha provisória venceu (vale 48 horas). Use \"Esqueci a senha\" ou peça uma nova ao Administrador Master." };
	const etapa = await etapaNecessaria(sql, row.id);
	if (etapa) return {
		etapa,
		etapaToken: await tx(sql, (c) => duasEtapas().novaEtapa(c, row.id, etapa))
	};
	return { session: await createSession(sql, row) };
}
/** Acha a conta dona do token (sessão válida e conta não bloqueada). */
async function userFromToken(sql, token) {
	if (!token || token.length < 20 || token.length > 200) return null;
	const [row] = await sql`
    SELECT u.*, s.id AS session_id, s.duas_etapas,
      EXISTS (SELECT 1 FROM user_roles r WHERE r.user_id = u.id AND r.role = ANY(${ADMIN_ROLES})) AS eh_admin,
      EXISTS (SELECT 1 FROM duas_etapas d WHERE d.user_id = u.id::text AND d.ativo_em IS NOT NULL) AS cadastrado
    FROM sessoes s JOIN usuarios u ON u.id = s.user_id
    WHERE s.token_hash = ${sha256(token)} AND s.expires_at > now() LIMIT 1`;
	if (!row || isBanned(row)) return null;
	if (duasEtapas().cobrado(row.eh_admin, row.cadastrado) && !row.duas_etapas) return null;
	sql`UPDATE sessoes SET last_seen_at = now() WHERE id = ${row.session_id}::uuid AND last_seen_at < now() - interval '10 minutes'`.catch(() => void 0);
	return row;
}
async function endSession(sql, token) {
	await sql`DELETE FROM sessoes WHERE token_hash = ${sha256(token)}`;
}
async function endAllSessions(sql, userId) {
	await sql`DELETE FROM sessoes WHERE user_id = ${userId}::uuid`;
}
/**
* Admin Master na primeira subida: se ainda não há nenhum Master e o .env tem
* MASTER_EMAIL e MASTER_SENHA, cria (ou promove) essa conta. Nunca muda senha de
* quem já existe.
*/
async function bootstrapMaster(sql) {
	const email = (process.env.MASTER_EMAIL || "").trim().toLowerCase();
	const senha = process.env.MASTER_SENHA || "";
	if (!email || senha.length < 8) return;
	const [has] = await sql`SELECT 1 FROM user_roles WHERE role = 'admin_master' LIMIT 1`;
	if (has) return;
	let row = await findUserByEmail(sql, email);
	if (!row) {
		const [created] = await sql`
      INSERT INTO usuarios (email, encrypted_password, user_metadata, app_metadata, email_confirmed_at)
      VALUES (${email}, ${await hashPassword(senha)}, ${sql.json({ full_name: "Eric" })}, ${sql.json({ must_change_password: true })}, now())
      RETURNING *`;
		row = created;
		await sql`INSERT INTO profiles (id, artist_name, contact_email) VALUES (${row.id}::uuid, '', ${email}) ON CONFLICT (id) DO NOTHING`;
	}
	await sql`INSERT INTO user_roles (user_id, role) VALUES (${row.id}::uuid, 'admin_master') ON CONFLICT DO NOTHING`;
	console.log(`[agendapoint] Admin Master pronto: ${email}`);
}
export { verifySignature as C, usernameDe as S, sign as _, authCore_server_tz82_78a_exports as a, tx as b, duasEtapas as c, findUserByEmail as d, findUserById as f, pgc as g, isBanned as h, appSecret as i, endAllSessions as l, isAdmin as m, ERRADO as n, checkPassword as o, hashPassword as p, ErroDuasEtapas as r, createSession as s, ENTRE_DE_NOVO as t, endSession as u, signInWithPassword as v, userFromToken as x, toAuthUser as y };
