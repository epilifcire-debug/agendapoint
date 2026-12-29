import { getRoles } from "./roles.server-DAIrTKkS.mjs";
// node_modules/.nitro/vite/services/ssr/assets/adminGuard.server-D1Ma4e21.js
/** Throws unless the current user has an administrative role (admin or admin_master). */
async function assertAdmin(_supabase, userId) {
	const roles = await getRoles(userId);
	if (!roles.isAdmin) throw new Error("Acesso restrito");
	return roles;
}
/** Throws unless the current user is the Admin Master. */
async function assertMaster(userId) {
	const roles = await getRoles(userId);
	if (!roles.isMaster) throw new Error("Acesso restrito");
	return roles;
}
/** Master, Administrador, Produtor or Point: anyone who may see some artist. */
async function assertManager(userId) {
	const roles = await getRoles(userId);
	if (!roles.isAdmin && !roles.isProducer && !roles.isPoint) throw new Error("Acesso restrito");
	return roles;
}
/**
* Checks what this user may do with one managed artist.
*  - Master: everything.
*  - Administrador: only artists they own (owner_admin_id).
*  - Admin Produtor: read + "agenda" (shows + gallery) of artists linked to them.
*  - Administrador Point: "read" of every artist.
*/
async function assertArtistAccess(userId, artistId, need) {
	const roles = await assertManager(userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: artist } = await supabaseAdmin.from("managed_artists").select("id, owner_admin_id, producer_id").eq("id", artistId).maybeSingle();
	if (!(!!artist && (roles.isMaster || roles.isAdmin && artist.owner_admin_id === userId || roles.isProducer && need !== "profile" && artist.producer_id === userId || roles.isPoint && need === "read")) || !artist) throw new Error("Artista não encontrado ou sem permissão.");
	return {
		roles,
		artist
	};
}
export { assertAdmin, assertArtistAccess, assertManager, assertMaster };
