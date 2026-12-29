import { t as createServerRpc } from "./createServerRpc-c6-NZtM7.mjs";
import { a as number, i as literal, o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-Dd7dKswn.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BUZvTHYk.mjs";
import { IMAGES_BUCKET, resolveStoredImage } from "./storagePath-Db-YjB9z.mjs";
// node_modules/.nitro/vite/services/ssr/assets/profile.functions-DBots_i0.js
var ProfileUpdateSchema = object({
	artist_name: string().trim().min(1).max(80),
	handle: string().trim().min(2).max(40).regex(/^[a-z0-9_.-]+$/i).optional().nullable(),
	bio: string().trim().max(500).optional().nullable(),
	avatar_url: string().trim().max(2e3).optional().nullable(),
	cover_url: string().trim().max(2e3).optional().nullable(),
	cover_fit: _enum(["cover", "contain"]).optional(),
	cover_zoom: number().int().min(50).max(300).optional(),
	whatsapp: string().trim().max(30).optional().nullable(),
	phone: string().trim().max(30).optional().nullable(),
	show_whatsapp: boolean().optional(),
	contact_email: string().email().max(200).optional().nullable().or(literal("")),
	instagram: string().trim().max(80).optional().nullable(),
	youtube: string().trim().max(200).optional().nullable(),
	spotify: string().trim().max(200).optional().nullable(),
	tiktok: string().trim().max(200).optional().nullable(),
	soundcloud: string().trim().max(200).optional().nullable(),
	twitter: string().trim().max(200).optional().nullable(),
	city: string().trim().max(80).optional().nullable(),
	genre: string().trim().max(80).optional().nullable()
});
var SIGNED_TTL = 86400;
/** Imagem nova só pode apontar para a pasta do próprio usuário no storage (valor antigo igual passa). */
function assertOwnImage(value, current, userId) {
	const v = (value ?? "").trim();
	if (!v || v === (current ?? "").trim()) return;
	const { path } = resolveStoredImage(v);
	if (!path || !path.startsWith(`${userId}/`) || path.includes("..")) throw new Error("Imagem inválida. Envie a foto novamente.");
}
async function currentImages(context) {
	const { data } = await context.supabase.from("profiles").select("avatar_url, cover_url").eq("id", context.userId).maybeSingle();
	return data ?? {};
}
var getMyProfile_createServerFn_handler = createServerRpc({
	id: "5dbf46616266e7bfe81c82694a91090a42de6200b3efc1b9d156faf41ac3a479",
	name: "getMyProfile",
	filename: "src/lib/profile.functions.ts"
}, (opts) => getMyProfile.__executeServer(opts));
var getMyProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getMyProfile_createServerFn_handler, async ({ context }) => {
	const { data, error } = await context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle();
	if (error) throw error;
	if (!data) return null;
	async function display(value) {
		const { path, url } = resolveStoredImage(value);
		if (url) return url;
		if (!path) return null;
		const { data: signed } = await context.supabase.storage.from(IMAGES_BUCKET).createSignedUrl(path, SIGNED_TTL);
		return signed?.signedUrl ?? null;
	}
	return {
		...data,
		avatar_display_url: await display(data.avatar_url),
		cover_display_url: await display(data.cover_url)
	};
});
var updateMyProfile_createServerFn_handler = createServerRpc({
	id: "af00eb763dce352dc2f42ef901ef426a138feb40fdc7f79166552837a77fae5f",
	name: "updateMyProfile",
	filename: "src/lib/profile.functions.ts"
}, (opts) => updateMyProfile.__executeServer(opts));
var updateMyProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ProfileUpdateSchema.parse(input)).handler(updateMyProfile_createServerFn_handler, async ({ data, context }) => {
	const atual = await currentImages(context);
	if (data.avatar_url !== void 0) assertOwnImage(data.avatar_url, atual.avatar_url, context.userId);
	if (data.cover_url !== void 0) assertOwnImage(data.cover_url, atual.cover_url, context.userId);
	const payload = {
		...data,
		id: context.userId,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	const { data: row, error } = await context.supabase.from("profiles").upsert(payload, { onConflict: "id" }).select().single();
	if (error) throw error;
	return row;
});
var CoverSchema = object({ cover_url: string().trim().max(2e3).nullable() });
var setCoverUrl_createServerFn_handler = createServerRpc({
	id: "afe0e28259ae9431124c66b959139eb007fe4fd34cc077d014e7d88be0b0785e",
	name: "setCoverUrl",
	filename: "src/lib/profile.functions.ts"
}, (opts) => setCoverUrl.__executeServer(opts));
var setCoverUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => CoverSchema.parse(input)).handler(setCoverUrl_createServerFn_handler, async ({ data, context }) => {
	const atual = await currentImages(context);
	assertOwnImage(data.cover_url, atual.cover_url, context.userId);
	const { error } = await context.supabase.from("profiles").update({
		cover_url: data.cover_url || null,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", context.userId);
	if (error) throw error;
	return { ok: true };
});
export { getMyProfile_createServerFn_handler, setCoverUrl_createServerFn_handler, updateMyProfile_createServerFn_handler };
