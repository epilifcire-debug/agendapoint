import { a as TSS_SERVER_FUNCTION } from "./server-lxzj7-kr.mjs";
// node_modules/.nitro/vite/services/ssr/assets/createServerRpc-CjjEer7t.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
export { createServerRpc as t };
