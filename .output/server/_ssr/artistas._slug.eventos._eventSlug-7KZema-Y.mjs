import { n as ManagedEventPublicPage } from "./ManagedArtistPublicPage-BxMwKGXD.mjs";
import { n as Route } from "./router-rbLy9QLO.mjs";
import { v as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/artistas._slug.eventos._eventSlug-7KZema-Y.js
var import_jsx_runtime = require_jsx_runtime();
function EventRoute() {
	const data = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ManagedEventPublicPage, {
		artist: data.artist,
		event: data.event
	});
}
export { EventRoute as component };
