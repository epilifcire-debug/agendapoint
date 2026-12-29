/**
 * Cliente do navegador (antes: supabase-js). Agora o login é do próprio app,
 * no Postgres da Shard: este arquivo guarda a sessão no aparelho e fala com
 * /api/auth e /api/arquivos. Mantém os mesmos nomes (supabase.auth.*,
 * supabase.storage.*) para as telas continuarem iguais.
 */

type User = {
  id: string;
  email: string;
  user_metadata: Record<string, any>;
  app_metadata: Record<string, any>;
  banned_until: string | null;
  created_at: string;
  [key: string]: unknown;
};
type Session = { access_token: string; refresh_token: string; expires_at: number; expires_in: number; token_type: string; user: User };
type AuthError = { message: string; status?: number; name: string };
type AuthEvent = "INITIAL_SESSION" | "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED" | "TOKEN_REFRESHED";
type Listener = (event: AuthEvent, session: Session | null) => void;

const STORAGE_KEY = "agendapoint.sessao";
const listeners = new Set<Listener>();
const hasWindow = () => typeof window !== "undefined";

const authError = (message: string, status?: number): AuthError => ({ message, status, name: "AuthApiError" });

function readSession(): Session | null {
  if (!hasWindow()) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (!s?.access_token || (s.expires_at && s.expires_at * 1000 < Date.now())) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

function writeSession(session: Session | null) {
  if (!hasWindow()) return;
  if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(STORAGE_KEY);
}

function emit(event: AuthEvent, session: Session | null) {
  for (const fn of Array.from(listeners)) {
    try {
      fn(event, session);
    } catch (e) {
      console.error(e);
    }
  }
}

async function api<T>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<{ data: T | null; status: number; error: string | null }> {
  const { token, ...rest } = init;
  const headers = new Headers(rest.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (rest.body && typeof rest.body === "string") headers.set("content-type", "application/json");
  try {
    const r = await fetch(path, { ...rest, headers, credentials: "same-origin" });
    const body = (await r.json().catch(() => ({}))) as any;
    if (!r.ok) return { data: null, status: r.status, error: String(body?.error ?? `Erro ${r.status}`) };
    return { data: body as T, status: r.status, error: null };
  } catch {
    return { data: null, status: 0, error: "Sem conexão. Confira a internet e tente de novo." };
  }
}

async function fetchUser(session: Session): Promise<{ user: User | null; error: AuthError | null }> {
  const r = await api<{ user: User }>("/api/auth/usuario", { method: "GET", token: session.access_token });
  if (r.status === 401) {
    writeSession(null);
    emit("SIGNED_OUT", null);
    return { user: null, error: authError("Sessão expirada. Entre novamente.", 401) };
  }
  if (!r.data?.user) return { user: null, error: authError(r.error ?? "Não foi possível ler a conta.", r.status) };
  writeSession({ ...session, user: r.data.user });
  return { user: r.data.user, error: null };
}

// ===== Duas etapas (Google Authenticator) =====
export type Etapa = "codigo" | "cadastrar";
export type QrAutenticador = { endereco: string; chave: string; svg: string };
const ETAPA_KEY = "agendapoint.etapa"; // token da etapa (10 min); some com a aba
export function guardarEtapa(token: string | null) {
  if (!hasWindow()) return;
  if (token) window.sessionStorage.setItem(ETAPA_KEY, token);
  else window.sessionStorage.removeItem(ETAPA_KEY);
}
const lerEtapa = () => (hasWindow() ? window.sessionStorage.getItem(ETAPA_KEY) : null);
// grava a sessão sem avisar ainda: quem chama avisa (avisarEntrada) quando o painel vai abrir
function entrou(session: Session) {
  guardarEtapa(null);
  writeSession(session);
}
export const duasEtapas = {
  /** A página recarregou no meio (ex.: voltou do autenticador): qual etapa continua aberta. */
  async aberta(): Promise<Etapa | null> {
    const t = lerEtapa();
    if (!t) return null;
    const r = await api<{ etapa: Etapa | null }>("/api/auth/etapa/estado", { method: "POST", body: JSON.stringify({ etapa_token: t }) });
    if (!r.data?.etapa) guardarEtapa(null);
    return r.data?.etapa ?? null;
  },
  async confirmar(codigo: string) {
    const r = await api<{ session: Session }>("/api/auth/etapa/confirmar", { method: "POST", body: JSON.stringify({ etapa_token: lerEtapa(), codigo }) });
    if (!r.data?.session) throw new Error(r.error ?? "Não foi possível conferir o código.");
    entrou(r.data.session);
  },
  /** Logo depois da senha (sem nada) ou pelo Perfil (senha e, se já tem cadastro, o código atual). */
  async iniciar(b: { senha?: string; codigo?: string } = {}): Promise<QrAutenticador> {
    const r = await api<QrAutenticador>("/api/auth/duas-etapas/iniciar", { method: "POST", token: readSession()?.access_token ?? null, body: JSON.stringify({ ...b, etapa_token: lerEtapa() }) });
    if (!r.data) throw new Error(r.error ?? "Não foi possível gerar o QR.");
    return r.data;
  },
  /** Devolve os 8 códigos de reserva (uma vez só) e entra com a sessão nova. */
  async ativar(codigo: string): Promise<string[]> {
    const r = await api<{ reserva: string[]; session: Session }>("/api/auth/duas-etapas/ativar", { method: "POST", token: readSession()?.access_token ?? null, body: JSON.stringify({ codigo, etapa_token: lerEtapa() }) });
    if (!r.data?.session) throw new Error(r.error ?? "Não foi possível ativar.");
    entrou(r.data.session); // o login só avança depois de "Já guardei"
    return r.data.reserva;
  },
  avisarEntrada() { const s = readSession(); if (s) emit("SIGNED_IN", s); },
  async resumo() {
    const r = await api<{ ativo: boolean; reserva: number; modo: string; admin: boolean; cadastrados: string[] }>("/api/auth/duas-etapas", { method: "GET", token: readSession()?.access_token ?? null });
    if (!r.data) throw new Error(r.error ?? "Não foi possível ler as duas etapas.");
    return r.data;
  },
  async zerar(userId: string) {
    const r = await api<{ ok: true }>("/api/auth/duas-etapas/zerar", { method: "POST", token: readSession()?.access_token ?? null, body: JSON.stringify({ user_id: userId }) });
    if (!r.data) throw new Error(r.error ?? "Não foi possível zerar.");
  },
};

// ===== Criar ou recuperar a senha por código (6 números pelo WhatsApp) =====
export const recuperarSenha = {
  async pedir(login: string) {
    const r = await api<{ ok: true; aviso: string }>("/api/auth/codigo/pedir", { method: "POST", body: JSON.stringify({ login }) });
    if (!r.data) throw new Error(r.error ?? "Não foi possível pedir o código.");
    return r.data.aviso;
  },
  /** Conta com duas etapas: código do Authenticator (ou de reserva) e a senha nova numa chamada só, e já entra. */
  async autenticador(login: string, codigo: string, senha: string) {
    const r = await api<{ session?: Session }>("/api/auth/codigo/autenticador", { method: "POST", body: JSON.stringify({ login, codigo, senha }) });
    if (!r.data?.session) throw new Error(r.error ?? "Não foi possível salvar a senha.");
    entrou(r.data.session);
  },
  async verificar(login: string, codigo: string) {
    const r = await api<{ ok: true }>("/api/auth/codigo/verificar", { method: "POST", body: JSON.stringify({ login, codigo }) });
    if (!r.data) throw new Error(r.error ?? "Não foi possível conferir o código.");
  },
  /** Grava a senha nova e entra: devolve a etapa das duas etapas, se o administrador ainda precisar dela. */
  async confirmar(login: string, codigo: string, senha: string): Promise<Etapa | null> {
    const r = await api<{ session?: Session; etapa?: Etapa; etapa_token?: string }>("/api/auth/codigo/confirmar", { method: "POST", body: JSON.stringify({ login, codigo, senha }) });
    if (r.data?.etapa && r.data.etapa_token) { guardarEtapa(r.data.etapa_token); return r.data.etapa; }
    if (!r.data?.session) throw new Error(r.error ?? "Não foi possível salvar a senha.");
    entrou(r.data.session);
    return null;
  },
};

const auth = {
  async getSession() {
    return { data: { session: readSession() }, error: null };
  },

  async getUser() {
    const session = readSession();
    if (!session) return { data: { user: null }, error: authError("Auth session missing!", 401) };
    const { user, error } = await fetchUser(session);
    return { data: { user }, error };
  },

  /** Com duas etapas, a senha certa devolve `etapa` ("codigo" ou "cadastrar") e ainda não há sessão. */
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const r = await api<{ session?: Session; etapa?: Etapa; etapa_token?: string }>("/api/auth/entrar", { method: "POST", body: JSON.stringify({ email, password, etapas: true }) });
    if (r.data?.etapa && r.data.etapa_token) {
      guardarEtapa(r.data.etapa_token);
      return { data: { user: null, session: null }, error: null, etapa: r.data.etapa };
    }
    if (!r.data?.session) return { data: { user: null, session: null }, error: authError(r.error ?? "Invalid login credentials", r.status) };
    writeSession(r.data.session);
    emit("SIGNED_IN", r.data.session);
    return { data: { user: r.data.session.user, session: r.data.session }, error: null };
  },

  /** Usado pelo login com o e-mail de contato: o servidor já criou a sessão. */
  async setSession({ access_token }: { access_token: string; refresh_token?: string }) {
    const base: Session = { access_token, refresh_token: access_token, expires_at: Math.floor(Date.now() / 1000) + 30 * 86400, expires_in: 30 * 86400, token_type: "bearer", user: null as unknown as User };
    const { user, error } = await fetchUser(base);
    if (!user) return { data: { user: null, session: null }, error };
    const session = { ...base, user };
    writeSession(session);
    emit("SIGNED_IN", session);
    return { data: { user, session }, error: null };
  },

  async refreshSession() {
    const session = readSession();
    if (!session) return { data: { user: null, session: null }, error: authError("Auth session missing!", 401) };
    const { user, error } = await fetchUser(session);
    if (!user) return { data: { user: null, session: null }, error };
    const next = { ...session, user };
    emit("TOKEN_REFRESHED", next);
    return { data: { user, session: next }, error: null };
  },

  async updateUser(attrs: { password?: string }) {
    const session = readSession();
    if (!session) return { data: { user: null }, error: authError("Auth session missing!", 401) };
    if (!attrs.password) return { data: { user: session.user }, error: null };
    const r = await api<{ user: User }>("/api/auth/senha", { method: "POST", token: session.access_token, body: JSON.stringify({ password: attrs.password }) });
    if (!r.data?.user) return { data: { user: null }, error: authError(r.error ?? "Não foi possível salvar a senha.", r.status) };
    const next = { ...session, user: r.data.user };
    writeSession(next);
    emit("USER_UPDATED", next);
    return { data: { user: r.data.user }, error: null };
  },

  async signOut() {
    const session = readSession();
    writeSession(null);
    if (session) await api("/api/auth/sair", { method: "POST", token: session.access_token });
    emit("SIGNED_OUT", null);
    return { error: null };
  },

  async signInWithOAuth(_opts: unknown) {
    return { data: { provider: null, url: null }, error: authError("Entrar com Google não está disponível. Use usuário e senha.") };
  },

  onAuthStateChange(callback: Listener) {
    listeners.add(callback);
    // Igual ao supabase-js: avisa a sessão atual logo depois de assinar.
    queueMicrotask(() => {
      if (listeners.has(callback)) callback("INITIAL_SESSION", readSession());
    });
    return { data: { subscription: { unsubscribe: () => { listeners.delete(callback); } } } };
  },
};

// Outra aba entrou ou saiu: repassa o aviso.
if (hasWindow()) {
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    const s = readSession();
    emit(s ? "SIGNED_IN" : "SIGNED_OUT", s);
  });
}

const fileUrl = (bucket: string, path: string, query: string) =>
  `/api/arquivos/${encodeURIComponent(bucket)}/${path.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}${query}`;

async function putFile(url: string, file: Blob, contentType: string | undefined, token: string | null) {
  const headers = new Headers({ "content-type": contentType || file.type || "application/octet-stream" });
  if (token) headers.set("Authorization", `Bearer ${token}`);
  try {
    const r = await fetch(url, { method: "PUT", body: file, headers });
    const body = (await r.json().catch(() => ({}))) as any;
    if (!r.ok) return { data: null, error: { message: String(body?.error ?? "Não foi possível enviar o arquivo."), statusCode: String(r.status) } };
    return { data: { path: String(body.path ?? ""), fullPath: String(body.Key ?? "") }, error: null };
  } catch {
    return { data: null, error: { message: "Sem conexão. Confira a internet e tente de novo.", statusCode: "0" } };
  }
}

const storage = {
  from(bucket: string) {
    return {
      /** Envio para a própria pasta (<id da conta>/...). */
      upload(path: string, file: Blob, opts?: { contentType?: string; upsert?: boolean; cacheControl?: string }) {
        return putFile(fileUrl(bucket, path, ""), file, opts?.contentType, readSession()?.access_token ?? null);
      },
      /** Envio com o token que o servidor gerou (prepareManagedUpload). */
      uploadToSignedUrl(path: string, token: string, file: Blob, opts?: { contentType?: string }) {
        return putFile(fileUrl(bucket, path, `?token=${encodeURIComponent(token)}`), file, opts?.contentType, null);
      },
      async createSignedUrl(path: string, ttl: number) {
        const session = readSession();
        const r = await api<{ signedUrl: string }>(`/api/auth/link-arquivo?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(path)}&ttl=${ttl}`, { method: "GET", token: session?.access_token ?? null });
        return r.data?.signedUrl ? { data: { signedUrl: r.data.signedUrl }, error: null } : { data: null, error: { message: r.error ?? "Sem link" } };
      },
    };
  },
};

export const supabase = { auth, storage };
