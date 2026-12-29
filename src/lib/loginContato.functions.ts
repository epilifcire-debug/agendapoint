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
    const { getSql } = await import("@/server/pg.server");
    const { findUserById, signInWithPassword } = await import("@/server/authCore.server");
    const sql = await getSql();
    const { contar, excedeu } = await import("@/server/recuperarSenha.server");
    // mesmo freio do login normal (10 erros em 5 min por login)
    if (await excedeu(sql, `login:${data.email}`, 10, 300)) return falha;
    const [conta] = await sql<{ id: string }[]>`
      SELECT id FROM usuarios
      WHERE lower(trim(coalesce(user_metadata->>'contact_email', ''))) = ${data.email}
      ORDER BY created_at LIMIT 1`;
    const row = conta ? await findUserById(sql, conta.id) : null;
    if (!row) return falha;
    const r = await signInWithPassword(sql, row.email, data.password);
    if ("error" in r) { await contar(sql, `login:${data.email}`, 300); return falha; }
    // duas etapas: ainda sem sessão; o app pede o código do autenticador
    if ("etapa" in r) return { ok: true as const, etapa: r.etapa, etapa_token: r.etapaToken };
    return { ok: true as const, access_token: r.session.access_token, refresh_token: r.session.refresh_token };
  });
