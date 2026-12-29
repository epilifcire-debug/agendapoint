// Recuperar a senha por código e limites no banco (build pronto em .output).
// TESTE_DB=postgres://... node --experimental-strip-types --test test/recuperarSenha.api.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import postgres from "postgres";
import bcrypt from "bcryptjs";
import { subir, totp } from "./harness.mjs";

const url = process.env.TESTE_DB;
const PORTA = 3921, BOT = 3922, BASE = `http://127.0.0.1:${PORTA}`;
const TOKEN = "t".repeat(40);
const env = { DATABASE_URL: url, MASTER_EMAIL: "eric@teste.dev", MASTER_SENHA: "senhaforte1", APP_SECRET: "a".repeat(32), DUAS_ETAPAS: "opcional", HOST: "127.0.0.1", BOT_URL: `http://127.0.0.1:${BOT}`, BOT_INTEGRACAO_TOKEN: TOKEN };
const srv = () => subir("node", [".output/server/index.mjs"], { cwd: new URL("..", import.meta.url).pathname, env, porta: PORTA, saude: "/api/saude" });
async function req(metodo, caminho, corpo, token, ip = "10.0.0.1") {
  const r = await fetch(BASE + caminho, { method: metodo, headers: { "content-type": "application/json", "x-forwarded-for": ip, ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
  return { status: r.status, j: await r.json().catch(() => null) };
}

test("recuperar a senha (WhatsApp ou Authenticator) e limites no banco", { skip: !url }, async () => {
  const sql = postgres(url, { onnotice: () => {} });
  await sql.unsafe("DROP SCHEMA IF EXISTS agendapoint CASCADE");
  // bot de mentira: guarda o último código pedido
  const recebidos = [];
  const bot = createServer((rq, rs) => {
    let b = ""; rq.on("data", (d) => (b += d)); rq.on("end", () => {
      if (rq.headers.authorization !== `Bearer ${TOKEN}`) { rs.writeHead(401).end(); return; }
      recebidos.push(JSON.parse(b)); rs.writeHead(200, { "content-type": "application/json" }).end("{}");
    });
  }).listen(BOT);
  let s = await srv();
  try {
    await req("GET", "/api/saude");
    const [u] = await sql`INSERT INTO agendapoint.usuarios (email, encrypted_password, user_metadata, app_metadata, email_confirmed_at)
      VALUES ('duda@login.agendapoint.efcsys.com', ${await bcrypt.hash("antiga123", 10)}, ${sql.json({ full_name: "Duda", whatsapp: "79999990000", contact_email: "duda@exemplo.com" })}, '{}', now()) RETURNING id`;
    await sql`INSERT INTO agendapoint.user_roles (user_id, role) VALUES (${u.id}, 'admin_producer')`;
    const antiga = (await req("POST", "/api/auth/entrar", { email: "duda@login.agendapoint.efcsys.com", password: "antiga123", etapas: true })).j.session.access_token;

    // conta que não existe: mesma resposta, nada vai para o bot
    const nada = await req("POST", "/api/auth/codigo/pedir", { login: "ninguem" });
    assert.equal(nada.status, 200); assert.equal(recebidos.length, 0);
    // pelo e-mail de contato também acha a conta
    const p1 = await req("POST", "/api/auth/codigo/pedir", { login: "duda@exemplo.com" });
    assert.equal(p1.j.aviso, nada.j.aviso);
    assert.equal(recebidos.length, 1); assert.equal(recebidos[0].telefone, "79999990000"); assert.match(recebidos[0].codigo, /^\d{6}$/);
    // pedir de novo invalida o anterior
    await req("POST", "/api/auth/codigo/pedir", { login: "duda" });
    const velho = recebidos[0].codigo, codigo = recebidos[1].codigo;
    if (velho !== codigo) assert.equal((await req("POST", "/api/auth/codigo/verificar", { login: "duda", codigo: velho })).status, 400);
    const [h] = await sql`SELECT codigo_hash FROM agendapoint.codigos_senha WHERE user_id = ${u.id} AND NOT usado`;
    assert.notEqual(h.codigo_hash, codigo, "no banco só o HMAC");
    // errado conta tentativa
    const errado = codigo === "000000" ? "111111" : "000000";
    const e1 = await req("POST", "/api/auth/codigo/verificar", { login: "duda", codigo: errado });
    assert.equal(e1.status, 400); assert.match(e1.j.error, /errado/i);
    assert.equal((await req("POST", "/api/auth/codigo/verificar", { login: "duda", codigo })).status, 200, "verificar não gasta");
    assert.equal((await req("POST", "/api/auth/codigo/confirmar", { login: "duda", codigo, senha: "curta" })).status, 400);
    const ok = await req("POST", "/api/auth/codigo/confirmar", { login: "duda", codigo, senha: "novasenha9" });
    assert.equal(ok.status, 200); assert.ok(ok.j.session.access_token, "já entra");
    assert.equal((await req("GET", "/api/auth/usuario", null, antiga)).status, 401, "sessão antiga cai");
    assert.equal((await req("POST", "/api/auth/codigo/confirmar", { login: "duda", codigo, senha: "outrasenha9" })).status, 400, "código usado não vale");
    assert.equal((await req("POST", "/api/auth/entrar", { email: "duda@login.agendapoint.efcsys.com", password: "novasenha9", etapas: true })).status, 200);
    // 3 pedidos por hora por login
    assert.equal((await req("POST", "/api/auth/codigo/pedir", { login: "duda" })).status, 200);
    assert.equal((await req("POST", "/api/auth/codigo/pedir", { login: "duda" })).status, 429);
    // 5 erros matam o código
    await sql`DELETE FROM agendapoint.limites`;
    await req("POST", "/api/auth/codigo/pedir", { login: "duda" });
    const c3 = recebidos.at(-1).codigo, ruim = c3 === "222222" ? "333333" : "222222";
    for (let i = 0; i < 5; i++) await req("POST", "/api/auth/codigo/verificar", { login: "duda", codigo: ruim });
    assert.equal((await req("POST", "/api/auth/codigo/verificar", { login: "duda", codigo: c3 })).status, 400, "morreu em 5 erros");

    // com duas etapas: o WhatsApp não vai; recupera pelo Authenticator e já entra
    await sql`DELETE FROM agendapoint.limites`;
    const sd = (await req("POST", "/api/auth/entrar", { email: "duda@login.agendapoint.efcsys.com", password: "novasenha9", etapas: true })).j.session.access_token;
    const qr = (await req("POST", "/api/auth/duas-etapas/iniciar", { senha: "novasenha9" }, sd)).j;
    const at = (await req("POST", "/api/auth/duas-etapas/ativar", { codigo: totp(qr.chave) }, sd)).j;
    assert.ok(at.reserva?.length, "duas etapas ativas");
    const antes = recebidos.length;
    assert.equal((await req("POST", "/api/auth/codigo/pedir", { login: "duda" })).status, 200);
    assert.equal(recebidos.length, antes, "conta com duas etapas não recebe pelo WhatsApp");
    assert.equal((await req("POST", "/api/auth/codigo/autenticador", { login: "duda", codigo: "000000", senha: "senhaauth9" })).status, 400);
    assert.equal((await req("POST", "/api/auth/codigo/autenticador", { login: "duda", codigo: totp(qr.chave, 1), senha: "curta" })).status, 400);
    const au = await req("POST", "/api/auth/codigo/autenticador", { login: "duda@exemplo.com", codigo: totp(qr.chave, 1), senha: "senhaauth9" });
    assert.equal(au.status, 200); assert.ok(au.j.session.access_token, "já entra");
    assert.equal((await req("GET", "/api/auth/usuario", null, sd)).status, 401, "sessão antiga cai");
    assert.equal((await req("POST", "/api/auth/codigo/autenticador", { login: "duda", codigo: totp(qr.chave, 1), senha: "outrasenha9" })).status, 400, "mesmo código não vale de novo");
    const rv = await req("POST", "/api/auth/codigo/autenticador", { login: "duda", codigo: at.reserva[0], senha: "reserva999" });
    assert.equal(rv.status, 200, "código de reserva também vale");
    // conta sem duas etapas não usa o caminho do Authenticator
    assert.equal((await req("POST", "/api/auth/codigo/autenticador", { login: "eric@teste.dev", codigo: "123456", senha: "qualquer99" })).status, 400);
    // 5 tentativas a cada 15 min
    for (let i = 0; i < 3; i++) await req("POST", "/api/auth/codigo/autenticador", { login: "duda", codigo: "000000", senha: "senhaauth9" });
    assert.equal((await req("POST", "/api/auth/codigo/autenticador", { login: "duda", codigo: "000000", senha: "senhaauth9" })).status, 429);

    // senha provisória vencida não entra
    await sql`UPDATE agendapoint.usuarios SET encrypted_password = ${await bcrypt.hash("123456", 10)}, app_metadata = ${sql.json({ must_change_password: true, provisoria_expira: new Date(Date.now() - 1000).toISOString() })} WHERE id = ${u.id}`;
    const venc = await req("POST", "/api/auth/entrar", { email: "duda@login.agendapoint.efcsys.com", password: "123456", etapas: true });
    assert.equal(venc.status, 400); assert.match(venc.j.error, /venceu/);

    // limite de senha errada fica no banco: continua depois de reiniciar
    await sql`DELETE FROM agendapoint.limites`;
    for (let i = 0; i < 10; i++) await req("POST", "/api/auth/entrar", { email: "eric@teste.dev", password: "errada", etapas: true }, null, "10.0.0.9");
    assert.equal((await req("POST", "/api/auth/entrar", { email: "eric@teste.dev", password: "senhaforte1", etapas: true }, null, "10.0.0.8")).status, 429, "por login, mesmo de outro IP");
    await s.parar(); s = await srv();
    assert.equal((await req("POST", "/api/auth/entrar", { email: "eric@teste.dev", password: "senhaforte1", etapas: true }, null, "10.0.0.7")).status, 429, "continua depois de reiniciar");
  } finally {
    await s.parar(); bot.close(); await sql.end();
  }
});
