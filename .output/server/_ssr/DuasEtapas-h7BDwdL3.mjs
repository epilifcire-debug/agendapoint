import { i as __toESM } from "../_runtime.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as ExternalLink, M as Check, f as ShieldCheck, k as Copy } from "../_libs/lucide-react.mjs";
import { t as duasEtapas } from "./client-DB0AgEHu.mjs";
// node_modules/.nitro/vite/services/ssr/assets/DuasEtapas-h7BDwdL3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var inputCls = "h-12 w-full rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet px-3.5 text-base outline-none transition focus:border-violet focus:ring-4 focus:ring-violet/15";
var btnPrimary = "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px_3px_12px_12px] bg-primary text-[15px] font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[.98] disabled:opacity-60";
var btnOutline = "inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet text-sm font-medium hover:border-ink-soft";
var link = "min-h-11 text-sm font-medium text-violet underline-offset-4 hover:underline";
var msg = (e) => e instanceof Error ? e.message : "Não foi possível continuar. Tente de novo.";
var so6 = (v) => v.replace(/\D/g, "").slice(0, 6);
function CampoCodigo({ id, reserva, valor, setValor }) {
	const cls = `${inputCls} text-center font-poster tabular-nums ${reserva ? "text-xl tracking-[.12em] uppercase" : "text-[28px] tracking-[.35em]"}`;
	return reserva ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		id,
		className: cls,
		autoComplete: "off",
		autoCapitalize: "characters",
		spellCheck: false,
		maxLength: 11,
		placeholder: "XXXXX-XXXXX",
		value: valor,
		onChange: (e) => setValor(e.target.value.toUpperCase()),
		autoFocus: true
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		id,
		className: cls,
		inputMode: "numeric",
		autoComplete: "one-time-code",
		pattern: "[0-9]*",
		maxLength: 6,
		placeholder: "000000",
		value: valor,
		onChange: (e) => setValor(so6(e.target.value)),
		autoFocus: true
	});
}
function Erro({ texto }) {
	return texto ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: "rounded-[12px_3px_12px_12px] bg-pink/10 px-3 py-2.5 text-sm text-pink-ink",
		children: texto
	}) : null;
}
/** Depois da senha certa: código do Google Authenticator (ou de reserva). */
function PassoCodigo({ aoEntrar, aoVoltar }) {
	const [reserva, setReserva] = (0, import_react.useState)(false);
	const [codigo, setCodigo] = (0, import_react.useState)("");
	const [erro, setErro] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	async function confirmar(e) {
		e?.preventDefault();
		if (!reserva && codigo.length !== 6) return setErro("Digite os 6 números do Google Authenticator.");
		if (reserva && codigo.replace(/[^A-Z0-9]/gi, "").length !== 10) return setErro("O código de reserva tem 10 letras e números.");
		setLoading(true);
		setErro("");
		try {
			await duasEtapas.confirmar(codigo);
			aoEntrar();
		} catch (e2) {
			setErro(msg(e2));
			setCodigo("");
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		if (!reserva && codigo.length === 6 && !loading) confirmar();
	}, [codigo]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-poster text-[22px] font-semibold",
				children: "Duas etapas"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ink-soft",
				children: reserva ? "Digite um dos códigos de reserva que você guardou. Cada um vale uma vez." : "Abra o Google Authenticator e digite o código de 6 números da Artistas Augustus."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-4",
				onSubmit: confirmar,
				noValidate: true,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Erro, { texto: erro }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-medium",
							children: reserva ? "Código de reserva" : "Código do autenticador"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampoCodigo, {
							id: "codigo2fa",
							reserva,
							valor: codigo,
							setValor: (v) => {
								setCodigo(v);
								setErro("");
							}
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: loading,
						className: btnPrimary,
						children: loading ? "Conferindo…" : "Entrar"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap justify-center gap-x-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: link,
					onClick: () => {
						setReserva(!reserva);
						setCodigo("");
						setErro("");
					},
					children: reserva ? "Usar o código do autenticador" : "Perdeu o celular? Usar código de reserva"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: link,
					onClick: aoVoltar,
					children: "Voltar para entrar"
				})]
			})
		]
	});
}
function CodigosReserva({ codigos, aoFim }) {
	const [copiado, setCopiado] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-ink-soft",
				children: ["Guarde estes códigos de reserva fora do celular (no papel ou num gerenciador de senhas). Cada um entra uma vez, se você perder o celular. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
					className: "text-ink",
					children: "Eles não aparecem de novo."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "grid list-decimal grid-cols-2 gap-x-5 gap-y-1 rounded-[12px_3px_12px_12px] bg-paper py-3 pr-3 pl-8 font-mono text-[15px] font-semibold",
				children: codigos.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: c }, c))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnOutline,
				onClick: () => navigator.clipboard?.writeText(codigos.join("\n")).then(() => setCopiado(true)),
				children: copiado ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }), " Copiados"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), " Copiar os códigos"] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnPrimary,
				onClick: aoFim,
				children: "Já guardei, continuar"
			})
		]
	});
}
/** Cadastro do celular. Logo depois da senha não precisa de nada; pelo Perfil, `credenciais` traz a senha (e o código atual, se já tinha). */
function CadastroAutenticador({ credenciais, aoFim, aoVoltar }) {
	const [qr, setQr] = (0, import_react.useState)(null);
	const [erro, setErro] = (0, import_react.useState)("");
	const [codigo, setCodigo] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [reserva, setReserva] = (0, import_react.useState)(null);
	const [copiado, setCopiado] = (0, import_react.useState)(false);
	const pediu = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (pediu.current) return;
		pediu.current = true;
		duasEtapas.iniciar(credenciais).then(setQr).catch((e) => setErro(msg(e)));
	}, [credenciais]);
	async function ativar(e) {
		e.preventDefault();
		if (codigo.length !== 6) return setErro("Digite os 6 números que aparecem no Google Authenticator.");
		setLoading(true);
		setErro("");
		try {
			setReserva(await duasEtapas.ativar(codigo));
		} catch (e2) {
			setErro(msg(e2));
			setCodigo("");
		} finally {
			setLoading(false);
		}
	}
	if (reserva) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodigosReserva, {
		codigos: reserva,
		aoFim
	});
	if (!qr) return erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Erro, { texto: erro }), aoVoltar && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: btnOutline,
			onClick: aoVoltar,
			children: "Voltar e tentar de novo"
		})]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-ink-soft",
		children: "Preparando o QR…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-3",
		onSubmit: ativar,
		noValidate: true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				className: "grid list-decimal gap-1 pl-5 text-sm text-ink-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						"Instale o ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "text-ink",
							children: "Google Authenticator"
						}),
						" no celular."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						"Toque em ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "text-ink",
							children: "+"
						}),
						" e leia o QR. No próprio celular, use “Abrir no autenticador”."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Digite o código de 6 números que aparecer." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto my-1 aspect-square w-48 rounded-[16px_4px_16px_16px] bg-white p-2 ring-2 ring-violet [&_svg]:block [&_svg]:h-full [&_svg]:w-full",
				role: "img",
				"aria-label": "QR para o Google Authenticator",
				dangerouslySetInnerHTML: { __html: qr.svg }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				className: btnOutline,
				href: qr.endereco,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), " Abrir no autenticador"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => navigator.clipboard?.writeText(qr.chave).then(() => setCopiado(true)),
				"aria-label": "Copiar a chave para digitar no autenticador",
				className: "flex min-h-11 items-center justify-between gap-2 rounded-[12px_3px_12px_12px] border-[1.5px] border-dashed border-violet px-3 py-2 text-left font-mono text-[13px] font-semibold break-all",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: qr.chave.replace(/(.{4})/g, "$1 ").trim() }), copiado ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4 shrink-0" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Erro, { texto: erro }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-medium",
					children: "Código do autenticador"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampoCodigo, {
					id: "codigo2fa-novo",
					reserva: false,
					valor: codigo,
					setValor: (v) => {
						setCodigo(v);
						setErro("");
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "submit",
				disabled: loading,
				className: btnPrimary,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-4 w-4" }),
					" ",
					loading ? "Ativando…" : "Ativar duas etapas"
				]
			})
		]
	});
}
/** Meu perfil: cadastrar ou trocar de celular (pede a senha e, se já houver cadastro, o código atual). */
function CartaoDuasEtapas() {
	const [info, setInfo] = (0, import_react.useState)(null);
	const [passo, setPasso] = (0, import_react.useState)("ver");
	const [senha, setSenha] = (0, import_react.useState)("");
	const [codigo, setCodigo] = (0, import_react.useState)("");
	const [erro, setErro] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		duasEtapas.resumo().then(setInfo).catch(() => setInfo(null));
	}, []);
	const ativo = !!info?.ativo;
	const pedeCodigo = ativo && info?.modo !== "desligada";
	if (info && info.admin === false) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "panel space-y-4 p-5 sm:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "section-title flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-5 w-5" }), " Duas etapas"]
		}), passo === "cadastrar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CadastroAutenticador, {
			credenciais: {
				senha,
				codigo: pedeCodigo ? codigo : void 0
			},
			aoFim: () => location.reload(),
			aoVoltar: () => setPasso("confirmar")
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-ink-soft",
			children: !info ? "Carregando…" : ativo ? `Ativo: você entra com a senha e o código do Google Authenticator. Restam ${info.reserva} códigos de reserva.` : "Ainda não cadastrado. As contas de administrador entram com senha e com o código do Google Authenticator."
		}), passo === "ver" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: `${btnOutline} sm:w-auto sm:px-5`,
			disabled: !info,
			onClick: () => setPasso("confirmar"),
			children: ativo ? "Trocar de celular ou gerar códigos novos" : "Cadastrar o celular"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid max-w-sm gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Erro, { texto: erro }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium",
						children: "Sua senha"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						autoComplete: "current-password",
						className: inputCls,
						value: senha,
						onChange: (e) => setSenha(e.target.value)
					})]
				}),
				pedeCodigo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-medium",
						children: "Código atual do autenticador (ou um de reserva)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						autoComplete: "one-time-code",
						className: inputCls,
						value: codigo,
						onChange: (e) => setCodigo(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnPrimary,
					onClick: () => {
						if (!senha) return setErro("Digite a sua senha.");
						if (pedeCodigo && !codigo) return setErro("Digite o código atual ou um de reserva.");
						setErro("");
						setPasso("cadastrar");
					},
					children: "Continuar"
				})
			]
		})] })]
	});
}
export { PassoCodigo as i, CampoCodigo as n, CartaoDuasEtapas as r, CadastroAutenticador as t };
