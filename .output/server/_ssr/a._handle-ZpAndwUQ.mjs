import { i as __toESM } from "../_runtime.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { N as CalendarDays, b as MapPin, c as Sparkles } from "../_libs/lucide-react.mjs";
import "./augustus-selo-DA9W--TG.mjs";
import { n as socialLinks } from "./share-C2rfFbl2.mjs";
import { c as Route$4 } from "./router-rbLy9QLO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/a._handle-ZpAndwUQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PublicAgendaPage() {
	const { profile, events } = Route$4.useLoaderData();
	const [month, setMonth] = (0, import_react.useState)("all");
	const [year, setYear] = (0, import_react.useState)("all");
	const years = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		events.forEach((e) => {
			const d = new Date(e.start);
			if (!isNaN(d.getTime())) set.add(d.getFullYear());
		});
		return Array.from(set).sort();
	}, [events]);
	const filtered = (0, import_react.useMemo)(() => events.filter((e) => {
		const d = new Date(e.start);
		if (isNaN(d.getTime())) return false;
		const [yy, mm] = new Intl.DateTimeFormat("en-CA", {
			timeZone: "America/Sao_Paulo",
			year: "numeric",
			month: "2-digit"
		}).format(d).split("-").map(Number);
		if (month !== "all" && mm - 1 !== Number(month)) return false;
		if (year !== "all" && yy !== Number(year)) return false;
		return true;
	}), [
		events,
		month,
		year
	]);
	const groups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		filtered.forEach((e) => {
			const d = new Date(e.start);
			const label = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
			map.set(label, [...map.get(label) ?? [], e]);
		});
		return Array.from(map.entries());
	}, [filtered]);
	const avatar = profile?.avatar_url || "/assets/augustus-selo-wFJfZ5TI.png";
	const cover = profile?.cover_url ?? null;
	const coverFit = profile?.cover_fit === "contain" ? "contain" : "cover";
	const coverZoom = Math.min(300, Math.max(50, profile?.cover_zoom ?? 100)) / 100;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pi-stage relative min-h-dvh bg-paper text-ink",
		children: [cover && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"aria-hidden": true,
			className: "pointer-events-none fixed inset-0 z-0 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: cover,
				alt: "",
				className: "h-full w-full object-center opacity-[0.14]",
				style: {
					objectFit: coverFit,
					transform: `scale(${coverZoom})`,
					transformOrigin: "center"
				}
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-paper/80" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pt-safe pt-14 pb-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-2xl flex-col items-center px-4 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: avatar,
							alt: profile ? `Foto de ${profile.artist_name}` : "Artista",
							className: "h-24 w-24 rounded-full border-4 border-paper object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "poster-title mt-5 text-[clamp(2.25rem,1.6rem+3vw,3.5rem)]",
							children: profile?.artist_name ?? "Artista não encontrado"
						}),
						profile?.city && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-ink-soft",
							children: profile.city
						}),
						profile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap items-center justify-center gap-2",
							children: [socialLinks({
								...profile,
								whatsapp: null
							}).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: s.href,
								target: "_blank",
								rel: "noreferrer",
								className: "inline-flex h-10 items-center rounded-md border border-line bg-sheet px-4 text-sm font-medium hover:border-ink-soft",
								children: s.label
							}, s.label)), profile.show_whatsapp === true && profile.whatsapp_phone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `https://wa.me/${normalizeBrPhone(profile.whatsapp_phone)}`,
								target: "_blank",
								rel: "noreferrer",
								className: "rounded-full border border-emerald-500/50 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-teal-ink hover:border-emerald-400",
								children: "WhatsApp"
							})]
						})
					]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-2xl px-4 pb-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-5 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "inline-flex items-center gap-2 section-title",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-5 w-5" }), " Próximos shows"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: month,
								onChange: (e) => setMonth(e.target.value),
								className: selectCls,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "Todos os meses"
								}), MONTHS.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: i,
									children: m
								}, m))]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: year,
								onChange: (e) => setYear(e.target.value),
								className: selectCls,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "Todos os anos"
								}), years.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: y,
									children: y
								}, y))]
							})]
						})]
					}),
					groups.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-2xl border border-dashed border-line p-10 text-center text-sm text-ink-soft",
						children: "Nenhum show encontrado para esse período."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-7",
						children: groups.map(([label, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mb-2 text-xs font-bold uppercase tracking-widest text-ink-soft",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-3",
							children: list.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-4 panel p-3 transition-colors hover:border-accent/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: avatar,
									alt: "",
									className: "h-20 w-20 shrink-0 rounded-xl object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "truncate font-display text-base font-bold",
											children: e.summary
										}),
										e.location && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 inline-flex items-center gap-1 text-sm text-ink-soft",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }),
												" ",
												e.location
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-md bg-accent px-2 py-1 text-xs font-bold uppercase text-accent-foreground",
												children: formatBadge(e.start)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-md bg-muted px-2 py-1 text-xs font-semibold",
												children: formatTime(e.start)
											})]
										})
									]
								})]
							}, e.id))
						})] }, label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
						className: "mt-12 flex items-center justify-center gap-2 text-sm text-ink-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-accent" }), " Powered by Artistas da Augustus Produções"]
					})
				]
			})]
		})]
	});
}
var selectCls = "rounded-full border border-line bg-sheet px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring";
function normalizeBrPhone(v) {
	const digits = v.replace(/\D/g, "");
	if (!digits) return "";
	return digits.length <= 11 ? `55${digits}` : digits;
}
var MONTHS = [
	"Janeiro",
	"Fevereiro",
	"Março",
	"Abril",
	"Maio",
	"Junho",
	"Julho",
	"Agosto",
	"Setembro",
	"Outubro",
	"Novembro",
	"Dezembro"
];
function formatBadge(iso) {
	try {
		return new Intl.DateTimeFormat("pt-BR", {
			weekday: "short",
			day: "2-digit",
			month: "short",
			timeZone: "America/Sao_Paulo"
		}).format(new Date(iso)).replace(/\./g, "").toUpperCase();
	} catch {
		return "";
	}
}
function formatTime(iso) {
	try {
		return new Intl.DateTimeFormat("pt-BR", {
			hour: "2-digit",
			minute: "2-digit",
			timeZone: "America/Sao_Paulo"
		}).format(new Date(iso));
	} catch {
		return "";
	}
}
export { PublicAgendaPage as component };
