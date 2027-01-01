import { i as __toESM } from "../_runtime.mjs";
import { v as require_jsx_runtime, y as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as completeGoogleCalendarConnect } from "./googleCalendar.functions-DnI5DOg6.mjs";
import { t as GOOGLE_CONNECT_MESSAGE } from "./googleConnectClient-BaprR_dO.mjs";
// node_modules/.nitro/vite/services/ssr/assets/return-CEM12rUt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CONNECTOR_ID = "google_calendar";
function OAuthReturn() {
	const [message, setMessage] = (0, import_react.useState)("Finalizando conexão…");
	(0, import_react.useEffect)(() => {
		const params = new URLSearchParams(window.location.search);
		const notify = (type, error) => {
			const payload = {
				type: GOOGLE_CONNECT_MESSAGE[type],
				connectorId: CONNECTOR_ID,
				error
			};
			if (window.opener) {
				window.opener.postMessage(payload, window.location.origin);
				window.close();
			} else window.setTimeout(() => window.location.replace("/settings"), 1200);
		};
		const oauthError = params.get("error");
		if (oauthError) {
			const msg = oauthError === "access_denied" ? "Autorização cancelada." : `Google: ${oauthError}`;
			setMessage(msg);
			notify("failed", msg);
			return;
		}
		const code = params.get("code");
		const state = params.get("state");
		if (!code || !state) {
			setMessage("Resposta do Google incompleta.");
			notify("failed", "Resposta do Google incompleta.");
			return;
		}
		completeGoogleCalendarConnect({ data: {
			code,
			state
		} }).then(() => {
			setMessage("Google Calendar conectado. Você já pode fechar esta janela.");
			notify("complete");
		}).catch((e) => {
			const msg = e instanceof Error ? e.message : "Não foi possível concluir a conexão.";
			setMessage(msg);
			notify("failed", msg);
		});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-dvh place-items-center bg-background p-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex max-w-sm flex-col items-center gap-4 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "h-10 w-10 animate-spin rounded-full border-2 border-primary/25 border-t-primary",
				"aria-hidden": true
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-ink-soft",
				role: "status",
				children: message
			})]
		})
	});
}
export { OAuthReturn as component };
