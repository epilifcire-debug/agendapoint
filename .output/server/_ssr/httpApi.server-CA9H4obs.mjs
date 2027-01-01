import { t as getSql } from "./pg.server-DyPSEabi.mjs";
import { S as usernameDe, b as tx, c as duasEtapas, f as findUserById, g as pgc, h as isBanned, l as endAllSessions, m as isAdmin, n as ERRADO, o as checkPassword, p as hashPassword, r as ErroDuasEtapas, s as createSession, t as ENTRE_DE_NOVO, u as endSession, v as signInWithPassword, x as userFromToken, y as toAuthUser } from "./authCore.server-tz82_78a.mjs";
import { AVISO_CODIGO, ErroCodigo, conferirCodigo, contaPorLogin, contar, enviarCodigo, excedeu, trocarComCodigo } from "./recuperarSenha.server-op-AMu_S.mjs";
import { checkFileUrl, checkUploadToken, readFile, saveFile, signedFileUrl } from "./pgClient.server-DkRS7z5o.mjs";
// node_modules/.nitro/vite/services/ssr/assets/httpApi.server-CA9H4obs.js
/**
* Rotas HTTP próprias (fora das server functions): login, sessão e arquivos.
* Chamadas por src/server.ts antes do TanStack Start.
*/
var json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), {
	status,
	headers: {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store",
		...headers
	}
});
var bearer = (req) => {
	const h = req.headers.get("authorization") ?? "";
	return h.startsWith("Bearer ") ? h.slice(7).trim() : null;
};
var MAX_UPLOAD = 6291456;
var IMAGE_TYPES = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/gif"
]);
var JANELA_LOGIN = 300;
async function tooMany(sql, ip, login = "") {
	return await excedeu(sql, `login-ip:${ip}`, 10, JANELA_LOGIN) || !!login && await excedeu(sql, `login:${login}`, 10, JANELA_LOGIN);
}
async function countFail(sql, ip, login = "") {
	await contar(sql, `login-ip:${ip}`, JANELA_LOGIN);
	if (login) await contar(sql, `login:${login}`, JANELA_LOGIN);
}
var clientIp = (req) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
async function readJson(req) {
	try {
		return await req.json();
	} catch {
		return {};
	}
}
function splitFilePath(pathname) {
	const [bucketEnc, ...parts] = pathname.slice(14).split("/");
	const bucket = decodeURIComponent(bucketEnc ?? "");
	const path = parts.map((p) => decodeURIComponent(p)).join("/");
	if (!bucket || !path || path.includes("..") || path.length > 500) return null;
	return {
		bucket,
		path
	};
}
var etapaToken = (body) => typeof body.etapa_token === "string" ? body.etapa_token : null;
async function rotaDuasEtapas(sql, req, action) {
	const de = duasEtapas();
	const post = req.method === "POST";
	const body = post ? await readJson(req) : {};
	if (action === "etapa/estado" && post) {
		const t = etapaToken(body);
		return json({ etapa: await tx(sql, async (c) => await de.lerEtapa(c, t, "codigo") ? "codigo" : await de.lerEtapa(c, t, "cadastrar") ? "cadastrar" : null) });
	}
	if (action === "etapa/confirmar" && post) {
		const r = await tx(sql, async (c) => {
			const e = await de.lerEtapa(c, etapaToken(body), "codigo");
			if (!e) throw new ErroDuasEtapas(400, ENTRE_DE_NOVO);
			if (!await de.segundaEtapa(c, e.user_id, body.codigo)) {
				await de.errouEtapa(c, e);
				return null;
			}
			await de.fecharEtapa(c, e);
			return e.user_id;
		});
		if (!r) throw new ErroDuasEtapas(400, ERRADO);
		const row = await findUserById(sql, r);
		if (!row) throw new ErroDuasEtapas(400, ENTRE_DE_NOVO);
		return json({ session: await createSession(sql, row, true) });
	}
	/** Quem cadastra: a etapa "cadastrar" aberta depois da senha, ou o admin logado (Perfil, com a senha). */
	async function quem(c) {
		const e = await de.lerEtapa(c, etapaToken(body), "cadastrar");
		if (e) return {
			id: e.user_id,
			de: e.token_hash,
			etapa: e
		};
		const row = await userFromToken(sql, bearer(req));
		if (!row) throw new ErroDuasEtapas(401, "Sessão expirada. Entre novamente.");
		if (!await isAdmin(sql, row.id)) throw new ErroDuasEtapas(403, "Só administradores usam as duas etapas.");
		return {
			id: row.id,
			de: null,
			row
		};
	}
	if (action === "duas-etapas/iniciar" && post) {
		const ip = clientIp(req);
		const r = await tx(sql, async (c) => {
			const q = await quem(c);
			if (!q.de) {
				if (await tooMany(sql, ip)) throw new ErroDuasEtapas(429, "Muitas tentativas. Espere alguns minutos e tente de novo.");
				if (!await checkPassword(String(body.senha ?? "").slice(0, 200), q.row.encrypted_password)) {
					await countFail(sql, ip);
					return { senhaErrada: true };
				}
			}
			const row = q.row ?? await findUserById(sql, q.id);
			return { qr: await de.iniciar(c, q.id, usernameDe(row?.email ?? "admin"), {
				de: q.de,
				codigoAtual: body.codigo
			}) };
		});
		if ("senhaErrada" in r) throw new ErroDuasEtapas(400, "Senha incorreta.");
		if (!r.qr) throw new ErroDuasEtapas(400, ERRADO);
		return json(r.qr);
	}
	if (action === "duas-etapas/ativar" && post) {
		const r = await tx(sql, async (c) => {
			const q = await quem(c);
			const reserva = await de.ativar(c, q.id, q.de, body.codigo);
			if (!reserva) {
				if (q.etapa) await de.errouEtapa(c, q.etapa);
				return null;
			}
			return {
				id: q.id,
				reserva
			};
		});
		if (!r) throw new ErroDuasEtapas(400, ERRADO);
		await endAllSessions(sql, r.id);
		const row = await findUserById(sql, r.id);
		return json({
			reserva: r.reserva,
			session: await createSession(sql, row, true)
		});
	}
	if (action === "duas-etapas" && req.method === "GET") {
		const row = await userFromToken(sql, bearer(req));
		if (!row) return json({ error: "Sessão expirada. Entre novamente." }, 401);
		const c = pgc(sql);
		const [master] = await sql`SELECT 1 FROM user_roles WHERE user_id = ${row.id}::uuid AND role = 'admin_master'`;
		return json({
			...await de.resumo(c, row.id),
			admin: await isAdmin(sql, row.id),
			cadastrados: master ? await de.cadastrados(c) : []
		});
	}
	if (action === "duas-etapas/zerar" && post) {
		const row = await userFromToken(sql, bearer(req));
		if (!row) return json({ error: "Sessão expirada. Entre novamente." }, 401);
		const [master] = await sql`SELECT 1 FROM user_roles WHERE user_id = ${row.id}::uuid AND role = 'admin_master'`;
		if (!master) return json({ error: "Só o Administrador Master zera as duas etapas." }, 403);
		const alvo = String(body.user_id ?? "");
		if (alvo === row.id) return json({ error: "Para trocar o seu celular, use Meu perfil > Duas etapas." }, 400);
		if (!await findUserById(sql, alvo)) return json({ error: "Conta não encontrada." }, 404);
		await tx(sql, (c) => de.zerar(c, alvo));
		await endAllSessions(sql, alvo);
		console.log("[agendapoint] duas_etapas_zeradas", {
			por: row.id,
			de: alvo
		});
		return json({ ok: true });
	}
	return null;
}
async function handleApi(req, url) {
	const { pathname } = url;
	if (!pathname.startsWith("/api/")) return null;
	if (pathname === "/api/saude") try {
		await (await getSql())`SELECT 1`;
		return json({
			ok: true,
			versao: "3.3.1",
			banco: "ok"
		});
	} catch {
		return json({
			ok: false,
			versao: "3.3.1",
			banco: "fora"
		}, 503);
	}
	if (pathname.startsWith("/api/auth/")) {
		const sql = await getSql();
		const action = pathname.slice(10);
		if (action === "entrar" && req.method === "POST") {
			const ip = clientIp(req);
			const body = await readJson(req);
			const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
			const password = String(body.password ?? "").slice(0, 200);
			if (await tooMany(sql, ip, email)) return json({ error: "Muitas tentativas. Espere alguns minutos e tente de novo." }, 429);
			if (!email || !password) return json({ error: "Invalid login credentials" }, 400);
			const r = await signInWithPassword(sql, email, password);
			if ("error" in r) {
				await countFail(sql, ip, email);
				return json({ error: r.error }, 400);
			}
			if ("etapa" in r) {
				if (body.etapas !== true) return json({ error: "Feche e abra o app de novo para atualizar antes de entrar." }, 400);
				return json({
					etapa: r.etapa,
					etapa_token: r.etapaToken
				});
			}
			return json({ session: r.session });
		}
		if (action.startsWith("codigo/") && req.method === "POST") {
			const body = await readJson(req);
			const de = duasEtapas();
			const login = String(body.login ?? "").trim().toLowerCase().slice(0, 200);
			try {
				if (action === "codigo/pedir") {
					if (!login) return json({ error: "Informe o usuário ou o e-mail." }, 400);
					const ip = clientIp(req);
					const conta = await contaPorLogin(sql, login);
					const chave = `codigo:${conta?.id ?? login}`;
					if (await excedeu(sql, chave, 3, 3600) || await excedeu(sql, `codigo-ip:${ip}`, 10, 3600)) return json({ error: "Muitos pedidos de código. Espere uma hora e tente de novo." }, 429);
					await contar(sql, chave, 3600);
					await contar(sql, `codigo-ip:${ip}`, 3600);
					const whatsapp = conta && !isBanned(conta) ? String(conta.user_metadata?.whatsapp ?? "") : "";
					if (conta && whatsapp && !await tx(sql, (c) => de.cadastrado(c, conta.id))) await enviarCodigo(sql, conta.id, whatsapp).catch((e) => console.error("[agendapoint] código pelo WhatsApp:", e instanceof Error ? e.message : e));
					return json({
						ok: true,
						aviso: AVISO_CODIGO
					});
				}
				if (action === "codigo/autenticador") {
					const senha = String(body.senha ?? "");
					if (!login) return json({ error: "Informe o usuário ou o e-mail." }, 400);
					if (senha.length < 8 || senha.length > 72) return json({ error: "A senha precisa ter de 8 a 72 caracteres." }, 400);
					const ip = clientIp(req);
					const conta = await contaPorLogin(sql, login);
					const chave = `autenticador:${conta?.id ?? login}`;
					if (await excedeu(sql, chave, 5, 900) || await excedeu(sql, `autenticador-ip:${ip}`, 10, 900)) return json({ error: "Muitas tentativas. Espere 15 minutos e tente de novo." }, 429);
					await contar(sql, chave, 900);
					await contar(sql, `autenticador-ip:${ip}`, 900);
					if (!(!!conta && !isBanned(conta) && await tx(sql, async (c) => await de.cadastrado(c, conta.id) && await de.segundaEtapa(c, conta.id, body.codigo))) || !conta) return json({ error: "Código incorreto ou já usado. Se a conta não usa o Authenticator, peça o código pelo WhatsApp." }, 400);
					await trocarComCodigo(sql, conta, null, senha);
					console.log("[agendapoint] senha_trocada_pelo_autenticador", { de: conta.id });
					const row = await findUserById(sql, conta.id);
					if (!row) return json({ error: "Conta não encontrada." }, 400);
					return json({ session: await createSession(sql, row, true) });
				}
				if (action === "codigo/verificar") {
					await conferirCodigo(sql, login, String(body.codigo ?? ""));
					return json({ ok: true });
				}
				if (action === "codigo/confirmar") {
					const senha = String(body.senha ?? "");
					if (senha.length < 8 || senha.length > 72) return json({ error: "A senha precisa ter de 8 a 72 caracteres." }, 400);
					const { conta, codigoId } = await conferirCodigo(sql, login, String(body.codigo ?? ""));
					await trocarComCodigo(sql, conta, codigoId, senha);
					console.log("[agendapoint] senha_trocada_por_codigo", { de: conta.id });
					const r = await signInWithPassword(sql, conta.email, senha);
					if ("error" in r) return json({ error: r.error }, 400);
					if ("etapa" in r) return json({
						etapa: r.etapa,
						etapa_token: r.etapaToken
					});
					return json({ session: r.session });
				}
			} catch (e) {
				if (e instanceof ErroCodigo) return json({ error: e.message }, e.status);
				throw e;
			}
			return json({ error: "Rota não encontrada" }, 404);
		}
		if (action.startsWith("etapa") || action.startsWith("duas-etapas")) try {
			const r = await rotaDuasEtapas(sql, req, action);
			if (r) return r;
		} catch (e) {
			if (e instanceof ErroDuasEtapas) return json({ error: e.message }, e.status);
			throw e;
		}
		const token = bearer(req);
		const row = await userFromToken(sql, token);
		if (action === "sair" && req.method === "POST") {
			if (token) await endSession(sql, token).catch(() => void 0);
			return json({ ok: true });
		}
		if (!row) return json({ error: "Sessão expirada. Entre novamente." }, 401);
		if (action === "usuario" && req.method === "GET") return json({ user: toAuthUser(row) });
		if (action === "senha" && req.method === "POST") {
			const body = await readJson(req);
			const password = String(body.password ?? "");
			if (password.length < 8 || password.length > 72) return json({ error: "A senha precisa ter de 8 a 72 caracteres." }, 400);
			const [updated] = await sql`
        UPDATE usuarios SET encrypted_password = ${await hashPassword(password)},
          app_metadata = app_metadata - 'must_change_password' - 'provisoria_expira'
        WHERE id = ${row.id}::uuid RETURNING *`;
			return json({ user: toAuthUser(updated) });
		}
		if (action === "link-arquivo" && req.method === "GET") {
			const bucket = url.searchParams.get("bucket") || "avatars";
			const path = (url.searchParams.get("path") || "").replace(/^\/+/, "");
			const ttl = Math.min(Math.max(Number(url.searchParams.get("ttl")) || 86400, 60), 2592e3);
			if (!path.startsWith(`${row.id}/`) || path.includes("..")) return json({ error: "Sem permissão" }, 403);
			return json({
				signedUrl: signedFileUrl(bucket, path, ttl),
				path
			});
		}
		return json({ error: "Rota não encontrada" }, 404);
	}
	if (pathname.startsWith("/api/arquivos/")) {
		const target = splitFilePath(pathname);
		if (!target) return json({ error: "Arquivo inválido" }, 400);
		const { bucket, path } = target;
		if (req.method === "GET" || req.method === "HEAD") {
			if (!checkFileUrl(bucket, path, url.searchParams.get("e") ?? "", url.searchParams.get("s") ?? "")) return new Response("Link vencido ou inválido", { status: 403 });
			const file = await readFile(bucket, path);
			if (!file) return new Response("Arquivo não encontrado", { status: 404 });
			return new Response(req.method === "HEAD" ? null : new Uint8Array(file.data), {
				status: 200,
				headers: {
					"content-type": file.content_type,
					"content-length": String(file.data.byteLength),
					"cache-control": "private, max-age=86400",
					"x-content-type-options": "nosniff"
				}
			});
		}
		if (req.method === "PUT" || req.method === "POST") {
			const token = url.searchParams.get("token");
			let allowed = false;
			if (token) allowed = checkUploadToken(bucket, path, token);
			else {
				const row = await userFromToken(await getSql(), bearer(req));
				allowed = !!row && path.startsWith(`${row.id}/`);
			}
			if (!allowed) return json({ error: "Envio não autorizado. Tente de novo." }, 403);
			const type = (req.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
			if (bucket === "avatars" && !IMAGE_TYPES.has(type)) return json({ error: "Envie uma imagem JPG, PNG ou WebP." }, 415);
			if (Number(req.headers.get("content-length") ?? 0) > MAX_UPLOAD) return json({ error: "Arquivo grande demais (máximo 5 MB)." }, 413);
			const bytes = new Uint8Array(await req.arrayBuffer());
			if (!bytes.byteLength) return json({ error: "Arquivo vazio." }, 400);
			if (bytes.byteLength > MAX_UPLOAD) return json({ error: "Arquivo grande demais (máximo 5 MB)." }, 413);
			await saveFile(bucket, path, bytes, type);
			return json({
				path,
				Key: `${bucket}/${path}`
			});
		}
		return json({ error: "Método não permitido" }, 405);
	}
	return null;
}
export { handleApi };
