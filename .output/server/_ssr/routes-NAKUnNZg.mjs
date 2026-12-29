import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { _ as EfcsysSignature, b as Ingresso, d as Route$17, m as InstallAppButton } from "./router-B6Z1u57w.mjs";
import { t as augustus_selo_default } from "./augustus-selo-DA9W--TG.mjs";
import { t as CONTACT_EMAIL } from "./LegalPage-DhKT1LNV.mjs";
import { v as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-NAKUnNZg.js
var import_jsx_runtime = require_jsx_runtime();
function Home() {
	const { artistas, shows } = Route$17.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "pi-stage bg-stage text-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-safe mx-auto grid max-w-6xl gap-10 px-5 pb-14 md:grid-cols-[1.1fr_1fr] md:items-center md:pb-20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
								className: "flex items-center justify-between py-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: augustus_selo_default,
										alt: "",
										className: "h-10 w-10 rounded-[12px_3px_12px_12px]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium",
										children: "Augustus Produções"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login",
									className: "pi-ghost md:hidden",
									children: "Entrar"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pi-strip mt-6" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "poster-title text-[40px] sm:text-[56px] lg:text-[68px]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "aug-mask",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "A agenda oficial dos seus artistas" })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-md text-lg text-white/80",
								children: "Cadastre os shows, publique a agenda e mande um link só para o público acompanhar."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login",
									className: "inline-flex h-12 items-center rounded-[12px_3px_12px_12px] bg-white px-5 font-medium text-[#14141a] hover:bg-white/90",
									children: "Entrar na gestão"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallAppButton, { className: "h-12 border-white/25 px-4 text-white hover:border-white/60" })]
							})
						]
					}), shows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "aug-stagger hidden gap-3 md:grid",
						"aria-label": "Próximos shows",
						children: shows.slice(0, 3).map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/artistas/$slug/eventos/$eventSlug",
							params: {
								slug: e.artistaSlug,
								eventSlug: e.slug
							},
							className: [
								"-rotate-2",
								"rotate-1",
								"-rotate-1"
							][i],
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingresso, {
								start: e.inicio,
								end: e.fim,
								title: e.titulo,
								place: e.local || "Local a confirmar",
								artist: e.artista
							})
						}, e.id))
					})]
				})
			}),
			shows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl pt-12",
				"aria-labelledby": "h-shows",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-end justify-between gap-3 px-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "h-shows",
						className: "page-title",
						children: "Próximos shows"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-sm text-ink-soft",
						children: [shows.length, " na agenda"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "aug-trilho mt-4 px-5 pb-2",
					children: shows.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/artistas/$slug/eventos/$eventSlug",
						params: {
							slug: e.artistaSlug,
							eventSlug: e.slug
						},
						className: "aug-cartaz",
						children: [
							e.capa ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: e.capa,
								alt: "",
								loading: "lazy",
								className: "aug-cartaz__foto"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "aug-cartaz__foto bg-[image:var(--grad)]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "aug-cartaz__data",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataCurta, { iso: e.inicio })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "aug-cartaz__texto",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium tracking-wide text-white/80 uppercase",
										children: e.artista
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-poster text-[17px] leading-tight font-semibold",
										children: e.titulo
									}),
									e.local && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate text-sm text-white/80",
										children: e.local
									})
								]
							})
						]
					}) }, e.id))
				})]
			}),
			artistas.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-6xl pt-12",
				"aria-labelledby": "h-artistas",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "h-artistas",
					className: "page-title px-5",
					children: "Artistas"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "aug-trilho mt-4 px-5 pb-2",
					children: artistas.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/artistas/$slug",
						params: { slug: a.slug },
						className: "aug-artista",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "aug-artista__anel",
								children: a.foto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: a.foto,
									alt: "",
									loading: "lazy",
									className: "aug-artista__foto"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "aug-artista__foto" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-poster text-[15px] leading-tight font-semibold",
								children: a.nome
							}),
							(a.genero || a.cidade) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-ink-soft",
								children: a.genero || a.cidade
							})
						]
					}) }, a.slug))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto grid max-w-5xl gap-10 px-5 py-14 md:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "section-title",
					children: "Para o administrador"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-ink-soft",
					children: "Cada artista com perfil, fotos, contatos e agenda. Você publica só o que quiser divulgar e acompanha tudo no painel."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "section-title",
					children: "Para o público"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-ink-soft",
					children: "Uma página por artista com os próximos shows, mapa, link do ingresso e botão de compartilhar, pronta para o link da bio."
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "pb-safe border-t border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-ink-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "flex flex-wrap gap-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/termos",
								className: "hover:text-ink",
								children: "Termos"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/privacidade",
								className: "hover:text-ink",
								children: "Privacidade"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `mailto:${CONTACT_EMAIL}`,
								className: "hover:text-ink",
								children: ["Contato: ", CONTACT_EMAIL]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, { version: true })]
				})
			})
		]
	});
}
/** "SÁB 10 JAN" no canto do cartaz. */
function DataCurta({ iso }) {
	const f = (o) => new Intl.DateTimeFormat("pt-BR", {
		timeZone: "America/Sao_Paulo",
		...o
	}).format(new Date(iso)).replace(".", "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-[11px] font-semibold tracking-wider uppercase",
			children: f({ weekday: "short" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block font-poster text-[26px] leading-none font-bold",
			children: f({ day: "2-digit" })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-[11px] font-semibold tracking-wider uppercase",
			children: f({ month: "short" })
		})
	] });
}
export { Home as component };
