// Cliente do banco para o servidor (antes: Supabase com service role).
// Agora fala direto com o Postgres da Shard, no schema do app, com a mesma forma
// de uso do supabase-js (from, auth.admin, storage). Sem RLS: quem chama confere a permissão.
// Use só em código de servidor:
//   const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
import { createDbClient } from "@/server/pgClient.server";

export const supabaseAdmin = createDbClient();
