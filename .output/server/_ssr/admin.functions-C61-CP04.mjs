import { g as createSsrRpc } from "./router-TNJ1Fi2w.mjs";
import { a as number, n as array, o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-CP_qofEa.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-Dv4Zhssl.mjs";
// node_modules/.nitro/vite/services/ssr/assets/admin.functions-C61-CP04.js
var amIAdmin = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("2b97112c91f9366ddeba9c0a0772794613596207065806955c5ef8594bbf3232"));
createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("91cacc50b1eb7c6775c45e0b6509302c7388d9954aad5f0d09607f9b117eb1af"));
/**
* Agenda owners the caller may read: own agenda, assigned legacy artists, and other
* administrators' agendas only when explicitly shared with the caller.
*/
var listAgendaOwners = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("6798b2635f63137cc6a58a2ea7cb1782b1122a187d1a67f7bb9b5bf6aa6b7b83"));
var QuerySchema = object({
	artistIds: array(string().uuid()).max(200),
	month: number().int().min(-1).max(11),
	year: number().int().min(2e3).max(2100)
});
var listArtistsAgenda = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => QuerySchema.parse(input)).handler(createSsrRpc("e37501218067f4650c79190a03ee23028a1aaf5d10b5b0cf12b423b4f79972b0"));
export { listAgendaOwners as n, listArtistsAgenda as r, amIAdmin as t };
