import { i as __toESM } from "../_runtime.mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import "../_libs/sonner.mjs";
import { n as listAgendaOwners, r as listArtistsAgenda, t as amIAdmin } from "./admin.functions-DYSKGYat.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { o as object, r as boolean, s as string } from "../_libs/zod.mjs";
import { g as Plus } from "../_libs/lucide-react.mjs";
import { C as PageHeader, D as accentFor, T as SummaryRows, b as Ingresso, f as createSsrRpc, v as EmptyState, x as IngressoSkeleton } from "./router-B6Z1u57w.mjs";
import { i as createServerFn } from "./server-Dd7dKswn.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BUZvTHYk.mjs";
import { t as Button } from "./button-DrkGeLr9.mjs";
import { n as eventStatusKind, t as EventDrawer } from "./EventDrawer-B1P6PSfi.mjs";
// node_modules/.nitro/vite/services/ssr/assets/dashboard-BVgA3DPt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EditableSchema = object({
	artist_name: string().trim().min(1).max(80),
	handle: string().trim().min(2).max(40).regex(/^[a-z0-9_.-]+$/i).optional().nullable(),
	city: string().trim().max(80).optional().nullable(),
	genre: string().trim().max(80).optional().nullable(),
	bio: string().trim().max(500).optional().nullable(),
	phone: string().trim().max(30).optional().nullable(),
	whatsapp: string().trim().max(30).optional().nullable(),
	show_whatsapp: boolean().optional(),
	contact_email: string().trim().max(200).optional().nullable(),
	instagram: string().trim().max(200).optional().nullable(),
	tiktok: string().trim().max(200).optional().nullable(),
	twitter: string().trim().max(200).optional().nullable(),
	youtube: string().trim().max(200).optional().nullable(),
	spotify: string().trim().max(200).optional().nullable(),
	soundcloud: string().trim().max(200).optional().nullable()
});
createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("c496ba356daa0de9e4c2701d7f409c4e37108ded8bbd851741dda83b5dd891f0"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ id: string().uuid() }).merge(EditableSchema).parse(input)).handler(createSsrRpc("370c71bd747f537dd9577c9b4476cd4ec2c5231c9ea866b2cb3c335b9711aeb2"));
var getAdminStats = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("cf91b4efe9e8ab26c875073f721c2c7710385f11efa11354f672f2beb673c29c"));
var today = () => new Intl.DateTimeFormat("pt-BR", {
	timeZone: "America/Sao_Paulo",
	weekday: "long",
	day: "numeric",
	month: "long"
}).format(/* @__PURE__ */ new Date()).replace("-feira", "");
var monthName = () => new Intl.DateTimeFormat("pt-BR", {
	timeZone: "America/Sao_Paulo",
	month: "long"
}).format(/* @__PURE__ */ new Date());
var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function AdminDashboard() {
	const statsFn = useServerFn(getAdminStats);
	const ownersFn = useServerFn(listAgendaOwners);
	const agendaFn = useServerFn(listArtistsAgenda);
	const [drawer, setDrawer] = (0, import_react.useState)(false);
	const stats = useQuery({
		queryKey: ["admin-stats"],
		queryFn: () => statsFn()
	});
	const adminFn = useServerFn(amIAdmin);
	const me = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => adminFn()
	});
	const canAdd = !!me.data && (me.data.isAdmin || me.data.isProducer);
	const artists = useQuery({
		queryKey: ["agenda-owners"],
		queryFn: () => ownersFn()
	});
	const ids = (artists.data?.owners ?? []).map((a) => a.id);
	const now = /* @__PURE__ */ new Date();
	const year = now.getFullYear();
	const agenda = useQuery({
		queryKey: [
			"admin-dash-agenda",
			year,
			ids.join(",")
		],
		queryFn: async () => {
			const [atual, proximo] = await Promise.all([agendaFn({ data: {
				artistIds: ids,
				month: -1,
				year
			} }), agendaFn({ data: {
				artistIds: ids,
				month: -1,
				year: year + 1
			} })]);
			return {
				...atual,
				events: [...atual.events ?? [], ...proximo.events ?? []]
			};
		},
		enabled: ids.length > 0
	});
	const all = agenda.data?.events ?? [];
	const monthKey = new Intl.DateTimeFormat("en-CA", {
		timeZone: "America/Sao_Paulo",
		year: "numeric",
		month: "2-digit"
	});
	const events = all.filter((e) => monthKey.format(new Date(e.start)) === monthKey.format(now));
	const hojeBR = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(now);
	const startOfToday = /* @__PURE__ */ new Date(`${hojeBR}T00:00:00-03:00`);
	const upcoming = all.filter((e) => {
		const d = new Date(e.start);
		return !Number.isNaN(d.getTime()) && d >= startOfToday && eventStatusKind(e) !== "cancelled";
	}).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5);
	const count = (kind) => events.filter((e) => eventStatusKind(e) === kind).length;
	const loading = artists.isLoading || ids.length > 0 && agenda.isLoading;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Painel",
			description: cap(today()),
			actions: canAdd ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => setDrawer(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Adicionar show"]
			}) : void 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "section-title mb-3",
					children: "Próximos shows"
				}),
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IngressoSkeleton, {}) : upcoming.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "Nenhum show marcado",
					actions: canAdd ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => setDrawer(true),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Adicionar show"]
					}) : void 0,
					children: "Os shows que você adicionar aparecem aqui e na página pública de cada artista."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "aug-stagger grid gap-3",
					children: upcoming.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingresso, {
						start: e.start,
						end: e.end,
						title: e.summary,
						place: e.location,
						artist: e.artistName,
						status: eventStatusKind(e),
						accent: accentFor(e.artistId)
					}) }, e.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/agenda",
					className: "mt-4 inline-block text-sm font-medium text-violet hover:underline",
					children: "Ver agenda completa"
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "self-start",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryRows, {
					title: cap(monthName()),
					rows: [
						["Shows publicados", agenda.isLoading ? "…" : count("published")],
						["Rascunhos", agenda.isLoading ? "…" : count("draft")],
						["Cancelados", agenda.isLoading ? "…" : count("cancelled")],
						["Artistas", stats.data?.totalArtists ?? "…"],
						...[],
						...stats.data?.isMaster ? [["Administradores", stats.data.mediumAdmins ?? 0]] : []
					]
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventDrawer, {
			open: drawer,
			onOpenChange: setDrawer
		})
	] });
}
function DashboardPage() {
	const adminFn = useServerFn(amIAdmin);
	const d = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => adminFn()
	}).data;
	if (!d) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-40 animate-pulse rounded-[10px] bg-sheet",
		"aria-busy": true
	});
	if (d.isAdmin || d.isProducer || d.isPoint) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminDashboard, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Esta conta não tem acesso ao painel",
		children: "O acesso é dado pelo Administrador Master. Peça a ele para criar sua conta de Administrador Produtor ou Augustus."
	});
}
export { DashboardPage as component };
