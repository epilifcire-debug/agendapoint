import { _ as ErrorScreen } from "./router-TNJ1Fi2w.mjs";
import { v as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/agenda.compartilhada._token-bkNbgTE3.js
var import_jsx_runtime = require_jsx_runtime();
var SplitErrorComponent = ({ error }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorScreen, {
	kind: "error",
	detail: error instanceof Error ? error.message : String(error)
});
export { SplitErrorComponent as errorComponent };
