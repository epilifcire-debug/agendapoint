import { t as createServerRpc } from "./createServerRpc-c6-NZtM7.mjs";
import { i as literal, o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-Dd7dKswn.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BUZvTHYk.mjs";
import { n as titleCase } from "./text-BdTN0GvO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/managedArtists.functions-nmE1M2Sa.js
var statusSchema = _enum([
	"draft",
	"published",
	"hidden",
	"archived"
]);
var eventStatusSchema = _enum([
	"scheduled",
	"completed",
	"cancelled"
]);
var slugSchema = string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
var nullableUrl = string().trim().url().max(500).optional().nullable().or(literal(""));
var nullableText = (max) => string().trim().max(max).optional().nullable();
var properName = (max) => nullableText(max).transform((v) => v ? titleCase(v) : v);
var uf = string().trim().max(2).optional().nullable().transform((v) => v ? v.toUpperCase() : v);
var artistFields = object({
	artist_name: string().trim().min(1).max(100).transform(titleCase),
	slug: slugSchema,
	bio: nullableText(3e3),
	genre: properName(100),
	city: properName(100),
	state: uf,
	phone: nullableText(30),
	whatsapp: nullableText(30),
	contact_email: string().trim().email().max(200).optional().nullable().or(literal("")),
	show_booking_contact: boolean(),
	instagram: nullableText(500),
	spotify: nullableText(500),
	youtube: nullableText(500),
	tiktok: nullableText(500),
	sua_musica: nullableText(500),
	twitter: nullableText(500),
	soundcloud: nullableText(500)
});
var eventFields = object({
	title: string().trim().min(1).max(160),
	slug: slugSchema,
	starts_at: string().datetime(),
	ends_at: string().datetime().optional().nullable(),
	venue: nullableText(200),
	city: properName(100),
	state: uf,
	address: nullableText(300),
	maps_url: nullableUrl,
	ticket_url: nullableUrl,
	description: nullableText(3e3),
	status: eventStatusSchema,
	is_published: boolean()
});
async function addSignedUrls(rows, fields) {
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const isStoragePath = (v) => typeof v === "string" && !!v && !/^https?:\/\//i.test(v);
	const paths = Array.from(new Set(rows.flatMap((row) => fields.map(([f]) => row[f]).filter(isStoragePath))));
	const signed = /* @__PURE__ */ new Map();
	if (paths.length) {
		const { data } = await supabaseAdmin.storage.from("avatars").createSignedUrls(paths, 604800);
		for (const item of data ?? []) if (item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
	}
	return rows.map((row) => {
		const additions = {};
		for (const [pathField, urlField] of fields) {
			const path = row[pathField];
			additions[urlField] = typeof path !== "string" || !path ? null : isStoragePath(path) ? signed.get(path) ?? null : path;
		}
		return {
			...row,
			...additions
		};
	});
}
var listManagedArtists_createServerFn_handler = createServerRpc({
	id: "52a4e857b77114315304913764b13e3a2db0e3f8c8da70dfb03fef48edfc6e13",
	name: "listManagedArtists",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => listManagedArtists.__executeServer(opts));
var listManagedArtists = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listManagedArtists_createServerFn_handler, async ({ context }) => {
	const { assertManager } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const roles = await assertManager(context.userId);
	let query = context.supabase.from("managed_artists").select("*").order("artist_name", { ascending: true });
	if (roles.isProducer) query = query.eq("producer_id", context.userId);
	else if (!roles.isMaster && !roles.isPoint) query = query.eq("owner_admin_id", context.userId);
	const { data, error } = await query;
	if (error) throw new Error(error.message);
	return { artists: await addSignedUrls(data ?? [], [
		["avatar_path", "avatar_url"],
		["cover_path", "cover_url"],
		["cover_mobile_path", "cover_mobile_url"]
	]) };
});
var createManagedArtist_createServerFn_handler = createServerRpc({
	id: "b8bb78c7810785a4423aec78913f87aa3f3e7b0a63fea7040964f2e0708c506d",
	name: "createManagedArtist",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => createManagedArtist.__executeServer(opts));
var createManagedArtist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => artistFields.extend({ status: statusSchema.optional() }).parse(input)).handler(createManagedArtist_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { data: artist, error } = await context.supabase.from("managed_artists").insert({
		...data,
		owner_admin_id: context.userId,
		status: data.status ?? "draft"
	}).select("id").single();
	if (error) throw new Error(error.code === "23505" ? "Este endereço público já está em uso." : error.message);
	return { id: artist.id };
});
var updateManagedArtist_createServerFn_handler = createServerRpc({
	id: "725e4715541b54bafc6267cca7c5a5e9253dd82e7843c33a2537db8491100c42",
	name: "updateManagedArtist",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => updateManagedArtist.__executeServer(opts));
var updateManagedArtist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).merge(artistFields).parse(input)).handler(updateManagedArtist_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const roles = await assertAdmin(context.supabase, context.userId);
	const { id, ...fields } = data;
	let query = context.supabase.from("managed_artists").update(fields).eq("id", id);
	if (!roles.isMaster) query = query.eq("owner_admin_id", context.userId);
	const { data: updated, error } = await query.select("id").maybeSingle();
	if (error) throw new Error(error.code === "23505" ? "Este endereço público já está em uso." : error.message);
	if (!updated) throw new Error("Artista não encontrado ou sem permissão.");
	return { ok: true };
});
var setManagedArtistStatus_createServerFn_handler = createServerRpc({
	id: "5ef8f7ac765e02013efc46750d99c9ed8b977114ec6dcd583da3f085e2b15267",
	name: "setManagedArtistStatus",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => setManagedArtistStatus.__executeServer(opts));
var setManagedArtistStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	id: string().uuid(),
	status: statusSchema
}).parse(input)).handler(setManagedArtistStatus_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const roles = await assertAdmin(context.supabase, context.userId);
	let query = context.supabase.from("managed_artists").update({ status: data.status }).eq("id", data.id);
	if (!roles.isMaster) query = query.eq("owner_admin_id", context.userId);
	const { data: updated, error } = await query.select("id").maybeSingle();
	if (error) throw new Error(error.message);
	if (!updated) throw new Error("Artista não encontrado ou sem permissão.");
	return { ok: true };
});
var listManagedEvents_createServerFn_handler = createServerRpc({
	id: "5c09c2a5f85eb20972887f8d89418db8b8d4fa20a648e8800bbee6a13001b2f6",
	name: "listManagedEvents",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => listManagedEvents.__executeServer(opts));
var listManagedEvents = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ artistId: string().uuid() }).parse(input)).handler(listManagedEvents_createServerFn_handler, async ({ data, context }) => {
	const { assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertArtistAccess(context.userId, data.artistId, "read");
	const { data: events, error } = await context.supabase.from("managed_artist_events").select("*").eq("artist_id", data.artistId).order("starts_at");
	if (error) throw new Error(error.message);
	return { events: await addSignedUrls(events ?? [], [["banner_path", "banner_url"]]) };
});
var saveManagedEvent_createServerFn_handler = createServerRpc({
	id: "8eefbb3f689bd77003a4a7b10679fcc7187dbf27a1ad6a4b29c8acf698d8d74e",
	name: "saveManagedEvent",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => saveManagedEvent.__executeServer(opts));
var saveManagedEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	id: string().uuid().optional(),
	artist_id: string().uuid()
}).merge(eventFields).parse(input)).handler(saveManagedEvent_createServerFn_handler, async ({ data, context }) => {
	const { assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const { id, ...fields } = data;
	const { artist } = await assertArtistAccess(context.userId, data.artist_id, "agenda");
	if (id) {
		const { data: updated, error } = await context.supabase.from("managed_artist_events").update(fields).eq("id", id).eq("artist_id", data.artist_id).select("id").maybeSingle();
		if (error) throw new Error(error.code === "23505" ? "Este slug de evento já está em uso." : error.message);
		if (!updated) throw new Error("Evento não encontrado ou sem permissão.");
		return { id };
	}
	const { data: created, error } = await context.supabase.from("managed_artist_events").insert({
		...fields,
		owner_admin_id: artist.owner_admin_id,
		created_by: context.userId
	}).select("id").single();
	if (error) throw new Error(error.code === "23505" ? "Este slug de evento já está em uso." : error.message);
	return { id: created.id };
});
var deleteManagedArtist_createServerFn_handler = createServerRpc({
	id: "713ea62bffd50906c2ed51453e127fc179bb094b006a5c2d1124d4e1f6671f06",
	name: "deleteManagedArtist",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => deleteManagedArtist.__executeServer(opts));
var deleteManagedArtist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(deleteManagedArtist_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const roles = await assertAdmin(context.supabase, context.userId);
	let find = context.supabase.from("managed_artists").select("id, artist_name, avatar_path, cover_path, cover_mobile_path").eq("id", data.id);
	if (!roles.isMaster) find = find.eq("owner_admin_id", context.userId);
	const { data: artist, error: findError } = await find.maybeSingle();
	if (findError) throw new Error(findError.message);
	if (!artist) throw new Error("Artista não encontrado ou sem permissão.");
	const { data: media } = await context.supabase.from("managed_artist_media").select("storage_path").eq("artist_id", data.id);
	const isStoragePath = (v) => typeof v === "string" && !!v && !/^https?:\/\//i.test(v);
	const paths = [
		artist.avatar_path,
		artist.cover_path,
		artist.cover_mobile_path,
		...(media ?? []).map((m) => m.storage_path)
	].filter(isStoragePath);
	let del = context.supabase.from("managed_artists").delete().eq("id", data.id);
	if (!roles.isMaster) del = del.eq("owner_admin_id", context.userId);
	const { data: deleted, error } = await del.select("id").maybeSingle();
	if (error) throw new Error(error.message);
	if (!deleted) throw new Error("Artista não encontrado ou sem permissão.");
	if (paths.length) {
		const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
		await supabaseAdmin.storage.from("avatars").remove(Array.from(new Set(paths))).catch(() => void 0);
	}
	return {
		ok: true,
		name: artist.artist_name
	};
});
var deleteManagedEvent_createServerFn_handler = createServerRpc({
	id: "958ca6e8d2a10fa2e3f9d8909e2cfbdc83f9051cf53a4831164f7e59980494d5",
	name: "deleteManagedEvent",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => deleteManagedEvent.__executeServer(opts));
var deleteManagedEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(deleteManagedEvent_createServerFn_handler, async ({ data, context }) => {
	const { assertManager, assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertManager(context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: row } = await supabaseAdmin.from("managed_artist_events").select("artist_id").eq("id", data.id).maybeSingle();
	if (!row) throw new Error("Evento não encontrado ou sem permissão.");
	await assertArtistAccess(context.userId, row.artist_id, "agenda");
	const { data: deleted, error } = await context.supabase.from("managed_artist_events").delete().eq("id", data.id).select("id").maybeSingle();
	if (error) throw new Error(error.message);
	if (!deleted) throw new Error("Evento não encontrado ou sem permissão.");
	return { ok: true };
});
var listManagedMedia_createServerFn_handler = createServerRpc({
	id: "c9fad411f5d837800d6d8aae2a8057f71b65d4de1acb458337d3a16d8cd7c244",
	name: "listManagedMedia",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => listManagedMedia.__executeServer(opts));
var listManagedMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ artistId: string().uuid() }).parse(input)).handler(listManagedMedia_createServerFn_handler, async ({ data, context }) => {
	const { assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertArtistAccess(context.userId, data.artistId, "read");
	const { data: media, error } = await context.supabase.from("managed_artist_media").select("*").eq("artist_id", data.artistId).order("position");
	if (error) throw new Error(error.message);
	return { media: await addSignedUrls(media ?? [], [["storage_path", "display_url"]]) };
});
var addManagedMediaLink_createServerFn_handler = createServerRpc({
	id: "94872735e4eca5ccd1a623a6996fefd0b95dba9e15b7af0611afd5ff6fc2f906",
	name: "addManagedMediaLink",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => addManagedMediaLink.__executeServer(opts));
var addManagedMediaLink = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	artist_id: string().uuid(),
	kind: _enum(["image", "video"]),
	external_url: string().trim().url().max(500),
	caption: nullableText(200)
}).parse(input)).handler(addManagedMediaLink_createServerFn_handler, async ({ data, context }) => {
	const { assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const { artist } = await assertArtistAccess(context.userId, data.artist_id, "agenda");
	const { error } = await context.supabase.from("managed_artist_media").insert({
		...data,
		owner_admin_id: artist.owner_admin_id
	});
	if (error) throw new Error(error.message);
	return { ok: true };
});
var deleteManagedMedia_createServerFn_handler = createServerRpc({
	id: "0b5fa6540baa5ec4d727327b5c9051fa8c58da5352c0475f4d01adee66e807c1",
	name: "deleteManagedMedia",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => deleteManagedMedia.__executeServer(opts));
var deleteManagedMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(deleteManagedMedia_createServerFn_handler, async ({ data, context }) => {
	const { assertManager, assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertManager(context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: row } = await supabaseAdmin.from("managed_artist_media").select("artist_id").eq("id", data.id).maybeSingle();
	if (!row) throw new Error("Mídia não encontrada ou sem permissão.");
	await assertArtistAccess(context.userId, row.artist_id, "agenda");
	const { data: deleted, error } = await context.supabase.from("managed_artist_media").delete().eq("id", data.id).select("id").maybeSingle();
	if (error) throw new Error(error.message);
	if (!deleted) throw new Error("Mídia não encontrada ou sem permissão.");
	return { ok: true };
});
var prepareManagedUpload_createServerFn_handler = createServerRpc({
	id: "8ee4b96d91725b847da4c2b7b290bcdb17c483d6965cd02bce1345b2cbed8475",
	name: "prepareManagedUpload",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => prepareManagedUpload.__executeServer(opts));
var prepareManagedUpload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	artistId: string().uuid(),
	purpose: _enum([
		"avatar",
		"cover",
		"cover_mobile",
		"banner",
		"gallery"
	]),
	extension: _enum([
		"jpg",
		"jpeg",
		"png",
		"webp"
	])
}).parse(input)).handler(prepareManagedUpload_createServerFn_handler, async ({ data, context }) => {
	const { assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const { artist } = await assertArtistAccess(context.userId, data.artistId, data.purpose === "avatar" || data.purpose === "cover" || data.purpose === "cover_mobile" ? "profile" : "agenda");
	const path = `managed/${artist.owner_admin_id}/${data.artistId}/${data.purpose}-${crypto.randomUUID()}.${data.extension}`;
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: signed, error } = await supabaseAdmin.storage.from("avatars").createSignedUploadUrl(path);
	if (error) throw new Error(error.message);
	return {
		path,
		token: signed.token
	};
});
var confirmManagedUpload_createServerFn_handler = createServerRpc({
	id: "c325d68c1adf9307da7d66d5ada8912e776a41b9ef7fa9af12b47d59f4157f84",
	name: "confirmManagedUpload",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => confirmManagedUpload.__executeServer(opts));
var confirmManagedUpload = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	artistId: string().uuid(),
	purpose: _enum([
		"avatar",
		"cover",
		"cover_mobile",
		"banner",
		"gallery"
	]),
	path: string().min(1).max(500),
	eventId: string().uuid().optional()
}).parse(input)).handler(confirmManagedUpload_createServerFn_handler, async ({ data, context }) => {
	const { assertArtistAccess } = await import("./adminGuard.server-D1Ma4e21.mjs");
	const { artist } = await assertArtistAccess(context.userId, data.artistId, data.purpose === "avatar" || data.purpose === "cover" || data.purpose === "cover_mobile" ? "profile" : "agenda");
	if (!data.path.startsWith(`managed/${artist.owner_admin_id}/${data.artistId}/${data.purpose}-`)) throw new Error("Arquivo inválido.");
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: files, error: fileError } = await supabaseAdmin.storage.from("avatars").list(`managed/${artist.owner_admin_id}/${data.artistId}`, { search: data.path.split("/").at(-1) });
	if (fileError || !files?.some((file) => data.path.endsWith(`/${file.name}`))) throw new Error("Arquivo não encontrado.");
	if (data.purpose === "avatar" || data.purpose === "cover" || data.purpose === "cover_mobile") {
		const changes = data.purpose === "avatar" ? { avatar_path: data.path } : data.purpose === "cover" ? { cover_path: data.path } : { cover_mobile_path: data.path };
		const { data: updated, error } = await context.supabase.from("managed_artists").update(changes).eq("id", data.artistId).select("id").maybeSingle();
		if (error) throw new Error(error.message);
		if (!updated) throw new Error("Artista não encontrado ou sem permissão.");
	} else if (data.purpose === "banner" && data.eventId) {
		const { data: updated, error } = await context.supabase.from("managed_artist_events").update({ banner_path: data.path }).eq("id", data.eventId).eq("artist_id", data.artistId).select("id").maybeSingle();
		if (error) throw new Error(error.message);
		if (!updated) throw new Error("Evento não encontrado ou sem permissão.");
	} else if (data.purpose === "gallery") {
		const { error } = await context.supabase.from("managed_artist_media").insert({
			artist_id: data.artistId,
			owner_admin_id: artist.owner_admin_id,
			kind: "image",
			storage_path: data.path
		});
		if (error) throw new Error(error.message);
	} else throw new Error("Destino de upload inválido.");
	return { ok: true };
});
var setArtistProducer_createServerFn_handler = createServerRpc({
	id: "c38e77a43bf3c0ecc8705a8c7cacb1b7556c91e82ef01880bd08108595533dac",
	name: "setArtistProducer",
	filename: "src/lib/managedArtists.functions.ts"
}, (opts) => setArtistProducer.__executeServer(opts));
var setArtistProducer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	artistId: string().uuid(),
	producerId: string().uuid().nullable()
}).parse(input)).handler(setArtistProducer_createServerFn_handler, async ({ data, context }) => {
	const { assertMaster } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertMaster(context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	if (data.producerId) {
		const { data: role } = await supabaseAdmin.from("user_roles").select("user_id").eq("user_id", data.producerId).eq("role", "admin_producer").maybeSingle();
		if (!role) throw new Error("Produtor não encontrado.");
	}
	const { data: updated, error } = await supabaseAdmin.from("managed_artists").update({ producer_id: data.producerId }).eq("id", data.artistId).select("id").maybeSingle();
	if (error) throw new Error(error.message);
	if (!updated) throw new Error("Artista não encontrado.");
	return { ok: true };
});
export { addManagedMediaLink_createServerFn_handler, confirmManagedUpload_createServerFn_handler, createManagedArtist_createServerFn_handler, deleteManagedArtist_createServerFn_handler, deleteManagedEvent_createServerFn_handler, deleteManagedMedia_createServerFn_handler, listManagedArtists_createServerFn_handler, listManagedEvents_createServerFn_handler, listManagedMedia_createServerFn_handler, prepareManagedUpload_createServerFn_handler, saveManagedEvent_createServerFn_handler, setArtistProducer_createServerFn_handler, setManagedArtistStatus_createServerFn_handler, updateManagedArtist_createServerFn_handler };
