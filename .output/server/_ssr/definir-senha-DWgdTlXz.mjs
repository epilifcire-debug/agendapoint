import { i as __toESM } from "../_runtime.mjs";
import { S as useNavigate, x as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as supabase } from "./client-7in-cq8e.mjs";
import { t as Button } from "./button-C8kHopjg.mjs";
import { g as BrandMark } from "./router-rbLy9QLO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/definir-senha-DWgdTlXz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SetPasswordPage() {
	const navigate = useNavigate();
	const [ready, setReady] = (0, import_react.useState)(false);
	const [valid, setValid] = (0, import_react.useState)(false);
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let mounted = true;
		supabase.auth.getSession().then(({ data }) => {
			if (mounted) {
				setValid(Boolean(data.session));
				setReady(true);
			}
		});
		const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
			if (mounted && session) {
				setValid(true);
				setReady(true);
			}
		});
		return () => {
			mounted = false;
			listener.subscription.unsubscribe();
		};
	}, []);
	async function submit(event) {
		event.preventDefault();
		if (password.length < 8) {
			setError("A senha deve ter pelo menos 8 caracteres.");
			return;
		}
		if (password !== confirm) {
			setError("As senhas não coincidem.");
			return;
		}
		setSaving(true);
		setError("");
		const { error: updateError } = await supabase.auth.updateUser({ password });
		setSaving(false);
		if (updateError) {
			setError("Não foi possível definir a senha. Solicite um novo convite ao Master.");
			return;
		}
		navigate({
			to: "/dashboard",
			replace: true
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-dvh items-center justify-center bg-background px-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMark, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "page-title mt-2",
					children: "Definir senha"
				}) }),
				!ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-ink-soft",
					children: "Validando convite…"
				}) : !valid ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-ink-soft",
					children: ["Este convite expirou ou não é válido. Solicite um novo convite ao Master. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "text-violet underline",
						children: "Voltar para entrar"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium text-foreground",
							children: ["Nova senha", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								autoComplete: "new-password",
								value: password,
								onChange: (e) => setPassword(e.target.value),
								required: true,
								minLength: 8,
								className: "mt-2 h-11 w-full rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium text-foreground",
							children: ["Confirmar senha", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								autoComplete: "new-password",
								value: confirm,
								onChange: (e) => setConfirm(e.target.value),
								required: true,
								minLength: 8,
								className: "mt-2 h-11 w-full rounded-md border border-line bg-sheet px-3 text-base outline-none focus:border-violet focus:ring-3 focus:ring-violet/20"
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
							children: saving ? "Salvando…" : "Salvar senha"
						})
					]
				})
			]
		})
	});
}
export { SetPasswordPage as component };
