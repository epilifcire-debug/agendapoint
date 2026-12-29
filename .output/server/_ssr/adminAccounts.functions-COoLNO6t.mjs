import { f as createSsrRpc } from "./router-rbLy9QLO.mjs";
import { o as object, r as boolean, s as string, t as _enum } from "../_libs/zod.mjs";
import { i as createServerFn } from "./server-B1VrFtOl.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-D8129hSq.mjs";
import { i as normalizeUsername, t as USERNAME_RE } from "./login-CiSgp8MC.mjs";
// node_modules/.nitro/vite/services/ssr/assets/adminAccounts.functions-COoLNO6t.js
var accountId = object({ id: string().uuid() });
/** producer = Administrador Produtor; point = Administrador Point (só vê); admin = legado. */
var listAdminAccounts = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("7a136ee8d4940b01bf4615a5112e382699153f3224aaea4158df5d206d6190de"));
/** O Master cria a conta já com senha: sem convite por e-mail nem confirmação. */
var createAdminAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({
	name: string().trim().min(2).max(100),
	username: string().transform(normalizeUsername).refine((v) => USERNAME_RE.test(v), "Usuário: 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado."),
	email: string().trim().toLowerCase().max(200).optional().refine((v) => !v || string().email().safeParse(v).success, "E-mail inválido."),
	whatsapp: string().max(30).optional(),
	kind: _enum(["producer", "point"])
}).parse(input)).handler(createSsrRpc("1b6df34473ced1ebf598d03be977cf24b56d9bcd4a7b208a195497728f771a36"));
/** O Master redefine a senha de um Produtor ou Point: código pelo WhatsApp ou provisória de 6 números. */
var resetAdminAccountPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => accountId.extend({ whatsapp: string().max(30).optional() }).parse(input)).handler(createSsrRpc("70f868be668d015c30f490006ad624b06d6ab8cc40bc3cf7f59a1ecaff832805"));
/** Cada conta guarda o próprio WhatsApp, por onde chega o código de recuperar a senha. */
var updateOwnWhatsapp = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ whatsapp: string().max(30) }).parse(input)).handler(createSsrRpc("ab890d00c4cbfb1379b729beba43148fd5d9d74180d104da3c0241ad82202d70"));
var setAdminAccountActive = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => accountId.extend({ active: boolean() }).parse(input)).handler(createSsrRpc("9bc12b6972f2a6da16eef7f3508128386f5011876d27ef7c37f22f34c2a3db7c"));
var deleteAdminAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => accountId.parse(input)).handler(createSsrRpc("73cc2cc54a1658dfa62b30eeca036a55dd5eb3ce796dcf082daa11918a2ee03a"));
/** Troca da própria senha no primeiro acesso (ou depois de o Master redefinir). */
var changeOwnPassword = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((input) => object({ password: string().min(8).max(72) }).parse(input)).handler(createSsrRpc("0ffefce2c0db5b535ed2883071eea1b9e271e70c986f968cb1c0c1c92e328f03"));
export { resetAdminAccountPassword as a, listAdminAccounts as i, createAdminAccount as n, setAdminAccountActive as o, deleteAdminAccount as r, updateOwnWhatsapp as s, changeOwnPassword as t };
