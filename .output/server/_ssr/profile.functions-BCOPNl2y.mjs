import { g as createSsrRpc } from "./router-TNJ1Fi2w.mjs";
import { a as number, i as literal, o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-CP_qofEa.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-Dv4Zhssl.mjs";
// node_modules/.nitro/vite/services/ssr/assets/profile.functions-BCOPNl2y.js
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
/** Imagem nova só pode apontar para a pasta do próprio usuário no storage (valor antigo igual passa). */
var getMyProfile = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("5dbf46616266e7bfe81c82694a91090a42de6200b3efc1b9d156faf41ac3a479"));
var updateMyProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ProfileUpdateSchema.parse(input)).handler(createSsrRpc("af00eb763dce352dc2f42ef901ef426a138feb40fdc7f79166552837a77fae5f"));
var CoverSchema = object({ cover_url: string().trim().max(2e3).nullable() });
var setCoverUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => CoverSchema.parse(input)).handler(createSsrRpc("afe0e28259ae9431124c66b959139eb007fe4fd34cc077d014e7d88be0b0785e"));
export { setCoverUrl as n, updateMyProfile as r, getMyProfile as t };
