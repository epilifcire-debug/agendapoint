import { t as createServerRpc } from "./createServerRpc-LBsI5jNl.mjs";
import { o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-B1VrFtOl.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-D8129hSq.mjs";
import { a as usernameFromEmail, i as normalizeUsername, n as loginEmail, t as USERNAME_RE } from "./login-CiSgp8MC.mjs";
// node_modules/.nitro/vite/services/ssr/assets/adminAccounts.functions-DToFIvVw.js
var accountId = object({ id: string().uuid() });
/** producer = Administrador Produtor; point = Administrador Point (só vê); admin = legado. */
var ROLE_OF = {
	producer: "admin_producer",
	point: "admin_point"
};
async function requireMediumAdmin(id, callerId) {
	if (id === callerId) throw new Error("Você não pode alterar sua própria conta.");
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: roles, error } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", id);
	if (error) throw error;
	if (!roles?.some((row) => row.role === "admin" || row.role === "admin_producer" || row.role === "admin_point") || roles.some((row) => row.role === "admin_master")) throw new Error("Conta não encontrada.");
	return supabaseAdmin;
}
var listAdminAccounts_createServerFn_handler = createServerRpc({
	id: "7a136ee8d4940b01bf4615a5112e382699153f3224aaea4158df5d206d6190de",
	name: "listAdminAccounts",
	filename: "src/lib/adminAccounts.functions.ts"
}, (opts) => listAdminAccounts.__executeServer(opts));
var listAdminAccounts = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listAdminAccounts_createServerFn_handler, async ({ context }) => {
	const { assertMaster } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertMaster(context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: roles, error } = await supabaseAdmin.from("user_roles").select("user_id, role").in("role", [
		"admin",
		"admin_master",
		"admin_producer",
		"admin_point"
	]);
	if (error) throw error;
	const masters = new Set((roles ?? []).filter((row) => row.role === "admin_master").map((row) => row.user_id));
	const admins = new Set((roles ?? []).filter((row) => row.role === "admin" && !masters.has(row.user_id)).map((row) => row.user_id));
	const producers = new Set((roles ?? []).filter((row) => row.role === "admin_producer" && !masters.has(row.user_id) && !admins.has(row.user_id)).map((row) => row.user_id));
	const points = new Set((roles ?? []).filter((row) => row.role === "admin_point" && !masters.has(row.user_id)).map((row) => row.user_id));
	const kindOf = (id) => masters.has(id) ? "master" : admins.has(id) ? "admin" : producers.has(id) ? "producer" : points.has(id) ? "point" : null;
	const { data: linked } = await supabaseAdmin.from("managed_artists").select("producer_id").not("producer_id", "is", null);
	const artistCount = /* @__PURE__ */ new Map();
	for (const row of linked ?? []) if (row.producer_id) artistCount.set(row.producer_id, (artistCount.get(row.producer_id) ?? 0) + 1);
	const accounts = [];
	for (let page = 1;; page++) {
		const { data, error: usersError } = await supabaseAdmin.auth.admin.listUsers({
			page,
			perPage: 100
		});
		if (usersError) throw usersError;
		for (const user of data.users) {
			const kind = kindOf(user.id);
			if (kind) accounts.push({
				id: user.id,
				username: usernameFromEmail(user.email),
				email: String(user.user_metadata?.contact_email ?? (usernameFromEmail(user.email) ? "" : user.email ?? "")),
				name: String(user.user_metadata?.full_name ?? ""),
				createdAt: user.created_at,
				kind,
				active: !user.banned_until || new Date(user.banned_until).getTime() <= Date.now(),
				lastSignInAt: user.last_sign_in_at ?? null,
				provisional: user.app_metadata?.must_change_password === true,
				artists: artistCount.get(user.id) ?? 0,
				isSelf: user.id === context.userId,
				whatsapp: String(user.user_metadata?.whatsapp ?? "")
			});
		}
		if (data.users.length < 100) break;
	}
	return accounts.sort((a, b) => (a.name || a.username || a.email).localeCompare(b.name || b.username || b.email));
});
var createAdminAccount_createServerFn_handler = createServerRpc({
	id: "1b6df34473ced1ebf598d03be977cf24b56d9bcd4a7b208a195497728f771a36",
	name: "createAdminAccount",
	filename: "src/lib/adminAccounts.functions.ts"
}, (opts) => createAdminAccount.__executeServer(opts));
var createAdminAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	name: string().trim().min(2).max(100),
	username: string().transform(normalizeUsername).refine((v) => USERNAME_RE.test(v), "Usuário: 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado."),
	email: string().trim().toLowerCase().max(200).optional().refine((v) => !v || string().email().safeParse(v).success, "E-mail inválido."),
	whatsapp: string().max(30).optional(),
	kind: _enum(["producer", "point"])
}).parse(input)).handler(createAdminAccount_createServerFn_handler, async ({ context, data }) => {
	const { assertMaster } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertMaster(context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const rs = await import("./recuperarSenha.server-CPjdrofv.mjs");
	const whatsapp = rs.whatsappOk(data.whatsapp);
	const senha = rs.senhaProvisoria();
	const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
		email: loginEmail(data.username),
		password: senha,
		email_confirm: true,
		user_metadata: {
			full_name: data.name,
			username: data.username,
			contact_email: data.email || null,
			whatsapp
		},
		app_metadata: {
			must_change_password: true,
			provisoria_expira: new Date(Date.now() + rs.VALIDADE_PROVISORIA_MS).toISOString()
		}
	});
	if (error) {
		if (/already|registered|exists/i.test(error.message)) throw new Error(`O usuário "${data.username}" já existe. Escolha outro.`);
		throw new Error(error.message);
	}
	const { error: roleError } = await supabaseAdmin.from("user_roles").insert({
		user_id: created.user.id,
		role: ROLE_OF[data.kind]
	});
	if (roleError) {
		await supabaseAdmin.auth.admin.deleteUser(created.user.id).catch(() => void 0);
		throw new Error("Não foi possível criar a conta. Tente de novo.");
	}
	const { getSql } = await import("./pg.server-Cx9Adovc.mjs").then((n) => n.n).then((n) => n.n);
	return {
		ok: true,
		...await rs.codigoOuProvisoria(await getSql(), created.user.id, whatsapp, senha)
	};
});
var resetAdminAccountPassword_createServerFn_handler = createServerRpc({
	id: "70f868be668d015c30f490006ad624b06d6ab8cc40bc3cf7f59a1ecaff832805",
	name: "resetAdminAccountPassword",
	filename: "src/lib/adminAccounts.functions.ts"
}, (opts) => resetAdminAccountPassword.__executeServer(opts));
var resetAdminAccountPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => accountId.extend({ whatsapp: string().max(30).optional() }).parse(input)).handler(resetAdminAccountPassword_createServerFn_handler, async ({ context, data }) => {
	const { assertMaster } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertMaster(context.userId);
	const db = await requireMediumAdmin(data.id, context.userId);
	const rs = await import("./recuperarSenha.server-CPjdrofv.mjs");
	const whatsapp = rs.whatsappOk(data.whatsapp);
	const senha = rs.senhaProvisoria();
	const { error } = await db.auth.admin.updateUserById(data.id, {
		password: senha,
		user_metadata: { whatsapp },
		app_metadata: {
			must_change_password: true,
			provisoria_expira: new Date(Date.now() + rs.VALIDADE_PROVISORIA_MS).toISOString()
		}
	});
	if (error) throw new Error(error.message);
	const { getSql } = await import("./pg.server-Cx9Adovc.mjs").then((n) => n.n).then((n) => n.n);
	const { endAllSessions } = await import("./authCore.server-tz82_78a.mjs").then((n) => n.a).then((n) => n.n);
	const sql = await getSql();
	await endAllSessions(sql, data.id);
	return {
		ok: true,
		...await rs.codigoOuProvisoria(sql, data.id, whatsapp, senha)
	};
});
var updateOwnWhatsapp_createServerFn_handler = createServerRpc({
	id: "ab890d00c4cbfb1379b729beba43148fd5d9d74180d104da3c0241ad82202d70",
	name: "updateOwnWhatsapp",
	filename: "src/lib/adminAccounts.functions.ts"
}, (opts) => updateOwnWhatsapp.__executeServer(opts));
var updateOwnWhatsapp = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ whatsapp: string().max(30) }).parse(input)).handler(updateOwnWhatsapp_createServerFn_handler, async ({ context, data }) => {
	const { whatsappOk } = await import("./recuperarSenha.server-CPjdrofv.mjs");
	const whatsapp = whatsappOk(data.whatsapp);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, { user_metadata: { whatsapp } });
	if (error) throw new Error(error.message);
	return {
		ok: true,
		whatsapp
	};
});
var setAdminAccountActive_createServerFn_handler = createServerRpc({
	id: "9bc12b6972f2a6da16eef7f3508128386f5011876d27ef7c37f22f34c2a3db7c",
	name: "setAdminAccountActive",
	filename: "src/lib/adminAccounts.functions.ts"
}, (opts) => setAdminAccountActive.__executeServer(opts));
var setAdminAccountActive = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => accountId.extend({ active: boolean() }).parse(input)).handler(setAdminAccountActive_createServerFn_handler, async ({ context, data }) => {
	const { assertMaster } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertMaster(context.userId);
	const { error } = await (await requireMediumAdmin(data.id, context.userId)).auth.admin.updateUserById(data.id, { ban_duration: data.active ? "none" : "876000h" });
	if (error) throw error;
	(await import("./roles.server-DAIrTKkS.mjs")).forgetRoles(data.id);
	return { ok: true };
});
var deleteAdminAccount_createServerFn_handler = createServerRpc({
	id: "73cc2cc54a1658dfa62b30eeca036a55dd5eb3ce796dcf082daa11918a2ee03a",
	name: "deleteAdminAccount",
	filename: "src/lib/adminAccounts.functions.ts"
}, (opts) => deleteAdminAccount.__executeServer(opts));
var deleteAdminAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => accountId.parse(input)).handler(deleteAdminAccount_createServerFn_handler, async ({ context, data }) => {
	const { assertMaster } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertMaster(context.userId);
	const db = await requireMediumAdmin(data.id, context.userId);
	const { error: transferError } = await db.from("managed_artists").update({ owner_admin_id: context.userId }).eq("owner_admin_id", data.id);
	if (transferError) throw transferError;
	for (const table of ["managed_artist_events", "managed_artist_media"]) {
		const { error: childError } = await db.from(table).update({ owner_admin_id: context.userId }).eq("owner_admin_id", data.id);
		if (childError) throw new Error("A transferência dos dados do artista não terminou. A conta não foi excluída; tente novamente.");
	}
	const { error } = await db.auth.admin.deleteUser(data.id);
	if (error) throw new Error("Artistas transferidos ao Master, mas a exclusão da conta falhou. Tente novamente.");
	(await import("./roles.server-DAIrTKkS.mjs")).forgetRoles(data.id);
	return { ok: true };
});
var changeOwnPassword_createServerFn_handler = createServerRpc({
	id: "0ffefce2c0db5b535ed2883071eea1b9e271e70c986f968cb1c0c1c92e328f03",
	name: "changeOwnPassword",
	filename: "src/lib/adminAccounts.functions.ts"
}, (opts) => changeOwnPassword.__executeServer(opts));
var changeOwnPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ password: string().min(8).max(72) }).parse(input)).handler(changeOwnPassword_createServerFn_handler, async ({ context, data }) => {
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: current, error: readError } = await supabaseAdmin.auth.admin.getUserById(context.userId);
	if (readError || !current?.user) throw new Error("Não foi possível confirmar sua conta. Entre de novo.");
	const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
		password: data.password,
		app_metadata: {
			...current.user.app_metadata ?? {},
			must_change_password: false,
			provisoria_expira: null
		}
	});
	if (error) throw new Error(error.message);
	return { ok: true };
});
export { changeOwnPassword_createServerFn_handler, createAdminAccount_createServerFn_handler, deleteAdminAccount_createServerFn_handler, listAdminAccounts_createServerFn_handler, resetAdminAccountPassword_createServerFn_handler, setAdminAccountActive_createServerFn_handler, updateOwnWhatsapp_createServerFn_handler };
