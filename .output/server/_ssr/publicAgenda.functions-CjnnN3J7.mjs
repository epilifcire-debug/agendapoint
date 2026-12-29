import { t as createServerRpc } from "./createServerRpc-LBsI5jNl.mjs";
import { o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-B1VrFtOl.mjs";
// node_modules/.nitro/vite/services/ssr/assets/publicAgenda.functions-CjnnN3J7.js
var getPublicAgenda_createServerFn_handler = createServerRpc({
	id: "ae20e8a75e795a0e836d4d1697e1b7e831329d0150a85029c7efbe3a06cfb8a0",
	name: "getPublicAgenda",
	filename: "src/lib/publicAgenda.functions.ts"
}, (opts) => getPublicAgenda.__executeServer(opts));
var getPublicAgenda = createServerFn({ method: "GET" }).validator((input) => object({ handle: string().trim().min(1).max(60) }).parse(input)).handler(getPublicAgenda_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { data: profile } = await supabaseAdmin.from("profiles").select("id, artist_name, handle, avatar_url, cover_url, cover_fit, cover_zoom, city, genre, bio, instagram, tiktok, twitter, youtube, spotify, soundcloud, phone, whatsapp, show_whatsapp").eq("handle", data.handle.trim().toLowerCase()).maybeSingle();
	if (!profile) return {
		profile: null,
		events: []
	};
	const { data: managedArtist } = await supabaseAdmin.from("managed_artists").select("id").eq("legacy_auth_user_id", profile.id).maybeSingle();
	if (managedArtist) return {
		profile: null,
		events: []
	};
	const { IMAGES_BUCKET, resolveStoredImage } = await import("./storagePath-Db-YjB9z.mjs");
	async function displayUrl(value) {
		const { path, url } = resolveStoredImage(value);
		if (url) return url;
		if (!path) return null;
		const { data: signed } = await supabaseAdmin.storage.from(IMAGES_BUCKET).createSignedUrl(path, 604800);
		return signed?.signedUrl ?? null;
	}
	const publicProfile = {
		artist_name: profile.artist_name,
		handle: profile.handle,
		avatar_url: await displayUrl(profile.avatar_url),
		cover_url: await displayUrl(profile.cover_url),
		cover_fit: profile.cover_fit ?? "cover",
		cover_zoom: profile.cover_zoom ?? 100,
		city: profile.city,
		genre: profile.genre,
		bio: profile.bio,
		instagram: profile.instagram,
		tiktok: profile.tiktok,
		twitter: profile.twitter,
		youtube: profile.youtube,
		spotify: profile.spotify,
		soundcloud: profile.soundcloud,
		show_whatsapp: profile.show_whatsapp === true,
		whatsapp_phone: profile.show_whatsapp === true ? profile.phone || profile.whatsapp || null : null
	};
	const { googleApiFetch } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	const params = new URLSearchParams({
		timeMin: (/* @__PURE__ */ new Date()).toISOString(),
		singleEvents: "true",
		orderBy: "startTime",
		maxResults: "100"
	});
	const res = await googleApiFetch(profile.id, `/calendar/v3/calendars/primary/events?${params.toString()}`);
	if (!res || !res.ok) return {
		profile: publicProfile,
		events: []
	};
	return {
		profile: publicProfile,
		events: ((await res.json()).items ?? []).map((e) => ({
			id: String(e.id),
			summary: String(e.summary ?? "(sem título)"),
			start: e.start?.dateTime ?? e.start?.date ?? "",
			end: e.end?.dateTime ?? e.end?.date ?? "",
			location: e.location ?? void 0
		}))
	};
});
export { getPublicAgenda_createServerFn_handler };
