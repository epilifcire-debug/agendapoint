import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PROVISIONAL_PASSWORD, USERNAME_RE, loginEmail, normalizeUsername, usernameFromEmail } from "@/lib/login";

const accountId = z.object({ id: z.string().uuid() });

/** producer = Administrador Produtor; point = Administrador Point (só vê); admin = legado. */
export type AccountKind = "master" | "admin" | "producer" | "point";
const ROLE_OF: Record<"producer" | "point", "admin_producer" | "admin_point"> = { producer: "admin_producer", point: "admin_point" };

async function requireMediumAdmin(id: string, callerId: string) {
  if (id === callerId) throw new Error("Você não pode alterar sua própria conta.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: roles, error } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", id);
  if (error) throw error;
  // Administrador ou Admin Produtor; o Master nunca é alterado por aqui.
  if (!roles?.some((row) => row.role === "admin" || row.role === "admin_producer" || row.role === "admin_point") || roles.some((row) => row.role === "admin_master")) {
    throw new Error("Conta não encontrada.");
  }
  return supabaseAdmin;
}

export const listAdminAccounts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { assertMaster } = await import("@/server/adminGuard.server");
    await assertMaster(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: roles, error } = await supabaseAdmin.from("user_roles").select("user_id, role").in("role", ["admin", "admin_master", "admin_producer", "admin_point"]);
    if (error) throw error;
    const masters = new Set((roles ?? []).filter((row) => row.role === "admin_master").map((row) => row.user_id));
    const admins = new Set((roles ?? []).filter((row) => row.role === "admin" && !masters.has(row.user_id)).map((row) => row.user_id));
    const producers = new Set((roles ?? []).filter((row) => row.role === "admin_producer" && !masters.has(row.user_id) && !admins.has(row.user_id)).map((row) => row.user_id));
    const points = new Set((roles ?? []).filter((row) => row.role === "admin_point" && !masters.has(row.user_id)).map((row) => row.user_id));
    const kindOf = (id: string): AccountKind | null => (masters.has(id) ? "master" : admins.has(id) ? "admin" : producers.has(id) ? "producer" : points.has(id) ? "point" : null);
    // Artistas ligados a cada produtor (para a tela de Usuários).
    const { data: linked } = await supabaseAdmin.from("managed_artists").select("producer_id").not("producer_id", "is", null);
    const artistCount = new Map<string, number>();
    for (const row of linked ?? []) if (row.producer_id) artistCount.set(row.producer_id, (artistCount.get(row.producer_id) ?? 0) + 1);
    const accounts: {
      id: string; email: string; username: string | null; name: string; active: boolean; createdAt: string; kind: AccountKind;
      lastSignInAt: string | null; provisional: boolean; artists: number; isSelf: boolean;
    }[] = [];
    for (let page = 1; ; page++) {
      const { data, error: usersError } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 100 });
      if (usersError) throw usersError;
      for (const user of data.users) {
        const kind = kindOf(user.id);
        if (kind) accounts.push({
          id: user.id, username: usernameFromEmail(user.email), email: String(user.user_metadata?.contact_email ?? (usernameFromEmail(user.email) ? "" : user.email ?? "")), name: String(user.user_metadata?.full_name ?? ""), createdAt: user.created_at, kind,
          active: !user.banned_until || new Date(user.banned_until).getTime() <= Date.now(),
          lastSignInAt: user.last_sign_in_at ?? null,
          provisional: user.app_metadata?.must_change_password === true,
          artists: artistCount.get(user.id) ?? 0,
          isSelf: user.id === context.userId,
        });
      }
      if (data.users.length < 100) break;
    }
    return accounts.sort((a, b) => (a.name || a.username || a.email).localeCompare(b.name || b.username || b.email));
  });

/** O Master cria a conta já com senha: sem convite por e-mail nem confirmação. */
export const createAdminAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({
    name: z.string().trim().min(2).max(100),
    username: z.string().transform(normalizeUsername).refine((v) => USERNAME_RE.test(v), "Usuário: 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado."),
    email: z.string().trim().toLowerCase().max(200).optional().refine((v) => !v || z.string().email().safeParse(v).success, "E-mail inválido."),
    password: z.string().min(8, "A senha precisa de pelo menos 8 caracteres.").max(72),
    kind: z.enum(["producer", "point"]),
  }).parse(input))
  .handler(async ({ context, data }) => {
    const { assertMaster } = await import("@/server/adminGuard.server");
    await assertMaster(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // O login é o usuário; o e-mail (opcional) fica só como contato.
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: loginEmail(data.username),
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.name, username: data.username, contact_email: data.email || null },
      // Senha provisória: o app pede uma senha nova no primeiro acesso.
      app_metadata: { must_change_password: true },
    });
    if (error) {
      if (/already|registered|exists/i.test(error.message)) throw new Error(`O usuário "${data.username}" já existe. Escolha outro.`);
      throw new Error(error.message);
    }
    const { error: roleError } = await supabaseAdmin.from("user_roles").insert({ user_id: created.user.id, role: ROLE_OF[data.kind] });
    if (roleError) {
      // A conta acabou de nascer aqui: apagar é seguro e evita uma conta sem papel.
      await supabaseAdmin.auth.admin.deleteUser(created.user.id).catch(() => undefined);
      throw new Error("Não foi possível criar a conta. Tente de novo.");
    }
    return { ok: true };
  });

/** O Master define uma nova senha para um Produtor ou Point. */
export const setAdminAccountPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => accountId.extend({
    password: z.string().min(8, "A senha precisa de pelo menos 8 caracteres.").max(72),
  }).parse(input))
  .handler(async ({ context, data }) => {
    const { assertMaster } = await import("@/server/adminGuard.server");
    await assertMaster(context.userId);
    const db = await requireMediumAdmin(data.id, context.userId);
    const { data: current } = await db.auth.admin.getUserById(data.id);
    const { error } = await db.auth.admin.updateUserById(data.id, {
      password: data.password,
      // Senha definida pelo Master é provisória: a pessoa troca ao entrar.
      app_metadata: { ...(current?.user?.app_metadata ?? {}), must_change_password: true },
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const setAdminAccountActive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => accountId.extend({ active: z.boolean() }).parse(input))
  .handler(async ({ context, data }) => {
    const { assertMaster } = await import("@/server/adminGuard.server");
    await assertMaster(context.userId);
    const db = await requireMediumAdmin(data.id, context.userId);
    const { error } = await db.auth.admin.updateUserById(data.id, { ban_duration: data.active ? "none" : "876000h" });
    if (error) throw error;
    (await import("@/server/roles.server")).forgetRoles(data.id);
    return { ok: true };
  });

export const deleteAdminAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => accountId.parse(input))
  .handler(async ({ context, data }) => {
    const { assertMaster } = await import("@/server/adminGuard.server");
    await assertMaster(context.userId);
    const db = await requireMediumAdmin(data.id, context.userId);
    // Child ownership is denormalized: update it explicitly after transferring the artist.
    const { error: transferError } = await db.from("managed_artists")
      .update({ owner_admin_id: context.userId }).eq("owner_admin_id", data.id);
    if (transferError) throw transferError;
    for (const table of ["managed_artist_events", "managed_artist_media"] as const) {
      const { error: childError } = await db.from(table)
        .update({ owner_admin_id: context.userId }).eq("owner_admin_id", data.id);
      if (childError) throw new Error("A transferência dos dados do artista não terminou. A conta não foi excluída; tente novamente.");
    }
    const { error } = await db.auth.admin.deleteUser(data.id);
    if (error) throw new Error("Artistas transferidos ao Master, mas a exclusão da conta falhou. Tente novamente.");
    (await import("@/server/roles.server")).forgetRoles(data.id);
    return { ok: true };
  });
/** Troca da própria senha no primeiro acesso (ou depois de o Master redefinir). */
export const changeOwnPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({
    password: z.string().min(8).max(72).refine((v) => v.toLowerCase() !== PROVISIONAL_PASSWORD, "Escolha uma senha diferente da provisória."),
  }).parse(input))
  .handler(async ({ context, data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: current, error: readError } = await supabaseAdmin.auth.admin.getUserById(context.userId);
    if (readError || !current?.user) throw new Error("Não foi possível confirmar sua conta. Entre de novo.");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      password: data.password,
      app_metadata: { ...(current.user.app_metadata ?? {}), must_change_password: false },
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
