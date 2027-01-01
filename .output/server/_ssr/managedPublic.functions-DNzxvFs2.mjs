import { t as createServerRpc } from "./createServerRpc-B5g-mw5x.mjs";
import { o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-CP_qofEa.mjs";
// node_modules/.nitro/vite/services/ssr/assets/managedPublic.functions-DNzxvFs2.js
var slugSchema = string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
var publicArtistFields = "id, artist_name, slug, bio, genre, city, state, phone, whatsapp, contact_email, show_booking_contact, instagram, spotify, youtube, tiktok, sua_musica, twitter, soundcloud, avatar_path, cover_path, cover_mobile_path";
var publicEventFields = "id, title, slug, banner_path, starts_at, ends_at, venue, city, state, address, maps_url, ticket_url, description, status";
function visibleArtistContacts(artist) {
	return artist.show_booking_contact ? artist : {
		...artist,
		phone: null,
		whatsapp: null,
		contact_email: null
	};
}
async function signedUrl(path) {
	if (!path) return null;
	if (/^https?:\/\//i.test(path)) return path;
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { data } = await supabaseAdmin.storage.from("avatars").createSignedUrl(path, 604800);
	return data?.signedUrl ?? null;
}
var getManagedPublicArtist_createServerFn_handler = createServerRpc({
	id: "16b93b086d240959a3ce0de2052ff0fabd7042d49049c953bfb1f5411cec988b",
	name: "getManagedPublicArtist",
	filename: "src/lib/managedPublic.functions.ts"
}, (opts) => getManagedPublicArtist.__executeServer(opts));
var getManagedPublicArtist = createServerFn({ method: "GET" }).validator((input) => object({ slug: slugSchema }).parse(input)).handler(getManagedPublicArtist_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { data: artist } = await supabaseAdmin.from("managed_artists").select(publicArtistFields).eq("slug", data.slug).eq("status", "published").maybeSingle();
	if (!artist) return {
		artist: null,
		events: [],
		media: []
	};
	const [{ data: events }, { data: media }] = await Promise.all([supabaseAdmin.from("managed_artist_events").select(publicEventFields).eq("artist_id", artist.id).eq("is_published", true).order("starts_at"), supabaseAdmin.from("managed_artist_media").select("id, kind, storage_path, external_url, caption").eq("artist_id", artist.id).eq("is_published", true).order("position")]);
	return {
		artist: {
			...visibleArtistContacts(artist),
			avatar_url: await signedUrl(artist.avatar_path),
			cover_url: await signedUrl(artist.cover_path),
			cover_mobile_url: await signedUrl(artist.cover_mobile_path)
		},
		events: await Promise.all((events ?? []).map(async (event) => ({
			...event,
			banner_url: await signedUrl(event.banner_path)
		}))),
		media: await Promise.all((media ?? []).map(async (item) => ({
			...item,
			display_url: item.external_url ?? await signedUrl(item.storage_path)
		})))
	};
});
var getManagedPublicEvent_createServerFn_handler = createServerRpc({
	id: "865d0fe0c95748e29dbc2ffd93e75081dfe48ca83db1f67521f7ea7c8e06d7bb",
	name: "getManagedPublicEvent",
	filename: "src/lib/managedPublic.functions.ts"
}, (opts) => getManagedPublicEvent.__executeServer(opts));
var getManagedPublicEvent = createServerFn({ method: "GET" }).validator((input) => object({
	artistSlug: slugSchema,
	eventSlug: slugSchema
}).parse(input)).handler(getManagedPublicEvent_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { data: artist } = await supabaseAdmin.from("managed_artists").select(publicArtistFields).eq("slug", data.artistSlug).eq("status", "published").maybeSingle();
	if (!artist) return {
		artist: null,
		event: null
	};
	const { data: event } = await supabaseAdmin.from("managed_artist_events").select(publicEventFields).eq("artist_id", artist.id).eq("slug", data.eventSlug).eq("is_published", true).maybeSingle();
	if (!event) return {
		artist: null,
		event: null
	};
	return {
		artist: {
			...visibleArtistContacts(artist),
			avatar_url: await signedUrl(artist.avatar_path),
			cover_url: await signedUrl(artist.cover_path),
			cover_mobile_url: await signedUrl(artist.cover_mobile_path)
		},
		event: {
			...event,
			banner_url: await signedUrl(event.banner_path)
		}
	};
});
var getManagedSlugForLegacyHandle_createServerFn_handler = createServerRpc({
	id: "6873e407ae55cf377551202ca2ec204708b4731d38a9a66ff4e47b6b16ab1d0e",
	name: "getManagedSlugForLegacyHandle",
	filename: "src/lib/managedPublic.functions.ts"
}, (opts) => getManagedSlugForLegacyHandle.__executeServer(opts));
var getManagedSlugForLegacyHandle = createServerFn({ method: "GET" }).validator((input) => object({ handle: string().trim().min(1).max(100) }).parse(input)).handler(getManagedSlugForLegacyHandle_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { data: profile } = await supabaseAdmin.from("profiles").select("id").eq("handle", data.handle).maybeSingle();
	if (!profile) return {
		slug: null,
		managed: false
	};
	const { data: artist } = await supabaseAdmin.from("managed_artists").select("slug, status").eq("legacy_auth_user_id", profile.id).maybeSingle();
	return {
		slug: artist?.status === "published" ? artist.slug : null,
		managed: !!artist
	};
});
var getHomeVitrine_createServerFn_handler = createServerRpc({
	id: "6d1e55327a38b67469e08a9f546308630dd556934dd06ce4338f14b3dbb03552",
	name: "getHomeVitrine",
	filename: "src/lib/managedPublic.functions.ts"
}, (opts) => getHomeVitrine.__executeServer(opts));
var getHomeVitrine = createServerFn({ method: "GET" }).handler(getHomeVitrine_createServerFn_handler, async () => {
	const { supabaseAdmin } = await import("./client.server-CYwmfbLv.mjs");
	const { data: artists } = await supabaseAdmin.from("managed_artists").select("id, artist_name, slug, genre, city, state, avatar_path, cover_path, cover_mobile_path").eq("status", "published").order("artist_name");
	const lista = artists ?? [];
	const desde = (/* @__PURE__ */ new Date(Date.now() - 216e5)).toISOString();
	const { data: events } = lista.length ? await supabaseAdmin.from("managed_artist_events").select("id, artist_id, title, slug, starts_at, ends_at, venue, city, state, status").in("artist_id", lista.map((a) => a.id)).eq("is_published", true).neq("status", "cancelled").gte("starts_at", desde).order("starts_at").limit(12) : { data: [] };
	const fotos = new Map(await Promise.all(lista.map(async (a) => [a.id, {
		foto: await signedUrl(a.avatar_path || a.cover_mobile_path || a.cover_path),
		capa: await signedUrl(a.cover_mobile_path || a.cover_path || a.avatar_path)
	}])));
	const porId = new Map(lista.map((a) => [a.id, a]));
	return {
		artistas: lista.map((a) => ({
			nome: a.artist_name,
			slug: a.slug,
			genero: a.genre,
			cidade: [a.city, a.state].filter(Boolean).join(" · "),
			foto: fotos.get(a.id)?.foto ?? null
		})),
		shows: (events ?? []).flatMap((e) => {
			const a = porId.get(e.artist_id);
			if (!a) return [];
			return [{
				id: e.id,
				titulo: e.title,
				slug: e.slug,
				inicio: e.starts_at,
				fim: e.ends_at,
				local: [e.venue, [e.city, e.state].filter(Boolean).join(" – ")].filter(Boolean).join(", "),
				artista: a.artist_name,
				artistaSlug: a.slug,
				capa: fotos.get(a.id)?.capa ?? null
			}];
		})
	};
});
export { getHomeVitrine_createServerFn_handler, getManagedPublicArtist_createServerFn_handler, getManagedPublicEvent_createServerFn_handler, getManagedSlugForLegacyHandle_createServerFn_handler };
