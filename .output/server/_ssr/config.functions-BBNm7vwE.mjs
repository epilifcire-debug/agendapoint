import { t as createServerRpc } from "./createServerRpc-CjjEer7t.mjs";
import { o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-lxzj7-kr.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DozEWwjg.mjs";
// node_modules/.nitro/vite/services/ssr/assets/config.functions-BBNm7vwE.js
/** E-mail de contato mostrado no início, nos Termos e na Privacidade. O Master troca em Configurações. */
var getContato_createServerFn_handler = createServerRpc({
	id: "b8f3e612149de42d095bbdeac7e29139704ffced972b62cf3154c6400a0b1c22",
	name: "getContato",
	filename: "src/lib/config.functions.ts"
}, (opts) => getContato.__executeServer(opts));
var getContato = createServerFn({ method: "GET" }).handler(getContato_createServerFn_handler, async () => {
	const { getSql } = await import("./pg.server-DyPSEabi.mjs").then((n) => n.n).then((n) => n.n);
	const [r] = await (await getSql())`SELECT valor FROM configuracoes WHERE chave = 'contato_email'`;
	return { email: r?.valor?.trim() || null };
});
var setContato_createServerFn_handler = createServerRpc({
	id: "97154054f51fe19dfd37d5a9f5ff2c88977268393fade5385025dea9aead2c9e",
	name: "setContato",
	filename: "src/lib/config.functions.ts"
}, (opts) => setContato.__executeServer(opts));
var setContato = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ email: string().trim().toLowerCase().max(200).refine((v) => !v || string().email().safeParse(v).success, "E-mail inválido.") }).parse(input)).handler(setContato_createServerFn_handler, async ({ context, data }) => {
	const { assertMaster } = await import("./adminGuard.server-BH1KjTX8.mjs");
	await assertMaster(context.userId);
	const { getSql } = await import("./pg.server-DyPSEabi.mjs").then((n) => n.n).then((n) => n.n);
	await (await getSql())`INSERT INTO configuracoes (chave, valor, updated_at) VALUES ('contato_email', ${data.email || null}, now())
      ON CONFLICT (chave) DO UPDATE SET valor = excluded.valor, updated_at = now()`;
	return { email: data.email || null };
});
export { getContato_createServerFn_handler, setContato_createServerFn_handler };
