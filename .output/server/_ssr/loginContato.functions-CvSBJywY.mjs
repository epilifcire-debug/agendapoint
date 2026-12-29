import { t as createServerRpc } from "./createServerRpc-LBsI5jNl.mjs";
import { o as object, s as string } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-B1VrFtOl.mjs";
// node_modules/.nitro/vite/services/ssr/assets/loginContato.functions-CvSBJywY.js
/**
* Entrar com o e-mail de contato. As contas criadas pelo Master têm um e-mail
* interno de login (usuario@login...) e o e-mail real fica só no perfil.
* Aqui o servidor acha a conta pelo e-mail de contato e faz o login,
* sem revelar ao navegador qual usuário pertence a qual e-mail.
*/
var entrarComEmailContato_createServerFn_handler = createServerRpc({
	id: "cef3331b862091b17a0cc7a61452b3de5bbfc30d19da7cc968ee713db8989cab",
	name: "entrarComEmailContato",
	filename: "src/lib/loginContato.functions.ts"
}, (opts) => entrarComEmailContato.__executeServer(opts));
var entrarComEmailContato = createServerFn({ method: "POST" }).validator((input) => object({
	email: string().trim().toLowerCase().email().max(200),
	password: string().min(1).max(200)
}).parse(input)).handler(entrarComEmailContato_createServerFn_handler, async ({ data }) => {
	const falha = { ok: false };
	if (data.email.endsWith(`@login.agendapoint.efcsys.com`)) return falha;
	const { getSql } = await import("./pg.server-Cx9Adovc.mjs").then((n) => n.n).then((n) => n.n);
	const { findUserById, signInWithPassword } = await import("./authCore.server-tz82_78a.mjs").then((n) => n.a).then((n) => n.n);
	const sql = await getSql();
	const { contar, excedeu } = await import("./recuperarSenha.server-CPjdrofv.mjs");
	if (await excedeu(sql, `login:${data.email}`, 10, 300)) return falha;
	const [conta] = await sql`
      SELECT id FROM usuarios
      WHERE lower(trim(coalesce(user_metadata->>'contact_email', ''))) = ${data.email}
      ORDER BY created_at LIMIT 1`;
	const row = conta ? await findUserById(sql, conta.id) : null;
	if (!row) return falha;
	const r = await signInWithPassword(sql, row.email, data.password);
	if ("error" in r) {
		await contar(sql, `login:${data.email}`, 300);
		return falha;
	}
	if ("etapa" in r) return {
		ok: true,
		etapa: r.etapa,
		etapa_token: r.etapaToken
	};
	return {
		ok: true,
		access_token: r.session.access_token,
		refresh_token: r.session.refresh_token
	};
});
export { entrarComEmailContato_createServerFn_handler };
