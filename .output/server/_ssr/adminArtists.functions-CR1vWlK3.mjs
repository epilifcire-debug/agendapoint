import { t as createServerRpc } from "./createServerRpc-B5g-mw5x.mjs";
import { o as object, r as boolean, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-CP_qofEa.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-Dv4Zhssl.mjs";
// node_modules/.nitro/vite/services/ssr/assets/adminArtists.functions-CR1vWlK3.js
var CONNECTOR_ID = "google_calendar";
var EditableSchema = object({
	artist_name: string().trim().min(1).max(80),
	handle: string().trim().min(2).max(40).regex(/^[a-z0-9_.-]+$/i).optional().nullable(),
	city: string().trim().max(80).optional().nullable(),
	genre: string().trim().max(80).optional().nullable(),
	bio: string().trim().max(500).optional().nullable(),
	phone: string().trim().max(30).optional().nullable(),
	whatsapp: string().trim().max(30).optional().nullable(),
	show_whatsapp: boolean().optional(),
	contact_email: string().trim().max(200).optional().nullable(),
	instagram: string().trim().max(200).optional().nullable(),
	tiktok: string().trim().max(200).optional().nullable(),
	twitter: string().trim().max(200).optional().nullable(),
	youtube: string().trim().max(200).optional().nullable(),
	spotify: string().trim().max(200).optional().nullable(),
	soundcloud: string().trim().max(200).optional().nullable()
});
var listArtistsForAdmin_createServerFn_handler = createServerRpc({
	id: "c496ba356daa0de9e4c2701d7f409c4e37108ded8bbd851741dda83b5dd891f0",
	name: "listArtistsForAdmin",
	filename: "src/lib/adminArtists.functions.ts"
}, (opts) => listArtistsForAdmin.__executeServer(opts));
var listArtistsForAdmin = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listArtistsForAdmin_createServerFn_handler, async ({ context }) => {
	const { assertAdmin } = await import("./adminGuard.server-BH1KjTX8.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { artistUserIds } = await import("./roles.server-DNTmFYAg.mjs");
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const ids = Array.from(await artistUserIds(context.userId));
	if (ids.length === 0) return { artists: [] };
	const { data: profiles, error } = await supabaseAdmin.from("profiles").select("*").in("id", ids).order("artist_name", { ascending: true });
	if (error) throw error;
	const { data: conns } = await supabaseAdmin.from("app_user_connections").select("user_id").eq("connector_id", CONNECTOR_ID);
	const connected = new Set((conns ?? []).map((c) => c.user_id));
	return { artists: (profiles ?? []).map((p) => ({
		id: p.id,
		artist_name: p.artist_name ?? "",
		handle: p.handle ?? null,
		city: p.city ?? null,
		genre: p.genre ?? null,
		bio: p.bio ?? null,
		phone: p.phone ?? null,
		whatsapp: p.whatsapp ?? null,
		show_whatsapp: p.show_whatsapp === true,
		contact_email: p.contact_email ?? null,
		instagram: p.instagram ?? null,
		tiktok: p.tiktok ?? null,
		twitter: p.twitter ?? null,
		youtube: p.youtube ?? null,
		spotify: p.spotify ?? null,
		soundcloud: p.soundcloud ?? null,
		calendar: connected.has(p.id) ? "connected" : "disconnected"
	})) };
});
var updateArtistAsAdmin_createServerFn_handler = createServerRpc({
	id: "370c71bd747f537dd9577c9b4476cd4ec2c5231c9ea866b2cb3c335b9711aeb2",
	name: "updateArtistAsAdmin",
	filename: "src/lib/adminArtists.functions.ts"
}, (opts) => updateArtistAsAdmin.__executeServer(opts));
var updateArtistAsAdmin = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ id: string().uuid() }).merge(EditableSchema).parse(input)).handler(updateArtistAsAdmin_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-BH1KjTX8.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { artistUserIds } = await import("./roles.server-DNTmFYAg.mjs");
	if (!(await artistUserIds(context.userId)).has(data.id)) throw new Error("Artista não encontrado ou sem permissão.");
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { id, ...fields } = data;
	const { error } = await supabaseAdmin.from("profiles").update({
		...fields,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", id);
	if (error) throw error;
	return { ok: true };
});
var getAdminStats_createServerFn_handler = createServerRpc({
	id: "cf91b4efe9e8ab26c875073f721c2c7710385f11efa11354f672f2beb673c29c",
	name: "getAdminStats",
	filename: "src/lib/adminArtists.functions.ts"
}, (opts) => getAdminStats.__executeServer(opts));
var getAdminStats = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getAdminStats_createServerFn_handler, async ({ context }) => {
	const { assertManager } = await import("./adminGuard.server-BH1KjTX8.mjs");
	const roles = await assertManager(context.userId);
	const { artistUserIds } = await import("./roles.server-DNTmFYAg.mjs");
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const artists = await artistUserIds(context.userId);
	let managedQuery = context.supabase.from("managed_artists").select("id, legacy_auth_user_id");
	if (roles.isProducer) managedQuery = managedQuery.eq("producer_id", context.userId);
	else if (!roles.isMaster && !roles.isPoint) managedQuery = managedQuery.eq("owner_admin_id", context.userId);
	const { data: managed, error: managedError } = await managedQuery;
	if (managedError) throw managedError;
	const linked = new Set((managed ?? []).map((a) => a.legacy_auth_user_id).filter(Boolean));
	const unlinkedLegacy = [...artists].filter((id) => !linked.has(id)).length;
	let totalAdmins = 0;
	if (roles.isMaster) {
		const { data: adminRoles } = await supabaseAdmin.from("user_roles").select("user_id").in("role", [
			"admin",
			"admin_master",
			"admin_producer",
			"admin_point"
		]);
		totalAdmins = new Set((adminRoles ?? []).map((r) => r.user_id)).size;
	}
	const { data: conns } = await supabaseAdmin.from("app_user_connections").select("user_id").eq("connector_id", CONNECTOR_ID);
	const connectedCount = new Set((conns ?? []).map((c) => c.user_id).filter((id) => artists.has(id))).size;
	return {
		totalArtists: (managed ?? []).length + unlinkedLegacy,
		mediumAdmins: totalAdmins,
		isMaster: roles.isMaster,
		connected: connectedCount,
		notConnected: Math.max(0, artists.size - connectedCount)
	};
});
export { getAdminStats_createServerFn_handler, listArtistsForAdmin_createServerFn_handler, updateArtistAsAdmin_createServerFn_handler };
