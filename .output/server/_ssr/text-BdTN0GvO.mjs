// node_modules/.nitro/vite/services/ssr/assets/text-BdTN0GvO.js
/** Ligações que ficam minúsculas no meio do nome (São João del-Rei, Rio de Janeiro). */
var LOWER = /* @__PURE__ */ new Set([
	"e",
	"da",
	"das",
	"de",
	"del",
	"di",
	"do",
	"dos",
	"du",
	"em",
	"na",
	"nas",
	"no",
	"nos",
	"y"
]);
/** Siglas que ficam inteiras em maiúsculas. */
var UPPER = /* @__PURE__ */ new Set([
	"dj",
	"mc",
	"mpb",
	"edm",
	"uk",
	"usa",
	"eua",
	"df",
	"ii",
	"iii",
	"iv"
]);
var capitalize = (word) => word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1);
/**
* Primeira letra de cada palavra em maiúscula e o resto em minúscula.
* Mantém minúsculas as ligações (da, de, do, e…) fora do início e em maiúsculas
* siglas como DJ, MC e MPB. Também capitaliza depois de hífen e apóstrofo
* (Pagode-Romântico, D'Ávila). Espaços repetidos viram um só.
*/
function titleCase(value) {
	return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR").split(" ").map((word, i) => {
		if (!word) return word;
		if (UPPER.has(word)) return word.toLocaleUpperCase("pt-BR");
		if (i > 0 && LOWER.has(word)) return word;
		return word.split(/([-'’])/).map((part, j) => /^[-'’]$/.test(part) ? part : j > 0 && LOWER.has(part) ? part : capitalize(part)).join("");
	}).join(" ");
}
/** UF sempre em maiúsculas: "se" → "SE". */
var upperUf = (value) => value.trim().toLocaleUpperCase("pt-BR");
/** Telefone no padrão do app: (00)00000-0000. */
function maskPhone(v) {
	const d = v.replace(/\D/g, "").slice(0, 11);
	if (d.length <= 2) return d ? `(${d}` : "";
	if (d.length <= 7) return `(${d.slice(0, 2)})${d.slice(2)}`;
	return `(${d.slice(0, 2)})${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
}
export { titleCase as n, upperUf as r, maskPhone as t };
