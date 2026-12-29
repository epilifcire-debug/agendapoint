import { i as __toESM } from "../_runtime.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { d as DialogContent, f as DialogDescription, h as DialogTitle, l as Dialog, m as DialogPortal, p as DialogOverlay, u as DialogClose, v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { A as ChevronRight, D as ExternalLink, g as Plus, j as ChevronLeft, k as Copy, m as Search, p as Share2, t as X } from "../_libs/lucide-react.mjs";
import { o as object, s as string } from "../_libs/zod.mjs";
import { t as Button } from "./button-DrkGeLr9.mjs";
import { n as eventStatusKind, t as EventDrawer } from "./EventDrawer-B1P6PSfi.mjs";
import { n as listAgendaOwners, r as listArtistsAgenda, t as amIAdmin } from "./admin.functions-DYSKGYat.mjs";
import { C as PageHeader, D as accentFor, a as listAgendaShares, b as Ingresso, f as createSsrRpc, i as createAgendaShare, o as revokeAgendaShare, v as EmptyState, x as IngressoSkeleton, y as IconButton } from "./router-B6Z1u57w.mjs";
import { i as createServerFn } from "./server-Dd7dKswn.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BUZvTHYk.mjs";
// node_modules/.nitro/vite/services/ssr/assets/agenda-_h-3iumc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Other administrators (admin / admin_master), excluding the caller. */
var listAdminPeers = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("860795e6e1503fdfb96b73ba201aeae731eae6ca9d1c6f64165197111c8d115d"));
/** Grant read-only access to MY agenda for another administrator. */
var grantAgendaAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ viewerId: string().uuid() }).parse(input)).handler(createSsrRpc("cdfa7be6c56f9844251f8dfca185c7d9895eeab053ba458c72914318382406f7"));
/** Revoke a previously granted read-only access to MY agenda. */
var revokeAgendaAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => object({ viewerId: string().uuid() }).parse(input)).handler(createSsrRpc("5f3351a2eb2b5a3d8d9c79b676981ff290f6002c89b70b866d1e29d9384d1358"));
function AgendaPage() {
	const adminFn = useServerFn(amIAdmin);
	const ownersFn = useServerFn(listAgendaOwners);
	const agendaFn = useServerFn(listArtistsAgenda);
	const d = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => adminFn()
	}).data;
	const isAdmin = !d || d.isAdmin || d.isProducer || d.isPoint;
	const canAdd = !!d && (d.isAdmin || d.isProducer);
	const canShare = !!d && d.isAdmin;
	const artists = useQuery({
		queryKey: ["agenda-owners"],
		queryFn: () => ownersFn(),
		enabled: isAdmin
	});
	const now = /* @__PURE__ */ new Date();
	const [month, setMonth] = (0, import_react.useState)(now.getMonth());
	const [year, setYear] = (0, import_react.useState)(now.getFullYear());
	const [selected, setSelected] = (0, import_react.useState)([]);
	const [selectionInitialized, setSelectionInitialized] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const [artistQ, setArtistQ] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [state, setState] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("");
	const [view, setView] = (0, import_react.useState)("list");
	const [weekIndex, setWeekIndex] = (0, import_react.useState)(0);
	const [shareOpen, setShareOpen] = (0, import_react.useState)(false);
	const [drawer, setDrawer] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!selectionInitialized && artists.data) {
			setSelected(artists.data.owners.map((owner) => owner.id));
			setSelectionInitialized(true);
		}
	}, [artists.data, selectionInitialized]);
	const qc = useQueryClient();
	const sharesFn = useServerFn(listAgendaShares);
	const createShareFn = useServerFn(createAgendaShare);
	const revokeShareFn = useServerFn(revokeAgendaShare);
	const shares = useQuery({
		queryKey: ["agenda-shares"],
		queryFn: () => sharesFn(),
		enabled: canShare
	});
	const revoke = useMutation({
		mutationFn: (id) => revokeShareFn({ data: { id } }),
		onSuccess: () => qc.invalidateQueries({ queryKey: ["agenda-shares"] })
	});
	const [expiresInDays, setExpiresInDays] = (0, import_react.useState)(7);
	const [lastToken, setLastToken] = (0, import_react.useState)(null);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const createShare = useMutation({
		mutationFn: () => createShareFn({ data: {
			artistIds: selected,
			month,
			year,
			expiresInDays
		} }),
		onSuccess: (res) => {
			setLastToken(res?.share?.token ?? null);
			qc.invalidateQueries({ queryKey: ["agenda-shares"] });
		}
	});
	const agenda = useQuery({
		queryKey: [
			"admin-agenda",
			month,
			year,
			selected.join(","),
			artists.data?.owners?.map((o) => o.id).join(",")
		],
		queryFn: () => agendaFn({ data: {
			artistIds: selected,
			month,
			year
		} }),
		enabled: isAdmin && selectionInitialized && selected.length > 0
	});
	const allMonths = month === -1;
	const weeks = (0, import_react.useMemo)(() => weeksOfMonth(year, allMonths ? 0 : month), [
		year,
		month,
		allMonths
	]);
	const currentWeek = weeks[Math.min(weekIndex, weeks.length - 1)];
	const filtered = (0, import_react.useMemo)(() => {
		if (selected.length === 0) return [];
		let list = agenda.data?.events ?? [];
		if (city) list = list.filter((e) => (e.city ?? e.location ?? "").toLowerCase().includes(city.toLowerCase()));
		if (state) list = list.filter((e) => (e.state ?? "").toLowerCase() === state.trim().toLowerCase());
		if (status) list = list.filter((e) => e.status === status);
		if (view === "week" && currentWeek && !allMonths) list = list.filter((e) => {
			const d = new Date(e.start);
			return !isNaN(d.getTime()) && d >= currentWeek.start && d < currentWeek.end;
		});
		if (!q) return list;
		const s = q.toLowerCase();
		return list.filter((e) => e.summary.toLowerCase().includes(s) || (e.location ?? "").toLowerCase().includes(s) || e.artistName.toLowerCase().includes(s));
	}, [
		agenda.data,
		selected.length,
		q,
		view,
		currentWeek,
		allMonths,
		city,
		state,
		status
	]);
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Área dos administradores",
		children: "Sua agenda está no Painel."
	});
	const allArtists = (artists.data?.owners ?? []).map((o) => ({
		...o,
		artist_name: o.kind === "self" ? "Minha agenda" : o.artist_name
	}));
	const groups = filtered.reduce((acc, e) => {
		const d = new Date(e.start);
		const key = Number.isNaN(d.getTime()) ? "?" : `${d.getFullYear()}-${d.getMonth()}`;
		const label = Number.isNaN(d.getTime()) ? "Sem data" : `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
		const g = acc.find((x) => x.key === key);
		if (g) g.items.push(e);
		else acc.push({
			key,
			label,
			items: [e]
		});
		return acc;
	}, []);
	const hasFilters = !!(q || city || state || status) || selected.length !== allArtists.length;
	const clearFilters = () => {
		setQ("");
		setCity("");
		setState("");
		setStatus("");
		setSelected(allArtists.map((x) => x.id));
	};
	const periodLabel = allMonths ? `${year}` : `${MONTHS[month].toLowerCase()} de ${year}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Agenda dos artistas",
			description: "Shows de todos os artistas, em ordem de data.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [canShare && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				onClick: () => {
					setLastToken(null);
					setShareOpen(true);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {}), " Compartilhar agenda"]
			}), canAdd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => setDrawer(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Adicionar show"]
			})] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-2 flex flex-wrap items-end gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Mês",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: month,
						onChange: (e) => {
							const v = Number(e.target.value);
							setMonth(v);
							setWeekIndex(0);
							if (v === -1 && view === "week") setView("list");
						},
						className: inputCls,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: -1,
							children: "Ano inteiro"
						}), MONTHS.map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: i,
							children: m
						}, m))]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Ano",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: year,
						onChange: (e) => {
							setYear(Number(e.target.value));
							setWeekIndex(0);
						},
						className: inputCls,
						children: YEARS.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: y,
							children: y
						}, y))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Artista",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputCls,
						value: selected.length === 1 ? selected[0] : "all",
						onChange: (e) => {
							const v = e.target.value;
							setSelected(v === "all" ? allArtists.map((x) => x.id) : [v]);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "Todos"
						}), allArtists.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: x.id,
							children: x.artist_name || x.handle || "Artista"
						}, x.id))]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Situação",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputCls,
						value: status,
						onChange: (e) => setStatus(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Todas"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "scheduled",
								children: "Agendado"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "completed",
								children: "Realizado"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "cancelled",
								children: "Cancelado"
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Buscar",
					className: "min-w-[200px] flex-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "relative block",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-soft" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: "Show, local ou artista",
							className: `${inputCls} w-full pl-9`
						})]
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
			className: "mb-6 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "inline-flex h-10 cursor-pointer items-center font-medium text-violet",
				children: "Mais filtros"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap items-end gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Cidade",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputCls,
							value: city,
							onChange: (e) => setCity(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "UF",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: `${inputCls} w-20`,
							maxLength: 2,
							value: state,
							onChange: (e) => setState(e.target.value)
						})
					}),
					!allMonths && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Visualizar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex rounded-md border border-line bg-sheet p-1",
							children: ["list", "week"].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setView(v),
								"aria-pressed": view === v,
								className: `h-9 rounded px-3 text-sm font-medium ${view === v ? "bg-paper text-ink" : "text-ink-soft"}`,
								children: v === "list" ? "Mês" : "Semana"
							}, v))
						})
					}),
					view === "week" && currentWeek && !allMonths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 pb-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Semana anterior",
								onClick: () => setWeekIndex((i) => Math.max(0, i - 1)),
								disabled: weekIndex === 0,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-[18px] w-[18px]" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm font-medium",
								children: weekLabel(currentWeek)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconButton, {
								label: "Próxima semana",
								onClick: () => setWeekIndex((i) => Math.min(weeks.length - 1, i + 1)),
								disabled: weekIndex >= weeks.length - 1,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-[18px] w-[18px]" })
							})
						]
					})
				]
			})]
		}),
		artists.isLoading || !selectionInitialized && !!artists.data?.owners.length || selected.length > 0 && agenda.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IngressoSkeleton, {}) : allArtists.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nenhum artista cadastrado",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/artistas",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Cadastrar artista"]
				})
			}),
			children: "Cadastre um artista para montar a agenda."
		}) : selected.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nenhum artista selecionado",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: clearFilters,
				children: "Limpar filtros"
			}),
			children: "Escolha um artista ou todos para ver os shows."
		}) : agenda.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Não foi possível carregar a agenda",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => agenda.refetch(),
				children: "Tentar de novo"
			}),
			children: "Verifique a conexão e tente de novo."
		}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: view === "week" ? "Nenhum show nesta semana" : `Nenhum show em ${periodLabel}`,
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [canAdd && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => setDrawer(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), " Adicionar show"]
			}), hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: clearFilters,
				children: "Limpar filtros"
			})] }),
			children: "Os shows adicionados aqui aparecem na página pública de cada artista."
		}) : groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mb-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-3 flex items-center gap-3 font-poster text-[17px] font-semibold first-letter:uppercase after:h-0.5 after:flex-1 after:rounded after:bg-[image:var(--grad)] after:opacity-60",
				children: g.label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "aug-revela grid gap-3",
				children: g.items.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingresso, {
					start: e.start,
					end: e.end,
					title: e.summary,
					place: e.location,
					artist: e.artistName,
					status: eventStatusKind(e),
					accent: accentFor(e.artistId),
					actions: e.htmlLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: e.htmlLink,
						target: "_blank",
						rel: "noreferrer",
						"aria-label": `Abrir ${e.summary} no Google Calendar`,
						title: "Abrir no Google Calendar",
						className: "grid h-10 w-10 place-items-center rounded-md text-ink-soft hover:bg-paper hover:text-ink",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-[18px] w-[18px]" })
					}) : void 0
				}) }, e.id))
			})]
		}, g.key)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
			className: "panel mt-10 p-5 sm:p-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "section-title cursor-pointer",
				children: "Acesso de outros administradores"
			}), canShare && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminAccessSection, {})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventDrawer, {
			open: drawer,
			onOpenChange: setDrawer,
			defaultArtistId: selected.length === 1 ? selected[0] : void 0
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: shareOpen,
			onOpenChange: setShareOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-[#0c0d12]/50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "fixed inset-y-0 right-0 z-50 flex w-full max-w-[460px] animate-drawer flex-col border-l border-line bg-sheet text-ink outline-none",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-start justify-between gap-3 border-b border-line py-3 pr-3 pl-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "section-title",
						children: "Compartilhar agenda"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: "text-sm text-ink-soft",
						children: "Link somente leitura, sem precisar de conta."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
						className: "grid h-10 w-10 place-items-center rounded-md text-ink-soft hover:bg-paper hover:text-ink",
						"aria-label": "Fechar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid content-start gap-5 overflow-y-auto p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "panel divide-y divide-line text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-3 px-4 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-ink-soft",
									children: "Período"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "font-medium",
									children: allMonths ? `Ano de ${year}` : `${MONTHS[month]} de ${year}`
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-4 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", {
									className: "text-ink-soft",
									children: [
										"Artistas (",
										selected.length,
										")"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1",
									children: allArtists.filter((x) => selected.includes(x.id)).map((x) => x.artist_name || x.handle || "Artista").join(", ") || "Nenhum"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
							className: "grid gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "mb-2 text-sm font-medium",
								children: "Validade do link"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-2 sm:grid-cols-4",
								children: [
									0,
									7,
									15,
									30
								].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setExpiresInDays(d),
									"aria-pressed": expiresInDays === d,
									className: `h-11 rounded-md border text-sm font-medium ${expiresInDays === d ? "border-violet bg-violet/10 text-violet" : "border-line text-ink-soft hover:border-ink-soft"}`,
									children: d === 0 ? "Sem prazo" : `${d} dias`
								}, d))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								if (selected.length === 0) {
									toast.error("Escolha ao menos um artista no filtro Artista.");
									return;
								}
								createShare.mutate();
							},
							disabled: createShare.isPending,
							children: createShare.isPending ? "Gerando…" : "Gerar link"
						}),
						createShare.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-pink-ink",
							children: "Não foi possível gerar o link. Tente de novo."
						}),
						lastToken && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "panel grid gap-3 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "break-all text-sm text-ink-soft",
								children: shareUrl(lastToken)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									onClick: async () => {
										try {
											await navigator.clipboard.writeText(shareUrl(lastToken));
											setCopied(true);
											setTimeout(() => setCopied(false), 2e3);
										} catch {}
									},
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}),
										" ",
										copied ? "Link copiado" : "Copiar link"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: shareUrl(lastToken),
										target: "_blank",
										rel: "noreferrer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {}), " Abrir"]
									})
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mb-2 text-sm font-medium",
								children: "Links gerados"
							}),
							shares.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-ink-soft",
								children: "Carregando…"
							}),
							!shares.isLoading && (shares.data?.shares ?? []).length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-ink-soft",
								children: "Nenhum link gerado ainda."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "panel divide-y divide-line",
								children: (shares.data?.shares ?? []).map((sh) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "grid gap-2 px-4 py-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: sh.month === -1 ? `Ano ${sh.year}` : `${MONTHS[sh.month]} ${sh.year}`
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `pi-status ${sh.status === "active" ? "pi-status--published" : "pi-status--hidden"}`,
												children: sh.status === "active" ? "Ativo" : sh.status === "revoked" ? "Revogado" : "Expirado"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-ink-soft",
											children: [
												sh.artists.length,
												" artista(s) · criado em ",
												shortDate(sh.created_at),
												sh.expires_at ? ` · expira em ${shortDate(sh.expires_at)}` : " · sem prazo"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "ghost",
													onClick: () => navigator.clipboard.writeText(shareUrl(sh.token)).then(() => toast.success("Link copiado.")).catch(() => {}),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {}), " Copiar"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													size: "sm",
													variant: "ghost",
													asChild: true,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
														href: shareUrl(sh.token),
														target: "_blank",
														rel: "noreferrer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {}), " Abrir"]
													})
												}),
												sh.status === "active" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
													size: "sm",
													variant: "ghost",
													className: "text-pink-ink",
													disabled: revoke.isPending,
													onClick: () => {
														if (window.confirm(`Revogar o link de ${sh.month === -1 ? `${sh.year}` : `${MONTHS[sh.month]} ${sh.year}`}? Quem tiver o link perde o acesso.`)) revoke.mutate(sh.id);
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {}), " Revogar"]
												})
											]
										})
									]
								}, sh.id))
							})
						] })
					]
				})]
			})] })
		})
	] });
}
var inputCls = "min-h-11 rounded-md border border-line bg-sheet px-3 py-2.5 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";
/** Share MY own agenda (read-only) with another administrator. */
function AdminAccessSection() {
	const qc = useQueryClient();
	const peersFn = useServerFn(listAdminPeers);
	const grantFn = useServerFn(grantAgendaAccess);
	const revokeFn = useServerFn(revokeAgendaAccess);
	const [viewerId, setViewerId] = (0, import_react.useState)("");
	const peers = useQuery({
		queryKey: ["admin-peers"],
		queryFn: () => peersFn()
	});
	const invalidate = () => {
		qc.invalidateQueries({ queryKey: ["admin-peers"] });
		qc.invalidateQueries({ queryKey: ["agenda-owners"] });
	};
	const grant = useMutation({
		mutationFn: (id) => grantFn({ data: { viewerId: id } }),
		onSuccess: () => {
			setViewerId("");
			invalidate();
		}
	});
	const revoke = useMutation({
		mutationFn: (id) => revokeFn({ data: { viewerId: id } }),
		onSuccess: invalidate
	});
	const all = peers.data?.peers ?? [];
	const available = all.filter((p) => !p.shared);
	const shared = all.filter((p) => p.shared);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ink-soft",
				children: "O administrador escolhido passa a ver a sua agenda somente leitura. Você pode revogar quando quiser."
			}),
			peers.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-ink-soft",
				children: "Carregando administradores…"
			}),
			!peers.isLoading && all.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-ink-soft",
				children: "Nenhum outro administrador cadastrado."
			}),
			available.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 grid gap-2 sm:grid-cols-[1fr_auto]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: viewerId,
					onChange: (e) => setViewerId(e.target.value),
					className: inputCls,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "Selecione um administrador…"
					}), available.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: p.id,
						children: [p.name, p.is_master ? " (master)" : ""]
					}, p.id))]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => viewerId && grant.mutate(viewerId),
					disabled: !viewerId || grant.isPending,
					className: "h-11 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-violet disabled:opacity-50",
					children: grant.isPending ? "Concedendo…" : "Conceder acesso"
				})]
			}),
			grant.isError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs text-pink-ink",
				children: "Não foi possível conceder o acesso."
			}),
			shared.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 space-y-2",
				children: shared.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-line p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium",
							children: [p.name, p.is_master ? " (Master)" : ""]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-ink-soft",
							children: "vê sua agenda, sem editar"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => {
							if (window.confirm(`Revogar o acesso de ${p.name} à sua agenda?`)) revoke.mutate(p.id);
						},
						disabled: revoke.isPending,
						className: "inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-pink-ink hover:bg-paper disabled:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-3.5 w-3.5" }), " Revogar"]
					})]
				}, p.id))
			})
		]
	});
}
function Field({ label, children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: `grid gap-2 text-sm font-medium ${className ?? ""}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), children]
	});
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
function weeksOfMonth(year, month) {
	const first = new Date(year, month, 1);
	const last = new Date(year, month + 1, 0);
	const weeks = [];
	const cursor = new Date(first);
	cursor.setDate(first.getDate() - first.getDay());
	while (cursor <= last) {
		const start = new Date(cursor);
		const end = new Date(cursor);
		end.setDate(end.getDate() + 7);
		weeks.push({
			start,
			end
		});
		cursor.setDate(cursor.getDate() + 7);
	}
	return weeks;
}
function weekLabel(w) {
	const fmt = new Intl.DateTimeFormat("pt-BR", {
		day: "2-digit",
		month: "short"
	});
	const last = new Date(w.end);
	last.setDate(last.getDate() - 1);
	return `${fmt.format(w.start)} — ${fmt.format(last)}`;
}
var CURRENT_YEAR = (/* @__PURE__ */ new Date()).getFullYear();
var YEARS = Array.from({ length: 8 }, (_, i) => CURRENT_YEAR - 2 + i);
function shortDate(iso) {
	try {
		return new Intl.DateTimeFormat("pt-BR", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric"
		}).format(new Date(iso));
	} catch {
		return iso;
	}
}
function shareUrl(token) {
	return `${typeof window !== "undefined" ? window.location.origin : "https://agenda.efcsys.com"}/agenda/compartilhada/${token}`;
}
export { AgendaPage as component };
