/**
 * Rotas HTTP próprias (fora das server functions): login, sessão e arquivos.
 * Chamadas por src/server.ts antes do TanStack Start.
 */
import { getSql } from "./pg.server";
import { endSession, hashPassword, signInWithPassword, toAuthUser, userFromToken } from "./authCore.server";
import { checkFileUrl, checkUploadToken, readFile, saveFile, signedFileUrl } from "./pgClient.server";

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });

const bearer = (req: Request) => {
  const h = req.headers.get("authorization") ?? "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() : null;
};

const MAX_UPLOAD = 6 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

// Freio simples contra tentativa de senha em sequência (por IP, em memória).
const tries = new Map<string, { n: number; at: number }>();
function tooMany(ip: string) {
  const t = tries.get(ip);
  if (!t || Date.now() - t.at > 5 * 60_000) return false;
  return t.n >= 10;
}
function countFail(ip: string) {
  const t = tries.get(ip);
  if (!t || Date.now() - t.at > 5 * 60_000) tries.set(ip, { n: 1, at: Date.now() });
  else t.n += 1;
  if (tries.size > 5000) tries.clear();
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
      if (tooMany(ip)) return json({ error: "Muitas tentativas. Espere alguns minutos e tente de novo." }, 429);
      const body = await readJson(req);
      const email = String(body.email ?? "").trim().toLowerCase().slice(0, 200);
      const password = String(body.password ?? "").slice(0, 200);
      if (!email || !password) return json({ error: "Invalid login credentials" }, 400);
      const r = await signInWithPassword(sql, email, password);
      if ("error" in r) {
        countFail(ip);
        return json({ error: r.error }, 400);
      }
      return json({ session: r.session });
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
          app_metadata = app_metadata - 'must_change_password'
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
