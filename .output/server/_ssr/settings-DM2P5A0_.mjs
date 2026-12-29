import { i as __toESM } from "../_runtime.mjs";
import { b as getRouteApi, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as getMyProfile } from "./profile.functions-Daj1AC5Z.mjs";
import { t as amIAdmin } from "./admin.functions-CmSTuvPh.mjs";
import { a as startGoogleCalendarConnect, n as disconnectGoogleCalendar, r as isGoogleCalendarConnected } from "./googleCalendar.functions-CgiwT_7_.mjs";
import { n as connectAppUser } from "./googleConnectClient-BaprR_dO.mjs";
import { D as PageHeader, h as setContato, m as getContato, v as InstallAppButton } from "./router-AhJZP8eO.mjs";
import { t as Button } from "./button-Ba4T6Zfg.mjs";
import { s as updateOwnWhatsapp } from "./adminAccounts.functions-v8GK6omu.mjs";
import { t as maskPhone } from "./text-BdTN0GvO.mjs";
import { i as supabase } from "./client-DB0AgEHu.mjs";
// node_modules/.nitro/vite/services/ssr/assets/settings-DM2P5A0_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SettingsPage() {
	const qc = useQueryClient();
	const profileFn = useServerFn(getMyProfile);
	const connectedFn = useServerFn(isGoogleCalendarConnected);
	const startFn = useServerFn(startGoogleCalendarConnect);
	const disconnectFn = useServerFn(disconnectGoogleCalendar);
	useQuery({
		queryKey: ["profile"],
		queryFn: () => profileFn()
	});
	const connected = useQuery({
		queryKey: ["gcal-connected"],
		queryFn: () => connectedFn(),
		enabled: false
	});
	const adminFn = useServerFn(amIAdmin);
	const admin = useQuery({
		queryKey: ["am-i-admin"],
		queryFn: () => adminFn()
	});
	admin.data?.isAdmin;
	const isMaster = admin.data?.isMaster === true;
	const [calendarConsent, setCalendarConsent] = (0, import_react.useState)(false);
	useMutation({
		mutationFn: async (openMode = "popup") => {
			if (!calendarConsent) throw new Error("Confirme a leitura do aviso antes de continuar.");
			const action = connected.data?.connected ? "reauthorize" : "connect";
			const result = await connectAppUser({
				connectorId: "google_calendar",
				openMode,
				start: (targetOrigin) => startFn({ data: {
					targetOrigin,
					action,
					consent: true
				} }),
				verify: async () => (await connectedFn()).connected
			});
			if (!result.success) throw new Error(result.error ?? "Falha na conexão");
		},
		onSuccess: () => {
			toast.success("Google Calendar conectado!");
			setCalendarConsent(false);
			qc.invalidateQueries({ queryKey: ["gcal-connected"] });
		},
		onError: (e) => toast.error(e.message)
	});
	useMutation({
		mutationFn: () => disconnectFn(),
		onSuccess: () => {
			toast.success("Desconectado.");
			qc.invalidateQueries({ queryKey: ["gcal-connected"] });
		},
		onError: (e) => toast.error(`Não foi possível revogar a conexão: ${e.message}`)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, { title: "Configurações" }),
		false,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "panel max-w-3xl divide-y divide-line",
			children: [
				false,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WhatsappRecuperacao, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3 px-5 py-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-[220px] flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-medium",
							children: "Instalar no celular"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-ink-soft",
							children: "Abre a agenda como app, sem precisar do navegador. Se o botão não aparecer, use “Adicionar à tela inicial” no menu do navegador."
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallAppButton, { label: "Instalar app" })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-5 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-medium",
						children: "Versão do app"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-ink-soft",
						children: "Se mudar depois de uma atualização, o app já está na versão nova."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "tabular rounded-md border border-line px-2.5 py-1 text-sm font-medium",
						children: ["v", "3.3.0"]
					})]
				})
			]
		}),
		isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContatoApp, {}),
		isMaster && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel mt-8 flex max-w-3xl items-center justify-between gap-3 px-5 py-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-medium",
				children: "Usuários"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ink-soft",
				children: "Crie, bloqueie ou exclua contas de Produtor e Augustus."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/usuarios",
					children: "Abrir Usuários"
				})
			})]
		})
	] });
}
var rotaLogada = getRouteApi("/_authenticated");
/** WhatsApp da conta: é por ele que chega o código de "Esqueci a senha" (contas sem duas etapas). */
function WhatsappRecuperacao() {
	const saveFn = useServerFn(updateOwnWhatsapp);
	const { user } = rotaLogada.useRouteContext();
	const [valor, setValor] = (0, import_react.useState)(() => maskPhone(String(user.user_metadata?.whatsapp ?? "")));
	const salvar = useMutation({
		mutationFn: () => saveFn({ data: { whatsapp: valor } }),
		onSuccess: async (r) => {
			await supabase.auth.refreshSession();
			toast.success(r.whatsapp ? "WhatsApp salvo. O código de recuperar a senha chega nele." : "WhatsApp removido.");
		},
		onError: (e) => toast.error(e.message.startsWith("[") ? "Confira o número e tente de novo." : e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid gap-3 px-5 py-5",
		onSubmit: (e) => {
			e.preventDefault();
			salvar.mutate();
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-medium",
			children: "WhatsApp para recuperar a senha"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-ink-soft",
			children: "Se esquecer a senha, o código de 6 números chega neste número. Com as duas etapas ativas, você recupera pelo Google Authenticator. O número não aparece em nenhuma página pública."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "min-w-[200px] flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: "WhatsApp"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					inputMode: "tel",
					autoComplete: "tel",
					placeholder: "(00)00000-0000",
					value: valor,
					onChange: (e) => setValor(maskPhone(e.target.value)),
					className: "h-11 w-full rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				variant: "outline",
				disabled: salvar.isPending,
				children: salvar.isPending ? "Salvando…" : "Salvar"
			})]
		})]
	});
}
/** Só o Master: e-mail de contato que aparece no início, nos Termos e na Privacidade. */
function ContatoApp() {
	const getFn = useServerFn(getContato);
	const setFn = useServerFn(setContato);
	const atual = useQuery({
		queryKey: ["contato-app"],
		queryFn: () => getFn()
	});
	const [valor, setValor] = (0, import_react.useState)(null);
	const mostrado = valor ?? atual.data?.email ?? "";
	const salvar = useMutation({
		mutationFn: () => setFn({ data: { email: mostrado } }),
		onSuccess: (r) => {
			setValor(null);
			atual.refetch();
			toast.success(r.email ? "E-mail de contato salvo." : "Contato removido das páginas públicas.");
		},
		onError: (e) => toast.error(e.message.startsWith("[") ? "Confira o e-mail e tente de novo." : e.message)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "panel mt-8 grid max-w-3xl gap-3 px-5 py-5",
		onSubmit: (e) => {
			e.preventDefault();
			salvar.mutate();
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-medium",
			children: "E-mail de contato do app"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-ink-soft",
			children: "Aparece no rodapé do início e nos Termos e na Privacidade, para pedidos e dúvidas. Deixe vazio para tirar o contato do rodapé."
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "min-w-[220px] flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: "E-mail de contato"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "email",
					autoComplete: "email",
					placeholder: "contato@empresa.com",
					value: mostrado,
					disabled: atual.isLoading,
					onChange: (e) => setValor(e.target.value),
					className: "h-11 w-full rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "submit",
				variant: "outline",
				disabled: salvar.isPending || atual.isLoading,
				children: salvar.isPending ? "Salvando…" : "Salvar"
			})]
		})]
	});
}
export { SettingsPage as component };
