// Duas etapas pela API (build pronto em .output). TESTE_DB=postgres://... node --experimental-strip-types --test test/duasEtapas.api.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import postgres from "postgres";
import { subir, totp } from "./harness.mjs";

const url = process.env.TESTE_DB;
const PORTA = 3919, BASE = `http://127.0.0.1:${PORTA}`;
const env = (modo) => ({ DATABASE_URL: url, MASTER_EMAIL: "eric@teste.dev", MASTER_SENHA: "senhaforte1", APP_SECRET: "a".repeat(32), DUAS_ETAPAS: modo, HOST: "127.0.0.1" });
const srv = (modo) => subir("node", [".output/server/index.mjs"], { cwd: new URL("..", import.meta.url).pathname, env: env(modo), porta: PORTA, saude: "/api/saude" });
async function req(metodo, caminho, corpo, token) {
  const r = await fetch(BASE + caminho, { method: metodo, headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined });
  return { status: r.status, j: await r.json().catch(() => null) };
}
const entrar = (email, password, etapas = true) => req("POST", "/api/auth/entrar", { email, password, etapas });

test("duas etapas da Agenda", { skip: !url }, async () => {
  const sql = postgres(url, { onnotice: () => {} });
  const banco = { query: async (t, p = []) => ({ rows: [...(await sql.unsafe(t, p))] }), end: () => sql.end() };
  await banco.query("DROP SCHEMA IF EXISTS agendapoint CASCADE");
  let s = await srv("opcional");
  try {
    await req("GET", "/api/saude");
    // em opcional, sem cadastro: entra só com a senha
    const a = (await entrar("eric@teste.dev", "senhaforte1")).j.session.access_token;
    const b = (await entrar("eric@teste.dev", "senhaforte1")).j.session.access_token;
    assert.equal((await req("GET", "/api/auth/usuario", null, a)).status, 200);
    assert.equal((await req("POST", "/api/auth/duas-etapas/iniciar", { senha: "errada" }, a)).status, 400);
    const qr = (await req("POST", "/api/auth/duas-etapas/iniciar", { senha: "senhaforte1" }, a)).j;
    assert.match(qr.svg, /^<svg/); assert.match(qr.endereco, /Artistas%20Augustus%3Aeric%40teste\.dev/);
    assert.equal((await req("POST", "/api/auth/duas-etapas/ativar", { codigo: "000000" }, a)).status, 400);
    const at = (await req("POST", "/api/auth/duas-etapas/ativar", { codigo: totp(qr.chave) }, a)).j;
    assert.equal(at.reserva.length, 8);
    assert.equal((await req("GET", "/api/auth/usuario", null, at.session.access_token)).status, 200, "sessão nova de quem ativou");
    assert.equal((await req("GET", "/api/auth/usuario", null, a)).status, 401, "sessão antiga cai");
    assert.equal((await req("GET", "/api/auth/usuario", null, b)).status, 401, "o outro aparelho cai");

    // login agora pede o código
    assert.equal((await entrar("eric@teste.dev", "senhaforte1", false)).status, 400, "app antigo sem a tela do código");
    const e1 = (await entrar("eric@teste.dev", "senhaforte1")).j;
    assert.equal(e1.etapa, "codigo"); assert.equal(e1.session, undefined);
    assert.equal((await req("POST", "/api/auth/etapa/estado", { etapa_token: e1.etapa_token })).j.etapa, "codigo");
    assert.equal((await req("POST", "/api/auth/etapa/confirmar", { etapa_token: e1.etapa_token, codigo: "123456" })).status, 400);
    const ok = (await req("POST", "/api/auth/etapa/confirmar", { etapa_token: e1.etapa_token, codigo: at.reserva[0] })).j;
    const t = ok.session.access_token;
    assert.equal((await req("GET", "/api/auth/usuario", null, t)).status, 200);
    assert.equal((await req("POST", "/api/auth/etapa/confirmar", { etapa_token: e1.etapa_token, codigo: at.reserva[1] })).status, 400, "etapa usada não vale de novo");
    const e2 = (await entrar("eric@teste.dev", "senhaforte1")).j;
    assert.equal((await req("POST", "/api/auth/etapa/confirmar", { etapa_token: e2.etapa_token, codigo: totp(qr.chave, 1) })).status, 200, "código do autenticador");

    // produtor (administrador) e conta de artista antiga
    const senha = (await banco.query("SELECT encrypted_password FROM agendapoint.usuarios WHERE email = 'eric@teste.dev'")).rows[0].encrypted_password;
    const prod = (await banco.query("INSERT INTO agendapoint.usuarios (email, encrypted_password) VALUES ('prod@login.agendapoint.efcsys.com', $1) RETURNING id", [senha])).rows[0].id;
    await banco.query("INSERT INTO agendapoint.user_roles (user_id, role) VALUES ($1, 'admin_producer')", [prod]);
    const art = (await banco.query("INSERT INTO agendapoint.usuarios (email, encrypted_password) VALUES ('art@teste.dev', $1) RETURNING id", [senha])).rows[0].id;
    await banco.query("INSERT INTO agendapoint.user_roles (user_id, role) VALUES ($1, 'artist')", [art]);
    assert.ok((await entrar("prod@login.agendapoint.efcsys.com", "senhaforte1")).j.session, "opcional: produtor sem cadastro entra");
    await s.parar();

    s = await srv("obrigatoria");
    const p1 = (await entrar("prod@login.agendapoint.efcsys.com", "senhaforte1")).j;
    assert.equal(p1.etapa, "cadastrar");
    assert.equal((await req("POST", "/api/auth/etapa/confirmar", { etapa_token: p1.etapa_token, codigo: "123456" })).status, 400);
    const qp = (await req("POST", "/api/auth/duas-etapas/iniciar", { etapa_token: p1.etapa_token })).j;
    assert.match(qp.endereco, /Artistas%20Augustus%3Aprod\?/);
    const ap = (await req("POST", "/api/auth/duas-etapas/ativar", { etapa_token: p1.etapa_token, codigo: totp(qp.chave) })).j;
    assert.equal(ap.reserva.length, 8);
    assert.equal((await req("GET", "/api/auth/usuario", null, ap.session.access_token)).status, 200);
    assert.ok((await entrar("art@teste.dev", "senhaforte1")).j.session, "conta sem papel de administrador não muda");

    // Master zera o produtor
    const em = (await entrar("eric@teste.dev", "senhaforte1")).j;
    const tm = (await req("POST", "/api/auth/etapa/confirmar", { etapa_token: em.etapa_token, codigo: at.reserva[2] })).j.session.access_token;
    assert.deepEqual((await req("GET", "/api/auth/duas-etapas", null, tm)).j.cadastrados.length, 2);
    assert.equal((await req("GET", "/api/auth/duas-etapas", null, ap.session.access_token)).j.cadastrados.length, 0, "só o Master vê a lista");
    assert.equal((await req("POST", "/api/auth/duas-etapas/zerar", { user_id: prod }, ap.session.access_token)).status, 403);
    assert.equal((await req("POST", "/api/auth/duas-etapas/zerar", { user_id: prod }, tm)).status, 200);
    assert.equal((await req("GET", "/api/auth/usuario", null, ap.session.access_token)).status, 401);
    assert.equal((await entrar("prod@login.agendapoint.efcsys.com", "senhaforte1")).j.etapa, "cadastrar");
    await s.parar();

    s = await srv("desligada");
    assert.ok((await entrar("eric@teste.dev", "senhaforte1")).j.session, "desligada: só a senha");
  } finally { await s.parar(); await banco.end(); }
});
