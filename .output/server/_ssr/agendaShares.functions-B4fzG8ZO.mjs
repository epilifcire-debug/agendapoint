import { t as createServerRpc } from "./createServerRpc-LBsI5jNl.mjs";
import { a as number, c as union, i as literal, n as array, o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-B1VrFtOl.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-D8129hSq.mjs";
// node_modules/.nitro/vite/services/ssr/assets/agendaShares.functions-B4fzG8ZO.js
var CreateSchema = object({
	artistIds: array(string().uuid()).min(1).max(200),
	month: number().int().min(-1).max(11),
	year: number().int().min(2e3).max(2100),
	expiresInDays: union([
		literal(0),
		literal(7),
		literal(15),
		literal(30)
	])
});
var createAgendaShare_createServerFn_handler = createServerRpc({
	id: "68ba383634eac4706b83db5b15347e6d9d0f27dbda5a60e1528729a3a641ab55",
	name: "createAgendaShare",
	filename: "src/lib/agendaShares.functions.ts"
}, (opts) => createAgendaShare.__executeServer(opts));
var createAgendaShare = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => CreateSchema.parse(input)).handler(createAgendaShare_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { allowedArtistIds, newShareToken, shapeShares } = await import("./agendaShares.server-CBowp44G.mjs");
	const allowed = await allowedArtistIds(context.userId);
	const artistIds = data.artistIds.filter((id) => allowed.has(id));
	if (artistIds.length === 0) throw new Error("Nenhum artista válido para compartilhar");
	const expires_at = data.expiresInDays === 0 ? null : new Date(Date.now() + data.expiresInDays * 864e5).toISOString();
	const { data: row, error } = await supabaseAdmin.from("agenda_shares").insert({
		token: newShareToken(),
		admin_id: context.userId,
		month: data.month,
		year: data.year,
		artist_ids: artistIds,
		expires_at
	}).select("*").single();
	if (error) throw error;
	const [share] = await shapeShares([row]);
	return { share };
});
var listAgendaShares_createServerFn_handler = createServerRpc({
	id: "f50181c3f6cc239e757e9bc1fd6ebbe85e3c363cf39ef3d886e607cd1efdc07d",
	name: "listAgendaShares",
	filename: "src/lib/agendaShares.functions.ts"
}, (opts) => listAgendaShares.__executeServer(opts));
var listAgendaShares = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listAgendaShares_createServerFn_handler, async ({ context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { shapeShares } = await import("./agendaShares.server-CBowp44G.mjs");
	const { data, error } = await supabaseAdmin.from("agenda_shares").select("*").eq("admin_id", context.userId).order("created_at", { ascending: false }).limit(100);
	if (error) throw error;
	return { shares: await shapeShares(data ?? []) };
});
var revokeAgendaShare_createServerFn_handler = createServerRpc({
	id: "a44ecb43f3be1606492f7279fe0c6ff40aa926cefbb16557911bd01bb499cded",
	name: "revokeAgendaShare",
	filename: "src/lib/agendaShares.functions.ts"
}, (opts) => revokeAgendaShare.__executeServer(opts));
var revokeAgendaShare = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(revokeAgendaShare_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { error } = await supabaseAdmin.from("agenda_shares").update({ revoked_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", data.id).eq("admin_id", context.userId);
	if (error) throw error;
	return { ok: true };
});
var getSharedAgenda_createServerFn_handler = createServerRpc({
	id: "6bc4534a3e124e59031416738be6e69fe917ca858b3d75adc3b9570ce09f9e1e",
	name: "getSharedAgenda",
	filename: "src/lib/agendaShares.functions.ts"
}, (opts) => getSharedAgenda.__executeServer(opts));
var getSharedAgenda = createServerFn({ method: "GET" }).validator((input) => object({ token: string().min(20).max(120) }).parse(input)).handler(getSharedAgenda_createServerFn_handler, async ({ data }) => {
	const { loadSharedAgenda } = await import("./agendaShares.server-CBowp44G.mjs");
	return loadSharedAgenda(data.token);
});
export { createAgendaShare_createServerFn_handler, getSharedAgenda_createServerFn_handler, listAgendaShares_createServerFn_handler, revokeAgendaShare_createServerFn_handler };
