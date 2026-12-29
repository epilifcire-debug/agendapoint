import { t as createServerRpc } from "./createServerRpc-c6-NZtM7.mjs";
import { i as literal, o as object, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-Dd7dKswn.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BUZvTHYk.mjs";
// node_modules/.nitro/vite/services/ssr/assets/googleCalendar.functions-e-HH5BJ6.js
var LEGAL_VERSION = "2026-09-17";
var GOOGLE_CALENDAR_PURPOSE = "Sincronizar e divulgar, na agenda pública, eventos do calendário principal definidos pelo usuário como shows.";
var TZ = "America/Sao_Paulo";
/**
* datetime-local envia "2026-08-01T20:00" (hora de parede, sem fuso).
* Nesse caso mandamos a string crua + timeZone para o Google interpretar
* corretamente. Se já vier com fuso/Z, convertemos normalmente.
*/
function toGoogleDateTime(value) {
	if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(value.trim())) {
		const v = value.trim();
		return {
			dateTime: v.length === 16 ? `${v}:00` : v,
			timeZone: TZ
		};
	}
	return {
		dateTime: new Date(value).toISOString(),
		timeZone: TZ
	};
}
var startGoogleCalendarConnect_createServerFn_handler = createServerRpc({
	id: "056729e0291f8bab1535531e9b5cce97412ab453dd36153e9293e3d118083097",
	name: "startGoogleCalendarConnect",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => startGoogleCalendarConnect.__executeServer(opts));
var startGoogleCalendarConnect = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({
	targetOrigin: string().url(),
	action: _enum(["connect", "reauthorize"]),
	consent: literal(true)
}).parse(input)).handler(startGoogleCalendarConnect_createServerFn_handler, async ({ data, context }) => {
	const { buildGoogleAuthorizationUrl } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	const authorizationUrl = buildGoogleAuthorizationUrl(context.userId, data.targetOrigin);
	const { error: consentError } = await context.supabase.from("google_calendar_consents").insert({
		user_id: context.userId,
		policy_version: LEGAL_VERSION,
		purpose: GOOGLE_CALENDAR_PURPOSE,
		action: data.action
	});
	if (consentError) throw consentError;
	return { authorizationUrl };
});
var completeGoogleCalendarConnect_createServerFn_handler = createServerRpc({
	id: "e464ab3318e0c9bc44a3569648096581347267f302e12d5f0e005af1d476627a",
	name: "completeGoogleCalendarConnect",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => completeGoogleCalendarConnect.__executeServer(opts));
var completeGoogleCalendarConnect = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({
	code: string().min(1),
	state: string().min(1)
}).parse(input)).handler(completeGoogleCalendarConnect_createServerFn_handler, async ({ data, context }) => {
	const { verifyOAuthState, exchangeGoogleCode } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	verifyOAuthState(data.state, context.userId);
	await exchangeGoogleCode(context.userId, data.code);
	return { ok: true };
});
var isGoogleCalendarConnected_createServerFn_handler = createServerRpc({
	id: "537031e0551f422311711e6732d5017e9428b23defd8bf72aac34575ce1d2244",
	name: "isGoogleCalendarConnected",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => isGoogleCalendarConnected.__executeServer(opts));
var isGoogleCalendarConnected = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(isGoogleCalendarConnected_createServerFn_handler, async ({ context }) => {
	const { googleConnectionStatus } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	const status = await googleConnectionStatus(context.userId);
	return {
		connected: status === "connected",
		needsReconnect: status === "legacy"
	};
});
var disconnectGoogleCalendar_createServerFn_handler = createServerRpc({
	id: "7f3ac96caa195eaf259f46957c511d6942f65af0bcbad17c7d0400160e0da445",
	name: "disconnectGoogleCalendar",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => disconnectGoogleCalendar.__executeServer(opts));
var disconnectGoogleCalendar = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(disconnectGoogleCalendar_createServerFn_handler, async ({ context }) => {
	const { disconnectGoogle } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	await disconnectGoogle(context.userId);
	return { ok: true };
});
var listCalendarEvents_createServerFn_handler = createServerRpc({
	id: "acffc0cc5835c73892e20a6831908068a84a38073d57d101b122cf0b234c4e42",
	name: "listCalendarEvents",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => listCalendarEvents.__executeServer(opts));
var listCalendarEvents = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listCalendarEvents_createServerFn_handler, async ({ context }) => {
	const { googleApiFetch } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	const params = new URLSearchParams({
		timeMin: (/* @__PURE__ */ new Date()).toISOString(),
		singleEvents: "true",
		orderBy: "startTime",
		maxResults: "25"
	});
	const res = await googleApiFetch(context.userId, `/calendar/v3/calendars/primary/events?${params.toString()}`);
	if (!res) return { events: [] };
	if (!res.ok) throw new Error(`Google Calendar list failed (${res.status}): ${await res.text()}`);
	return { events: ((await res.json()).items ?? []).map((e) => ({
		id: String(e.id),
		summary: String(e.summary ?? "(sem título)"),
		start: e.start?.dateTime ?? e.start?.date ?? "",
		end: e.end?.dateTime ?? e.end?.date ?? "",
		location: e.location ?? void 0,
		htmlLink: e.htmlLink ?? void 0
	})) };
});
var CreateEventSchema = object({
	summary: string().trim().min(1).max(200),
	location: string().trim().max(200).optional(),
	description: string().trim().max(2e3).optional(),
	startISO: string().min(1),
	endISO: string().min(1)
});
var createCalendarEvent_createServerFn_handler = createServerRpc({
	id: "b6bd8567491edef469d55d9feb4356c48a998520388a39f3f258295cd6fdbe90",
	name: "createCalendarEvent",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => createCalendarEvent.__executeServer(opts));
var createCalendarEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => CreateEventSchema.parse(input)).handler(createCalendarEvent_createServerFn_handler, async ({ data, context }) => {
	const { googleApiFetch } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	const res = await googleApiFetch(context.userId, `/calendar/v3/calendars/primary/events`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			summary: data.summary,
			location: data.location,
			description: data.description,
			start: toGoogleDateTime(data.startISO),
			end: toGoogleDateTime(data.endISO)
		})
	});
	if (!res) throw new Error("Google Calendar não conectado");
	if (!res.ok) throw new Error(`Criar evento falhou (${res.status}): ${await res.text()}`);
	return await res.json();
});
var UpdateEventSchema = CreateEventSchema.extend({ eventId: string().min(1) });
var updateCalendarEvent_createServerFn_handler = createServerRpc({
	id: "f07f3293210a6f9aa8f27823d61eb2077436d27673e99c2fb5ac85e31fe4233c",
	name: "updateCalendarEvent",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => updateCalendarEvent.__executeServer(opts));
var updateCalendarEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => UpdateEventSchema.parse(input)).handler(updateCalendarEvent_createServerFn_handler, async ({ data, context }) => {
	const { googleApiFetch } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	const res = await googleApiFetch(context.userId, `/calendar/v3/calendars/primary/events/${encodeURIComponent(data.eventId)}`, {
		method: "PATCH",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			summary: data.summary,
			location: data.location,
			description: data.description,
			start: toGoogleDateTime(data.startISO),
			end: toGoogleDateTime(data.endISO)
		})
	});
	if (!res) throw new Error("Google Calendar não conectado");
	if (!res.ok) throw new Error(`Atualizar evento falhou (${res.status}): ${await res.text()}`);
	return await res.json();
});
var deleteCalendarEvent_createServerFn_handler = createServerRpc({
	id: "53a252ff8e78e1427bcfa132800a7741731a3546758c14f1fb4784ec04c09016",
	name: "deleteCalendarEvent",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => deleteCalendarEvent.__executeServer(opts));
var deleteCalendarEvent = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ eventId: string().min(1) }).parse(input)).handler(deleteCalendarEvent_createServerFn_handler, async ({ data, context }) => {
	const { googleApiFetch } = await import("./googleOAuth.server-Cz3iSGI5.mjs").then((n) => n.n).then((n) => n.n);
	const res = await googleApiFetch(context.userId, `/calendar/v3/calendars/primary/events/${encodeURIComponent(data.eventId)}`, { method: "DELETE" });
	if (!res) throw new Error("Google Calendar não conectado");
	if (!res.ok && res.status !== 410) throw new Error(`Cancelar evento falhou (${res.status}): ${await res.text()}`);
	return { ok: true };
});
var AvatarSchema = object({ avatar_url: string().trim().min(1).max(2e3) });
var setAvatarUrl_createServerFn_handler = createServerRpc({
	id: "f5b3fb94a3d7566b00613a5c5d7ebf94189a7bc1c7d457dfef08171d6f33c7b7",
	name: "setAvatarUrl",
	filename: "src/lib/googleCalendar.functions.ts"
}, (opts) => setAvatarUrl.__executeServer(opts));
var setAvatarUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => AvatarSchema.parse(input)).handler(setAvatarUrl_createServerFn_handler, async ({ data, context }) => {
	const { error } = await context.supabase.from("profiles").update({
		avatar_url: data.avatar_url,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", context.userId);
	if (error) throw error;
	return { ok: true };
});
export { completeGoogleCalendarConnect_createServerFn_handler, createCalendarEvent_createServerFn_handler, deleteCalendarEvent_createServerFn_handler, disconnectGoogleCalendar_createServerFn_handler, isGoogleCalendarConnected_createServerFn_handler, listCalendarEvents_createServerFn_handler, setAvatarUrl_createServerFn_handler, startGoogleCalendarConnect_createServerFn_handler, updateCalendarEvent_createServerFn_handler };
