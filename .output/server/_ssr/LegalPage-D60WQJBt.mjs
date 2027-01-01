import { x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { b as BrandMark, x as EfcsysSignature } from "./router-TNJ1Fi2w.mjs";
import { v as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/LegalPage-D60WQJBt.js
var import_jsx_runtime = require_jsx_runtime();
var LEGAL_UPDATED_AT = "29 de dezembro de 2026";
/** E-mail de contato (configurável pelo Master): link quando existe, texto neutro quando ficou vazio. */
function Contato({ email }) {
	return email ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		className: "font-semibold text-primary underline",
		href: `mailto:${email}`,
		children: email
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "o contato da Augustus Produções" });
}
function LegalPage({ title, intro, sections, email }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "pt-safe sticky top-0 z-40 border-b border-line bg-sheet",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl items-center justify-between px-5 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex h-10 items-center rounded-md px-3 text-sm font-medium text-ink-soft hover:bg-paper hover:text-ink",
						children: "Início"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-6xl px-5 py-10 md:py-14",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-3xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "page-title",
							children: title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm text-ink-soft",
							children: ["Última atualização: ", LEGAL_UPDATED_AT]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 text-base leading-7 text-foreground/90",
							children: intro
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 grid gap-10 lg:grid-cols-[14rem_minmax(0,1fr)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						"aria-label": `Sumário de ${title}`,
						className: "lg:sticky lg:top-24 lg:self-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-medium",
							children: "Nesta página"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "mt-3 space-y-2 border-l border-line pl-4 text-sm text-ink-soft",
							children: sections.map((section, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `#${section.id}`,
								className: "hover:text-primary",
								children: [
									index + 1,
									". ",
									section.title
								]
							}) }, section.id))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
						className: "min-w-0 space-y-10",
						children: sections.map((section, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							id: section.id,
							className: "scroll-mt-28 border-b border-line pb-10 last:border-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "section-title md:text-2xl",
								children: [
									index + 1,
									". ",
									section.title
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-4 space-y-4 text-sm leading-7 text-foreground/90",
								children: section.content
							})]
						}, section.id))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-line",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-xs text-ink-soft md:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/termos",
								className: "hover:text-foreground",
								children: "Termos"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/privacidade",
								className: "hover:text-foreground",
								children: "Privacidade"
							}),
							email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `mailto:${email}`,
								className: "hover:text-foreground",
								children: "Contato"
							})
						]
					})]
				})
			})
		]
	});
}
export { LegalPage as n, Contato as t };
