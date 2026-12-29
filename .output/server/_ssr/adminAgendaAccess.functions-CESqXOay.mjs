import { t as createServerRpc } from "./createServerRpc-LBsI5jNl.mjs";
import { o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-B1VrFtOl.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-D8129hSq.mjs";
// node_modules/.nitro/vite/services/ssr/assets/adminAgendaAccess.functions-CESqXOay.js
var listAdminPeers_createServerFn_handler = createServerRpc({
	id: "860795e6e1503fdfb96b73ba201aeae731eae6ca9d1c6f64165197111c8d115d",
	name: "listAdminPeers",
	filename: "src/lib/adminAgendaAccess.functions.ts"
}, (opts) => listAdminPeers.__executeServer(opts));
var listAdminPeers = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listAdminPeers_createServerFn_handler, async ({ context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { adminUserIds, masterAdminIds } = await import("./roles.server-DAIrTKkS.mjs");
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const ids = Array.from(await adminUserIds()).filter((id) => id !== context.userId);
	if (ids.length === 0) return { peers: [] };
	const masters = await masterAdminIds();
	const { data: profiles, error } = await supabaseAdmin.from("profiles").select("id, artist_name, contact_email").in("id", ids);
	if (error) throw error;
	const { data: grants } = await supabaseAdmin.from("admin_agenda_access").select("viewer_user_id").eq("owner_user_id", context.userId);
	const shared = new Set((grants ?? []).map((g) => g.viewer_user_id));
	const peers = (profiles ?? []).map((p) => ({
		id: p.id,
		name: p.artist_name || p.contact_email || "Administrador",
		is_master: masters.has(p.id),
		shared: shared.has(p.id)
	}));
	peers.sort((a, b) => a.name.localeCompare(b.name));
	return { peers };
});
var grantAgendaAccess_createServerFn_handler = createServerRpc({
	id: "cdfa7be6c56f9844251f8dfca185c7d9895eeab053ba458c72914318382406f7",
	name: "grantAgendaAccess",
	filename: "src/lib/adminAgendaAccess.functions.ts"
}, (opts) => grantAgendaAccess.__executeServer(opts));
var grantAgendaAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ viewerId: string().uuid() }).parse(input)).handler(grantAgendaAccess_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	if (data.viewerId === context.userId) throw new Error("Você já vê a sua própria agenda.");
	const { adminUserIds } = await import("./roles.server-DAIrTKkS.mjs");
	if (!(await adminUserIds()).has(data.viewerId)) throw new Error("O destinatário não é um administrador.");
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { error } = await supabaseAdmin.from("admin_agenda_access").upsert({
		owner_user_id: context.userId,
		viewer_user_id: data.viewerId
	}, { onConflict: "owner_user_id,viewer_user_id" });
	if (error) throw error;
	return { ok: true };
});
var revokeAgendaAccess_createServerFn_handler = createServerRpc({
	id: "5f3351a2eb2b5a3d8d9c79b676981ff290f6002c89b70b866d1e29d9384d1358",
	name: "revokeAgendaAccess",
	filename: "src/lib/adminAgendaAccess.functions.ts"
}, (opts) => revokeAgendaAccess.__executeServer(opts));
var revokeAgendaAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ viewerId: string().uuid() }).parse(input)).handler(revokeAgendaAccess_createServerFn_handler, async ({ data, context }) => {
	const { assertAdmin } = await import("./adminGuard.server-D1Ma4e21.mjs");
	await assertAdmin(context.supabase, context.userId);
	const { supabaseAdmin } = await import("./client.server-Vw3W0oZL.mjs");
	const { error } = await supabaseAdmin.from("admin_agenda_access").delete().eq("owner_user_id", context.userId).eq("viewer_user_id", data.viewerId);
	if (error) throw error;
	return { ok: true };
});
export { grantAgendaAccess_createServerFn_handler, listAdminPeers_createServerFn_handler, revokeAgendaAccess_createServerFn_handler };
