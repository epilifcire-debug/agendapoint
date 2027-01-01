globalThis.__nitro_main__ = import.meta.url;
import { i as serve, r as NodeResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
import { a as toEventHandler, i as defineLazyEventHandler, n as HTTPError, r as defineHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
// #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
// node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
// #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"ec1-Y7bwq0lYHW2G5ECb1cw6Y4GbTCY\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 3777,
		"path": "../public/favicon.ico"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"4ba-vVMd5Ul9uLBxroJOcKfsFKxTmSw\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 1210,
		"path": "../public/favicon.png"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"2b3-/xzoSqjaOezPPovhP8BliEhLQ5Q\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 691,
		"path": "../public/favicon.svg"
	},
	"/google637b2f92ab331919.html": {
		"type": "text/html; charset=utf-8",
		"etag": "\"35-QtcyNqR1ldTiNd+xVH0frAk3TiI\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 53,
		"path": "../public/google637b2f92ab331919.html"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"464-0bhsViNaN0H3hbLw5ZSjstAR7Zs\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 1124,
		"path": "../public/manifest.webmanifest"
	},
	"/offline.html": {
		"type": "text/html; charset=utf-8",
		"etag": "\"9b6-gb6X0dFKua+iSJJXHlaopCbfV2I\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 2486,
		"path": "../public/offline.html"
	},
	"/sw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a21-aERtGu/Jql2uFUyS9vXXomFSgqQ\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 2593,
		"path": "../public/sw.js"
	},
	"/assets/DuasEtapas-DsdsRuez.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"238c-JfI1SGgfTe9nopF7zfbI7qqcUak\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 9100,
		"path": "../public/assets/DuasEtapas-DsdsRuez.js"
	},
	"/assets/EventDrawer-BJ_DdpI4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a60-Ck9qP9XhxKAzuPfCEpyCPbXBH6o\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 6752,
		"path": "../public/assets/EventDrawer-BJ_DdpI4.js"
	},
	"/assets/LegalPage-mqoSUNOV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a6c-LiS1RK7dl/1XrRr64T0+fbuZQQQ\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 2668,
		"path": "../public/assets/LegalPage-mqoSUNOV.js"
	},
	"/assets/ManagedArtistPublicPage-Dzik12wR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3592-P6DVpQmL0JNrAcKq1Qc9i/NTY+s\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 13714,
		"path": "../public/assets/ManagedArtistPublicPage-Dzik12wR.js"
	},
	"/assets/a._handle-D0-z9kR3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1830-PD4P4+oPAsnoAska9czBIMmidJw\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 6192,
		"path": "../public/assets/a._handle-D0-z9kR3.js"
	},
	"/assets/admin.functions-CKKvh46z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"242b-38ei4Iile1LbMYilnyMLeytHHVc\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 9259,
		"path": "../public/assets/admin.functions-CKKvh46z.js"
	},
	"/assets/adminAccounts.functions-DwY2IKoX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"39b-t1hedj01laD+8SH9XD6tGvjjYv0\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 923,
		"path": "../public/assets/adminAccounts.functions-DwY2IKoX.js"
	},
	"/assets/agenda-apuu0z6r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4508-h2P4JqXd1t19Ymscb7svaBSrKPk\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 17672,
		"path": "../public/assets/agenda-apuu0z6r.js"
	},
	"/assets/agenda.compartilhada._token-DADCLiDe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"88d-kzBZzI5Auar+mpunhXIPjCpt+G0\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 2189,
		"path": "../public/assets/agenda.compartilhada._token-DADCLiDe.js"
	},
	"/assets/agenda.compartilhada._token-DMyjD3aZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"af-7x1g7nuMYfwswyuCC0FVFbrc0vk\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 175,
		"path": "../public/assets/agenda.compartilhada._token-DMyjD3aZ.js"
	},
	"/assets/agenda.compartilhada._token-VjvJe-1W.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7a-kc47CKHLdhp5dq2/omyc1r8dlmQ\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 122,
		"path": "../public/assets/agenda.compartilhada._token-VjvJe-1W.js"
	},
	"/assets/arrow-left-UGv_4Q1T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-+hSw3VkiikdJu6c3vC6p5+0R5Ho\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 154,
		"path": "../public/assets/arrow-left-UGv_4Q1T.js"
	},
	"/assets/artistas-Ccg5lnvb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7468-hM99kiD21dyMzR5pqLYlIy623Kk\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 29800,
		"path": "../public/assets/artistas-Ccg5lnvb.js"
	},
	"/assets/artistas._slug-qzCTKsjS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17b-IA/QN7Jh/p+Mp1mHI0ONScFciso\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 379,
		"path": "../public/assets/artistas._slug-qzCTKsjS.js"
	},
	"/assets/artistas._slug.eventos._eventSlug-BcpgiobA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3-KRE745gk76vM/Uip4jimWsG8eEM\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 227,
		"path": "../public/assets/artistas._slug.eventos._eventSlug-BcpgiobA.js"
	},
	"/assets/augustus-selo-D_yfT2DH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a-ZIMFruca7dP1brS80wQ7D+A7zW4\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 58,
		"path": "../public/assets/augustus-selo-D_yfT2DH.js"
	},
	"/assets/augustus-selo-wFJfZ5TI.png": {
		"type": "image/png",
		"etag": "\"3d5c-mn7LbjcusDeEBhaGM/7TiK9N85I\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 15708,
		"path": "../public/assets/augustus-selo-wFJfZ5TI.png"
	},
	"/assets/button-B3EYA1k6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11a5-DOdgi8nVuYt6PvywQDjEDU0zPTA\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 4517,
		"path": "../public/assets/button-B3EYA1k6.js"
	},
	"/assets/calendar-days-CYeF9yNb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-k8fyiyK2PxmXqHr8ExP30JSo6ks\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 483,
		"path": "../public/assets/calendar-days-CYeF9yNb.js"
	},
	"/assets/copy-DhCWeguC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e1-CZEMZUAooijr6jLMxaMBEfC56Wc\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 225,
		"path": "../public/assets/copy-DhCWeguC.js"
	},
	"/assets/dashboard-B0UJDC8f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f79-xNl+E+tbs+D8gKAGJ8CCeIDZtH8\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 3961,
		"path": "../public/assets/dashboard-B0UJDC8f.js"
	},
	"/assets/definir-senha-BQhBC_VQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c7-5e0Wns7iqkC5JpNvfks8aNMS4g0\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 2503,
		"path": "../public/assets/definir-senha-BQhBC_VQ.js"
	},
	"/assets/dist-C6YMaf7y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"88a4-PzvAfYaEeRp+7NcECweKZzo3rK8\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 34980,
		"path": "../public/assets/dist-C6YMaf7y.js"
	},
	"/assets/external-link-DFJe0oym.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-xqpJ2p3ivMy55TWCuNFjwgvUFLA\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 240,
		"path": "../public/assets/external-link-DFJe0oym.js"
	},
	"/assets/eye-C-1vMlI8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26e-wWbykRveaDktX9+ipn2D/pApd5c\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 622,
		"path": "../public/assets/eye-C-1vMlI8.js"
	},
	"/assets/googleCalendar.functions-CSwjKDuC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"475-iOtEseLWRZt2Ix6EYGUHvqhn2q0\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 1141,
		"path": "../public/assets/googleCalendar.functions-CSwjKDuC.js"
	},
	"/assets/googleConnectClient-CMVJMeF2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c4-RSTU0zEsc8kVlWefeFTgFqeR8pE\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 1476,
		"path": "../public/assets/googleConnectClient-CMVJMeF2.js"
	},
	"/assets/index-BmwgxC65.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6e709-i616thkeBEhrvScoh7esdIzStDQ\"",
		"mtime": "2027-01-01T10:45:49.820Z",
		"size": 452361,
		"path": "../public/assets/index-BmwgxC65.js"
	},
	"/assets/login-ClUAQC5X.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43c6-97Gy/3JQV6Z5xg1gZr9lOeJRo28\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 17350,
		"path": "../public/assets/login-ClUAQC5X.js"
	},
	"/assets/managedArtists.functions-RnQTxmo8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6fd-e/F73oobZm20Oq5lrEKdPZoidqk\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 1789,
		"path": "../public/assets/managedArtists.functions-RnQTxmo8.js"
	},
	"/assets/map-pin-DVBq8oNO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-WIgxOerb4Vv2lMU2Eu8j4KQIsIo\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 248,
		"path": "../public/assets/map-pin-DVBq8oNO.js"
	},
	"/assets/onest-cyrillic-ext-wght-normal-DOFToQv1.woff2": {
		"type": "font/woff2",
		"etag": "\"292c-KmUJncgkDfFvZCww8XGjvd9k9gI\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 10540,
		"path": "../public/assets/onest-cyrillic-ext-wght-normal-DOFToQv1.woff2"
	},
	"/assets/onest-cyrillic-wght-normal-DayYxulF.woff2": {
		"type": "font/woff2",
		"etag": "\"3df4-C0v6oULZA4fnuExBAWIRgfimWyM\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 15860,
		"path": "../public/assets/onest-cyrillic-wght-normal-DayYxulF.woff2"
	},
	"/assets/onest-latin-ext-wght-normal-QAhDxQuo.woff2": {
		"type": "font/woff2",
		"etag": "\"6f24-TXbcMkMqyz++bejbznZ1snFiO2E\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 28452,
		"path": "../public/assets/onest-latin-ext-wght-normal-QAhDxQuo.woff2"
	},
	"/assets/onest-latin-wght-normal-Dun_Rd-l.woff2": {
		"type": "font/woff2",
		"etag": "\"83e0-RKyma+n9c3yx8O0TX+PahelmG7A\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 33760,
		"path": "../public/assets/onest-latin-wght-normal-Dun_Rd-l.woff2"
	},
	"/assets/onest-math-wght-normal-Bl4ZGkZl.woff2": {
		"type": "font/woff2",
		"etag": "\"6388-CiUn14EjN39GNgKN0RDvYF6QBEY\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 25480,
		"path": "../public/assets/onest-math-wght-normal-Bl4ZGkZl.woff2"
	},
	"/assets/onest-symbols-wght-normal-DxQzqQfC.woff2": {
		"type": "font/woff2",
		"etag": "\"46f8-gTSBkJ2r8GBlWD52q1yiKbhu7sE\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 18168,
		"path": "../public/assets/onest-symbols-wght-normal-DxQzqQfC.woff2"
	},
	"/assets/onest-vietnamese-wght-normal-BBxOatbv.woff2": {
		"type": "font/woff2",
		"etag": "\"3070-2w6PC2nsWI2OyXFv7stgFPgCOvw\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 12400,
		"path": "../public/assets/onest-vietnamese-wght-normal-BBxOatbv.woff2"
	},
	"/assets/privacidade-ZY-WFV2q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2cbf-Nu0IedZ/P2CQd1rmL99S/yVWLEY\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 11455,
		"path": "../public/assets/privacidade-ZY-WFV2q.js"
	},
	"/assets/profile-CoPGfmLO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3bf8-WlmBsQ/e0uQg4zd0HJiBNt1qtjo\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 15352,
		"path": "../public/assets/profile-CoPGfmLO.js"
	},
	"/assets/profile.functions-jVo9yvxz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-SSs6rn+JtTQFalAZTZtHyluiu3k\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 436,
		"path": "../public/assets/profile.functions-jVo9yvxz.js"
	},
	"/assets/return-BQvwn0bX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5a4-uw1NxrUjsKxPx+tdQZxn008xgIA\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 1444,
		"path": "../public/assets/return-BQvwn0bX.js"
	},
	"/assets/route-DNx8YnCx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"177a-/S7WZds8niSznSFyIz1gSXFe2IQ\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 6010,
		"path": "../public/assets/route-DNx8YnCx.js"
	},
	"/assets/routes-D77K8ESf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1713-caFR6rSDVGg8coFh1+SAobgTl2w\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 5907,
		"path": "../public/assets/routes-D77K8ESf.js"
	},
	"/assets/search-BP3gcY7Z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-tTBl0RppIQ3qf03nlKRD4HYphG8\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 163,
		"path": "../public/assets/search-BP3gcY7Z.js"
	},
	"/assets/settings-Bd4DBKR5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17ca-4YayvwjhJmC7Th1MgTUatY/iKPc\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 6090,
		"path": "../public/assets/settings-Bd4DBKR5.js"
	},
	"/assets/share-2-C4588GBb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-M+/Q4XznkpazKCAITzZmX2F3Lqg\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 346,
		"path": "../public/assets/share-2-C4588GBb.js"
	},
	"/assets/share-Iof-nyvy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ec-CtilsOtcMbddln3BTY/vzFWaH34\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 1004,
		"path": "../public/assets/share-Iof-nyvy.js"
	},
	"/assets/shield-check-B2AXk3p_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"135-met0AoBPYeBZKyUXGUWaUUjjDoE\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 309,
		"path": "../public/assets/shield-check-B2AXk3p_.js"
	},
	"/assets/styles-BBqk0JAz.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1cb2e-ZgV03MsJ/fKGuyCpNNLhdBkGhu0\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 117550,
		"path": "../public/assets/styles-BBqk0JAz.css"
	},
	"/assets/termos-Br4-6eiW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25cc-Fgm9dgUrvYFat1WDPePEWwv1K4o\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 9676,
		"path": "../public/assets/termos-Br4-6eiW.js"
	},
	"/assets/text-0OzJSj6e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e2-Mu7i21y0Job9Cz91geViqRQGJ2w\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 738,
		"path": "../public/assets/text-0OzJSj6e.js"
	},
	"/assets/trash-2-BFzbadj9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-BOsq/8B7++pV0OrFC3M4oDlGtzc\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 317,
		"path": "../public/assets/trash-2-BFzbadj9.js"
	},
	"/assets/trocar-senha-DZcBWDBR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bf1-EgXRFGvsL6FY5V+7dvJ61JIpsX4\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 3057,
		"path": "../public/assets/trocar-senha-DZcBWDBR.js"
	},
	"/assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2": {
		"type": "font/woff2",
		"etag": "\"7ac0-9LiqY1GF2o4JScYCSvUolRHClvA\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 31424,
		"path": "../public/assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2"
	},
	"/assets/unbounded-latin-ext-wght-normal-D6H-S6MW.woff2": {
		"type": "font/woff2",
		"etag": "\"1ce4c-JGXFBGiALxvhOG5jZdAbXSWjddM\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 118348,
		"path": "../public/assets/unbounded-latin-ext-wght-normal-D6H-S6MW.woff2"
	},
	"/assets/unbounded-latin-wght-normal-D5afBTBx.woff2": {
		"type": "font/woff2",
		"etag": "\"c6d8-GSQiH4uCF1ROz3cA4vWFlwlyPoI\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 50904,
		"path": "../public/assets/unbounded-latin-wght-normal-D5afBTBx.woff2"
	},
	"/assets/unbounded-vietnamese-wght-normal-rat7GD3o.woff2": {
		"type": "font/woff2",
		"etag": "\"363c-7u9P9qwiJqlmPC4iOfGK6eKJLtA\"",
		"mtime": "2027-01-01T10:45:49.825Z",
		"size": 13884,
		"path": "../public/assets/unbounded-vietnamese-wght-normal-rat7GD3o.woff2"
	},
	"/assets/useMutation-Cgv8Oh9e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8a6-QMb4adPFoAN5yDxkdTByOs9sETw\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 2214,
		"path": "../public/assets/useMutation-Cgv8Oh9e.js"
	},
	"/assets/useServerFn-BANfQ3Vj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14d-AxMhn/clYaYjiMz4OItoezEsIPM\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 333,
		"path": "../public/assets/useServerFn-BANfQ3Vj.js"
	},
	"/assets/usuarios-C3diU1WL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4020-141Afkrlpf+Luh/8zIMSMUi24vk\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 16416,
		"path": "../public/assets/usuarios-C3diU1WL.js"
	},
	"/assets/x-k3tlyBlL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8f-k9YBBKoryOQ8NxEYdktdZTI/L58\"",
		"mtime": "2027-01-01T10:45:49.824Z",
		"size": 143,
		"path": "../public/assets/x-k3tlyBlL.js"
	},
	"/icons/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"1ef3-2DY9C0DGBhBppiF1FoaEmrCV1J0\"",
		"mtime": "2027-01-01T10:45:51.801Z",
		"size": 7923,
		"path": "../public/icons/apple-touch-icon.png"
	},
	"/icons/icon-192.png": {
		"type": "image/png",
		"etag": "\"3f88-V6PtPXTK+CrefSLnIyBhvLLeaL4\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 16264,
		"path": "../public/icons/icon-192.png"
	},
	"/icons/icon-512.png": {
		"type": "image/png",
		"etag": "\"c28e-W5qdfCoVzDDgHWiqFsJGqc2nM5A\"",
		"mtime": "2027-01-01T10:45:51.802Z",
		"size": 49806,
		"path": "../public/icons/icon-512.png"
	},
	"/icons/maskable-512.png": {
		"type": "image/png",
		"etag": "\"51a5-dDRNu3baXdINvB3UUqt1ssylNjI\"",
		"mtime": "2027-01-01T10:45:51.801Z",
		"size": 20901,
		"path": "../public/icons/maskable-512.png"
	}
};
// #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
// #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
// node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
// #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_V5F2K5 = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_V5F2K5
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
// node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
// #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
// #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
// node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
// node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
// #nitro/virtual/tracing
var tracingSrvxPlugins = [];
// node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
export { node_server_default as default };
