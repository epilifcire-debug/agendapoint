import { n as ManagedEventPublicPage } from "./ManagedArtistPublicPage-Bk0apj6S.mjs";
import { n as Route } from "./router-TNJ1Fi2w.mjs";
import { v as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/artistas._slug.eventos._eventSlug-D5uI_Rmq.js
var import_jsx_runtime = require_jsx_runtime();
function EventRoute() {
	const data = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ManagedEventPublicPage, {
		artist: data.artist,
		event: data.event
	});
}
export { EventRoute as component };
