import { t as googleApiFetch } from "./googleOAuth.server-CbCNvLey.mjs";
// node_modules/.nitro/vite/services/ssr/assets/agendaEvents.server-DGPCq3YL.js
function mergeAgendaEvents(manual, artists, google, legacyByArtist) {
	const names = new Map(artists.map((a) => [a.id, a.artist_name]));
	const manualEvents = manual.filter((row) => names.has(row.artist_id)).map((row) => ({
		id: `manual:${row.id}`,
		summary: row.title,
		start: row.starts_at,
		end: row.ends_at ?? row.starts_at,
		location: [
			row.venue,
			row.city,
			row.state
		].filter(Boolean).join(" · ") || void 0,
		city: row.city ?? void 0,
		state: row.state ?? void 0,
		status: row.status,
		isPublished: row.is_published,
		artistId: row.artist_id,
		artistName: names.get(row.artist_id) ?? "Artista",
		origin: "manual"
	}));
	const googleEvents = google.map((event) => ({
		...event,
		artistId: legacyByArtist.get(event.artistId) ?? event.artistId,
		artistName: names.get(legacyByArtist.get(event.artistId) ?? event.artistId) ?? event.artistName,
		origin: "google_calendar",
		status: "scheduled",
		isPublished: true
	}));
	const normalized = (value) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
	const isDuplicate = (googleEvent) => manual.some((row) => {
		if (row.artist_id !== googleEvent.artistId) return false;
		if (row.google_event_id && googleEvent.id.endsWith(`:${row.google_event_id}`)) return true;
		const googleIsAllDay = /^\d{4}-\d{2}-\d{2}$/.test(googleEvent.start);
		const sameCalendarDate = row.starts_at.slice(0, 10) === googleEvent.start.slice(0, 10);
		if (googleIsAllDay && sameCalendarDate && normalized(row.title) === normalized(googleEvent.summary)) return true;
		const manualTime = Date.parse(row.starts_at);
		const googleTime = Date.parse(googleEvent.start);
		return normalized(row.title) === normalized(googleEvent.summary) && Number.isFinite(manualTime) && Number.isFinite(googleTime) && Math.abs(manualTime - googleTime) < 6e4;
	});
	return [...manualEvents, ...googleEvents.filter((event) => !isDuplicate(event))].sort((a, b) => Date.parse(a.start) - Date.parse(b.start) || a.summary.localeCompare(b.summary));
}
function agendaRange(month, year) {
	const allYear = month === -1;
	const at = (y, m) => new Date(Date.UTC(y, m, 1, 3, 0, 0));
	return {
		timeMin: allYear ? at(year, 0) : at(year, month),
		timeMax: allYear ? at(year + 1, 0) : at(year, month + 1)
	};
}
/** Fetches Google Calendar events for the given artists in the given month/year. */
async function fetchAgendaEvents(artists, month, year) {
	const { timeMin, timeMax } = agendaRange(month, year);
	return (await Promise.all(artists.map(async (p) => {
		const params = new URLSearchParams({
			timeMin: timeMin.toISOString(),
			timeMax: timeMax.toISOString(),
			singleEvents: "true",
			orderBy: "startTime",
			maxResults: "250"
		});
		try {
			const res = await googleApiFetch(p.id, `/calendar/v3/calendars/primary/events?${params.toString()}`);
			if (!res || !res.ok) return [];
			return ((await res.json()).items ?? []).map((e) => ({
				id: `${p.id}:${String(e.id)}`,
				summary: String(e.summary ?? "(sem título)"),
				start: e.start?.dateTime ?? e.start?.date ?? "",
				end: e.end?.dateTime ?? e.end?.date ?? "",
				location: e.location ?? void 0,
				htmlLink: e.htmlLink ?? void 0,
				artistId: p.id,
				artistName: p.artist_name || "Artista",
				origin: "google_calendar"
			}));
		} catch {
			return [];
		}
	}))).flat().sort((a, b) => a.start.localeCompare(b.start));
}
export { agendaRange, fetchAgendaEvents, mergeAgendaEvents };
