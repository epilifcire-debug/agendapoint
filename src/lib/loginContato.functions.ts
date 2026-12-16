import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { LOGIN_DOMAIN } from "@/lib/login";

/**
 * Entrar com o e-mail de contato. As contas criadas pelo Master têm um e-mail
 * interno de login (usuario@login...) e o e-mail real fica só no perfil.
 * Aqui o servidor acha a conta pelo e-mail de contato e faz o login,
 * sem revelar ao navegador qual usuário pertence a qual e-mail.
 */
export const entrarComEmailContato = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({
    email: z.string().trim().toLowerCase().email().max(200),
    password: z.string().min(1).max(200),
  }).parse(input))
  .handler(async ({ data }) => {
    const falha = { ok: false as const };
    if (data.email.endsWith(`@${LOGIN_DOMAIN}`)) return falha;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let loginInterno: string | null = null;
    for (let page = 1; page <= 20 && !loginInterno; page++) {
      const { data: lista, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 200 });
      if (error) return falha;
      const achado = lista.users.find((u) =>
        String((u.user_metadata as Record<string, unknown> | null)?.contact_email ?? "").trim().toLowerCase() === data.email);
      if (achado?.email) loginInterno = achado.email;
      if (lista.users.length < 200) break;
    }
    if (!loginInterno) return falha;
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) return falha;
    const { createClient } = await import("@supabase/supabase-js");
    const anon = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: sessao, error } = await anon.auth.signInWithPassword({ email: loginInterno, password: data.password });
    if (error || !sessao.session) return falha;
    return { ok: true as const, access_token: sessao.session.access_token, refresh_token: sessao.session.refresh_token };
  });
