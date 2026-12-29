import { i as __toESM } from "../_runtime.mjs";
import { S as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { E as EyeOff, P as ArrowLeft, T as Eye } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { A as ThemeToggle, E as LogoMark, g as createSsrRpc, x as EfcsysSignature, y as AugLogo } from "./router-AhJZP8eO.mjs";
import { i as supabase, n as guardarEtapa, r as recuperarSenha, t as duasEtapas } from "./client-DB0AgEHu.mjs";
import { o as object, s as string } from "../_libs/zod.mjs";
import { n as loginEmail } from "./login-CiSgp8MC.mjs";
import { i as createServerFn } from "./server-lxzj7-kr.mjs";
import { i as PassoCodigo, n as CampoCodigo, t as CadastroAutenticador } from "./DuasEtapas-h7BDwdL3.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-BC-1PsUr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Transição "fita" (login do Artistas da Augustus): a fita da logo se desenha grossa até cobrir a tela,
* a logo é desenhada no meio, a tela troca por baixo e a fita sai pelo mesmo caminho.
* Tipo próprio deste app na tabela "Transições de login" do efcsys-skills (skills/efeitos-site).
*   await fita(() => navigate({ to: "/dashboard" }))   // tela cheia
*   await fita(() => setModo("x"), cartao)              // só dentro do cartão
* Se onMeio devolver uma Promise, a fita espera cobrindo a tela até ela terminar.
*/
var D = "M225.5 225V171H405.5V303A80.5 80.5 0 0 1 325 383.5H205A80.5 80.5 0 0 1 124.5 303V296A80.5 80.5 0 0 1 205 215.5H353.5V303A32.5 32.5 0 0 1 321 335.5H205A32.5 32.5 0 0 1 172.5 303V293A32.5 32.5 0 0 1 205 260.5H416";
var BLOCO = "390,181 416,181 416,271 343,271 343,205 368,205";
var correndo = false;
async function fita(onMeio, alvo) {
	if (correndo) return;
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
		await onMeio();
		return;
	}
	correndo = true;
	const el = document.createElement("div");
	el.setAttribute("aria-hidden", "true");
	el.style.cssText = `position:${alvo ? "absolute" : "fixed"};inset:0;z-index:80;pointer-events:none`;
	el.innerHTML = `<svg viewBox="140 180 250 190" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="fita-g" gradientUnits="userSpaceOnUse" y1="0" y2="0"><stop offset="0" stop-color="#e20b1d"/><stop offset="1" stop-color="#1a4fe5"/></linearGradient></defs><path d="${D}" fill="none" stroke="url(#fita-g)" stroke-width="140" stroke-miterlimit="4"/></svg>
<svg viewBox="108 155 314 245" class="aug-logo" style="position:absolute;left:50%;top:50%;width:${alvo ? 64 : 110}px;transform:translate(-50%,-50%);color:#fff"><path d="${D}"/><polygon points="${BLOCO}" style="opacity:0"/></svg>`;
	(alvo ?? document.body).appendChild(el);
	try {
		const [faixa, logo] = [...el.querySelectorAll("path")];
		const bloco = el.querySelector("polygon");
		const r = el.getBoundingClientRect();
		const vis = Math.min(250, 190 * r.width / Math.max(1, r.height));
		const g = el.querySelector("linearGradient");
		g.setAttribute("x1", String(265 - vis / 2));
		g.setAttribute("x2", String(265 + vis / 2));
		const tam = faixa.getTotalLength();
		const tl = logo.getTotalLength();
		faixa.style.strokeDasharray = logo.style.strokeDasharray = `${tam} ${tam}`;
		logo.style.strokeDasharray = `${tl} ${tl}`;
		logo.style.strokeDashoffset = String(tl);
		const t = alvo ? 480 : 640;
		const easing = "cubic-bezier(.7,0,.3,1)";
		const opts = {
			duration: t,
			easing,
			fill: "forwards"
		};
		await faixa.animate([{ strokeDashoffset: tam }, { strokeDashoffset: 0 }], opts).finished;
		const desenho = logo.animate([{ strokeDashoffset: tl }, { strokeDashoffset: 0 }], {
			duration: alvo ? 320 : 560,
			easing,
			fill: "forwards"
		}).finished.then(() => bloco.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: 160,
			fill: "forwards"
		}).finished);
		await Promise.all([Promise.resolve(onMeio()), desenho]);
		await new Promise((ok) => setTimeout(ok, alvo ? 60 : 180));
		el.lastElementChild.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: 160,
			fill: "forwards"
		});
		await faixa.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -tam }], opts).finished;
	} finally {
		el.remove();
		correndo = false;
	}
}
/**
* Entrar com o e-mail de contato. As contas criadas pelo Master têm um e-mail
* interno de login (usuario@login...) e o e-mail real fica só no perfil.
* Aqui o servidor acha a conta pelo e-mail de contato e faz o login,
* sem revelar ao navegador qual usuário pertence a qual e-mail.
*/
var entrarComEmailContato = createServerFn({ method: "POST" }).validator((input) => object({
	email: string().trim().toLowerCase().email().max(200),
	password: string().min(1).max(200)
}).parse(input)).handler(createSsrRpc("cef3331b862091b17a0cc7a61452b3de5bbfc30d19da7cc968ee713db8989cab"));
var VISTO = [
	[-34, 2],
	[-22, 13],
	[-10, 24],
	[6, 9],
	[22, -6],
	[38, -22]
];
/** Código de 6 números. Um input de verdade fica por cima das caixas: colar, teclado numérico e o preenchimento automático funcionam. */
function CodigoOtp({ valor, onChange, estado = "digitando", onFimOk }) {
	const input = (0, import_react.useRef)(null);
	const [entrando, setEntrando] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		input.current?.focus();
		const t = setTimeout(() => setEntrando(false), 800);
		return () => clearTimeout(t);
	}, []);
	(0, import_react.useEffect)(() => {
		if (estado !== "ok") return;
		const reduzir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		const t = setTimeout(() => onFimOk?.(), reduzir ? 0 : 1650);
		return () => clearTimeout(t);
	}, [estado]);
	(0, import_react.useEffect)(() => {
		if (estado === "erro") input.current?.focus();
	}, [estado]);
	const largura = typeof window !== "undefined" && window.innerWidth <= 360 ? 46 : 52;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `otp${entrando && estado === "digitando" ? " otp--entrada" : ""} otp--${estado}`,
		onClick: () => input.current?.focus(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: input,
				className: "otp-input",
				value: valor,
				"aria-label": "Código de 6 números",
				inputMode: "numeric",
				autoComplete: "one-time-code",
				maxLength: 6,
				disabled: estado === "conferindo" || estado === "ok",
				onChange: (e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))
			}),
			VISTO.map(([x, y], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				"aria-hidden": "true",
				className: `otp-caixa${estado === "digitando" && i === Math.min(valor.length, 5) ? " ativa" : ""}`,
				style: {
					["--i"]: i,
					["--dx"]: `${x - (i - 2.5) * largura}px`,
					["--dy"]: `${y}px`
				},
				children: valor[i] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "otp-digito",
					children: valor[i]
				}, valor[i] + i) : null
			}, i)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
				className: "otp-visto",
				viewBox: "0 0 92 64",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 34 L36 56 L84 10" })
			})
		]
	});
}
function LoginPage() {
	const navigate = useNavigate();
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		login: "",
		password: ""
	});
	const [etapa, setEtapa] = (0, import_react.useState)(null);
	const [modo, setModo] = (0, import_react.useState)("entrar");
	const card = (0, import_react.useRef)(null);
	const trocar = (m) => card.current ? fita(() => setModo(m), card.current) : setModo(m);
	(0, import_react.useEffect)(() => {
		window.__augSplashFim?.(true);
		supabase.auth.getSession().then(({ data }) => {
			if (data.session) navigate({
				to: "/dashboard",
				replace: true
			});
			else duasEtapas.aberta().then(setEtapa).catch(() => void 0);
		});
	}, [navigate]);
	const abrirPainel = async () => {
		duasEtapas.avisarEntrada();
		await fita(() => navigate({
			to: "/dashboard",
			replace: true
		}));
	};
	async function handleEmailSubmit(e) {
		e.preventDefault();
		setLoading(true);
		try {
			const email = loginEmail(form.login);
			const tentativa = await supabase.auth.signInWithPassword({
				email,
				password: form.password
			});
			let { error } = tentativa;
			let proxima = "etapa" in tentativa ? tentativa.etapa : void 0;
			if (error && /invalid login credentials/i.test(error.message) && email.includes("@") && !email.endsWith(`@login.agendapoint.efcsys.com`)) {
				const r = await entrarComEmailContato({ data: {
					email,
					password: form.password
				} });
				if (r.ok && "etapa" in r) {
					guardarEtapa(r.etapa_token ?? null);
					proxima = r.etapa;
					error = null;
				} else if (r.ok) error = (await supabase.auth.setSession({
					access_token: r.access_token,
					refresh_token: r.refresh_token
				})).error;
			}
			if (error) throw new Error(/invalid login credentials/i.test(error.message) ? "Usuário ou senha incorretos. Confira e tente de novo." : error.message);
			if (proxima) {
				setForm((f) => ({
					...f,
					password: ""
				}));
				setEtapa(proxima);
				return;
			}
			await abrirPainel();
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Erro ao autenticar");
		} finally {
			setLoading(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid min-h-dvh bg-paper lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "pi-stage relative hidden flex-col overflow-hidden p-10 text-white lg:flex",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AugLogo, {
					draw: true,
					className: "pointer-events-none absolute -right-[14%] -bottom-[16%] w-[92%] text-white opacity-[0.18]"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "relative flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, { inverse: true }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "leading-tight",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-poster text-[15px] font-semibold",
							children: "Artistas"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-white/80",
							children: "Augustus Produções"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "poster-title relative mt-auto text-[84px]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "aug-mask",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Artistas" })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "relative mt-3 max-w-[30ch] text-lg text-white/90",
					children: "A agenda de shows dos artistas da Augustus Produções, num lugar só."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative mt-7 [&_.tabular]:text-white/70",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, {
						version: true,
						className: "text-white/80 hover:text-white"
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "pt-safe flex flex-col px-5 py-4 sm:px-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "inline-flex h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " Início"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto grid w-full max-w-[400px] flex-1 content-center gap-4 py-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-2 lg:hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogoMark, {
								size: 84,
								draw: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "poster-title mt-4 text-[38px]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "aug-mask",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Artistas" })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-ink-soft",
								children: "Augustus Produções"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						ref: card,
						className: "panel relative grid gap-4 overflow-hidden p-6 sm:p-7",
						children: modo !== "entrar" && !etapa ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EsqueciSenha, {
							modo,
							loginInicial: form.login,
							trocar,
							aoEntrar: (proxima) => {
								if (proxima) {
									setModo("entrar");
									setEtapa(proxima);
								} else abrirPainel();
							}
						}) : etapa === "codigo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PassoCodigo, {
							aoEntrar: abrirPainel,
							aoVoltar: () => {
								guardarEtapa(null);
								setEtapa(null);
							}
						}) : etapa === "cadastrar" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-poster text-[22px] font-semibold",
								children: "Proteja sua conta"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-ink-soft",
								children: "As contas de administrador entram com a senha e com o código do Google Authenticator. Cadastre o seu celular agora: leva um minuto."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CadastroAutenticador, { aoFim: abrirPainel }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 text-sm font-medium text-violet underline-offset-4 hover:underline",
								onClick: () => {
									guardarEtapa(null);
									setEtapa(null);
								},
								children: "Voltar para entrar"
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-poster text-[22px] font-semibold",
								children: "Entrar"
							}),
							false,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "grid gap-4",
								onSubmit: handleEmailSubmit,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Usuário ou e-mail",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											autoCapitalize: "none",
											autoCorrect: "off",
											spellCheck: false,
											autoComplete: "username",
											required: true,
											value: form.login,
											onChange: (e) => setForm((f) => ({
												...f,
												login: e.target.value
											})),
											className: inputCls
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Senha",
										extra: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => trocar("pedir"),
											className: "text-sm font-medium text-violet underline-offset-4 hover:underline",
											children: "Esqueci a senha"
										}),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: showPassword ? "text" : "password",
												autoComplete: "current-password",
												required: true,
												minLength: 6,
												value: form.password,
												onChange: (e) => setForm((f) => ({
													...f,
													password: e.target.value
												})),
												className: `${inputCls} pr-12`
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowPassword((v) => !v),
												className: "absolute top-1/2 right-1 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-md text-ink-soft hover:bg-paper hover:text-ink",
												"aria-label": showPassword ? "Ocultar senha" : "Mostrar senha",
												children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: loading,
										className: "inline-flex h-12 w-full items-center justify-center rounded-[12px_3px_12px_12px] bg-primary text-[15px] font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[.98] disabled:opacity-60",
										children: loading ? "Entrando…" : "Entrar"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-center text-xs leading-relaxed text-ink-soft",
								children: [
									"Ao entrar você concorda com os ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/termos",
										className: "font-medium text-violet underline-offset-4 hover:underline",
										children: "Termos"
									}),
									" e a ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/privacidade",
										className: "font-medium text-violet underline-offset-4 hover:underline",
										children: "Política de Privacidade"
									}),
									"."
								]
							})
						] })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto pb-2 lg:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, { version: true })
				})
			]
		})]
	});
}
var inputCls = "h-12 w-full rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet px-3.5 text-base outline-none transition focus:border-violet focus:ring-4 focus:ring-violet/15";
function Field({ label, children, extra }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-1.5 flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				"aria-hidden": true,
				children: label
			}), extra]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "block",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: label
			}), children]
		})]
	});
}
var linkCls = "min-h-11 text-sm font-medium text-violet underline-offset-4 hover:underline disabled:opacity-60";
var btnCls = "inline-flex h-12 w-full items-center justify-center rounded-[12px_3px_12px_12px] bg-primary text-[15px] font-semibold text-primary-foreground transition hover:brightness-110 active:scale-[.98] disabled:opacity-60";
var outlineCls = "inline-flex h-12 w-full items-center justify-center rounded-[12px_3px_12px_12px] border-[1.5px] border-line bg-sheet text-[15px] font-semibold transition hover:border-ink-soft active:scale-[.98] disabled:opacity-60";
/**
* Esqueci a senha (padrão EFCsys), dois caminhos: com as duas etapas, o código do Google Authenticator (ou de reserva)
* e a senha nova; sem elas, o código de 6 números pelo WhatsApp da conta, conferido com a animação das caixas.
*/
function EsqueciSenha({ modo, loginInicial, trocar, aoEntrar }) {
	const [login, setLogin] = (0, import_react.useState)(loginInicial);
	const [aviso, setAviso] = (0, import_react.useState)("");
	const [codigo, setCodigo] = (0, import_react.useState)("");
	const [estado, setEstado] = (0, import_react.useState)("digitando");
	const [liberado, setLiberado] = (0, import_react.useState)(false);
	const [senha, setSenha] = (0, import_react.useState)({
		nova: "",
		repetir: ""
	});
	const [ocupado, setOcupado] = (0, import_react.useState)(false);
	const [erro, setErro] = (0, import_react.useState)("");
	const [reserva, setReserva] = (0, import_react.useState)(false);
	async function salvarAutenticador(e) {
		e.preventDefault();
		if (!reserva && codigo.length !== 6) return setErro("Digite os 6 números do Google Authenticator.");
		if (reserva && codigo.replace(/[^A-Z0-9]/gi, "").length !== 10) return setErro("O código de reserva tem 10 letras e números.");
		if (senha.nova.length < 8) return setErro("A senha precisa de pelo menos 8 caracteres.");
		if (senha.nova !== senha.repetir) return setErro("As duas senhas não são iguais. Digite de novo.");
		setOcupado(true);
		setErro("");
		try {
			await recuperarSenha.autenticador(login, codigo, senha.nova);
			aoEntrar(null);
		} catch (e2) {
			setErro(e2 instanceof Error ? e2.message : "Não foi possível salvar.");
			setCodigo("");
			setOcupado(false);
		}
	}
	function irAutenticador() {
		if (!login.trim()) return setErro("Digite o seu usuário ou e-mail.");
		setErro("");
		setCodigo("");
		trocar("autenticador");
	}
	async function pedir(e) {
		e?.preventDefault();
		if (!login.trim()) return setErro("Digite o seu usuário ou e-mail.");
		setOcupado(true);
		setErro("");
		try {
			setAviso(await recuperarSenha.pedir(login));
			setCodigo("");
			setEstado("digitando");
			setLiberado(false);
			if (modo === "pedir") await trocar("codigo");
			else toast.success("Pedimos um código novo.");
		} catch (e2) {
			setErro(e2 instanceof Error ? e2.message : "Não foi possível pedir o código.");
		} finally {
			setOcupado(false);
		}
	}
	async function digitar(v) {
		setCodigo(v);
		setErro("");
		if (estado === "erro") setEstado("digitando");
		if (v.length !== 6) return;
		setEstado("conferindo");
		try {
			await recuperarSenha.verificar(login, v);
			setEstado("ok");
		} catch (e2) {
			setEstado("erro");
			setErro(e2 instanceof Error ? e2.message : "Código errado.");
			setTimeout(() => setCodigo(""), 380);
		}
	}
	async function salvar(e) {
		e.preventDefault();
		if (senha.nova.length < 8) return setErro("A senha precisa de pelo menos 8 caracteres.");
		if (senha.nova !== senha.repetir) return setErro("As duas senhas não são iguais. Digite de novo.");
		setOcupado(true);
		setErro("");
		try {
			aoEntrar(await recuperarSenha.confirmar(login, codigo, senha.nova));
		} catch (e2) {
			setErro(e2 instanceof Error ? e2.message : "Não foi possível salvar.");
			setOcupado(false);
		}
	}
	if (modo === "pedir") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-4",
		onSubmit: pedir,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-poster text-[22px] font-semibold",
				children: "Criar ou recuperar a senha"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ink-soft",
				children: "Com as duas etapas ativas, use o código do Google Authenticator. Sem elas, mandamos um código de 6 números para o WhatsApp da conta."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-1.5 text-sm font-medium",
				children: ["Usuário ou e-mail", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "text",
					autoCapitalize: "none",
					autoCorrect: "off",
					spellCheck: false,
					autoComplete: "username",
					required: true,
					value: login,
					onChange: (e) => setLogin(e.target.value),
					className: inputCls,
					autoFocus: true
				})]
			}),
			erro && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm font-medium text-pink-ink",
				children: erro
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: ocupado,
				className: btnCls,
				onClick: irAutenticador,
				children: "Usar o Google Authenticator"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: ocupado,
				className: outlineCls,
				children: ocupado ? "Enviando…" : "Receber código pelo WhatsApp"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-center text-xs leading-relaxed text-ink-soft",
				children: "Sem duas etapas e sem WhatsApp na conta? Peça ao Administrador Master para redefinir a senha."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: linkCls,
				onClick: () => trocar("entrar"),
				children: "Voltar para entrar"
			})
		]
	});
	if (modo === "autenticador") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-4",
		onSubmit: salvarAutenticador,
		noValidate: true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-poster text-[22px] font-semibold",
				children: "Recuperar com o Authenticator"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ink-soft",
				children: reserva ? "Digite um dos códigos de reserva que você guardou. Cada um vale uma vez." : "Abra o Google Authenticator, digite o código da Artistas Augustus e crie a senha nova."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm font-medium",
					children: reserva ? "Código de reserva" : "Código do autenticador"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CampoCodigo, {
					id: "codigo-recuperar",
					reserva,
					valor: codigo,
					setValor: (v) => {
						setCodigo(v);
						setErro("");
					}
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-1.5 text-sm font-medium",
				children: ["Senha nova", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "password",
					autoComplete: "new-password",
					required: true,
					minLength: 8,
					value: senha.nova,
					onChange: (e) => setSenha((s) => ({
						...s,
						nova: e.target.value
					})),
					className: inputCls
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-1.5 text-sm font-medium",
				children: ["Repita a senha nova", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "password",
					autoComplete: "new-password",
					required: true,
					minLength: 8,
					value: senha.repetir,
					onChange: (e) => setSenha((s) => ({
						...s,
						repetir: e.target.value
					})),
					className: inputCls
				})]
			}),
			erro && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm font-medium text-pink-ink",
				children: erro
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				disabled: ocupado,
				className: btnCls,
				children: ocupado ? "Salvando…" : "Salvar e entrar"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: linkCls,
					onClick: () => {
						setReserva(!reserva);
						setCodigo("");
						setErro("");
					},
					children: reserva ? "Usar o código do autenticador" : "Perdeu o celular? Código de reserva"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: linkCls,
					onClick: () => trocar("pedir"),
					children: "Voltar"
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-poster text-[22px] font-semibold",
				children: liberado ? "Crie a senha nova" : "Digite o código"
			}),
			!liberado && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-ink-soft",
				children: [aviso || "Se a conta tiver WhatsApp cadastrado, o código chega em instantes.", " Ele vale 10 minutos."]
			}),
			!liberado && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "py-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodigoOtp, {
					valor: codigo,
					onChange: digitar,
					estado,
					onFimOk: () => setLiberado(true)
				})
			}),
			liberado && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "otp-libera grid gap-4",
				onSubmit: salvar,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1.5 text-sm font-medium",
						children: ["Senha nova", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							required: true,
							minLength: 8,
							value: senha.nova,
							onChange: (e) => setSenha((s) => ({
								...s,
								nova: e.target.value
							})),
							className: inputCls,
							autoFocus: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1.5 text-sm font-medium",
						children: ["Repita a senha nova", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							autoComplete: "new-password",
							required: true,
							minLength: 8,
							value: senha.repetir,
							onChange: (e) => setSenha((s) => ({
								...s,
								repetir: e.target.value
							})),
							className: inputCls
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: ocupado,
						className: btnCls,
						children: ocupado ? "Salvando…" : "Salvar e entrar"
					})
				]
			}),
			erro && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-center text-sm font-medium text-pink-ink",
				children: erro
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: linkCls,
					onClick: () => trocar("entrar"),
					children: "Voltar para entrar"
				}), !liberado && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: linkCls,
					disabled: ocupado,
					onClick: () => pedir(),
					children: "Reenviar código"
				})]
			})
		]
	});
}
export { LoginPage as component };
