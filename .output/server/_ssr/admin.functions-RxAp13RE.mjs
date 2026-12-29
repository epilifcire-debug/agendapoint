import { t as createServerRpc } from "./createServerRpc-LBsI5jNl.mjs";
import { a as number, n as array, o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-B1VrFtOl.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-D8129hSq.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.functions-RxAp13RE.js
var amIAdmin_createServerFn_handler = createServerRpc({
	id: "2b97112c91f9366ddeba9c0a0772794613596207065806955c5ef8594bbf3232",
	name: "amIAdmin",
	filename: "src/lib/admin.functions.ts"
}, (opts) => amIAdmin.__executeServer(opts));
var amIAdmin = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(amIAdmin_createServerFn_handler, async ({ context }) => {
	const { getRoles } = await import("./roles.server-DAIrTKkS.mjs");
	const roles = await getRoles(context.userId);
	return {
		isAdmin: roles.isAdmin,
		isMaster: roles.isMaster,
		isArtist: false,
		isProducer: roles.isProducer,
		isPoint: roles.isPoint
	};
});
var listArtists_createServerFn_handler = createServerRpc({
	id: "91cacc50b1eb7c6775c45e0b6509302c7388d9954aad5f0d09607f9b117eb1af",
	name: "listArtists",
	filename: "src/lib/admin.functions.ts"
}, (opts) => listArtists.__executeServer(opts));
var listArtists = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listArtists_createServerFn_handler, async ({ context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { artistUserIds } = await import("./roles.server-DAIrTKkS.mjs");
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const ids = Array.from(await artistUserIds(context.userId));
	if (ids.length === 0) return { artists: [] };
	const { data, error } = await supabaseAdmin.from("profiles").select("id, artist_name, handle, city, genre, avatar_url").in("id", ids).order("artist_name", { ascending: true });
	if (error) throw error;
	return { artists: data ?? [] };
});
var listAgendaOwners_createServerFn_handler = createServerRpc({
	id: "6798b2635f63137cc6a58a2ea7cb1782b1122a187d1a67f7bb9b5bf6aa6b7b83",
	name: "listAgendaOwners",
	filename: "src/lib/admin.functions.ts"
}, (opts) => listAgendaOwners.__executeServer(opts));
var listAgendaOwners = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listAgendaOwners_createServerFn_handler, async ({ context }) => {
	const { assertManager } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertManager(context.userId);
	const { artistUserIds, sharedAgendaOwnersFor } = await import("./roles.server-DAIrTKkS.mjs");
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const roles = await (await import("./roles.server-DAIrTKkS.mjs")).getRoles(context.userId);
	let managedQuery = context.supabase.from("managed_artists").select("id, artist_name, city, genre, legacy_auth_user_id");
	if (roles.isProducer) managedQuery = managedQuery.eq("producer_id", context.userId);
	else if (!roles.isMaster && !roles.isPoint) managedQuery = managedQuery.eq("owner_admin_id", context.userId);
	const { data: managed, error: managedError } = await managedQuery;
	if (managedError) throw managedError;
	const artists = await artistUserIds(context.userId);
	const shared = await sharedAgendaOwnersFor(context.userId);
	const ids = roles.isProducer || roles.isPoint ? [] : Array.from(/* @__PURE__ */ new Set([
		context.userId,
		...artists,
		...shared
	]));
	const { data, error } = await supabaseAdmin.from("profiles").select("id, artist_name, handle, city, genre").in("id", ids);
	if (error) throw error;
	const owners = (data ?? []).map((p) => ({
		id: p.id,
		artist_name: p.artist_name || "Sem nome",
		handle: p.handle ?? null,
		city: p.city ?? null,
		genre: p.genre ?? null,
		kind: p.id === context.userId ? "self" : artists.has(p.id) ? "artist" : "shared_admin"
	}));
	owners.sort((a, b) => {
		const rank = (o) => o.kind === "self" ? 0 : o.kind === "artist" ? 1 : 2;
		return rank(a) - rank(b) || a.artist_name.localeCompare(b.artist_name);
	});
	const managedLegacyIds = new Set((managed ?? []).map((a) => a.legacy_auth_user_id).filter(Boolean));
	return { owners: [...owners.filter((o) => o.kind !== "artist" || !managedLegacyIds.has(o.id)), ...(managed ?? []).map((a) => ({
		id: a.id,
		artist_name: a.artist_name,
		handle: null,
		city: a.city,
		genre: a.genre,
		kind: "artist",
		managedArtistId: a.id
	}))] };
});
var QuerySchema = object({
	artistIds: array(string().uuid()).max(200),
	month: number().int().min(-1).max(11),
	year: number().int().min(2e3).max(2100)
});
var listArtistsAgenda_createServerFn_handler = createServerRpc({
	id: "e37501218067f4650c79190a03ee23028a1aaf5d10b5b0cf12b423b4f79972b0",
	name: "listArtistsAgenda",
	filename: "src/lib/admin.functions.ts"
}, (opts) => listArtistsAgenda.__executeServer(opts));
var listArtistsAgenda = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => QuerySchema.parse(input)).handler(listArtistsAgenda_createServerFn_handler, async ({ data, context }) => {
	const { assertManager } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertManager(context.userId);
	if (data.artistIds.length === 0) return { events: [] };
	const { allowedAgendaOwnerIds } = await import("./roles.server-DAIrTKkS.mjs");
	const allowed = await allowedAgendaOwnerIds(context.userId);
	const roles = await (await import("./roles.server-DAIrTKkS.mjs")).getRoles(context.userId);
	let managedQuery = context.supabase.from("managed_artists").select("id, artist_name, legacy_auth_user_id").in("id", data.artistIds);
	if (roles.isProducer) managedQuery = managedQuery.eq("producer_id", context.userId);
	else if (!roles.isMaster && !roles.isPoint) managedQuery = managedQuery.eq("owner_admin_id", context.userId);
	const { data: managed, error: managedError } = await managedQuery;
	if (managedError) throw managedError;
	const managedIds = (managed ?? []).map((a) => a.id);
	const legacyIds = (managed ?? []).map((a) => a.legacy_auth_user_id).filter((id) => !!id && allowed.has(id));
	const ids = Array.from(/* @__PURE__ */ new Set([...data.artistIds.filter((id) => allowed.has(id)), ...legacyIds]));
	if (ids.length === 0 && managedIds.length === 0) return { events: [] };
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const profiles = ids.length ? await supabaseAdmin.from("profiles").select("id, artist_name").in("id", ids) : {
		data: [],
		error: null
	};
	if (profiles.error) throw profiles.error;
	const { agendaRange, fetchAgendaEvents, mergeAgendaEvents } = await import("./agendaEvents.server-EIEC-zgx.mjs");
	const { timeMin, timeMax } = agendaRange(data.month, data.year);
	const manual = managedIds.length ? await context.supabase.from("managed_artist_events").select("id, artist_id, title, starts_at, ends_at, venue, city, state, status, is_published, google_event_id").in("artist_id", managedIds).gte("starts_at", timeMin.toISOString()).lt("starts_at", timeMax.toISOString()) : {
		data: [],
		error: null
	};
	if (manual.error) throw manual.error;
	const events = await fetchAgendaEvents((profiles.data ?? []).map((p) => ({
		id: p.id,
		artist_name: p.artist_name
	})), data.month, data.year);
	const legacyByArtist = new Map((managed ?? []).filter((a) => a.legacy_auth_user_id).map((a) => [a.legacy_auth_user_id, a.id]));
	return { events: mergeAgendaEvents(manual.data ?? [], managed ?? [], events, legacyByArtist) };
});
export { amIAdmin_createServerFn_handler, listAgendaOwners_createServerFn_handler, listArtistsAgenda_createServerFn_handler, listArtists_createServerFn_handler };
