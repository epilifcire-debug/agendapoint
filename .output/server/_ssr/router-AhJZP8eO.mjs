import { i as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D3KUYPsf.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { Gt as redirect, _ as lazyRouteComponent, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, v as createFileRoute, w as useRouter, x as Link, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as clsx } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { O as Download } from "../_libs/lucide-react.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { i as supabase } from "./client-DB0AgEHu.mjs";
import { a as TSS_SERVER_FUNCTION, i as createServerFn, o as getServerFnById } from "./server-lxzj7-kr.mjs";
import { a as number, c as union, i as literal, n as array, o as object, s as string } from "../_libs/zod.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DozEWwjg.mjs";
import { r as mustChangePassword } from "./login-CiSgp8MC.mjs";
// node_modules/.nitro/vite/services/ssr/assets/router-AhJZP8eO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Toggle Eclipse: switch de tema em que o sol vira eclipse e depois lua.
* Tudo sai de um número só (p, de 0 a 1), então tocar anima e arrastar controla o eclipse com o dedo.
* efcsys-skills → skills/efeitos-site. Estilos em toggle-eclipse.css. Sem dependência.
*
* toggleEclipse(botao, { escuro, onTema, onProgresso, duracao })
*   onTema(escuro)     → no instante em que escurece/clareia: troque a classe .dark aqui
*   onProgresso(p, n)  → opcional, a cada quadro (n = quanto já escureceu, 0 a 1)
* Devolve { definir(escuro, animar = true), posicionar(p), destruir() }.
* posicionar serve para dois switches na mesma tela andarem juntos (ver a demo).
*/
var C = 24;
var limitar = (v) => Math.min(1, Math.max(0, v));
/** 0 antes de a, 1 depois de b, suave no meio. */
var faixa = (p, a, b) => {
	const t = limitar((p - a) / (b - a));
	return t * t * (3 - 2 * t);
};
var entre = (a, b, t) => a + (b - a) * t;
/** Demora mais nas pontas e no meio, para dar tempo de ver o anel. */
var ritmo = (t) => t - .8 * Math.sin(4 * Math.PI * t) / (4 * Math.PI);
var circulo = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
/** Círculo de raio R menos um círculo de raio r deslocado d para cima e à direita: anel → crescente. */
function crescente(R, r, d) {
	const ux = Math.SQRT1_2, uy = -Math.SQRT1_2;
	if (d + r <= R) return circulo(C, C, R) + circulo(C + d * ux, C + d * uy, r);
	const a = (d * d + R * R - r * r) / (2 * d);
	const h = Math.sqrt(Math.max(0, R * R - a * a));
	const ponto = (s) => `${(C + a * ux - s * h * uy).toFixed(3)} ${(C + a * uy + s * h * ux).toFixed(3)}`;
	return `M${ponto(1)}A${R} ${R} 0 ${a > 0 ? 1 : 0} 1 ${ponto(-1)}A${r} ${r} 0 ${a > d ? 1 : 0} 0 ${ponto(1)}Z`;
}
function raios(de, ate) {
	let d = "";
	for (let i = 0; i < 8; i++) {
		const x = Math.cos(i * Math.PI / 4), y = Math.sin(i * Math.PI / 4);
		d += `M${(C + x * de).toFixed(2)} ${(C + y * de).toFixed(2)}L${(C + x * ate).toFixed(2)} ${(C + y * ate).toFixed(2)}`;
	}
	return d;
}
var MOLDE = `
<span class="te-trilho te-dia"></span><span class="te-trilho te-noite"></span>
<svg class="te-fantasma te-fantasma-sol" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="4.5"/><path d="${raios(8.5, 11)}"/></svg>
<svg class="te-fantasma te-fantasma-lua" viewBox="0 0 48 48" aria-hidden="true"><path d="${crescente(9.5, 7.8, 5.2)}"/></svg>
<span class="te-botao">
  <span class="te-corpo"><span class="te-vidro te-dia"></span><span class="te-vidro te-noite"></span></span>
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <g data-te="halo" fill="none" style="stroke:var(--te-ouro);filter:blur(1.6px)"><circle cx="24" cy="24" r="10.6" stroke-width="4" opacity=".4"/></g>
    <path data-te="raios" fill="none" stroke-width="2" stroke-linecap="round"/>
    <circle data-te="disco" cx="24" cy="24"/>
    <path data-te="luz" fill-rule="evenodd"/>
    <g data-te="brilho" transform="translate(31 17)" fill="#fff"><circle r="3" opacity=".6" style="filter:blur(1.4px)"/><circle r="1.1"/><path d="M0-4Q.2-.2 4 0Q.2.2 0 4Q-.2.2-4 0Q-.2-.2 0-4Z" opacity=".8"/></g>
  </svg>
</span>`;
function toggleEclipse(botao, { escuro = false, onTema, onProgresso, duracao = 1500 } = {}) {
	botao.innerHTML = MOLDE;
	botao.setAttribute("role", "switch");
	const parte = Object.fromEntries([...botao.querySelectorAll("[data-te]")].map((e) => [e.dataset.te, e]));
	const [fantasmaSol, fantasmaLua] = botao.querySelectorAll(".te-fantasma");
	const calmo = matchMedia("(prefers-reduced-motion: reduce)");
	let p = escuro ? 1 : 0;
	let alvo = p;
	let tema = escuro;
	let quadro = 0;
	let arrasto = null;
	let ignorarClique = false;
	const mistura = (a, b, t) => `color-mix(in srgb, var(${a}), var(${b}) ${(t * 100).toFixed(1)}%)`;
	function pintar(novo) {
		p = novo;
		const n = faixa(p, .12, .42);
		const s = botao.style;
		s.setProperty("--p", p.toFixed(4));
		s.setProperty("--n", n.toFixed(4));
		s.setProperty("--te-estica", (1 + .05 * Math.sin(Math.PI * p)).toFixed(4));
		fantasmaLua.style.opacity = .75 * (1 - faixa(p, .02, .18));
		fantasmaSol.style.opacity = .6 * faixa(p, .82, .98);
		const rDisco = entre(5.6, 9.4, faixa(p, 0, .32));
		const ouro = faixa(p, .26, .36);
		parte.disco.setAttribute("r", rDisco);
		parte.disco.style.fill = mistura("--te-tinta", "--te-noite", n);
		parte.disco.style.opacity = 1 - faixa(p, .6, .78);
		parte.raios.setAttribute("d", raios(entre(9.2, 10.6, faixa(p, 0, .25)), entre(13.5, 10.8, faixa(p, .2, .42))));
		parte.raios.style.stroke = mistura("--te-tinta", "--te-ouro", ouro);
		parte.raios.style.opacity = 1 - faixa(p, .36, .43);
		const saida = faixa(p, .6, .95);
		parte.luz.setAttribute("d", crescente(10, entre(9.5, 8.2, saida), 5.5 * saida));
		parte.luz.style.fill = mistura("--te-ouro", "--te-lua", faixa(p, .6, .8));
		parte.luz.style.opacity = faixa(p, .3, .4);
		parte.halo.style.opacity = faixa(p, .32, .46) * (1 - faixa(p, .6, .8));
		const flash = faixa(p, .42, .5) * (1 - faixa(p, .52, .62));
		parte.brilho.style.opacity = flash;
		parte.brilho.setAttribute("transform", `translate(31 17) scale(${entre(.4, 1, flash).toFixed(3)})`);
		if (n >= .5 !== tema) {
			tema = !tema;
			botao.setAttribute("aria-checked", tema);
			onTema?.(tema);
		}
		onProgresso?.(p, n);
	}
	function ir(destino, animar = true) {
		cancelAnimationFrame(quadro);
		alvo = destino;
		const de = p;
		const dist = Math.abs(destino - de);
		if (!animar || calmo.matches || dist < .001) return pintar(destino);
		const inicio = performance.now();
		const curva = dist > .95 ? ritmo : (t) => 1 - (1 - t) ** 3;
		const tempo = duracao * Math.max(.3, dist);
		const passo = (agora) => {
			const t = limitar((agora - inicio) / tempo);
			pintar(t < 1 ? entre(de, destino, curva(t)) : destino);
			if (t < 1) quadro = requestAnimationFrame(passo);
		};
		quadro = requestAnimationFrame(passo);
	}
	const ouvir = {
		pointerdown(e) {
			if (e.button !== 0) return;
			ignorarClique = false;
			arrasto = {
				x: e.clientX,
				p,
				moveu: false
			};
			botao.setPointerCapture(e.pointerId);
		},
		pointermove(e) {
			if (!arrasto) return;
			const dx = e.clientX - arrasto.x;
			if (!arrasto.moveu && Math.abs(dx) < 5) return;
			if (!arrasto.moveu) cancelAnimationFrame(quadro);
			arrasto.moveu = true;
			pintar(limitar(arrasto.p + dx / (botao.offsetHeight * 1.11)));
		},
		pointerup() {
			if (arrasto?.moveu) {
				ignorarClique = true;
				ir(p > .5 ? 1 : 0);
			}
			arrasto = null;
		},
		pointercancel() {
			if (arrasto?.moveu) ir(p > .5 ? 1 : 0);
			arrasto = null;
		},
		click(e) {
			if (ignorarClique && e.detail !== 0) ignorarClique = false;
			else ir(alvo ? 0 : 1);
		}
	};
	for (const [tipo, fn] of Object.entries(ouvir)) botao.addEventListener(tipo, fn);
	botao.setAttribute("aria-checked", tema);
	pintar(p);
	return {
		definir(novo, animar = true) {
			if (!arrasto && alvo !== +novo) ir(+novo, animar);
		},
		posicionar(novo) {
			cancelAnimationFrame(quadro);
			alvo = Math.round(novo);
			pintar(novo);
		},
		destruir() {
			cancelAnimationFrame(quadro);
			for (const [tipo, fn] of Object.entries(ouvir)) botao.removeEventListener(tipo, fn);
			botao.innerHTML = "";
		}
	};
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var AUG_PATH = "M225.5 225V171H405.5V303A80.5 80.5 0 0 1 325 383.5H205A80.5 80.5 0 0 1 124.5 303V296A80.5 80.5 0 0 1 205 215.5H353.5V303A32.5 32.5 0 0 1 321 335.5H205A32.5 32.5 0 0 1 172.5 303V293A32.5 32.5 0 0 1 205 260.5H416";
var AUG_POLY = "390,181 416,181 416,271 343,271 343,205 368,205";
/** A logo da Augustus em vetor (fita branca). `draw` desenha a fita; `cut` desenha só um pedaço (telas de erro). */
function AugLogo({ className, draw, cut }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		viewBox: "108 155 314 245",
		"aria-hidden": true,
		className: cn("aug-logo", draw && "aug-draw", cut && "aug-cut", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: AUG_PATH }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", { points: AUG_POLY })]
	});
}
/** Selo: a logo branca sobre o degradê, no formato da logo. `inverse` = selo branco com a logo azul (sobre o degradê). */
function LogoMark({ size = 40, inverse = false, draw, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("aug-mark", className),
		style: {
			width: size,
			height: size,
			borderRadius: `${size * .3}px ${size * .075}px ${size * .3}px ${size * .3}px`,
			...inverse ? {
				background: "#fff",
				color: "var(--brand-blue)"
			} : {}
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AugLogo, {
			draw,
			className: "w-[70%]"
		})
	});
}
function BrandMark({ to = "/", compact = false, className, tone = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: cn("flex items-center gap-2.5", className),
		"aria-label": "Artistas da Augustus Produções, início",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, { inverse: tone === "inverse" }), !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "leading-tight",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("block font-poster text-[15px] font-semibold", tone === "inverse" ? "text-white" : "text-ink"),
				children: "Artistas"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("block text-xs", tone === "inverse" ? "text-white/80" : "text-ink-soft"),
				children: "Augustus Produções"
			})]
		})]
	});
}
/** Assinatura EFCSYS — "by: efcsys". */
function EfcsysSignature({ className, version = false }) {
	const link = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href: "https://www.efcsys.com",
		target: "_blank",
		rel: "noreferrer",
		className: cn("text-xs text-ink-soft hover:text-ink", className),
		title: "Desenvolvido por EFCsys • Todos os direitos reservados.",
		children: ["by: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
			className: "font-semibold",
			children: "efcsys"
		})]
	});
	if (!version) return link;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex w-fit flex-col gap-0.5",
		children: [link, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "tabular text-[11px] text-ink-soft/70",
			title: "Versão do app",
			children: ["v", "3.3.0"]
		})]
	});
}
function PageHeader({ title, description, actions, back }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "mb-6",
		children: [back && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-2 text-sm text-ink-soft",
			children: back
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end justify-between gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "page-title",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "aug-mask",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: title })
					})
				}), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-2xl text-ink-soft",
					children: description
				})]
			}), actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: actions
			})]
		})]
	});
}
/** Vazio: diz o que fica aqui, por que preencher e oferece a ação. */
function EmptyState({ title, children, actions, icon }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid justify-items-center gap-2 rounded-[10px] border border-dashed border-line bg-sheet px-6 py-10 text-center",
		children: [
			icon && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-1 text-ink-soft",
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "section-title",
				children: title
			}),
			children && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-md text-sm text-ink-soft",
				children
			}),
			actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-wrap justify-center gap-2",
				children: actions
			})
		]
	});
}
/** Linha de resumo (rótulo à esquerda, valor à direita) para painéis. Sem números simulados. */
function SummaryRows({ title, rows }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "section-title px-5 pt-4 pb-1",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", { children: rows.map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-4 border-t border-line px-5 py-3.5 first:border-t-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-sm text-ink-soft",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
				className: "tabular text-sm font-medium",
				children: value
			})]
		}, label)) })]
	});
}
var STATUS_LABEL = {
	published: "Publicado",
	draft: "Rascunho",
	hidden: "Oculto",
	cancelled: "Cancelado"
};
function Status({ kind, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `pi-status pi-status--${kind}`,
		children: label ?? STATUS_LABEL[kind]
	});
}
var ACCENTS = [
	"pink",
	"teal",
	"orange",
	"violet"
];
/** Cor fixa por artista (rodízio estável a partir do id). */
function accentFor(id) {
	if (!id) return "violet";
	let h = 0;
	for (let i = 0; i < id.length; i++) h = h * 31 + id.charCodeAt(i) >>> 0;
	return ACCENTS[h % ACCENTS.length];
}
var TZ = "America/Sao_Paulo";
function dateParts(iso) {
	const allDay = /^\d{4}-\d{2}-\d{2}$/.test(iso);
	const d = allDay ? /* @__PURE__ */ new Date(`${iso}T12:00:00-03:00`) : new Date(iso);
	if (Number.isNaN(d.getTime())) return {
		day: "--",
		month: "",
		weekday: "",
		time: ""
	};
	const fmt = (o) => new Intl.DateTimeFormat("pt-BR", {
		timeZone: TZ,
		...o
	}).format(d);
	return {
		day: fmt({ day: "2-digit" }),
		month: fmt({ month: "short" }).replace(".", ""),
		weekday: fmt({ weekday: "long" }).replace("-feira", ""),
		time: allDay ? "" : fmt({
			hour: "2-digit",
			minute: "2-digit"
		}).replace(":00", "h").replace(":", "h")
	};
}
function Ingresso({ start, end, title, place, artist, status, accent = "violet", actions, onSheet, className }) {
	const p = dateParts(start);
	const endTime = end && end !== start && !/^\d{4}-\d{2}-\d{2}$/.test(end) ? dateParts(end).time : "";
	const line = [p.time && endTime && endTime !== p.time ? `${p.time} às ${endTime}` : p.time, place].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("pi-ticket", className),
		"data-accent": accent,
		"data-status": status,
		style: onSheet ? { ["--notch-bg"]: "var(--sheet)" } : void 0,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pi-ticket__stub",
			"aria-hidden": true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pi-ticket__day",
					children: p.day
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pi-ticket__month",
					children: p.month
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pi-ticket__weekday",
					children: p.weekday
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pi-ticket__body",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: `${p.day} de ${p.month}, ${p.weekday}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "pi-ticket__title",
						children: title
					}), actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "-mt-1 -mr-2 flex shrink-0 items-center",
						children: actions
					})]
				}),
				line && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-ink-soft",
					children: line
				}),
				(artist || status) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-4",
					children: [artist && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium",
						children: artist
					}), status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, { kind: status })]
				})
			]
		})]
	});
}
/** Placeholder com o formato do Ingresso, para listas carregando. */
function IngressoSkeleton({ count = 3, label = "Carregando shows" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-3",
		"aria-busy": true,
		"aria-label": label,
		children: Array.from({ length: count }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex h-[118px] overflow-hidden rounded-2xl border border-line bg-sheet",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-[88px] shrink-0 animate-pulse border-r border-dashed border-line bg-line/50" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "grid flex-1 content-center gap-2.5 px-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-5 w-1/2 animate-pulse rounded bg-line" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3.5 w-2/3 animate-pulse rounded bg-line/70" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-3.5 w-1/4 animate-pulse rounded bg-line/70" })
				]
			})]
		}, i))
	});
}
/** Botão só com ícone: quadrado, rótulo acessível e dica visível no hover/foco. */
function IconButton({ label, children, className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		"aria-label": label,
		className: cn("group relative grid h-10 w-10 place-items-center rounded-md text-ink-soft transition-colors hover:bg-paper hover:text-ink disabled:opacity-50", className),
		...props,
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			role: "tooltip",
			className: "pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-10 hidden -translate-x-1/2 rounded-md bg-ink px-2 py-1.5 text-xs font-medium whitespace-nowrap text-paper group-hover:block group-focus-visible:block",
			children: label
		})]
	});
}
var THEME_SCRIPT = `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})();`;
function ThemeToggle({ className }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!ref.current) return;
		const t = toggleEclipse(ref.current, {
			escuro: document.documentElement.classList.contains("dark"),
			onTema: (escuro) => {
				document.documentElement.classList.toggle("dark", escuro);
				try {
					localStorage.setItem("theme", escuro ? "dark" : "light");
				} catch {}
				document.querySelector("meta[name=\"theme-color\"]")?.setAttribute("content", escuro ? "#0c0d12" : "#f4f5f8");
				window.dispatchEvent(new CustomEvent("tema", { detail: escuro }));
			}
		});
		const seguir = (e) => t.definir(e.detail, false);
		window.addEventListener("tema", seguir);
		return () => {
			window.removeEventListener("tema", seguir);
			t.destruir();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		ref,
		type: "button",
		className: cn("toggle-eclipse", className),
		"aria-label": "Modo noturno"
	});
}
var deferredPrompt = null;
var listeners = /* @__PURE__ */ new Set();
var emit = () => listeners.forEach((fn) => fn());
/** Registra o service worker e avisa quando há nova versão (sem recarregar no meio de uma ação). */
function PwaRegister() {
	const [novo, setNovo] = (0, import_react.useState)(null);
	const [atualizando, setAtualizando] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const onPrompt = (e) => {
			e.preventDefault();
			deferredPrompt = e;
			emit();
		};
		const onInstalled = () => {
			deferredPrompt = null;
			emit();
		};
		window.addEventListener("beforeinstallprompt", onPrompt);
		window.addEventListener("appinstalled", onInstalled);
		if ("serviceWorker" in navigator && true) {
			let reloading = false;
			const hadController = !!navigator.serviceWorker.controller;
			navigator.serviceWorker.addEventListener("controllerchange", () => {
				if (reloading || !hadController) return;
				reloading = true;
				window.location.reload();
			});
			navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((reg) => {
				const promptUpdate = (worker) => setNovo(worker);
				if (reg.waiting && navigator.serviceWorker.controller) promptUpdate(reg.waiting);
				reg.addEventListener("updatefound", () => {
					const worker = reg.installing;
					worker?.addEventListener("statechange", () => {
						if (worker.state === "installed" && navigator.serviceWorker.controller) promptUpdate(worker);
					});
				});
			}).catch(() => void 0);
		}
		return () => {
			window.removeEventListener("beforeinstallprompt", onPrompt);
			window.removeEventListener("appinstalled", onInstalled);
		};
	}, []);
	if (!novo) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-label": "Nova versão do app",
		className: "fixed inset-x-3 bottom-[84px] z-[70] grid gap-3 rounded-[20px_4px_20px_20px] bg-[#14141a] p-4 text-white shadow-[0_12px_32px_rgba(0,0,0,.25)] motion-safe:animate-[aug-rise_.5s_cubic-bezier(.2,.8,.2,1)_both] lg:inset-x-auto lg:right-7 lg:bottom-7 lg:w-[400px] dark:bg-[#232533]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-poster text-[16px] font-semibold",
					children: "Nova versão pronta"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-white/75",
					children: [
						"Você está na v",
						"3.3.0",
						". A nova entra assim que você atualizar."
					]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1 overflow-hidden rounded bg-white/15",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
					className: "block h-full bg-[image:var(--grad)] transition-[width] duration-[1600ms]",
					style: { width: atualizando ? "100%" : "0%" }
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setNovo(null),
					disabled: atualizando,
					className: "h-11 rounded-[12px_3px_12px_12px] border-[1.5px] border-white/30 px-4 text-sm font-medium",
					children: "Depois"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: atualizando,
					onClick: () => {
						setAtualizando(true);
						novo.postMessage({ type: "SKIP_WAITING" });
					},
					className: "h-11 rounded-[12px_3px_12px_12px] bg-[var(--brand-blue)] px-4 text-sm font-semibold disabled:opacity-80",
					children: atualizando ? "Atualizando…" : "Atualizar agora"
				})]
			})
		]
	});
}
/** Botão "Instalar app": só aparece quando o navegador permite a instalação. */
function InstallAppButton({ className, label = "Instalar app" }) {
	const [available, setAvailable] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const update = () => setAvailable(!!deferredPrompt);
		update();
		listeners.add(update);
		return () => void listeners.delete(update);
	}, []);
	if (!available) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: async () => {
			if (!deferredPrompt) return;
			await deferredPrompt.prompt();
			await deferredPrompt.userChoice.catch(() => void 0);
			deferredPrompt = null;
			emit();
		},
		className: cn("inline-flex h-10 items-center gap-2 rounded-md border border-line px-3 text-sm font-medium text-ink transition-colors hover:border-ink-soft", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }),
			" ",
			label
		]
	});
}
var COPY = {
	"not-found": {
		code: "404",
		label: "Erro",
		title: "Esta página saiu da agenda",
		text: "O endereço não existe ou foi removido. Confira o link ou volte ao início.",
		ticket: "Página não encontrada",
		note: "Ingresso sem show",
		stamp: "Inválido"
	},
	unpublished: {
		code: "404",
		label: "Erro",
		title: "Esta página ainda não está no ar",
		text: "O artista ou o show não foi publicado, ou o endereço mudou. Confira o link com quem enviou.",
		ticket: "Página não publicada",
		note: "Show fora da agenda pública",
		stamp: "Não publicado"
	},
	link: {
		code: "404",
		label: "Erro",
		title: "Este link de agenda não vale mais",
		text: "O link foi desativado ou não foi copiado inteiro. Peça um novo link a quem compartilhou a agenda.",
		ticket: "Link não encontrado",
		note: "Agenda compartilhada",
		stamp: "Expirado"
	},
	error: {
		code: "500",
		label: "Erro",
		title: "Esta página não carregou",
		text: "Algo falhou do nosso lado. Tente de novo em instantes; se continuar, avise o administrador.",
		ticket: "Falha ao carregar",
		note: "Nada foi perdido",
		stamp: "Interrompido"
	}
};
function ErrorScreen({ kind = "not-found", actions, detail }) {
	const c = COPY[kind];
	(0, import_react.useEffect)(() => {
		window.__augSplashFim?.(true);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "pi-stage flex min-h-dvh flex-col text-white",
		style: {
			backgroundImage: "none",
			backgroundColor: "#0c0d12"
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pt-safe mx-auto grid w-full max-w-6xl flex-1 content-center gap-10 px-5 py-10 md:grid-cols-[1.15fr_1fr] md:items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: "/",
						className: "mb-4 flex w-fit items-center gap-2.5",
						"aria-label": "Artistas da Augustus Produções, início",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium",
							children: "Augustus Produções"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-white/70",
						children: [
							c.label,
							" ",
							c.code,
							" · ",
							c.ticket
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "poster-title text-[36px] sm:text-[48px] lg:text-[56px]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "aug-mask",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: c.title })
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-md text-lg text-white/80",
						children: c.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: actions ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/",
							className: "inline-flex h-12 items-center rounded-[12px_3px_12px_12px] bg-[var(--brand-blue)] px-5 font-medium text-white hover:brightness-110",
							children: "Voltar ao início"
						})
					}),
					detail && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "max-w-md text-sm text-white/75",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer select-none hover:text-white",
							children: "Detalhes para o suporte"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "mt-2 block overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-white/15 bg-white/5 p-3 text-xs",
							children: detail
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto w-full max-w-[200px] md:max-w-[360px]",
				"aria-hidden": true,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AugLogo, {
					cut: true,
					className: "w-full text-white"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-6 text-center text-sm text-white/60",
					children: c.note
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
			className: "mx-auto w-full max-w-6xl px-5 pb-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, {
				version: true,
				className: "text-white/70 hover:text-white"
			})
		})]
	});
}
/** Contorno do ícone na abertura do Android (o mesmo recorte medido no aparelho). */
var SELO = "M502.6 275.0L502.2 306.7L501.1 327.9L499.2 346.2L496.5 362.8L493.1 378.1L489.0 392.3L484.1 405.6L478.4 418.0L472.1 429.6L464.9 440.5L457.1 450.6L448.5 459.9L439.2 468.5L429.1 476.3L418.2 483.5L406.6 489.8L394.2 495.5L380.9 500.4L366.7 504.5L351.4 507.9L334.8 510.6L316.5 512.5L295.3 513.6L263.6 514.0L231.9 513.6L210.7 512.5L192.4 510.6L175.8 507.9L160.5 504.5L146.3 500.4L133.0 495.5L120.6 489.8L109.0 483.5L98.1 476.3L88.0 468.5L78.7 459.9L70.1 450.6L62.3 440.5L55.1 429.6L48.8 418.0L43.1 405.6L38.2 392.3L34.1 378.1L30.7 362.8L28.0 346.2L26.1 327.9L25.0 306.7L24.6 275.0L25.0 243.3L26.1 222.1L28.0 203.8L30.7 187.2L34.1 171.9L38.2 157.7L43.1 144.4L48.8 132.0L55.1 120.4L62.3 109.5L70.1 99.4L78.7 90.1L88.0 81.5L98.1 73.7L109.0 66.5L120.6 60.2L133.0 54.5L146.3 49.6L160.5 45.5L175.8 42.1L192.4 39.4L210.7 37.5L231.9 36.4L263.6 36.0L295.3 36.4L316.5 37.5L334.8 39.4L351.4 42.1L366.7 45.5L380.9 49.6L394.2 54.5L406.6 60.2L418.2 66.5L429.1 73.7L439.2 81.5L448.5 90.1L457.1 99.4L464.9 109.5L472.1 120.4L478.4 132.0L484.1 144.4L489.0 157.7L493.1 171.9L496.5 187.2L499.2 203.8L501.1 222.1L502.2 243.3Z";
/** Splash de abertura: continua a tela de abertura do sistema (mesmo fundo do manifest, mesmo ícone no mesmo lugar)
*  e só acrescenta o nome, para parecer uma abertura só. Fica no HTML do servidor; SPLASH_SCRIPT decide se mostra. */
function Splash() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "aug-splash",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "24.6 36 478 478",
				className: "sp-logo",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("linearGradient", {
						id: "sp-g",
						gradientUnits: "userSpaceOnUse",
						x1: "-11",
						x2: "539",
						y1: "0",
						y2: "0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "0",
							stopColor: "#e20b1d"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("stop", {
							offset: "1",
							stopColor: "#1a4fe5"
						})]
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						fill: "url(#sp-g)",
						d: SELO
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
						fill: "none",
						stroke: "#fff",
						strokeWidth: "21",
						d: AUG_PATH
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
						fill: "#fff",
						points: AUG_POLY
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sp-name",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sp-mask",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sp-title font-poster",
							children: "Artistas"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "sp-line" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sp-sub",
						children: "Augustus Produções"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "sp-retry",
				href: "/dashboard",
				children: "Demorou demais? Tentar de novo"
			})
		]
	});
}
/**
* Abertura do app já logado (regra EFCsys): só nas telas do painel. Aparece se a carga passar de 300 ms
* (aberto pelo ícone do celular, ?source=pwa, aparece na hora para continuar a abertura do sistema)
* e sai quando o painel está na tela (window.__augSplashFim, chamado pelo layout logado).
* Login, erro e páginas públicas fecham sem animação. Quem pediu menos movimento não vê a abertura.
*/
var SPLASH_SCRIPT = `(function(){try{if(!/^\\/(dashboard|agenda\\/?$|artistas\\/?$|profile|settings|usuarios|trocar-senha)/.test(location.pathname))return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var h=document.documentElement,t0=Date.now(),pwa=/[?&]source=pwa/.test(location.search),fim=false;h.classList.add('splash');if(pwa)h.classList.add('splash-ja');var tira=function(){h.classList.remove('splash','splash-ja','splash-out')};window.__augSplashFim=function(semAnima){if(fim)return;fim=true;var dt=Date.now()-t0;if(semAnima||(!pwa&&dt<300))return tira();setTimeout(function(){h.classList.add('splash-out');setTimeout(tira,600)},Math.max(0,(pwa?1100:900)-dt))}}catch(e){}})();`;
var styles_default = "/assets/styles-B2N9LlGT.css";
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorScreen, { kind: "not-found" });
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorScreen, {
		kind: "error",
		detail: error instanceof Error ? error.message : String(error),
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => {
				router.invalidate();
				reset();
			},
			className: "inline-flex h-12 items-center rounded-[12px_3px_12px_12px] bg-white px-5 font-medium text-[#14141a] hover:bg-white/90",
			children: "Tentar novamente"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: "/",
			className: "pi-ghost h-12 px-5",
			children: "Voltar ao início"
		})] })
	});
}
var Route$18 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{
				name: "theme-color",
				content: "#f4f5f8"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "default"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "Artistas Augustus"
			},
			{
				name: "application-name",
				content: "Artistas Augustus"
			},
			{ title: "Artistas da Augustus Produções — Plataforma de agenda de artistas" },
			{
				name: "description",
				content: "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos, com informações profissionais, contatos e links para redes sociais."
			},
			{
				property: "og:title",
				content: "Artistas da Augustus Produções — Plataforma de agenda de artistas"
			},
			{
				property: "og:description",
				content: "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:site_name",
				content: "Artistas da Augustus Produções"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg?v=3.1.1"
			},
			{
				rel: "icon",
				type: "image/x-icon",
				sizes: "16x16 32x32 48x48",
				href: "/favicon.ico?v=3.1.1"
			},
			{
				rel: "icon",
				type: "image/png",
				sizes: "192x192",
				href: "/icons/icon-192.png?v=3.1.1"
			},
			{
				rel: "icon",
				type: "image/png",
				sizes: "32x32",
				href: "/favicon.png?v=3.1.1"
			},
			{
				rel: "apple-touch-icon",
				href: "/icons/apple-touch-icon.png?v=3.1.1"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "pt-BR",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("head", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: THEME_SCRIPT } }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", { dangerouslySetInnerHTML: { __html: SPLASH_SCRIPT } }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {})
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Splash, {}),
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$18.useRouteContext();
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		const { data: sub } = supabase.auth.onAuthStateChange((event) => {
			if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
			router.invalidate();
			if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
		});
		return () => sub.subscription.unsubscribe();
	}, [router, queryClient]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(QueryClientProvider, {
		client: queryClient,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				richColors: true,
				position: "top-center",
				toastOptions: { className: "font-sans" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PwaRegister, {})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var slugSchema = string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
var getManagedPublicArtist = createServerFn({ method: "GET" }).validator((input) => object({ slug: slugSchema }).parse(input)).handler(createSsrRpc("16b93b086d240959a3ce0de2052ff0fabd7042d49049c953bfb1f5411cec988b"));
var getManagedPublicEvent = createServerFn({ method: "GET" }).validator((input) => object({
	artistSlug: slugSchema,
	eventSlug: slugSchema
}).parse(input)).handler(createSsrRpc("865d0fe0c95748e29dbc2ffd93e75081dfe48ca83db1f67521f7ea7c8e06d7bb"));
var getManagedSlugForLegacyHandle = createServerFn({ method: "GET" }).validator((input) => object({ handle: string().trim().min(1).max(100) }).parse(input)).handler(createSsrRpc("6873e407ae55cf377551202ca2ec204708b4731d38a9a66ff4e47b6b16ab1d0e"));
/** Vitrine do início: artistas publicados e os próximos shows publicados deles (só dados públicos). */
var getHomeVitrine = createServerFn({ method: "GET" }).handler(createSsrRpc("6d1e55327a38b67469e08a9f546308630dd556934dd06ce4338f14b3dbb03552"));
/** E-mail de contato mostrado no início, nos Termos e na Privacidade. O Master troca em Configurações. */
var getContato = createServerFn({ method: "GET" }).handler(createSsrRpc("b8f3e612149de42d095bbdeac7e29139704ffced972b62cf3154c6400a0b1c22"));
var setContato = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ email: string().trim().toLowerCase().max(200).refine((v) => !v || string().email().safeParse(v).success, "E-mail inválido.") }).parse(input)).handler(createSsrRpc("97154054f51fe19dfd37d5a9f5ff2c88977268393fade5385025dea9aead2c9e"));
var $$splitComponentImporter$17 = () => import("./routes-Drr1P9jv.mjs");
var Route$17 = createFileRoute("/")({
	component: lazyRouteComponent($$splitComponentImporter$17, "component"),
	loader: async () => ({
		...await getHomeVitrine(),
		contato: (await getContato()).email
	}),
	head: () => ({
		meta: [
			{ title: "Artistas da Augustus Produções — Plataforma de agenda de artistas" },
			{
				name: "description",
				content: "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos, com informações profissionais, contatos e links para redes sociais."
			},
			{
				property: "og:title",
				content: "Artistas da Augustus Produções — Plataforma de agenda de artistas"
			},
			{
				property: "og:description",
				content: "Plataforma de gerenciamento e divulgação de agendas de artistas. Artistas, bandas, DJs e produtores organizam e disponibilizam publicamente suas agendas de shows e eventos."
			},
			{
				property: "og:url",
				content: "https://agenda.efcsys.com/"
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary"
			}
		],
		links: [{
			rel: "canonical",
			href: "https://agenda.efcsys.com/"
		}]
	})
});
/** "SÁB 10 JAN" no canto do cartaz. */
var $$splitComponentImporter$16 = () => import("./route-CHshK91t.mjs");
var Route$16 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({ to: "/login" });
		if (mustChangePassword(data.user)) throw redirect({ to: "/trocar-senha" });
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./definir-senha-BYMuVgC-.mjs");
var Route$15 = createFileRoute("/definir-senha")({
	component: lazyRouteComponent($$splitComponentImporter$15, "component"),
	head: () => ({ meta: [
		{ title: "Definir senha — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Defina sua senha para acessar a plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:title",
			content: "Definir senha — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Ative seu acesso à Artistas da Augustus Produções."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
var $$splitComponentImporter$14 = () => import("./login-BC-1PsUr.mjs");
var Route$14 = createFileRoute("/login")({
	component: lazyRouteComponent($$splitComponentImporter$14, "component"),
	head: () => ({
		meta: [
			{ title: "Entrar — Artistas da Augustus Produções" },
			{
				name: "description",
				content: "Acesse sua conta administrativa na plataforma Artistas da Augustus Produções para gerenciar artistas e agendas."
			},
			{
				property: "og:title",
				content: "Entrar — Artistas da Augustus Produções"
			},
			{
				property: "og:description",
				content: "Acesse sua conta administrativa na plataforma Artistas da Augustus Produções."
			},
			{
				property: "og:url",
				content: "https://agenda.efcsys.com/login"
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary"
			}
		],
		links: [{
			rel: "canonical",
			href: "https://agenda.efcsys.com/login"
		}]
	})
});
/**
* Esqueci a senha (padrão EFCsys), dois caminhos: com as duas etapas, o código do Google Authenticator (ou de reserva)
* e a senha nova; sem elas, o código de 6 números pelo WhatsApp da conta, conferido com a animação das caixas.
*/
var $$splitComponentImporter$13 = () => import("./privacidade-7VhXU6tM.mjs");
var Route$13 = createFileRoute("/privacidade")({
	component: lazyRouteComponent($$splitComponentImporter$13, "component"),
	loader: () => getContato(),
	head: () => ({
		meta: [
			{ title: "Política de Privacidade — Artistas da Augustus Produções" },
			{
				name: "description",
				content: "Entenda como a plataforma Artistas da Augustus Produções trata dados pessoais e informações do Google Calendar."
			},
			{
				property: "og:title",
				content: "Política de Privacidade — Artistas da Augustus Produções"
			},
			{
				property: "og:description",
				content: "Como tratamos dados pessoais e informações do Google Calendar."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://agenda.efcsys.com/privacidade"
			},
			{
				name: "twitter:card",
				content: "summary"
			}
		],
		links: [{
			rel: "canonical",
			href: "https://agenda.efcsys.com/privacidade"
		}]
	})
});
var $$splitComponentImporter$12 = () => import("./termos-xGQAYI87.mjs");
var Route$12 = createFileRoute("/termos")({
	component: lazyRouteComponent($$splitComponentImporter$12, "component"),
	loader: () => getContato(),
	head: () => ({
		meta: [
			{ title: "Termos de Serviço — Artistas da Augustus Produções" },
			{
				name: "description",
				content: "Regras de uso da plataforma Artistas da Augustus Produções: painel interno de gerenciamento mantido pela Augustus Produções e páginas públicas de artistas."
			},
			{
				property: "og:title",
				content: "Termos de Serviço — Artistas da Augustus Produções"
			},
			{
				property: "og:description",
				content: "Conheça as regras de uso da plataforma Artistas da Augustus Produções."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://agenda.efcsys.com/termos"
			},
			{
				name: "twitter:card",
				content: "summary"
			}
		],
		links: [{
			rel: "canonical",
			href: "https://agenda.efcsys.com/termos"
		}]
	})
});
var $$splitComponentImporter$11 = () => import("./trocar-senha-BIgocOto.mjs");
/** Primeiro acesso: quem entrou com a senha provisória cria a própria senha. */
var Route$11 = createFileRoute("/trocar-senha")({
	ssr: false,
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({ to: "/login" });
		if (!mustChangePassword(data.user)) throw redirect({ to: "/dashboard" });
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$11, "component"),
	head: () => ({ meta: [{ title: "Crie sua senha — Artistas da Augustus Produções" }] })
});
var $$splitComponentImporter$10 = () => import("./agenda-U3lySotW.mjs");
var Route$10 = createFileRoute("/_authenticated/agenda")({
	component: lazyRouteComponent($$splitComponentImporter$10, "component"),
	head: () => ({ meta: [
		{ title: "Agenda dos artistas — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Painel administrativo da plataforma Artistas da Augustus Produções: veja a agenda dos artistas por mês."
		},
		{
			property: "og:title",
			content: "Agenda dos artistas — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Consulte a agenda dos artistas por mês na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
var $$splitComponentImporter$9 = () => import("./artistas-CRUZ37z4.mjs");
var Route$9 = createFileRoute("/_authenticated/artistas")({
	component: lazyRouteComponent($$splitComponentImporter$9, "component"),
	head: () => ({ meta: [
		{ title: "Artistas — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Gerencie os artistas, eventos e páginas públicas na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:title",
			content: "Artistas — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Gerencie os artistas, eventos e páginas públicas na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
/** Master escolhe o Administrador Produtor do artista (ou nenhum). */
var $$splitComponentImporter$8 = () => import("./dashboard-Dj82Ei9c.mjs");
var Route$8 = createFileRoute("/_authenticated/dashboard")({
	component: lazyRouteComponent($$splitComponentImporter$8, "component"),
	head: () => ({ meta: [
		{ title: "Painel — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Painel do artista na plataforma Artistas da Augustus Produções: agenda, integrações e resumo."
		},
		{
			property: "og:title",
			content: "Painel — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Acompanhe artistas e agendas na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
var $$splitComponentImporter$7 = () => import("./profile-BL8TwaqS.mjs");
var Route$7 = createFileRoute("/_authenticated/profile")({
	component: lazyRouteComponent($$splitComponentImporter$7, "component"),
	head: () => ({ meta: [
		{ title: "Meu perfil — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Edite seus dados de artista e preferências na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:title",
			content: "Meu perfil — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Gerencie seus dados na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
var $$splitComponentImporter$6 = () => import("./settings-DM2P5A0_.mjs");
var Route$6 = createFileRoute("/_authenticated/settings")({
	component: lazyRouteComponent($$splitComponentImporter$6, "component"),
	head: () => ({ meta: [
		{ title: "Configurações — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Status das suas conexões e integrações na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:title",
			content: "Configurações — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Conexões e configurações da plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
/** WhatsApp da conta: é por ele que chega o código de "Esqueci a senha" (contas sem duas etapas). */
/** Só o Master: e-mail de contato que aparece no início, nos Termos e na Privacidade. */
var $$splitComponentImporter$5 = () => import("./usuarios-OiklFO66.mjs");
var Route$5 = createFileRoute("/_authenticated/usuarios")({
	component: lazyRouteComponent($$splitComponentImporter$5, "component"),
	head: () => ({ meta: [{ title: "Usuários — Artistas da Augustus Produções" }] })
});
/** Mostra uma vez a senha provisória (sem WhatsApp ou se o envio falhou) ou avisa que o código foi pelo WhatsApp. */
var getPublicAgenda = createServerFn({ method: "GET" }).validator((input) => object({ handle: string().trim().min(1).max(60) }).parse(input)).handler(createSsrRpc("ae20e8a75e795a0e836d4d1697e1b7e831329d0150a85029c7efbe3a06cfb8a0"));
var $$splitComponentImporter$4 = () => import("./a._handle-41DKWk-Y.mjs");
var Route$4 = createFileRoute("/a/$handle")({
	loader: async ({ params }) => {
		const managed = await getManagedSlugForLegacyHandle({ data: { handle: params.handle } });
		if (managed.slug) throw redirect({
			to: "/artistas/$slug",
			params: { slug: managed.slug },
			replace: true
		});
		if (managed.managed) return {
			profile: null,
			events: []
		};
		return getPublicAgenda({ data: { handle: params.handle } });
	},
	head: ({ loaderData }) => {
		const name = loaderData?.profile?.artist_name ?? "Agenda do artista";
		const desc = `Confira as próximas datas e shows de ${name} na plataforma Artistas da Augustus Produções.`;
		return { meta: [
			{ title: `${name} — Próximos shows | Artistas da Augustus Produções` },
			{
				name: "description",
				content: desc
			},
			{
				property: "og:title",
				content: `${name} — Próximos shows`
			},
			{
				property: "og:description",
				content: desc
			},
			{
				property: "og:type",
				content: "profile"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		] };
	},
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./artistas._slug-BIb3O178.mjs");
var Route$3 = createFileRoute("/artistas/$slug")({
	loader: ({ params }) => getManagedPublicArtist({ data: { slug: params.slug } }),
	head: ({ loaderData }) => {
		const artist = loaderData?.artist;
		const name = artist?.artist_name ?? "Agenda do artista";
		const description = artist?.bio?.slice(0, 180) || `Confira a agenda de shows de ${name}.`;
		const image = artist?.cover_url || artist?.avatar_url;
		return { meta: [
			{ title: `${name} — Artistas da Augustus Produções` },
			{
				name: "description",
				content: description
			},
			{
				property: "og:title",
				content: `${name} — Agenda de shows`
			},
			{
				property: "og:description",
				content: description
			},
			{
				property: "og:type",
				content: "profile"
			},
			...image ? [{
				property: "og:image",
				content: image
			}, {
				name: "twitter:image",
				content: image
			}] : [],
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		] };
	},
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var CreateSchema = object({
	artistIds: array(string().uuid()).min(1).max(200),
	month: number().int().min(-1).max(11),
	year: number().int().min(2e3).max(2100),
	expiresInDays: union([
		literal(0),
		literal(7),
		literal(15),
		literal(30)
	])
});
var createAgendaShare = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => CreateSchema.parse(input)).handler(createSsrRpc("68ba383634eac4706b83db5b15347e6d9d0f27dbda5a60e1528729a3a641ab55"));
var listAgendaShares = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("f50181c3f6cc239e757e9bc1fd6ebbe85e3c363cf39ef3d886e607cd1efdc07d"));
var revokeAgendaShare = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ id: string().uuid() }).parse(input)).handler(createSsrRpc("a44ecb43f3be1606492f7279fe0c6ff40aa926cefbb16557911bd01bb499cded"));
/** Public, read-only. Everything is derived from the stored share, never from the caller. */
var getSharedAgenda = createServerFn({ method: "GET" }).validator((input) => object({ token: string().min(20).max(120) }).parse(input)).handler(createSsrRpc("6bc4534a3e124e59031416738be6e69fe917ca858b3d75adc3b9570ce09f9e1e"));
var $$splitNotFoundComponentImporter = () => import("./agenda.compartilhada._token-xhtRTZeW.mjs");
var $$splitErrorComponentImporter = () => import("./agenda.compartilhada._token-Du5bHTjv.mjs");
var $$splitComponentImporter$2 = () => import("./agenda.compartilhada._token-CNgvREPK.mjs");
var Route$2 = createFileRoute("/agenda/compartilhada/$token")({
	loader: ({ params }) => getSharedAgenda({ data: { token: params.token } }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component"),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	head: () => ({ meta: [
		{ title: "Agenda compartilhada — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Programação de shows compartilhada para consulta, somente leitura."
		},
		{
			property: "og:title",
			content: "Agenda compartilhada — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Programação de shows compartilhada para consulta."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] })
});
var $$splitComponentImporter$1 = () => import("./return-35keAsYW.mjs");
var Route$1 = createFileRoute("/oauth/google/return")({
	ssr: false,
	component: lazyRouteComponent($$splitComponentImporter$1, "component"),
	head: () => ({ meta: [
		{ title: "Conectando Google Calendar — Artistas da Augustus Produções" },
		{
			name: "description",
			content: "Finalizando a conexão com o Google Calendar na plataforma Artistas da Augustus Produções."
		},
		{
			property: "og:title",
			content: "Conectando Google Calendar — Artistas da Augustus Produções"
		},
		{
			property: "og:description",
			content: "Finalizando a conexão com o Google Calendar."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] })
});
var $$splitComponentImporter = () => import("./artistas._slug.eventos._eventSlug-Cb4jVALg.mjs");
var Route = createFileRoute("/artistas/$slug/eventos/$eventSlug")({
	loader: ({ params }) => getManagedPublicEvent({ data: {
		artistSlug: params.slug,
		eventSlug: params.eventSlug
	} }),
	head: ({ loaderData }) => {
		const artist = loaderData?.artist;
		const event = loaderData?.event;
		const title = event ? `${event.title} — ${artist?.artist_name ?? "Artistas da Augustus Produções"}` : "Evento — Artistas da Augustus Produções";
		const location = event ? [
			event.venue,
			event.city,
			event.state
		].filter(Boolean).join(" · ") : "";
		const description = event ? `${new Intl.DateTimeFormat("pt-BR", {
			dateStyle: "long",
			timeZone: "America/Sao_Paulo"
		}).format(new Date(event.starts_at))}${location ? ` · ${location}` : ""}` : "Confira as informações do evento.";
		const image = event?.banner_url || artist?.cover_url || artist?.avatar_url;
		return { meta: [
			{ title },
			{
				name: "description",
				content: description
			},
			{
				property: "og:title",
				content: title
			},
			{
				property: "og:description",
				content: description
			},
			{
				property: "og:type",
				content: "event"
			},
			...image ? [{
				property: "og:image",
				content: image
			}, {
				name: "twitter:image",
				content: image
			}] : [],
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		] };
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$17.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$18
});
var AuthenticatedRouteRoute = Route$16.update({
	id: "/_authenticated",
	getParentRoute: () => Route$18
});
var DefinirSenhaRoute = Route$15.update({
	id: "/definir-senha",
	path: "/definir-senha",
	getParentRoute: () => Route$18
});
var LoginRoute = Route$14.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$18
});
var PrivacidadeRoute = Route$13.update({
	id: "/privacidade",
	path: "/privacidade",
	getParentRoute: () => Route$18
});
var TermosRoute = Route$12.update({
	id: "/termos",
	path: "/termos",
	getParentRoute: () => Route$18
});
var TrocarSenhaRoute = Route$11.update({
	id: "/trocar-senha",
	path: "/trocar-senha",
	getParentRoute: () => Route$18
});
var AuthenticatedAgendaRoute = Route$10.update({
	id: "/agenda",
	path: "/agenda",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedArtistasRoute = Route$9.update({
	id: "/artistas",
	path: "/artistas",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDashboardRoute = Route$8.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedProfileRoute = Route$7.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSettingsRoute = Route$6.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedUsuariosRoute = Route$5.update({
	id: "/usuarios",
	path: "/usuarios",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AHandleRoute = Route$4.update({
	id: "/a/$handle",
	path: "/a/$handle",
	getParentRoute: () => Route$18
});
var ArtistasSlugRoute = Route$3.update({
	id: "/artistas/$slug",
	path: "/artistas/$slug",
	getParentRoute: () => Route$18
});
var AgendaCompartilhadaTokenRoute = Route$2.update({
	id: "/agenda/compartilhada/$token",
	path: "/agenda/compartilhada/$token",
	getParentRoute: () => Route$18
});
var OauthGoogleReturnRoute = Route$1.update({
	id: "/oauth/google/return",
	path: "/oauth/google/return",
	getParentRoute: () => Route$18
});
var ArtistasSlugEventosEventSlugRoute = Route.update({
	id: "/eventos/$eventSlug",
	path: "/eventos/$eventSlug",
	getParentRoute: () => ArtistasSlugRoute
});
var AuthenticatedRouteRouteChildren = {
	AuthenticatedAgendaRoute,
	AuthenticatedArtistasRoute,
	AuthenticatedDashboardRoute,
	AuthenticatedProfileRoute,
	AuthenticatedSettingsRoute,
	AuthenticatedUsuariosRoute
};
var AuthenticatedRouteRouteWithChildren = AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren);
var ArtistasSlugRouteChildren = { ArtistasSlugEventosEventSlugRoute };
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRouteWithChildren,
	DefinirSenhaRoute,
	LoginRoute,
	PrivacidadeRoute,
	TermosRoute,
	TrocarSenhaRoute,
	AHandleRoute,
	ArtistasSlugRoute: ArtistasSlugRoute._addFileChildren(ArtistasSlugRouteChildren),
	AgendaCompartilhadaTokenRoute,
	OauthGoogleReturnRoute
};
var routeTree = Route$18._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
export { ThemeToggle as A, IconButton as C, PageHeader as D, LogoMark as E, cn as M, Status as O, EmptyState as S, IngressoSkeleton as T, ErrorScreen as _, listAgendaShares as a, BrandMark as b, Route$4 as c, Route$13 as d, Route$16 as f, createSsrRpc as g, setContato as h, createAgendaShare as i, accentFor as j, SummaryRows as k, Route$11 as l, getContato as m, Route as n, revokeAgendaShare as o, Route$17 as p, Route$2 as r, Route$3 as s, router_exports as t, Route$12 as u, InstallAppButton as v, Ingresso as w, EfcsysSignature as x, AugLogo as y };
