import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** E-mail de contato mostrado no início, nos Termos e na Privacidade. O Master troca em Configurações. */
export const getContato = createServerFn({ method: "GET" }).handler(async () => {
  const { getSql } = await import("@/server/pg.server");
  const sql = await getSql();
  const [r] = await sql<{ valor: string | null }[]>`SELECT valor FROM configuracoes WHERE chave = 'contato_email'`;
  return { email: r?.valor?.trim() || null };
});

export const setContato = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({
    email: z.string().trim().toLowerCase().max(200).refine((v) => !v || z.string().email().safeParse(v).success, "E-mail inválido."),
  }).parse(input))
  .handler(async ({ context, data }) => {
    const { assertMaster } = await import("@/server/adminGuard.server");
    await assertMaster(context.userId);
    const { getSql } = await import("@/server/pg.server");
    const sql = await getSql();
    await sql`INSERT INTO configuracoes (chave, valor, updated_at) VALUES ('contato_email', ${data.email || null}, now())
      ON CONFLICT (chave) DO UPDATE SET valor = excluded.valor, updated_at = now()`;
    return { email: data.email || null };
  });
