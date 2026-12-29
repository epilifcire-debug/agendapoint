import { i as __toESM } from "../_runtime.mjs";
import { S as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as useServerFn } from "./useServerFn-C4MBUhiH.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { E as EyeOff, T as Eye } from "../_libs/lucide-react.mjs";
import { i as supabase } from "./client-7in-cq8e.mjs";
import { t as Button } from "./button-C8kHopjg.mjs";
import { _ as EfcsysSignature, g as BrandMark, l as Route$11 } from "./router-rbLy9QLO.mjs";
import { t as changeOwnPassword } from "./adminAccounts.functions-COoLNO6t.mjs";
// node_modules/.nitro/vite/services/ssr/assets/trocar-senha-CQWC2KCT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Primeiro acesso: quem entrou com a senha provisória cria a própria senha. */
var field = "h-11 w-full rounded-md border border-line bg-sheet px-3 pr-11 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20";
function ChangePasswordPage() {
	const navigate = useNavigate();
	const { user } = Route$11.useRouteContext();
	const changeFn = useServerFn(changeOwnPassword);
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [show, setShow] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const name = String(user.user_metadata?.full_name ?? "").split(" ")[0];
	(0, import_react.useEffect)(() => {
		window.__augSplashFim?.();
	}, []);
	async function submit(event) {
		event.preventDefault();
		if (password.length < 8) return setError("A senha precisa de pelo menos 8 caracteres.");
		if (password !== confirm) return setError("As duas senhas não são iguais. Digite de novo.");
		setSaving(true);
		setError("");
		try {
			await changeFn({ data: { password } });
			await supabase.auth.refreshSession();
			navigate({
				to: "/dashboard",
				replace: true
			});
		} catch (e) {
			setError(e instanceof Error && !e.message.startsWith("[") ? e.message : "Não foi possível salvar. Tente de novo.");
		} finally {
			setSaving(false);
		}
	}
	async function signOut() {
		await supabase.auth.signOut();
		navigate({
			to: "/login",
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-dvh flex-col items-center justify-center gap-8 bg-paper px-5 py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "page-title mt-8",
					children: "Crie sua senha"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-ink-soft",
					children: [name ? `${name}, você` : "Você", " entrou com a senha provisória. Escolha uma senha só sua para continuar."]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "mt-6 grid gap-4",
					noValidate: true,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: [
								"Nova senha",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: show ? "text" : "password",
										autoComplete: "new-password",
										autoFocus: true,
										value: password,
										onChange: (e) => {
											setPassword(e.target.value);
											setError("");
										},
										className: field
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setShow((v) => !v),
										"aria-label": show ? "Esconder senha" : "Mostrar senha",
										className: "absolute top-1/2 right-1 grid h-9 w-9 -translate-y-1/2 place-items-center rounded text-ink-soft hover:text-ink",
										children: show ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-normal text-ink-soft",
									children: "Pelo menos 8 caracteres."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-2 text-sm font-medium",
							children: ["Confirme a nova senha", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: show ? "text" : "password",
								autoComplete: "new-password",
								value: confirm,
								onChange: (e) => {
									setConfirm(e.target.value);
									setError("");
								},
								className: field
							})]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-sm text-pink-ink",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							size: "lg",
							disabled: saving,
							className: "w-full",
							children: saving ? "Salvando…" : "Salvar e entrar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: signOut,
							className: "text-sm text-ink-soft underline-offset-4 hover:text-ink hover:underline",
							children: "Sair"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EfcsysSignature, { version: true })]
	});
}
export { ChangePasswordPage as component };
