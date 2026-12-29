// node_modules/.nitro/vite/services/ssr/assets/roles.server-DNTmFYAg.js
async function admin() {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	return supabaseAdmin;
}
var ROLE_TTL_MS = 15e3;
var roleCache = /* @__PURE__ */ new Map();
function getRoles(userId) {
	const hit = roleCache.get(userId);
	if (hit && Date.now() - hit.at < ROLE_TTL_MS) return hit.value;
	const value = loadRoles(userId).catch((error) => {
		roleCache.delete(userId);
		throw error;
	});
	roleCache.set(userId, {
		at: Date.now(),
		value
	});
	if (roleCache.size > 500) roleCache.delete(roleCache.keys().next().value);
	return value;
}
/** Call after changing someone's roles or blocking an account. */
function forgetRoles(userId) {
	if (userId) roleCache.delete(userId);
	else roleCache.clear();
}
async function loadRoles(userId) {
	const db = await admin();
	const { data } = await db.from("user_roles").select("role").eq("user_id", userId);
	const roles = new Set((data ?? []).map((r) => String(r.role)));
	if (roles.has("admin") || roles.has("admin_master") || roles.has("admin_producer") || roles.has("admin_point")) {
		const { data: account, error } = await db.auth.admin.getUserById(userId);
		if (error || !account.user || account.user.banned_until && new Date(account.user.banned_until).getTime() > Date.now()) return {
			isAdmin: false,
			isMaster: false,
			isMediumAdmin: false,
			isArtist: false,
			isProducer: false,
			isPoint: false
		};
	}
	const isMaster = roles.has("admin_master");
	const isMediumAdmin = roles.has("admin") && !isMaster;
	return {
		isAdmin: isMaster || roles.has("admin"),
		isMaster,
		isMediumAdmin,
		isArtist: roles.has("artist") && !isMaster && !roles.has("admin") && !roles.has("admin_producer") && !roles.has("admin_point"),
		isProducer: roles.has("admin_producer") && !isMaster && !roles.has("admin"),
		isPoint: roles.has("admin_point") && !isMaster && !roles.has("admin") && !roles.has("admin_producer")
	};
}
/** Ids of users that hold any administrative role. */
async function adminUserIds() {
	const { data } = await (await admin()).from("user_roles").select("user_id, role").in("role", ["admin", "admin_master"]);
	return new Set((data ?? []).map((r) => r.user_id));
}
async function producerIds() {
	const { data } = await (await admin()).from("user_roles").select("user_id").eq("role", "admin_producer");
	return new Set((data ?? []).map((r) => r.user_id));
}
async function masterAdminIds() {
	const { data } = await (await admin()).from("user_roles").select("user_id").eq("role", "admin_master");
	return new Set((data ?? []).map((r) => r.user_id));
}
/** Ids of real artists: artist role AND no administrative role. */
async function artistUserIds(viewerId) {
	const db = await admin();
	const roles = await getRoles(viewerId);
	if (!roles.isAdmin) return /* @__PURE__ */ new Set();
	const { data } = await db.from("user_roles").select("user_id").eq("role", "artist");
	const artists = new Set((data ?? []).map((r) => r.user_id));
	for (const a of await adminUserIds()) artists.delete(a);
	for (const p of await producerIds()) artists.delete(p);
	const { data: managed, error } = await db.from("managed_artists").select("legacy_auth_user_id, owner_admin_id").not("legacy_auth_user_id", "is", null);
	if (error) throw error;
	return new Set((managed ?? []).filter((row) => roles.isMaster || row.owner_admin_id === viewerId).map((row) => row.legacy_auth_user_id).filter((id) => typeof id === "string" && artists.has(id)));
}
/** Admin agendas explicitly shared (read-only) with this viewer. */
async function sharedAgendaOwnersFor(viewerId) {
	const { data } = await (await admin()).from("admin_agenda_access").select("owner_user_id").eq("viewer_user_id", viewerId);
	return new Set((data ?? []).map((r) => r.owner_user_id));
}
/**
* Every agenda owner this user may read:
*  - legacy artists assigned to this administrator (or all for Master)
*  - their own agenda
*  - other administrators' agendas ONLY when explicitly shared with them
* Being an admin (or admin_master) grants nothing over another admin's agenda.
*/
async function allowedAgendaOwnerIds(viewerId) {
	const allowed = await artistUserIds(viewerId);
	allowed.add(viewerId);
	for (const id of await sharedAgendaOwnersFor(viewerId)) allowed.add(id);
	return allowed;
}
export { adminUserIds, allowedAgendaOwnerIds, artistUserIds, forgetRoles, getRoles, masterAdminIds, sharedAgendaOwnersFor };
