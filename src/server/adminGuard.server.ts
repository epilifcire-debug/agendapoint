import type { SupabaseClient } from "@supabase/supabase-js";
import { getRoles, type RoleInfo } from "./roles.server";

/** Throws unless the current user has an administrative role (admin or admin_master). */
export async function assertAdmin(
  _supabase: SupabaseClient<any, any, any>,
  userId: string,
): Promise<RoleInfo> {
  const roles = await getRoles(userId);
  if (!roles.isAdmin) throw new Error("Acesso restrito");
  return roles;
}

/** Throws unless the current user is the Admin Master. */
export async function assertMaster(userId: string): Promise<RoleInfo> {
  const roles = await getRoles(userId);
  if (!roles.isMaster) throw new Error("Acesso restrito");
  return roles;
}

/** Master, Administrador, Produtor or Point: anyone who may see some artist. */
export async function assertManager(userId: string): Promise<RoleInfo> {
  const roles = await getRoles(userId);
  if (!roles.isAdmin && !roles.isProducer && !roles.isPoint) throw new Error("Acesso restrito");
  return roles;
}

export type ArtistNeed = "read" | "profile" | "agenda";

/**
 * Checks what this user may do with one managed artist.
 *  - Master: everything.
 *  - Administrador: only artists they own (owner_admin_id).
 *  - Admin Produtor: read + "agenda" (shows + gallery) of artists linked to them.
 *  - Administrador Point: "read" of every artist.
 */
export async function assertArtistAccess(userId: string, artistId: string, need: ArtistNeed) {
  const roles = await assertManager(userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: artist } = await supabaseAdmin
    .from("managed_artists").select("id, owner_admin_id, producer_id").eq("id", artistId).maybeSingle();
  const ok = !!artist && (
    roles.isMaster ||
    (roles.isAdmin && artist.owner_admin_id === userId) ||
    (roles.isProducer && need !== "profile" && artist.producer_id === userId) ||
    (roles.isPoint && need === "read")
  );
  if (!ok || !artist) throw new Error("Artista não encontrado ou sem permissão.");
  return { roles, artist: artist as { id: string; owner_admin_id: string; producer_id: string | null } };
}
