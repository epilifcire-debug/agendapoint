// node_modules/.nitro/vite/services/ssr/assets/login-CiSgp8MC.js
var LOGIN_DOMAIN = "login.agendapoint.efcsys.com";
/** 3 a 30 caracteres: letras minúsculas, números, ponto, hífen e sublinhado. */
var USERNAME_RE = /^[a-z0-9](?:[a-z0-9._-]{1,28})[a-z0-9]$/;
var normalizeUsername = (value) => value.trim().toLowerCase();
/** "dudamekss" → "dudamekss@login.agendapoint.efcsys.com"; e-mail fica como está. */
function loginEmail(login) {
	const value = login.trim().toLowerCase();
	return value.includes("@") ? value : `${value}@${LOGIN_DOMAIN}`;
}
/** Usuário de uma conta a partir do e-mail de login (null se for e-mail real). */
function usernameFromEmail(email) {
	const suffix = `@${LOGIN_DOMAIN}`;
	return email && email.endsWith(suffix) ? email.slice(0, -suffix.length) : null;
}
var mustChangePassword = (user) => user?.app_metadata?.must_change_password === true;
export { usernameFromEmail as a, normalizeUsername as i, loginEmail as n, mustChangePassword as r, USERNAME_RE as t };
