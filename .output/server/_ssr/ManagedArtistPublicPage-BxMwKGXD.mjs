import { i as __toESM } from "../_runtime.mjs";
import { D as accentFor, _ as EfcsysSignature, b as Ingresso, p as ErrorScreen } from "./router-rbLy9QLO.mjs";
import { t as augustus_selo_default } from "./augustus-selo-DA9W--TG.mjs";
import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as ExternalLink, N as CalendarDays, _ as Play, b as MapPin, k as Copy, p as Share2, s as Ticket } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as socialLinks, t as shareTargets } from "./share-C2rfFbl2.mjs";
// node_modules/.nitro/vite/services/ssr/assets/ManagedArtistPublicPage-BxMwKGXD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** O show já passou: terminou (ou, sem horário de fim, começou há mais de 6 horas). */
function jaPassou(event, agora = Date.now()) {
	const fim = event.ends_at ? new Date(event.ends_at).getTime() : new Date(event.starts_at).getTime() + 216e5;
	return Number.isFinite(fim) && fim < agora;
}
var mesDe = (iso) => new Intl.DateTimeFormat("en-CA", {
	timeZone: "America/Sao_Paulo",
	year: "numeric",
	month: "2-digit"
}).format(new Date(iso));
var nomeMes = (chave) => new Intl.DateTimeFormat("pt-BR", {
	timeZone: "UTC",
	month: "long",
	year: "numeric"
}).format(/* @__PURE__ */ new Date(`${chave}-15T12:00:00Z`)).replace(/^./, (c) => c.toUpperCase());
/** "É hoje", "Amanhã", "Faltam 5 dias" (pelo dia em São Paulo). */
function faltam(iso) {
	const dia = (d) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d));
	const n = Math.round((dia(new Date(iso)) - dia(/* @__PURE__ */ new Date())) / 864e5);
	return n <= 0 ? "É hoje" : n === 1 ? "Amanhã" : `Faltam ${n} dias`;
}
var selectCls = "h-11 rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";
function ManagedArtistPublicPage({ artist, events, media }) {
	const [month, setMonth] = (0, import_react.useState)("all");
	const proximos = (0, import_react.useMemo)(() => events.filter((event) => !Number.isNaN(new Date(event.starts_at).getTime()) && !jaPassou(event)), [events]);
	const meses = (0, import_react.useMemo)(() => Array.from(new Set(proximos.map((event) => mesDe(event.starts_at)))), [proximos]);
	const filtered = (0, import_react.useMemo)(() => proximos.filter((event) => month === "all" || mesDe(event.starts_at) === month), [proximos, month]);
	const destaque = month === "all" ? filtered.find((event) => event.status !== "cancelled") : void 0;
	const resto = destaque ? filtered.filter((event) => event !== destaque) : filtered;
	if (!artist) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	const location = [artist.city, artist.state].filter(Boolean).join(" · ");
	const bookingHref = artist.whatsapp ? `https://wa.me/${normalizePhone(artist.whatsapp)}` : artist.contact_email ? `mailto:${artist.contact_email}` : artist.phone ? `tel:${artist.phone.replace(/[^\d+]/g, "")}` : null;
	const socials = socialLinks({
		...artist,
		whatsapp: null
	});
	if (artist.sua_musica) socials.push({
		label: "Sua Música",
		href: normalizeUrl(artist.sua_musica)
	});
	const shareAgenda = async () => {
		const url = window.location.href;
		if (navigator.share) try {
			await navigator.share({
				title: `Agenda de ${artist.artist_name}`,
				text: `Confira a agenda de ${artist.artist_name}`,
				url
			});
			return;
		} catch {
			return;
		}
		await navigator.clipboard.writeText(url);
		toast.success("Link da agenda copiado.");
	};
	const accent = accentFor(artist.id);
	const desktopPhoto = artist.cover_url || artist.cover_mobile_url || artist.avatar_url;
	const mobilePhoto = artist.cover_mobile_url || artist.cover_url || artist.avatar_url;
	const photo = desktopPhoto || mobilePhoto;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: `pi-stage relative isolate overflow-hidden bg-stage text-white ${photo ? "min-h-[560px] md:min-h-[600px]" : ""}`,
			children: [photo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeroPhoto, {
				desktop: desktopPhoto,
				mobile: mobilePhoto,
				alt: `Foto de ${artist.artist_name}`
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `pt-safe mx-auto flex w-full flex-col gap-4 px-5 pb-10 sm:px-10 ${photo ? "min-h-[560px] max-w-6xl md:min-h-[600px]" : "min-h-[340px] max-w-[880px] sm:!px-6"}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between py-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							"aria-label": "Augustus Produções",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: augustus_selo_default,
								alt: "",
								className: "h-9 w-9 rounded-[11px_3px_11px_11px] bg-white"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: shareAgenda,
							className: "pi-ghost",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "h-[18px] w-[18px]" }), " Compartilhar"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pi-strip mt-auto" }),
					(artist.genre || location) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-white/80",
						children: [artist.genre, location].filter(Boolean).join(" · ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "poster-title max-w-[14ch] text-[42px] break-words drop-shadow-[0_2px_12px_rgba(12,13,18,0.6)] sm:text-[64px] lg:text-[80px]",
						children: artist.artist_name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [bookingHref && artist.show_booking_contact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: bookingHref,
							target: bookingHref.startsWith("http") ? "_blank" : void 0,
							rel: "noreferrer",
							className: "inline-flex h-11 items-center rounded-[12px_3px_12px_12px] bg-white px-4 text-sm font-medium text-[#14141a] hover:bg-white/90",
							children: "Contratar para show"
						}), socials.map((social) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: social.href,
							target: "_blank",
							rel: "noreferrer",
							className: "pi-ghost h-11",
							children: social.label
						}, social.label))]
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto grid max-w-[880px] gap-12 px-4 py-10 sm:px-6",
			children: [
				artist.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-[65ch] text-lg leading-relaxed whitespace-pre-line",
					children: artist.bio
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "page-title",
							children: "Próximos shows"
						}), meses.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["Mês", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: month,
								onChange: (event) => setMonth(event.target.value),
								className: selectCls,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "all",
									children: "Todos"
								}), meses.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: m,
									children: nomeMes(m)
								}, m))]
							})]
						})]
					}),
					destaque && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/artistas/$slug/eventos/$eventSlug",
						params: {
							slug: artist.slug,
							eventSlug: destaque.slug
						},
						className: "aug-proximo mb-6 block",
						"aria-label": `Próximo show: ${destaque.title}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "aug-proximo__selo",
							children: ["Próximo show · ", faltam(destaque.starts_at)]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingresso, {
							start: destaque.starts_at,
							end: destaque.ends_at,
							title: destaque.title,
							place: [destaque.venue, [destaque.city, destaque.state].filter(Boolean).join(" – ")].filter(Boolean).join(", ") || "Local a confirmar",
							accent,
							className: "aug-proximo__ingresso"
						})]
					}),
					filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid justify-items-center gap-2 rounded-[10px] border border-dashed border-line bg-sheet px-6 py-10 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-6 w-6 text-ink-soft" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "section-title",
								children: proximos.length ? "Nenhum show neste mês" : "Nenhum show marcado por enquanto"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-ink-soft",
								children: "Volte em breve ou compartilhe a página para acompanhar a agenda."
							}),
							month !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setMonth("all"),
								className: "mt-2 h-10 rounded-md border border-line px-4 text-sm font-medium hover:border-ink-soft",
								children: "Ver todos os meses"
							})
						]
					}) : resto.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "aug-revela grid gap-3",
						children: resto.map((event) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/artistas/$slug/eventos/$eventSlug",
							params: {
								slug: artist.slug,
								eventSlug: event.slug
							},
							className: "block rounded-2xl hover:[&>.pi-ticket]:border-ink-soft",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingresso, {
								start: event.starts_at,
								end: event.ends_at,
								title: event.title,
								place: [event.venue, [event.city, event.state].filter(Boolean).join(" – ")].filter(Boolean).join(", ") || "Local a confirmar",
								accent,
								status: event.status === "cancelled" ? "cancelled" : void 0
							})
						}) }, event.id))
					})
				] }),
				media.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "page-title mb-4",
					children: "Fotos e vídeos"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2 md:grid-cols-3",
					children: media.map((item) => item.display_url && (item.kind === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: item.display_url,
						target: "_blank",
						rel: "noreferrer",
						className: "flex aspect-square flex-col items-center justify-center gap-3 rounded-[10px] border border-line bg-sheet text-sm font-medium hover:border-ink-soft",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-12 w-12 place-items-center rounded-full bg-ink text-paper",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "h-5 w-5" })
						}), "Assistir vídeo"]
					}, item.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: item.display_url,
						alt: item.caption || `Foto de ${artist.artist_name}`,
						loading: "lazy",
						className: "aspect-square w-full rounded-[10px] object-cover"
					}), item.caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
						className: "mt-1.5 text-xs text-ink-soft",
						children: item.caption
					})] }, item.id)))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})
			]
		})]
	});
}
function PublicFooter() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "pb-safe flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-ink-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Agenda publicada pela Augustus Produções" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, {})]
	});
}
function ManagedEventPublicPage({ artist, event }) {
	if (!artist || !event) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotFound, {});
	const url = typeof window === "undefined" ? `https://agenda.efcsys.com/artistas/${artist.slug}/eventos/${event.slug}` : window.location.href;
	const copy = async () => {
		await navigator.clipboard.writeText(window.location.href);
		toast.success("Link do evento copiado.");
	};
	const when = formatWhen(event.starts_at, event.ends_at);
	const passou = jaPassou(event);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "pi-stage relative isolate overflow-hidden bg-stage text-white",
			children: [(event.banner_url || artist.cover_url) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: event.banner_url || artist.cover_url || "",
				alt: "",
				className: "absolute inset-0 -z-10 h-full w-full object-cover opacity-45"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-safe mx-auto flex min-h-[360px] max-w-[880px] flex-col gap-4 px-5 pb-10 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between py-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							"aria-label": "Augustus Produções",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: augustus_selo_default,
								alt: "",
								className: "h-9 w-9 rounded-[11px_3px_11px_11px] bg-white"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/artistas/$slug",
							params: { slug: artist.slug },
							className: "pi-ghost",
							children: [artist.avatar_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: artist.avatar_url,
								alt: "",
								className: "h-6 w-6 rounded-full object-cover"
							}), artist.artist_name]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pi-strip mt-auto" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-white/80 first-letter:uppercase",
						children: when
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "poster-title text-[36px] break-words sm:text-[60px]",
						children: event.title
					}),
					event.status === "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pi-status w-fit text-white",
						children: "Show cancelado"
					}) : passou && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "pi-status w-fit text-white/90",
						children: "Este show já aconteceu"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto grid max-w-[880px] gap-10 px-4 py-10 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid content-start gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "panel divide-y divide-line",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3 px-5 py-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-0.5 h-5 w-5 shrink-0 text-violet" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-sm text-ink-soft",
								children: "Onde"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: [
								event.venue,
								event.address,
								[event.city, event.state].filter(Boolean).join(" – ")
							].filter(Boolean).join(" · ") || "Local a confirmar" })] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3 px-5 py-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "mt-0.5 h-5 w-5 shrink-0 text-violet" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-sm text-ink-soft",
								children: "Quando"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "first-letter:uppercase",
								children: when
							})] })]
						})]
					}), event.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-[65ch] text-lg leading-relaxed whitespace-pre-line",
						children: event.description
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "grid content-start gap-2 md:sticky md:top-6",
					children: [
						passou && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/artistas/$slug",
							params: { slug: artist.slug },
							className: "inline-flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-base font-medium text-primary-foreground hover:bg-violet",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-5 w-5" }), " Ver os próximos shows"]
						}),
						event.ticket_url && event.status !== "cancelled" && !passou && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: event.ticket_url,
							target: "_blank",
							rel: "noreferrer",
							className: "inline-flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-base font-medium text-primary-foreground hover:bg-violet",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "h-5 w-5" }), " Comprar ingresso"]
						}),
						event.maps_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: event.maps_url,
							target: "_blank",
							rel: "noreferrer",
							className: "inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-sheet text-sm font-medium hover:border-ink-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-[18px] w-[18px]" }), " Abrir no mapa"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: copy,
							className: "inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line bg-sheet text-sm font-medium hover:border-ink-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-[18px] w-[18px]" }), " Copiar link do show"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm",
							children: shareTargets(url, `Confira ${event.title}, de ${artist.artist_name}:`).map((target) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: target.href,
								target: "_blank",
								rel: "noreferrer",
								className: "inline-flex items-center gap-1 text-violet hover:underline",
								children: [target.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" })]
							}, target.label))
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicFooter, {})]
		})]
	});
}
function NotFound() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorScreen, { kind: "unpublished" });
}
function normalizePhone(value) {
	const digits = value.replace(/\D/g, "");
	return digits.length <= 11 ? `55${digits}` : digits;
}
function normalizeUrl(value) {
	return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}
var TZ = "America/Sao_Paulo";
var dayKey = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
var hour = (d) => new Intl.DateTimeFormat("pt-BR", {
	timeZone: TZ,
	hour: "2-digit",
	minute: "2-digit"
}).format(d).replace(":00", "h").replace(":", "h");
/** "sábado, 28 de novembro de 2026, das 21h às 01h (domingo, 29)" */
function formatWhen(startIso, endIso) {
	const start = new Date(startIso);
	const date = new Intl.DateTimeFormat("pt-BR", {
		timeZone: TZ,
		dateStyle: "full"
	}).format(start);
	const end = endIso ? new Date(endIso) : null;
	if (!end || Number.isNaN(end.getTime()) || end <= start) return `${date}, às ${hour(start)}`;
	const nextDay = dayKey(end) !== dayKey(start) ? ` (${new Intl.DateTimeFormat("pt-BR", {
		timeZone: TZ,
		weekday: "long",
		day: "numeric"
	}).format(end).replace("-feira", "")})` : "";
	return `${date}, das ${hour(start)} às ${hour(end)}${nextDay}`;
}
/**
* Foto do topo da página do artista: ocupa o cartaz inteiro. O celular (até 767 px)
* recebe a capa do celular, foto em pé; o computador, a capa deitada.
*/
function HeroPhoto({ desktop, mobile, alt }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 -z-10 overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("picture", { children: [mobile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("source", {
			media: "(max-width: 767px)",
			srcSet: mobile
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: desktop || mobile || "",
			alt,
			className: "absolute inset-0 h-full w-full object-cover object-[50%_20%] md:object-[72%_25%]"
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-[linear-gradient(to_top,var(--stage)_0%,rgba(12,13,18,0.7)_32%,rgba(12,13,18,0)_65%)] md:bg-[linear-gradient(to_right,var(--stage)_0%,rgba(12,13,18,0.65)_35%,rgba(12,13,18,0)_62%)]" })]
	});
}
export { ManagedEventPublicPage as n, ManagedArtistPublicPage as t };
