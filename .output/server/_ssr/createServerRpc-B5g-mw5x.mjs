import { a as TSS_SERVER_FUNCTION } from "./server-CP_qofEa.mjs";
// node_modules/.nitro/vite/services/ssr/assets/createServerRpc-B5g-mw5x.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
export { createServerRpc as t };
