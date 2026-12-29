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
		"mtime": "2026-12-29T06:10:14.970Z",
		"size": 3777,
		"path": "../public/favicon.ico"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"4ba-vVMd5Ul9uLBxroJOcKfsFKxTmSw\"",
		"mtime": "2026-12-29T06:10:14.970Z",
		"size": 1210,
		"path": "../public/favicon.png"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"2b3-/xzoSqjaOezPPovhP8BliEhLQ5Q\"",
		"mtime": "2026-12-29T06:10:14.970Z",
		"size": 691,
		"path": "../public/favicon.svg"
	},
	"/google637b2f92ab331919.html": {
		"type": "text/html; charset=utf-8",
		"etag": "\"35-QtcyNqR1ldTiNd+xVH0frAk3TiI\"",
		"mtime": "2026-12-29T06:10:14.970Z",
		"size": 53,
		"path": "../public/google637b2f92ab331919.html"
	},
	"/manifest.webmanifest": {
		"type": "application/manifest+json",
		"etag": "\"464-0bhsViNaN0H3hbLw5ZSjstAR7Zs\"",
		"mtime": "2026-12-29T06:10:14.970Z",
		"size": 1124,
		"path": "../public/manifest.webmanifest"
	},
	"/offline.html": {
		"type": "text/html; charset=utf-8",
		"etag": "\"9b6-gb6X0dFKua+iSJJXHlaopCbfV2I\"",
		"mtime": "2026-12-29T06:10:14.970Z",
		"size": 2486,
		"path": "../public/offline.html"
	},
	"/sw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a21-B4uV8IdGoNy3qVchQxgyG+vUiQY\"",
		"mtime": "2026-12-29T06:10:14.970Z",
		"size": 2593,
		"path": "../public/sw.js"
	},
	"/assets/DuasEtapas-BCzvpFjk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2384-jx4bFLJVaHnpcR8bKVsHLYPhHwY\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 9092,
		"path": "../public/assets/DuasEtapas-BCzvpFjk.js"
	},
	"/assets/EventDrawer-DtxVZ6Nn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a60-CnwtK3M6TSemlPT2+gp+xhm5VyM\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 6752,
		"path": "../public/assets/EventDrawer-DtxVZ6Nn.js"
	},
	"/assets/LegalPage-DdHXmL_x.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b7-/sVepor73/7bPwC9CoNZmIlHusY\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 2487,
		"path": "../public/assets/LegalPage-DdHXmL_x.js"
	},
	"/assets/ManagedArtistPublicPage-BcCGgvtH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3592-s8L8YXbEmMhKdCOhoH4zDKkhdXQ\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 13714,
		"path": "../public/assets/ManagedArtistPublicPage-BcCGgvtH.js"
	},
	"/assets/a._handle-B6_8bd_Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1830-M/OIsJVNnhnmrmUU323o4yGHx6k\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 6192,
		"path": "../public/assets/a._handle-B6_8bd_Y.js"
	},
	"/assets/admin.functions-C0kwwIlM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"242a-v/pOKEAXvuH+DhXu4BmArkzqGgE\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 9258,
		"path": "../public/assets/admin.functions-C0kwwIlM.js"
	},
	"/assets/adminAccounts.functions-CKk_uh5M.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"39b-6BT4k+9uMUD1ETIwF4mmpdmMm8g\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 923,
		"path": "../public/assets/adminAccounts.functions-CKk_uh5M.js"
	},
	"/assets/agenda-tVKpdghF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4507-j0xRbE3/QY0+JllXlM8JOWG+5U8\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 17671,
		"path": "../public/assets/agenda-tVKpdghF.js"
	},
	"/assets/agenda.compartilhada._token-B4MxbDc7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7a-LlPvxCtdw6ousroH0iauBTiIvZA\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 122,
		"path": "../public/assets/agenda.compartilhada._token-B4MxbDc7.js"
	},
	"/assets/agenda.compartilhada._token-BBqqTDu0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"af-sljghsMLtIeiRRtQ9W7cOoX2tAc\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 175,
		"path": "../public/assets/agenda.compartilhada._token-BBqqTDu0.js"
	},
	"/assets/agenda.compartilhada._token-DuHWx2Np.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"88d-mcUVq8FuHgI3jKgmJs4Z1MQaA8M\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 2189,
		"path": "../public/assets/agenda.compartilhada._token-DuHWx2Np.js"
	},
	"/assets/arrow-left-CPTjrPXF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-VDlJ+k0IxE7O44HeGOGGru4L8tI\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 154,
		"path": "../public/assets/arrow-left-CPTjrPXF.js"
	},
	"/assets/artistas-CNfjxBfF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7469-II+pEZOMLuh9gldSTGN00dTC+l8\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 29801,
		"path": "../public/assets/artistas-CNfjxBfF.js"
	},
	"/assets/artistas._slug-B8aekn85.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17b-z37zZzVlh3kRSV/W6l61++HhvdI\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 379,
		"path": "../public/assets/artistas._slug-B8aekn85.js"
	},
	"/assets/artistas._slug.eventos._eventSlug-DQSx5oqM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"de-GnnL81TXRv6+2Wy5LrZOJIKmqyE\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 222,
		"path": "../public/assets/artistas._slug.eventos._eventSlug-DQSx5oqM.js"
	},
	"/assets/augustus-selo-D_yfT2DH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a-ZIMFruca7dP1brS80wQ7D+A7zW4\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 58,
		"path": "../public/assets/augustus-selo-D_yfT2DH.js"
	},
	"/assets/augustus-selo-wFJfZ5TI.png": {
		"type": "image/png",
		"etag": "\"3d5c-mn7LbjcusDeEBhaGM/7TiK9N85I\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 15708,
		"path": "../public/assets/augustus-selo-wFJfZ5TI.png"
	},
	"/assets/button-BbwD1Efn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11a5-mFyTqC99etk6IWrIceh1D+niQLo\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 4517,
		"path": "../public/assets/button-BbwD1Efn.js"
	},
	"/assets/calendar-days-DTuyPJnA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e3-gFg1JX1jMGAY4dI2hwg7NDOmbIE\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 483,
		"path": "../public/assets/calendar-days-DTuyPJnA.js"
	},
	"/assets/copy-D1wUtknx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e1-VjjthndL65DoFdUb4JCeMYetZ9Y\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 225,
		"path": "../public/assets/copy-D1wUtknx.js"
	},
	"/assets/dashboard-Be5cfVDU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f79-DNKH7SH9BTQKk8mdtyFV7/vhuP4\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 3961,
		"path": "../public/assets/dashboard-Be5cfVDU.js"
	},
	"/assets/definir-senha-DVgoLcWR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c7-9W27JAWtEn+NPrVghdhfmIUESrI\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 2503,
		"path": "../public/assets/definir-senha-DVgoLcWR.js"
	},
	"/assets/dist-CYmaJhXS.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"88a4-nYiflYHbR63zuwEfJZwmAdVqZds\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 34980,
		"path": "../public/assets/dist-CYmaJhXS.js"
	},
	"/assets/external-link-CkA6QAkP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f0-dtE4OJzv9/IYVzhqNh5Rg8oC+Qk\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 240,
		"path": "../public/assets/external-link-CkA6QAkP.js"
	},
	"/assets/eye-BoKKzK7s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26e-8NzDDHIlKn7oS5gqa2n72N3Gm9s\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 622,
		"path": "../public/assets/eye-BoKKzK7s.js"
	},
	"/assets/googleCalendar.functions-Dd5sRu9d.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"475-UcBWsk1uWrBATDzKVtQ9uwPTXI8\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 1141,
		"path": "../public/assets/googleCalendar.functions-Dd5sRu9d.js"
	},
	"/assets/googleConnectClient-CMVJMeF2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c4-RSTU0zEsc8kVlWefeFTgFqeR8pE\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 1476,
		"path": "../public/assets/googleConnectClient-CMVJMeF2.js"
	},
	"/assets/index-CfkIDjvJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6e4cf-PYGTk1lUpNplZm3KX343wmVl2ac\"",
		"mtime": "2026-12-29T06:10:13.430Z",
		"size": 451791,
		"path": "../public/assets/index-CfkIDjvJ.js"
	},
	"/assets/login-2LScsjd-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"39e2-IirGhxQUEXQ8yrrp6J7sX4IJavk\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 14818,
		"path": "../public/assets/login-2LScsjd-.js"
	},
	"/assets/managedArtists.functions-BNjwcu1f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6fd-xPqFTWyW4DdOdSpHxdr50cLUmGI\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 1789,
		"path": "../public/assets/managedArtists.functions-BNjwcu1f.js"
	},
	"/assets/map-pin-bxhPPeML.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-7xDTMcOAJSgOJBznBeDOuIn/CFU\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 248,
		"path": "../public/assets/map-pin-bxhPPeML.js"
	},
	"/assets/onest-cyrillic-ext-wght-normal-DOFToQv1.woff2": {
		"type": "font/woff2",
		"etag": "\"292c-KmUJncgkDfFvZCww8XGjvd9k9gI\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 10540,
		"path": "../public/assets/onest-cyrillic-ext-wght-normal-DOFToQv1.woff2"
	},
	"/assets/onest-cyrillic-wght-normal-DayYxulF.woff2": {
		"type": "font/woff2",
		"etag": "\"3df4-C0v6oULZA4fnuExBAWIRgfimWyM\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 15860,
		"path": "../public/assets/onest-cyrillic-wght-normal-DayYxulF.woff2"
	},
	"/assets/onest-latin-ext-wght-normal-QAhDxQuo.woff2": {
		"type": "font/woff2",
		"etag": "\"6f24-TXbcMkMqyz++bejbznZ1snFiO2E\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 28452,
		"path": "../public/assets/onest-latin-ext-wght-normal-QAhDxQuo.woff2"
	},
	"/assets/onest-latin-wght-normal-Dun_Rd-l.woff2": {
		"type": "font/woff2",
		"etag": "\"83e0-RKyma+n9c3yx8O0TX+PahelmG7A\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 33760,
		"path": "../public/assets/onest-latin-wght-normal-Dun_Rd-l.woff2"
	},
	"/assets/onest-math-wght-normal-Bl4ZGkZl.woff2": {
		"type": "font/woff2",
		"etag": "\"6388-CiUn14EjN39GNgKN0RDvYF6QBEY\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 25480,
		"path": "../public/assets/onest-math-wght-normal-Bl4ZGkZl.woff2"
	},
	"/assets/onest-symbols-wght-normal-DxQzqQfC.woff2": {
		"type": "font/woff2",
		"etag": "\"46f8-gTSBkJ2r8GBlWD52q1yiKbhu7sE\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 18168,
		"path": "../public/assets/onest-symbols-wght-normal-DxQzqQfC.woff2"
	},
	"/assets/onest-vietnamese-wght-normal-BBxOatbv.woff2": {
		"type": "font/woff2",
		"etag": "\"3070-2w6PC2nsWI2OyXFv7stgFPgCOvw\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 12400,
		"path": "../public/assets/onest-vietnamese-wght-normal-BBxOatbv.woff2"
	},
	"/assets/privacidade-DFa5gDRn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2cfd-V59GqvWSUsZHWWgKjRRyCwN60eU\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 11517,
		"path": "../public/assets/privacidade-DFa5gDRn.js"
	},
	"/assets/profile-B-2e1qVC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3bf8-wBJ3uSKkPr1uUHzZs6E+3tJDyqU\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 15352,
		"path": "../public/assets/profile-B-2e1qVC.js"
	},
	"/assets/profile.functions-BUD_soE9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b4-uTk79yzu9aLyfTlbvAGgPWEGiis\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 436,
		"path": "../public/assets/profile.functions-BUD_soE9.js"
	},
	"/assets/return-DUNpcp_I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5a4-znIdAeUAtDAMqLv7nhIm7AoRABE\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 1444,
		"path": "../public/assets/return-DUNpcp_I.js"
	},
	"/assets/route-CttcODYW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"177a-W/dRYeubBbrrVhl1ncqXfRyiaVI\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 6010,
		"path": "../public/assets/route-CttcODYW.js"
	},
	"/assets/routes-BbVYHEhv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1732-VRcBGCJooV+hjY0V6yohZ4Oq7PA\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 5938,
		"path": "../public/assets/routes-BbVYHEhv.js"
	},
	"/assets/search-hcM2iv2K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-qWkDGNHm/ZN95+AVbHeW2EnTqw8\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 163,
		"path": "../public/assets/search-hcM2iv2K.js"
	},
	"/assets/settings-SMtz0qJD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11bc-0yd0mik/qIrxHPVAic8NH9py69s\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 4540,
		"path": "../public/assets/settings-SMtz0qJD.js"
	},
	"/assets/share-2-uJioL7I5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-fh256/khd0eWcoUYdKXTg/9gSDE\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 346,
		"path": "../public/assets/share-2-uJioL7I5.js"
	},
	"/assets/share-Iof-nyvy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ec-CtilsOtcMbddln3BTY/vzFWaH34\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 1004,
		"path": "../public/assets/share-Iof-nyvy.js"
	},
	"/assets/shield-check-DeIro30W.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"135-2MjEldwUNEn+r8vSE2gddqTx3Tg\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 309,
		"path": "../public/assets/shield-check-DeIro30W.js"
	},
	"/assets/styles-B2N9LlGT.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"1c9b8-cE3u6BuEtxDgQpvdqJRE6sqrLT4\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 117176,
		"path": "../public/assets/styles-B2N9LlGT.css"
	},
	"/assets/termos-D_f0-JJ3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25e1-qXFO08cjA1JaU3UhmrCH8nutTRg\"",
		"mtime": "2026-12-29T06:10:13.432Z",
		"size": 9697,
		"path": "../public/assets/termos-D_f0-JJ3.js"
	},
	"/assets/text-0OzJSj6e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e2-Mu7i21y0Job9Cz91geViqRQGJ2w\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 738,
		"path": "../public/assets/text-0OzJSj6e.js"
	},
	"/assets/trash-2-30wUc67J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13d-2mJCTfyB8rI1Nu9zb6VDbMagQSU\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 317,
		"path": "../public/assets/trash-2-30wUc67J.js"
	},
	"/assets/trocar-senha-Ba5Fim0v.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bf1-p+spsXOI3vUxyp2C6HX8MA1RLvI\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 3057,
		"path": "../public/assets/trocar-senha-Ba5Fim0v.js"
	},
	"/assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2": {
		"type": "font/woff2",
		"etag": "\"7ac0-9LiqY1GF2o4JScYCSvUolRHClvA\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 31424,
		"path": "../public/assets/unbounded-cyrillic-wght-normal-C627f1f8.woff2"
	},
	"/assets/unbounded-latin-ext-wght-normal-D6H-S6MW.woff2": {
		"type": "font/woff2",
		"etag": "\"1ce4c-JGXFBGiALxvhOG5jZdAbXSWjddM\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 118348,
		"path": "../public/assets/unbounded-latin-ext-wght-normal-D6H-S6MW.woff2"
	},
	"/assets/unbounded-latin-wght-normal-D5afBTBx.woff2": {
		"type": "font/woff2",
		"etag": "\"c6d8-GSQiH4uCF1ROz3cA4vWFlwlyPoI\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 50904,
		"path": "../public/assets/unbounded-latin-wght-normal-D5afBTBx.woff2"
	},
	"/assets/unbounded-vietnamese-wght-normal-rat7GD3o.woff2": {
		"type": "font/woff2",
		"etag": "\"363c-7u9P9qwiJqlmPC4iOfGK6eKJLtA\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 13884,
		"path": "../public/assets/unbounded-vietnamese-wght-normal-rat7GD3o.woff2"
	},
	"/assets/useMutation-C_lzdR2s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8a5-++amr7wB0eE3Bx46xyOXJt3C52Q\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 2213,
		"path": "../public/assets/useMutation-C_lzdR2s.js"
	},
	"/assets/useServerFn-CXCROHeG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14d-h8GtIdj6ZE2444YPPjY4ImaURYU\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 333,
		"path": "../public/assets/useServerFn-CXCROHeG.js"
	},
	"/assets/usuarios-CUkwjPM3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"401f-kj9cCdKoA6MVnHcpuXijlw8fcTU\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 16415,
		"path": "../public/assets/usuarios-CUkwjPM3.js"
	},
	"/assets/x-DqomtTwd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8f-u5teZfCgxNYK29+CbTmANQGjJwk\"",
		"mtime": "2026-12-29T06:10:13.435Z",
		"size": 143,
		"path": "../public/assets/x-DqomtTwd.js"
	},
	"/icons/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"1ef3-2DY9C0DGBhBppiF1FoaEmrCV1J0\"",
		"mtime": "2026-12-29T06:10:14.969Z",
		"size": 7923,
		"path": "../public/icons/apple-touch-icon.png"
	},
	"/icons/icon-192.png": {
		"type": "image/png",
		"etag": "\"3f88-V6PtPXTK+CrefSLnIyBhvLLeaL4\"",
		"mtime": "2026-12-29T06:10:14.969Z",
		"size": 16264,
		"path": "../public/icons/icon-192.png"
	},
	"/icons/icon-512.png": {
		"type": "image/png",
		"etag": "\"c28e-W5qdfCoVzDDgHWiqFsJGqc2nM5A\"",
		"mtime": "2026-12-29T06:10:14.969Z",
		"size": 49806,
		"path": "../public/icons/icon-512.png"
	},
	"/icons/maskable-512.png": {
		"type": "image/png",
		"etag": "\"51a5-dDRNu3baXdINvB3UUqt1ssylNjI\"",
		"mtime": "2026-12-29T06:10:14.970Z",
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
