import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const accountId = z.object({ id: z.string().uuid() });

/** producer = Administrador Produtor; point = Administrador Point (só vê); admin = legado. */
export type AccountKind = "admin" | "producer" | "point";
const ROLE_OF: Record<Exclude<AccountKind, "admin">, "admin_producer" | "admin_point"> = { producer: "admin_producer", point: "admin_point" };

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
    const kindOf = (id: string): AccountKind | null => (admins.has(id) ? "admin" : producers.has(id) ? "producer" : points.has(id) ? "point" : null);
    const accounts: { id: string; email: string; name: string; active: boolean; createdAt: string; kind: AccountKind }[] = [];
    for (let page = 1; ; page++) {
      const { data, error: usersError } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 100 });
      if (usersError) throw usersError;
      for (const user of data.users) {
        const kind = kindOf(user.id);
        if (kind) accounts.push({
          id: user.id, email: user.email ?? "Sem e-mail", name: String(user.user_metadata?.full_name ?? ""), createdAt: user.created_at, kind,
          active: !user.banned_until || new Date(user.banned_until).getTime() <= Date.now(),
        });
      }
      if (data.users.length < 100) break;
    }
    return accounts.sort((a, b) => a.email.localeCompare(b.email));
  });

/** O Master cria a conta já com senha: sem convite por e-mail nem confirmação. */
export const createAdminAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({
    name: z.string().trim().min(2, "Informe o nome.").max(100),
    email: z.string().trim().email("Use um e-mail como nome@exemplo.com.").transform((email) => email.toLowerCase()),
    password: z.string().min(8, "A senha precisa de pelo menos 8 caracteres.").max(72),
    kind: z.enum(["producer", "point"]),
  }).parse(input))
  .handler(async ({ context, data }) => {
    const { assertMaster } = await import("@/server/adminGuard.server");
    await assertMaster(context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.name },
    });
    if (error) {
      if (/already|registered|exists/i.test(error.message)) throw new Error("Já existe uma conta com este e-mail.");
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
    const { error } = await db.auth.admin.updateUserById(data.id, { password: data.password });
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