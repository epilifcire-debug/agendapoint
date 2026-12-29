import { g as createSsrRpc } from "./router-AhJZP8eO.mjs";
import { i as literal, o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-lxzj7-kr.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DozEWwjg.mjs";
import { n as titleCase } from "./text-BdTN0GvO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/managedArtists.functions-BLZ8_KkG.js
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
var listManagedArtists = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("52a4e857b77114315304913764b13e3a2db0e3f8c8da70dfb03fef48edfc6e13"));
var createManagedArtist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => artistFields.extend({ status: statusSchema.optional() }).parse(input)).handler(createSsrRpc("b8bb78c7810785a4423aec78913f87aa3f3e7b0a63fea7040964f2e0708c506d"));
var updateManagedArtist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).merge(artistFields).parse(input)).handler(createSsrRpc("725e4715541b54bafc6267cca7c5a5e9253dd82e7843c33a2537db8491100c42"));
var setManagedArtistStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	id: string().uuid(),
	status: statusSchema
}).parse(input)).handler(createSsrRpc("5ef8f7ac765e02013efc46750d99c9ed8b977114ec6dcd583da3f085e2b15267"));
var listManagedEvents = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ artistId: string().uuid() }).parse(input)).handler(createSsrRpc("5c09c2a5f85eb20972887f8d89418db8b8d4fa20a648e8800bbee6a13001b2f6"));
var saveManagedEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	id: string().uuid().optional(),
	artist_id: string().uuid()
}).merge(eventFields).parse(input)).handler(createSsrRpc("8eefbb3f689bd77003a4a7b10679fcc7187dbf27a1ad6a4b29c8acf698d8d74e"));
/**
* Exclui o artista com tudo o que é dele: shows e galeria saem por cascata no
* banco; foto, capa e imagens enviadas são apagadas do Storage em seguida.
* Admin só exclui os próprios artistas; o Master exclui qualquer um.
*/
var deleteManagedArtist = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(createSsrRpc("713ea62bffd50906c2ed51453e127fc179bb094b006a5c2d1124d4e1f6671f06"));
var deleteManagedEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(createSsrRpc("958ca6e8d2a10fa2e3f9d8909e2cfbdc83f9051cf53a4831164f7e59980494d5"));
var listManagedMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ artistId: string().uuid() }).parse(input)).handler(createSsrRpc("c9fad411f5d837800d6d8aae2a8057f71b65d4de1acb458337d3a16d8cd7c244"));
var addManagedMediaLink = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	artist_id: string().uuid(),
	kind: _enum(["image", "video"]),
	external_url: string().trim().url().max(500),
	caption: nullableText(200)
}).parse(input)).handler(createSsrRpc("94872735e4eca5ccd1a623a6996fefd0b95dba9e15b7af0611afd5ff6fc2f906"));
var deleteManagedMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(createSsrRpc("0b5fa6540baa5ec4d727327b5c9051fa8c58da5352c0475f4d01adee66e807c1"));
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
}).parse(input)).handler(createSsrRpc("8ee4b96d91725b847da4c2b7b290bcdb17c483d6965cd02bce1345b2cbed8475"));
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
}).parse(input)).handler(createSsrRpc("c325d68c1adf9307da7d66d5ada8912e776a41b9ef7fa9af12b47d59f4157f84"));
/** Master liga (ou desliga, com null) um Admin Produtor a um artista. */
var setArtistProducer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	artistId: string().uuid(),
	producerId: string().uuid().nullable()
}).parse(input)).handler(createSsrRpc("c38e77a43bf3c0ecc8705a8c7cacb1b7556c91e82ef01880bd08108595533dac"));
export { deleteManagedEvent as a, listManagedEvents as c, saveManagedEvent as d, setArtistProducer as f, deleteManagedArtist as i, listManagedMedia as l, updateManagedArtist as m, confirmManagedUpload as n, deleteManagedMedia as o, setManagedArtistStatus as p, createManagedArtist as r, listManagedArtists as s, addManagedMediaLink as t, prepareManagedUpload as u };
