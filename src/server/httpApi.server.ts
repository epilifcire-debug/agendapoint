/**
 * Rotas HTTP próprias (fora das server functions): login, sessão e arquivos.
 * Chamadas por src/server.ts antes do TanStack Start.
 */
import { getSql } from "./pg.server";
import { checkPassword, createSession, isBanned, duasEtapas, endAllSessions, endSession, findUserById, hashPassword, isAdmin, pgc, signInWithPassword, toAuthUser, tx, userFromToken, usernameDe } from "./authCore.server";
import { ENTRE_DE_NOVO, ERRADO, ErroDuasEtapas } from "./duasEtapas.server";
import { AVISO_CODIGO, ErroCodigo, conferirCodigo, contaPorLogin, contar, enviarCodigo, excedeu, trocarComCodigo } from "./recuperarSenha.server";
import { checkFileUrl, checkUploadToken, readFile, saveFile, signedFileUrl } from "./pgClient.server";

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });

const bearer = (req: Request) => {
  const h = req.headers.get("authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() : null;
};

const MAX_UPLOAD = 6 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

// Freio contra tentativa de senha em sequência: no banco (tabela limites), por IP e por login, 10 erros em 5 min.
const JANELA_LOGIN = 5 * 60;
async function tooMany(sql: Sql, ip: string, login = "") {
  return (await excedeu(sql, `login-ip:${ip}`, 10, JANELA_LOGIN)) || (!!login && (await excedeu(sql, `login:${login}`, 10, JANELA_LOGIN)));
}
async function countFail(sql: Sql, ip: string, login = "") {
  await contar(sql, `login-ip:${ip}`, JANELA_LOGIN);
  if (login) await contar(sql, `login:${login}`, JANELA_LOGIN);
}
const clientIp = (req: Request) => (req.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim() || "local";

async function readJson(req: Request) {
  try {
    return (await req.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function splitFilePath(pathname: string) {
  const rest = pathname.slice("/api/arquivos/".length);
  const [bucketEnc, ...parts] = rest.split("/");
  const bucket = decodeURIComponent(bucketEnc ?? "");
  const path = parts.map((p) => decodeURIComponent(p)).join("/");
  if (!bucket || !path || path.includes("..") || path.length > 500) return null;
  return { bucket, path };
}

type Sql = Awaited<ReturnType<typeof getSql>>;
const etapaToken = (body: Record<string, unknown>) => (typeof body.etapa_token === "string" ? body.etapa_token : null);

async function rotaDuasEtapas(sql: Sql, req: Request, action: string): Promise<Response | null> {
  const de = duasEtapas();
  const post = req.method === "POST";
  const body = post ? await readJson(req) : {};

  // qual etapa este aparelho tem aberta (a página recarregou no meio, ex.: voltou do autenticador)
  if (action === "etapa/estado" && post) {
    const t = etapaToken(body);
    const etapa = await tx(sql, async (c) => ((await de.lerEtapa(c, t, "codigo")) ? "codigo" : (await de.lerEtapa(c, t, "cadastrar")) ? "cadastrar" : null));
    return json({ etapa });
  }
  if (action === "etapa/confirmar" && post) {
    const r = await tx(sql, async (c) => {
      const e = await de.lerEtapa(c, etapaToken(body), "codigo");
      if (!e) throw new ErroDuasEtapas(400, ENTRE_DE_NOVO);
      if (!(await de.segundaEtapa(c, e.user_id, body.codigo))) { await de.errouEtapa(c, e); return null; }
      await de.fecharEtapa(c, e);
      return e.user_id as string;
    });
    if (!r) throw new ErroDuasEtapas(400, ERRADO);
    const row = await findUserById(sql, r);
    if (!row) throw new ErroDuasEtapas(400, ENTRE_DE_NOVO);
    return json({ session: await createSession(sql, row, true) });
  }

  /** Quem cadastra: a etapa "cadastrar" aberta depois da senha, ou o admin logado (Perfil, com a senha). */
  async function quem(c: Parameters<typeof de.lerEtapa>[0]) {
    const e = await de.lerEtapa(c, etapaToken(body), "cadastrar");
    if (e) return { id: e.user_id as string, de: e.token_hash as string, etapa: e };
    const row = await userFromToken(sql, bearer(req));
    if (!row) throw new ErroDuasEtapas(401, "Sessão expirada. Entre novamente.");
    if (!(await isAdmin(sql, row.id))) throw new ErroDuasEtapas(403, "Só administradores usam as duas etapas.");
    return { id: row.id as string, de: null, row };
  }

  if (action === "duas-etapas/iniciar" && post) {
    const ip = clientIp(req);
    const r = await tx(sql, async (c) => {
      const q = await quem(c);
      if (!q.de) {
        if (await tooMany(sql, ip)) throw new ErroDuasEtapas(429, "Muitas tentativas. Espere alguns minutos e tente de novo.");
        if (!(await checkPassword(String(body.senha ?? "").slice(0, 200), q.row!.encrypted_password))) { await countFail(sql, ip); return { senhaErrada: true }; }
      }
      const row = q.row ?? (await findUserById(sql, q.id));
      return { qr: await de.iniciar(c, q.id, usernameDe(row?.email ?? "admin"), { de: q.de, codigoAtual: body.codigo }) };
    });
    if ("senhaErrada" in r) throw new ErroDuasEtapas(400, "Senha incorreta.");
    if (!r.qr) throw new ErroDuasEtapas(400, ERRADO);
    return json(r.qr);
  }
  if (action === "duas-etapas/ativar" && post) {
    const r = await tx(sql, async (c) => {
      const q = await quem(c);
      const reserva = await de.ativar(c, q.id, q.de, body.codigo);
      if (!reserva) { if (q.etapa) await de.errouEtapa(c, q.etapa); return null; }
      return { id: q.id, reserva };
    });
    if (!r) throw new ErroDuasEtapas(400, ERRADO);
    await endAllSessions(sql, r.id); // os outros aparelhos saem; quem ativou entra com sessão nova
    const row = await findUserById(sql, r.id);
    return json({ reserva: r.reserva, session: await createSession(sql, row!, true) });
  }
  if (action === "duas-etapas" && req.method === "GET") {
    const row = await userFromToken(sql, bearer(req));
    if (!row) return json({ error: "Sessão expirada. Entre novamente." }, 401);
    const c = pgc(sql);
    const [master] = await sql`SELECT 1 FROM user_roles WHERE user_id = ${row.id}::uuid AND role = 'admin_master'`;
    // o Master vê quem já cadastrou, para saber quando dá para ligar a exigência
    return json({ ...(await de.resumo(c, row.id)), admin: await isAdmin(sql, row.id), cadastrados: master ? await de.cadastrados(c) : [] });
  }
  // Master apaga o cadastro de outra conta (perdeu o celular e os códigos de reserva)
  if (action === "duas-etapas/zerar" && post) {
    const row = await userFromToken(sql, bearer(req));
    if (!row) return json({ error: "Sessão expirada. Entre novamente." }, 401);
    const [master] = await sql`SELECT 1 FROM user_roles WHERE user_id = ${row.id}::uuid AND role = 'admin_master'`;
    if (!master) return json({ error: "Só o Administrador Master zera as duas etapas." }, 403);
    const alvo = String(body.user_id ?? "");
    if (alvo === row.id) return json({ error: "Para trocar o seu celular, use Meu perfil > Duas etapas." }, 400);
    if (!(await findUserById(sql, alvo))) return json({ error: "Conta não encontrada." }, 404);
    await tx(sql, (c) => de.zerar(c, alvo));
    await endAllSessions(sql, alvo);
    console.log("[agendapoint] duas_etapas_zeradas", { por: row.id, de: alvo });
    return json({ ok: true });
  }
  return null;
}

export async function handleApi(req: Request, url: URL): Promise<Response | null> {
  const { pathname } = url;
  if (!pathname.startsWith("/api/")) return null;

  if (pathname === "/api/saude") {
    try {
      const sql = await getSql();
      await sql`SELECT 1`;
      return json({ ok: true, versao: __APP_VERSION__, banco: "ok" });
    } catch {
      return json({ ok: false, versao: __APP_VERSION__, banco: "fora" }, 503);
    }
  }

  if (pathname.startsWith("/api/auth/")) {
    const sql = await getSql();
    const action = pathname.slice("/api/auth/".length);

    if (action === "entrar" && req.method === "POST") {
      const ip = clientIp(req);
      const body = await readJson(req);
      const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
      const password = String(body.password ?? "").slice(0, 200);
      if (await tooMany(sql, ip, email)) return json({ error: "Muitas tentativas. Espere alguns minutos e tente de novo." }, 429);
      if (!email || !password) return json({ error: "Invalid login credentials" }, 400);
      const r = await signInWithPassword(sql, email, password);
      if ("error" in r) {
        await countFail(sql, ip, email);
        return json({ error: r.error }, 400);
      }
      if ("etapa" in r) {
        // PWA antigo não tem a tela do código
        if (body.etapas !== true) return json({ error: "Feche e abra o app de novo para atualizar antes de entrar." }, 400);
        return json({ etapa: r.etapa, etapa_token: r.etapaToken });
      }
      return json({ session: r.session });
    }

    // ===== Recuperar a senha: Authenticator (com duas etapas) ou código pelo WhatsApp (sem elas) =====
    if (action.startsWith("codigo/") && req.method === "POST") {
      const body = await readJson(req);
      const de = duasEtapas();
      const login = String(body.login ?? "").trim().toLowerCase().slice(0, 200);
      try {
        if (action === "codigo/pedir") {
          if (!login) return json({ error: "Informe o usuário ou o e-mail." }, 400);
          const ip = clientIp(req);
          const conta = await contaPorLogin(sql, login);
          // até 3 códigos por hora para a mesma conta (usuário ou e-mail contam juntos) e 10 por aparelho
          const chave = `codigo:${conta?.id ?? login}`;
          if ((await excedeu(sql, chave, 3, 3600)) || (await excedeu(sql, `codigo-ip:${ip}`, 10, 3600))) {
            return json({ error: "Muitos pedidos de código. Espere uma hora e tente de novo." }, 429);
          }
          await contar(sql, chave, 3600);
          await contar(sql, `codigo-ip:${ip}`, 3600);
          const whatsapp = conta && !isBanned(conta) ? String(conta.user_metadata?.whatsapp ?? "") : "";
          // conta com duas etapas recupera pelo Authenticator: o WhatsApp não pode pular a segunda etapa
          if (conta && whatsapp && !(await tx(sql, (c) => de.cadastrado(c, conta.id)))) {
            await enviarCodigo(sql, conta.id, whatsapp).catch((e) => console.error("[agendapoint] código pelo WhatsApp:", e instanceof Error ? e.message : e));
          }
          return json({ ok: true, aviso: AVISO_CODIGO }); // mesma resposta exista ou não a conta
        }
        if (action === "codigo/autenticador") {
          const senha = String(body.senha ?? "");
          if (!login) return json({ error: "Informe o usuário ou o e-mail." }, 400);
          if (senha.length < 8 || senha.length > 72) return json({ error: "A senha precisa ter de 8 a 72 caracteres." }, 400);
          const ip = clientIp(req);
          const conta = await contaPorLogin(sql, login);
          // até 5 tentativas a cada 15 min por conta e 10 por aparelho
          const chave = `autenticador:${conta?.id ?? login}`;
          if ((await excedeu(sql, chave, 5, 900)) || (await excedeu(sql, `autenticador-ip:${ip}`, 10, 900))) {
            return json({ error: "Muitas tentativas. Espere 15 minutos e tente de novo." }, 429);
          }
          await contar(sql, chave, 900);
          await contar(sql, `autenticador-ip:${ip}`, 900);
          const ok = !!conta && !isBanned(conta) && (await tx(sql, async (c) => (await de.cadastrado(c, conta.id)) && (await de.segundaEtapa(c, conta.id, body.codigo))));
          if (!ok || !conta) return json({ error: "Código incorreto ou já usado. Se a conta não usa o Authenticator, peça o código pelo WhatsApp." }, 400);
          await trocarComCodigo(sql, conta, null, senha);
          console.log("[agendapoint] senha_trocada_pelo_autenticador", { de: conta.id });
          const row = await findUserById(sql, conta.id);
          if (!row) return json({ error: "Conta não encontrada." }, 400);
          return json({ session: await createSession(sql, row, true) }); // o código do Authenticator já foi a segunda etapa
        }
        if (action === "codigo/verificar") {
          await conferirCodigo(sql, login, String(body.codigo ?? ""));
          return json({ ok: true });
        }
        if (action === "codigo/confirmar") {
          const senha = String(body.senha ?? "");
          if (senha.length < 8 || senha.length > 72) return json({ error: "A senha precisa ter de 8 a 72 caracteres." }, 400);
          const { conta, codigoId } = await conferirCodigo(sql, login, String(body.codigo ?? ""));
          await trocarComCodigo(sql, conta, codigoId, senha);
          console.log("[agendapoint] senha_trocada_por_codigo", { de: conta.id });
          // entra como no login: administrador ainda passa pela segunda etapa
          const r = await signInWithPassword(sql, conta.email, senha);
          if ("error" in r) return json({ error: r.error }, 400);
          if ("etapa" in r) return json({ etapa: r.etapa, etapa_token: r.etapaToken });
          return json({ session: r.session });
        }
      } catch (e) {
        if (e instanceof ErroCodigo) return json({ error: e.message }, e.status);
        throw e;
      }
      return json({ error: "Rota não encontrada" }, 404);
    }

    // ===== Duas etapas (Google Authenticator) =====
    if (action.startsWith("etapa") || action.startsWith("duas-etapas")) {
      try {
        const r = await rotaDuasEtapas(sql, req, action);
        if (r) return r;
      } catch (e) {
        if (e instanceof ErroDuasEtapas) return json({ error: e.message }, e.status);
        throw e;
      }
    }

    const token = bearer(req);
    const row = await userFromToken(sql, token);

    if (action === "sair" && req.method === "POST") {
      if (token) await endSession(sql, token).catch(() => undefined);
      return json({ ok: true });
    }
    if (!row) return json({ error: "Sessão expirada. Entre novamente." }, 401);

    if (action === "usuario" && req.method === "GET") return json({ user: toAuthUser(row) });

    if (action === "senha" && req.method === "POST") {
      const body = await readJson(req);
      const password = String(body.password ?? "");
      if (password.length < 8 || password.length > 72) return json({ error: "A senha precisa ter de 8 a 72 caracteres." }, 400);
      const [updated] = await sql<any[]>`
        UPDATE usuarios SET encrypted_password = ${await hashPassword(password)},
          app_metadata = app_metadata - 'must_change_password' - 'provisoria_expira'
        WHERE id = ${row.id}::uuid RETURNING *`;
      return json({ user: toAuthUser(updated) });
    }

    if (action === "link-arquivo" && req.method === "GET") {
      const bucket = url.searchParams.get("bucket") || "avatars";
      const path = (url.searchParams.get("path") || "").replace(/^\/+/, "");
      const ttl = Math.min(Math.max(Number(url.searchParams.get("ttl")) || 86400, 60), 60 * 60 * 24 * 30);
      if (!path.startsWith(`${row.id}/`) || path.includes("..")) return json({ error: "Sem permissão" }, 403);
      return json({ signedUrl: signedFileUrl(bucket, path, ttl), path });
    }

    return json({ error: "Rota não encontrada" }, 404);
  }

  if (pathname.startsWith("/api/arquivos/")) {
    const target = splitFilePath(pathname);
    if (!target) return json({ error: "Arquivo inválido" }, 400);
    const { bucket, path } = target;

    if (req.method === "GET" || req.method === "HEAD") {
      if (!checkFileUrl(bucket, path, url.searchParams.get("e") ?? "", url.searchParams.get("s") ?? "")) {
        return new Response("Link vencido ou inválido", { status: 403 });
      }
      const file = await readFile(bucket, path);
      if (!file) return new Response("Arquivo não encontrado", { status: 404 });
      return new Response(req.method === "HEAD" ? null : new Uint8Array(file.data), {
        status: 200,
        headers: {
          "content-type": file.content_type,
          "content-length": String(file.data.byteLength),
          "cache-control": "private, max-age=86400",
          "x-content-type-options": "nosniff",
        },
      });
    }

    if (req.method === "PUT" || req.method === "POST") {
      const token = url.searchParams.get("token");
      let allowed = false;
      if (token) allowed = checkUploadToken(bucket, path, token);
      else {
        // Envio direto só na própria pasta (<id da conta>/...), como a regra do Storage.
        const row = await userFromToken(await getSql(), bearer(req));
        allowed = !!row && path.startsWith(`${row.id}/`);
      }
      if (!allowed) return json({ error: "Envio não autorizado. Tente de novo." }, 403);
      const type = (req.headers.get("content-type") ?? "").split(";")[0]!.trim().toLowerCase();
      if (bucket === "avatars" && !IMAGE_TYPES.has(type)) return json({ error: "Envie uma imagem JPG, PNG ou WebP." }, 415);
      const declared = Number(req.headers.get("content-length") ?? 0);
      if (declared > MAX_UPLOAD) return json({ error: "Arquivo grande demais (máximo 5 MB)." }, 413);
      const bytes = new Uint8Array(await req.arrayBuffer());
      if (!bytes.byteLength) return json({ error: "Arquivo vazio." }, 400);
      if (bytes.byteLength > MAX_UPLOAD) return json({ error: "Arquivo grande demais (máximo 5 MB)." }, 413);
      await saveFile(bucket, path, bytes, type);
      return json({ path, Key: `${bucket}/${path}` });
    }

    return json({ error: "Método não permitido" }, 405);
  }

  return null;
}
