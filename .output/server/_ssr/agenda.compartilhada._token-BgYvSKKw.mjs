import { D as accentFor, _ as EfcsysSignature, b as Ingresso, r as Route$2, v as EmptyState } from "./router-B6Z1u57w.mjs";
import { t as augustus_selo_default } from "./augustus-selo-DA9W--TG.mjs";
import { v as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/agenda.compartilhada._token-BgYvSKKw.js
var import_jsx_runtime = require_jsx_runtime();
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
function Shell({ title, subtitle, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: "pi-stage bg-stage text-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pt-safe mx-auto grid w-full max-w-[720px] gap-3 px-5 pt-6 pb-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: augustus_selo_default,
						alt: "Augustus Produções",
						className: "h-9 w-9 rounded-[11px_3px_11px_11px] bg-white"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "pi-strip mt-8 !h-2 !w-20" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "poster-title text-[44px] sm:text-[64px]",
						children: title
					}),
					subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-white/80",
						children: subtitle
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "pb-safe mx-auto w-full max-w-[720px] px-4 py-8",
			children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-sm text-ink-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Somente leitura · Augustus Produções" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, {})]
			})]
		})]
	});
}
function SharedAgendaPage() {
	const data = Route$2.useLoaderData();
	if (!data.ok) {
		const msg = data.reason === "revoked" ? "Quem compartilhou revogou este link. Peça um novo a ele." : data.reason === "expired" ? "O prazo deste link acabou. Peça um novo a quem compartilhou." : "Confira se o link foi copiado inteiro.";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
			title: "Agenda compartilhada",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: data.reason === "revoked" ? "Link revogado" : data.reason === "expired" ? "Link expirado" : "Link não encontrado",
				children: msg
			})
		});
	}
	const period = data.month === -1 ? `${data.year}` : `${MONTHS[data.month]} de ${data.year}`;
	const events = data.events ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {
		title: `Agenda · ${period}`,
		subtitle: (data.artistNames ?? []).join(", "),
		children: events.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nenhum show neste período",
			children: "Quando houver shows cadastrados eles aparecem aqui."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "aug-revela grid gap-3",
			children: events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ingresso, {
				start: e.start,
				end: e.end,
				title: e.summary,
				place: e.location,
				artist: e.artistName,
				accent: accentFor(e.artistId ?? e.artistName)
			}) }, e.id))
		})
	});
}
export { SharedAgendaPage as component };
