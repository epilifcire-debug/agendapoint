// Login por usuário OU e-mail. Contas criadas só com usuário ganham um e-mail
// interno de login (nunca recebe mensagens); o e-mail real, se houver, fica no
// perfil como contato. O usuário é único porque o e-mail de login é único.

export const LOGIN_DOMAIN = "login.agendapoint.efcsys.com";

/** 3 a 30 caracteres: letras minúsculas, números, ponto, hífen e sublinhado. */
export const USERNAME_RE = /^[a-z0-9](?:[a-z0-9._-]{1,28})[a-z0-9]$/;

export const normalizeUsername = (value: string) => value.trim().toLowerCase();

/** "dudamekss" → "dudamekss@login.agendapoint.efcsys.com"; e-mail fica como está. */
export function loginEmail(login: string) {
  const value = login.trim().toLowerCase();
  return value.includes("@") ? value : `${value}@${LOGIN_DOMAIN}`;
}

/** Usuário de uma conta a partir do e-mail de login (null se for e-mail real). */
export function usernameFromEmail(email: string | null | undefined) {
  const suffix = `@${LOGIN_DOMAIN}`;
  return email && email.endsWith(suffix) ? email.slice(0, -suffix.length) : null;
}

/** Senha provisória padrão das contas criadas pelo Master; trocada no primeiro acesso. */
export const PROVISIONAL_PASSWORD = "123mudar";

export const mustChangePassword = (user: { app_metadata?: Record<string, unknown> } | null | undefined) =>
  user?.app_metadata?.must_change_password === true;
