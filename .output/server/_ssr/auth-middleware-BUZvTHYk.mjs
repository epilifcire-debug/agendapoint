import { r as createMiddleware, s as getRequest } from "./server-Dd7dKswn.mjs";
// node_modules/.nitro/vite/services/ssr/assets/auth-middleware-BUZvTHYk.js
/**
* Exige uma sessão válida (token do login próprio, no cabeçalho Authorization).
* context.supabase é o cliente do banco (mesma forma do supabase-js) e
* context.userId é a conta logada. Conta bloqueada ou sessão vencida não passa.
*/
var requireSupabaseAuth = createMiddleware({ type: "function" }).server(async ({ next }) => {
	const request = getRequest();
	if (!request?.headers) throw new Error("Unauthorized: No request headers available");
	const authHeader = request.headers.get("authorization");
	if (!authHeader || !authHeader.startsWith("Bearer ")) throw new Error("Unauthorized: No authorization header provided");
	const token = authHeader.slice(7).trim();
	if (!token) throw new Error("Unauthorized: No token provided");
	const { getSql } = await import("./pg.server-Cx9Adovc.mjs").then((n) => n.n).then((n) => n.n);
	const { userFromToken } = await import("./authCore.server-tz82_78a.mjs").then((n) => n.a).then((n) => n.n);
	const { createDbClient } = await import("./pgClient.server-B23e-grl.mjs");
	const row = await userFromToken(await getSql(), token);
	if (!row) throw new Error("Unauthorized: Invalid token");
	return next({ context: {
		supabase: createDbClient(),
		userId: row.id,
		claims: {
			sub: row.id,
			email: row.email
		}
	} });
});
export { requireSupabaseAuth as t };
