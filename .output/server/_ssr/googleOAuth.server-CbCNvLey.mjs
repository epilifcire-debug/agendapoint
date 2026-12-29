import { n as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D3KUYPsf.mjs";
import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
// node_modules/.nitro/vite/services/ssr/assets/googleOAuth.server-CbCNvLey.js
var googleOAuth_server_CbCNvLey_exports = /* @__PURE__ */ __exportAll({ n: () => googleOAuth_server_exports });
function key() {
	const raw = process.env.APP_USER_CONNECTION_KEY_SECRET;
	if (!raw) throw new Error("APP_USER_CONNECTION_KEY_SECRET is not set");
	return Buffer.from(raw, "base64");
}
function encryptConnectionKey(plaintext) {
	const iv = randomBytes(12);
	const cipher = createCipheriv("aes-256-gcm", key(), iv);
	const ct = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
	return Buffer.concat([
		iv,
		cipher.getAuthTag(),
		ct
	]).toString("base64");
}
function decryptConnectionKey(stored) {
	const buf = Buffer.from(stored, "base64");
	const iv = buf.subarray(0, 12);
	const tag = buf.subarray(12, 28);
	const ct = buf.subarray(28);
	const decipher = createDecipheriv("aes-256-gcm", key(), iv);
	decipher.setAuthTag(tag);
	return Buffer.concat([decipher.update(ct), decipher.final()]).toString("utf8");
}
async function saveConnectionKeyForUser(userId, connectorId, connectionAPIKey) {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { error } = await supabaseAdmin.from("app_user_connections").upsert({
		user_id: userId,
		connector_id: connectorId,
		connection_key_ciphertext: encryptConnectionKey(connectionAPIKey),
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}, { onConflict: "user_id,connector_id" });
	if (error) throw error;
}
async function getConnectionKeyForUser(userId, connectorId) {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { data, error } = await supabaseAdmin.from("app_user_connections").select("connection_key_ciphertext").eq("user_id", userId).eq("connector_id", connectorId).maybeSingle();
	if (error) throw error;
	return data ? decryptConnectionKey(data.connection_key_ciphertext) : null;
}
async function deleteConnectionKeyForUser(userId, connectorId) {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { error } = await supabaseAdmin.from("app_user_connections").delete().eq("user_id", userId).eq("connector_id", connectorId);
	if (error) throw error;
}
/**
* Integração direta com o Google Calendar (OAuth 2.0, sem gateway do Lovable).
* Server-only: lê segredos e guarda o refresh token cifrado em app_user_connections.
*/
var googleOAuth_server_exports = /* @__PURE__ */ __exportAll$1({
	buildGoogleAuthorizationUrl: () => buildGoogleAuthorizationUrl,
	disconnectGoogle: () => disconnectGoogle,
	exchangeGoogleCode: () => exchangeGoogleCode,
	googleApiFetch: () => googleApiFetch,
	googleConnectionStatus: () => googleConnectionStatus,
	verifyOAuthState: () => verifyOAuthState
});
var GOOGLE_CONNECTOR_ID = "google_calendar";
var GOOGLE_SCOPES = ["https://www.googleapis.com/auth/calendar.events"];
var AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
var TOKEN_URL = "https://oauth2.googleapis.com/token";
var REVOKE_URL = "https://oauth2.googleapis.com/revoke";
var API_BASE = "https://www.googleapis.com";
var STATE_TTL_MS = 6e5;
function env(name) {
	const value = process.env[name];
	if (!value) throw new Error(`${name} não configurada no servidor.`);
	return value;
}
/** Google só funciona com as três variáveis configuradas; sem elas o app ignora a integração. */
function googleEnabled() {
	return !!(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET && process.env.APP_USER_CONNECTION_KEY_SECRET);
}
function googleRedirectUri(fallbackOrigin) {
	const origin = (process.env.APP_URL || fallbackOrigin || "").replace(/\/+$/, "");
	if (!origin) throw new Error("APP_URL não configurada no servidor.");
	return `${origin}/oauth/google/return`;
}
var b64url = (buf) => buf.toString("base64url");
function sign(payload) {
	return b64url(createHmac("sha256", env("APP_USER_CONNECTION_KEY_SECRET")).update(payload).digest());
}
function createOAuthState(userId) {
	const payload = b64url(Buffer.from(JSON.stringify({
		u: userId,
		e: Date.now() + STATE_TTL_MS,
		n: b64url(randomBytes(12))
	})));
	return `${payload}.${sign(payload)}`;
}
function verifyOAuthState(state, userId) {
	const [payload, signature] = state.split(".");
	if (!payload || !signature) throw new Error("Estado OAuth inválido.");
	const expected = Buffer.from(sign(payload));
	const received = Buffer.from(signature);
	if (expected.length !== received.length || !timingSafeEqual(expected, received)) throw new Error("Estado OAuth inválido.");
	const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
	if (data.u !== userId) throw new Error("A autorização pertence a outra conta.");
	if (Date.now() > data.e) throw new Error("A autorização expirou. Tente novamente.");
}
function buildGoogleAuthorizationUrl(userId, fallbackOrigin) {
	if (!googleEnabled()) throw new Error("A integração com o Google não está ativada neste servidor.");
	return `${AUTH_URL}?${new URLSearchParams({
		client_id: env("GOOGLE_OAUTH_CLIENT_ID"),
		redirect_uri: googleRedirectUri(fallbackOrigin),
		response_type: "code",
		scope: GOOGLE_SCOPES.join(" "),
		access_type: "offline",
		prompt: "consent",
		include_granted_scopes: "true",
		state: createOAuthState(userId)
	}).toString()}`;
}
async function exchangeGoogleCode(userId, code) {
	const res = await fetch(TOKEN_URL, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			code,
			client_id: env("GOOGLE_OAUTH_CLIENT_ID"),
			client_secret: env("GOOGLE_OAUTH_CLIENT_SECRET"),
			redirect_uri: googleRedirectUri(),
			grant_type: "authorization_code"
		})
	});
	const body = await res.json().catch(() => ({}));
	if (!res.ok) throw new Error(`Google recusou a autorização (${res.status}): ${body.error_description ?? body.error ?? ""}`);
	if (!body.refresh_token) throw new Error("O Google não retornou acesso offline. Remova o app em myaccount.google.com/permissions e conecte novamente.");
	const stored = {
		v: 2,
		refresh_token: body.refresh_token,
		scope: body.scope,
		connected_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	await saveConnectionKeyForUser(userId, GOOGLE_CONNECTOR_ID, JSON.stringify(stored));
	if (body.access_token) tokenCache.set(userId, {
		token: body.access_token,
		exp: Date.now() + (Number(body.expires_in ?? 3600) - 60) * 1e3
	});
}
async function readStored(userId) {
	const raw = await getConnectionKeyForUser(userId, GOOGLE_CONNECTOR_ID);
	if (!raw) return null;
	try {
		const parsed = JSON.parse(raw);
		if (parsed?.v === 2 && parsed.refresh_token) return parsed;
	} catch {}
	return "legacy";
}
async function googleConnectionStatus(userId) {
	if (!googleEnabled()) return "disconnected";
	const stored = await readStored(userId);
	return stored === null ? "disconnected" : stored === "legacy" ? "legacy" : "connected";
}
var tokenCache = /* @__PURE__ */ new Map();
async function accessTokenFor(userId) {
	const cached = tokenCache.get(userId);
	if (cached && cached.exp > Date.now()) return cached.token;
	const stored = await readStored(userId);
	if (!stored || stored === "legacy") return null;
	const res = await fetch(TOKEN_URL, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			client_id: env("GOOGLE_OAUTH_CLIENT_ID"),
			client_secret: env("GOOGLE_OAUTH_CLIENT_SECRET"),
			refresh_token: stored.refresh_token,
			grant_type: "refresh_token"
		})
	});
	const body = await res.json().catch(() => ({}));
	if (!res.ok) {
		if (body.error === "invalid_grant") await deleteConnectionKeyForUser(userId, GOOGLE_CONNECTOR_ID);
		return null;
	}
	tokenCache.set(userId, {
		token: body.access_token,
		exp: Date.now() + (Number(body.expires_in ?? 3600) - 60) * 1e3
	});
	return body.access_token;
}
/** Chama a API do Google como o usuário. Retorna null quando não há conexão válida. */
async function googleApiFetch(userId, path, init) {
	if (!googleEnabled()) return null;
	const token = await accessTokenFor(userId);
	if (!token) return null;
	const headers = new Headers(init?.headers);
	headers.set("Authorization", `Bearer ${token}`);
	return fetch(`${API_BASE}${path.startsWith("/") ? path : `/${path}`}`, {
		...init,
		headers
	});
}
async function disconnectGoogle(userId) {
	const stored = await readStored(userId);
	if (stored && stored !== "legacy") await fetch(`${REVOKE_URL}?token=${encodeURIComponent(stored.refresh_token)}`, { method: "POST" }).catch(() => void 0);
	tokenCache.delete(userId);
	await deleteConnectionKeyForUser(userId, GOOGLE_CONNECTOR_ID);
}
export { googleOAuth_server_CbCNvLey_exports as n, googleApiFetch as t };
