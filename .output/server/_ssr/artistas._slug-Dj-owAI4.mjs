import { C as useMatch, g as Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as ManagedArtistPublicPage } from "./ManagedArtistPublicPage-DYzYKrYD.mjs";
import { s as Route$3 } from "./router-B6Z1u57w.mjs";
import { v as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
// node_modules/.nitro/vite/services/ssr/assets/artistas._slug-Dj-owAI4.js
var import_jsx_runtime = require_jsx_runtime();
function ArtistRoute() {
	const data = Route$3.useLoaderData();
	const eventMatch = useMatch({
		from: "/artistas/$slug/eventos/$eventSlug",
		shouldThrow: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [!eventMatch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ManagedArtistPublicPage, {
		artist: data.artist,
		events: data.events,
		media: data.media
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})] });
}
export { ArtistRoute as component };
