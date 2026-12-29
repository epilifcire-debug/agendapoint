import { a as TSS_SERVER_FUNCTION } from "./server-Dd7dKswn.mjs";
// node_modules/.nitro/vite/services/ssr/assets/createServerRpc-c6-NZtM7.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
export { createServerRpc as t };
