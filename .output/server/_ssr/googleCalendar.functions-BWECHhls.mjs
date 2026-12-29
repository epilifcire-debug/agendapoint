import { f as createSsrRpc } from "./router-B6Z1u57w.mjs";
import { i as literal, o as object, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-Dd7dKswn.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BUZvTHYk.mjs";
// node_modules/.nitro/vite/services/ssr/assets/googleCalendar.functions-BWECHhls.js
/**
* datetime-local envia "2026-08-01T20:00" (hora de parede, sem fuso).
* Nesse caso mandamos a string crua + timeZone para o Google interpretar
* corretamente. Se já vier com fuso/Z, convertemos normalmente.
*/
var startGoogleCalendarConnect = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({
	targetOrigin: string().url(),
	action: _enum(["connect", "reauthorize"]),
	consent: literal(true)
}).parse(input)).handler(createSsrRpc("056729e0291f8bab1535531e9b5cce97412ab453dd36153e9293e3d118083097"));
var completeGoogleCalendarConnect = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({
	code: string().min(1),
	state: string().min(1)
}).parse(input)).handler(createSsrRpc("e464ab3318e0c9bc44a3569648096581347267f302e12d5f0e005af1d476627a"));
var isGoogleCalendarConnected = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("537031e0551f422311711e6732d5017e9428b23defd8bf72aac34575ce1d2244"));
var disconnectGoogleCalendar = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("7f3ac96caa195eaf259f46957c511d6942f65af0bcbad17c7d0400160e0da445"));
createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("acffc0cc5835c73892e20a6831908068a84a38073d57d101b122cf0b234c4e42"));
var CreateEventSchema = object({
	summary: string().trim().min(1).max(200),
	location: string().trim().max(200).optional(),
	description: string().trim().max(2e3).optional(),
	startISO: string().min(1),
	endISO: string().min(1)
});
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => CreateEventSchema.parse(input)).handler(createSsrRpc("b6bd8567491edef469d55d9feb4356c48a998520388a39f3f258295cd6fdbe90"));
var UpdateEventSchema = CreateEventSchema.extend({ eventId: string().min(1) });
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => UpdateEventSchema.parse(input)).handler(createSsrRpc("f07f3293210a6f9aa8f27823d61eb2077436d27673e99c2fb5ac85e31fe4233c"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ eventId: string().min(1) }).parse(input)).handler(createSsrRpc("53a252ff8e78e1427bcfa132800a7741731a3546758c14f1fb4784ec04c09016"));
var AvatarSchema = object({ avatar_url: string().trim().min(1).max(2e3) });
var setAvatarUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => AvatarSchema.parse(input)).handler(createSsrRpc("f5b3fb94a3d7566b00613a5c5d7ebf94189a7bc1c7d457dfef08171d6f33c7b7"));
export { startGoogleCalendarConnect as a, setAvatarUrl as i, disconnectGoogleCalendar as n, isGoogleCalendarConnected as r, completeGoogleCalendarConnect as t };
