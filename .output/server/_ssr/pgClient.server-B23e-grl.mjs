import { t as getSql } from "./pg.server-Cx9Adovc.mjs";
import { C as verifySignature, _ as sign, d as findUserByEmail, f as findUserById, l as endAllSessions, p as hashPassword, y as toAuthUser } from "./authCore.server-tz82_78a.mjs";
// node_modules/.nitro/vite/services/ssr/assets/pgClient.server-B23e-grl.js
var IDENT = /^[a-z_][a-z0-9_]*$/i;
var ident = (name) => {
	const n = String(name).trim();
	if (!IDENT.test(n)) throw new Error(`Nome inválido: ${n}`);
	return `"${n}"`;
};
var columnCache = /* @__PURE__ */ new Map();
async function columnTypes(table) {
	let hit = columnCache.get(table);
	if (!hit) {
		hit = (async () => {
			const rows = await (await getSql())`
        SELECT column_name, data_type, udt_name FROM information_schema.columns
        WHERE table_schema = current_schema() AND table_name = ${table}`;
			if (!rows.length) throw new Error(`Tabela não encontrada: ${table}`);
			return new Map(rows.map((r) => [r.column_name, r.data_type === "ARRAY" ? `${r.udt_name.replace(/^_/, "")}[]` : r.udt_name]));
		})().catch((e) => {
			columnCache.delete(table);
			throw e;
		});
		columnCache.set(table, hit);
	}
	return hit;
}
/**
* Valor JS → parâmetro. O postgres.js pergunta ao banco o tipo de cada parâmetro
* e converte sozinho (jsonb, uuid[], boolean, datas), então o valor vai como está.
*/
function toParam(value, type) {
	if (value === null || value === void 0) return null;
	if (type && type.endsWith("[]") && !Array.isArray(value)) return [value];
	if ((type === "jsonb" || type === "json") && typeof value === "string") try {
		return JSON.parse(value);
	} catch {
		return value;
	}
	return value;
}
var castOf = (type) => type ? `::${type === "bpchar" ? "text" : type}` : "";
function parseColumns(cols) {
	const c = (cols ?? "*").trim();
	if (!c || c === "*") return "*";
	return c.split(",").map((part) => part.trim()).filter(Boolean).map((part) => ident(part)).join(", ");
}
var Query = class {
	table;
	op = "select";
	cols = "*";
	returning = null;
	filters = [];
	orders = [];
	limitN = null;
	offsetN = null;
	payload = [];
	onConflict = null;
	ignoreDuplicates = false;
	singleMode = null;
	countMode = null;
	headOnly = false;
	constructor(table) {
		this.table = table;
		ident(table);
	}
	select(cols, opts) {
		if (this.op === "select") this.cols = parseColumns(cols);
		else this.returning = parseColumns(cols);
		if (opts?.count) this.countMode = opts.count;
		if (opts?.head) this.headOnly = true;
		return this;
	}
	insert(values) {
		this.op = "insert";
		this.payload = Array.isArray(values) ? values : [values];
		return this;
	}
	upsert(values, opts) {
		this.op = "upsert";
		this.payload = Array.isArray(values) ? values : [values];
		this.onConflict = opts?.onConflict ?? null;
		this.ignoreDuplicates = !!opts?.ignoreDuplicates;
		return this;
	}
	update(values) {
		this.op = "update";
		this.payload = [values];
		return this;
	}
	delete() {
		this.op = "delete";
		return this;
	}
	cmp(col, op, value) {
		const c = ident(col);
		this.filters.push({ sql: (p, types) => `${c} ${op} ${p(value, types.get(col.trim()))}` });
		return this;
	}
	eq(col, value) {
		if (value === null) return this.is(col, null);
		return this.cmp(col, "=", value);
	}
	neq(col, value) {
		return this.cmp(col, "<>", value);
	}
	gt(col, value) {
		return this.cmp(col, ">", value);
	}
	gte(col, value) {
		return this.cmp(col, ">=", value);
	}
	lt(col, value) {
		return this.cmp(col, "<", value);
	}
	lte(col, value) {
		return this.cmp(col, "<=", value);
	}
	like(col, value) {
		return this.cmp(col, "LIKE", value);
	}
	ilike(col, value) {
		return this.cmp(col, "ILIKE", value);
	}
	in(col, values) {
		const c = ident(col);
		const list = Array.isArray(values) ? values : [];
		this.filters.push({ sql: (p, types) => {
			if (!list.length) return "false";
			const t = types.get(col.trim());
			const base = t && !t.endsWith("[]") ? t : "text";
			return `${c} = ANY(${p(list, `${base}[]`)})`;
		} });
		return this;
	}
	is(col, value) {
		const c = ident(col);
		const v = value === null ? "NULL" : value ? "TRUE" : "FALSE";
		this.filters.push({ sql: () => `${c} IS ${v}` });
		return this;
	}
	contains(col, value) {
		const c = ident(col);
		this.filters.push({ sql: (p, types) => `${c} @> ${p(value, types.get(col.trim()))}` });
		return this;
	}
	not(col, operator, value) {
		const c = ident(col);
		const op = operator.toLowerCase();
		if (op === "is") {
			const v = value === null || value === "null" ? "NULL" : value ? "TRUE" : "FALSE";
			this.filters.push({ sql: () => `${c} IS NOT ${v}` });
		} else if (op === "eq") this.filters.push({ sql: (p, types) => `${c} IS DISTINCT FROM ${p(value, types.get(col.trim()))}` });
		else if (op === "in") {
			const list = Array.isArray(value) ? value : String(value).replace(/^\(|\)$/g, "").split(",").map((s) => s.trim());
			this.filters.push({ sql: (p, types) => list.length ? `NOT (${c} = ANY(${p(list, `${types.get(col.trim()) ?? "text"}[]`)}))` : "true" });
		} else throw new Error(`Filtro not(${operator}) não suportado`);
		return this;
	}
	match(obj) {
		for (const [k, v] of Object.entries(obj)) this.eq(k, v);
		return this;
	}
	filter(col, operator, value) {
		const map = {
			eq: "=",
			neq: "<>",
			gt: ">",
			gte: ">=",
			lt: "<",
			lte: "<=",
			like: "LIKE",
			ilike: "ILIKE"
		};
		if (operator === "is") return this.is(col, value);
		if (operator === "in") return this.in(col, Array.isArray(value) ? value : String(value).replace(/^\(|\)$/g, "").split(","));
		const op = map[operator];
		if (!op) throw new Error(`Filtro ${operator} não suportado`);
		return this.cmp(col, op, value);
	}
	order(col, opts) {
		const dir = opts?.ascending === false ? "DESC" : "ASC";
		const nulls = opts?.nullsFirst === void 0 ? "" : opts.nullsFirst ? " NULLS FIRST" : " NULLS LAST";
		this.orders.push(`${ident(col)} ${dir}${nulls}`);
		return this;
	}
	limit(n) {
		this.limitN = Math.max(0, Math.floor(n));
		return this;
	}
	range(from, to) {
		this.offsetN = Math.max(0, Math.floor(from));
		this.limitN = Math.max(0, Math.floor(to) - Math.floor(from) + 1);
		return this;
	}
	maybeSingle() {
		this.singleMode = "maybe";
		return this;
	}
	single() {
		this.singleMode = "one";
		return this;
	}
	throwOnError() {
		return this;
	}
	then(onfulfilled, onrejected) {
		return this.run().then(onfulfilled, onrejected);
	}
	async run() {
		try {
			const sql = await getSql();
			const types = await columnTypes(this.table);
			const params = [];
			const p = (value, type) => {
				params.push(toParam(value, type));
				return `$${params.length}${castOf(type)}`;
			};
			const where = this.filters.length ? ` WHERE ${this.filters.map((f) => f.sql(p, types)).join(" AND ")}` : "";
			const table = ident(this.table);
			let text;
			const wantsRows = this.op === "select" || this.returning !== null;
			const ret = this.returning !== null ? ` RETURNING ${this.returning}` : "";
			if (this.op === "select") {
				if (this.headOnly) text = `SELECT count(*)::int AS n FROM ${table}${where}`;
				else {
					text = `SELECT ${this.cols} FROM ${table}${where}`;
					if (this.orders.length) text += ` ORDER BY ${this.orders.join(", ")}`;
					if (this.limitN !== null) text += ` LIMIT ${this.limitN}`;
					if (this.offsetN !== null) text += ` OFFSET ${this.offsetN}`;
				}
			} else if (this.op === "insert" || this.op === "upsert") {
				if (!this.payload.length) return {
					data: wantsRows ? [] : null,
					error: null,
					status: 201
				};
				const keys = Array.from(new Set(this.payload.flatMap((r) => Object.keys(r).filter((k) => r[k] !== void 0))));
				for (const k of keys) if (!types.has(k)) throw Object.assign(/* @__PURE__ */ new Error(`Coluna desconhecida: ${k}`), { code: "PGRST204" });
				const valuesSql = this.payload.map((row) => `(${keys.map((k) => row[k] === void 0 ? "DEFAULT" : p(row[k], types.get(k))).join(", ")})`).join(", ");
				text = `INSERT INTO ${table} (${keys.map(ident).join(", ")}) VALUES ${valuesSql}`;
				if (this.op === "upsert") {
					const conflict = (this.onConflict ?? "id").split(",").map((s) => ident(s)).join(", ");
					const updates = keys.filter((k) => !(this.onConflict ?? "id").split(",").map((s) => s.trim()).includes(k));
					text += this.ignoreDuplicates || !updates.length ? ` ON CONFLICT (${conflict}) DO NOTHING` : ` ON CONFLICT (${conflict}) DO UPDATE SET ${updates.map((k) => `${ident(k)} = EXCLUDED.${ident(k)}`).join(", ")}`;
				}
				text += ret;
			} else if (this.op === "update") {
				const row = this.payload[0] ?? {};
				const keys = Object.keys(row).filter((k) => row[k] !== void 0);
				if (!keys.length) return {
					data: wantsRows ? [] : null,
					error: null,
					status: 204
				};
				for (const k of keys) if (!types.has(k)) throw Object.assign(/* @__PURE__ */ new Error(`Coluna desconhecida: ${k}`), { code: "PGRST204" });
				text = `UPDATE ${table} SET ${keys.map((k) => `${ident(k)} = ${p(row[k], types.get(k))}`).join(", ")}${where}${ret}`;
			} else text = `DELETE FROM ${table}${where}${ret}`;
			const rows = await sql.unsafe(text, params);
			if (this.headOnly) return {
				data: null,
				error: null,
				count: Number(rows[0]?.n ?? 0),
				status: 200
			};
			const list = Array.from(rows);
			const count = this.countMode ? list.length : null;
			if (!wantsRows) return {
				data: null,
				error: null,
				count,
				status: this.op === "insert" ? 201 : 204
			};
			if (this.singleMode === "maybe") {
				if (list.length > 1) return {
					data: null,
					error: {
						message: "JSON object requested, multiple (or no) rows returned",
						code: "PGRST116"
					},
					status: 406
				};
				return {
					data: list[0] ?? null,
					error: null,
					count,
					status: 200
				};
			}
			if (this.singleMode === "one") {
				if (list.length !== 1) return {
					data: null,
					error: {
						message: "JSON object requested, multiple (or no) rows returned",
						code: "PGRST116",
						details: `The result contains ${list.length} rows`
					},
					status: 406
				};
				return {
					data: list[0],
					error: null,
					count,
					status: 200
				};
			}
			return {
				data: list,
				error: null,
				count,
				status: 200
			};
		} catch (e) {
			const error = {
				message: e?.message ?? String(e),
				code: e?.code,
				details: e?.detail ?? null,
				hint: e?.hint ?? null
			};
			if (error.code !== "23505" && error.code !== "PGRST116") console.error(`[db] ${this.op} ${this.table}:`, error.message);
			return {
				data: null,
				error,
				status: 400
			};
		}
	}
};
function banUntil(duration) {
	if (duration === void 0) return void 0;
	if (!duration || duration === "none") return null;
	const m = /^(\d+)h$/.exec(duration);
	const hours = m ? Number(m[1]) : 876e3;
	return new Date(Date.now() + hours * 36e5).toISOString();
}
var fail = (message, code) => ({
	data: { user: null },
	error: {
		message,
		code,
		status: 400,
		name: "AuthApiError"
	}
});
var authAdmin = {
	async createUser(attrs) {
		try {
			const sql = await getSql();
			const email = String(attrs.email ?? "").trim().toLowerCase();
			if (!email) return fail("E-mail obrigatório.");
			if (await findUserByEmail(sql, email)) return fail("A user with this email address has already been registered", "email_exists");
			const [row] = await sql`
        INSERT INTO usuarios (email, encrypted_password, user_metadata, app_metadata, email_confirmed_at)
        VALUES (${email}, ${attrs.password ? await hashPassword(attrs.password) : null}, ${sql.json(attrs.user_metadata ?? {})}, ${sql.json(attrs.app_metadata ?? {})}, ${attrs.email_confirm ? (/* @__PURE__ */ new Date()).toISOString() : null}::timestamptz)
        RETURNING *`;
			await sql`INSERT INTO profiles (id, artist_name, contact_email)
        VALUES (${row.id}::uuid, ${String(attrs.user_metadata?.artist_name ?? "")}, ${email}) ON CONFLICT (id) DO NOTHING`;
			return {
				data: { user: toAuthUser(row) },
				error: null
			};
		} catch (e) {
			return fail(e?.message ?? "Não foi possível criar a conta.");
		}
	},
	async getUserById(id) {
		try {
			const row = await findUserById(await getSql(), id);
			if (!row) return fail("User not found", "user_not_found");
			return {
				data: { user: toAuthUser(row) },
				error: null
			};
		} catch (e) {
			return fail(e?.message ?? "Erro ao ler a conta.");
		}
	},
	async listUsers(opts) {
		try {
			const sql = await getSql();
			const perPage = Math.min(Math.max(opts?.perPage ?? 50, 1), 1e3);
			const page = Math.max(opts?.page ?? 1, 1);
			const rows = await sql`SELECT * FROM usuarios ORDER BY created_at, id LIMIT ${perPage} OFFSET ${(page - 1) * perPage}`;
			const [{ total }] = await sql`SELECT count(*)::int AS total FROM usuarios`;
			return {
				data: {
					users: rows.map(toAuthUser),
					aud: "authenticated",
					total,
					nextPage: page * perPage < total ? page + 1 : null,
					lastPage: Math.ceil(total / perPage)
				},
				error: null
			};
		} catch (e) {
			return {
				data: { users: [] },
				error: {
					message: e?.message ?? "Erro ao listar contas.",
					status: 500,
					name: "AuthApiError"
				}
			};
		}
	},
	async updateUserById(id, attrs) {
		try {
			const sql = await getSql();
			const current = await findUserById(sql, id);
			if (!current) return fail("User not found", "user_not_found");
			const email = attrs.email !== void 0 ? String(attrs.email).trim().toLowerCase() : current.email;
			if (email !== current.email) {
				const other = await findUserByEmail(sql, email);
				if (other && other.id !== id) return fail("A user with this email address has already been registered", "email_exists");
			}
			const hash = attrs.password ? await hashPassword(attrs.password) : current.encrypted_password;
			const userMeta = {
				...current.user_metadata ?? {},
				...attrs.user_metadata ?? {}
			};
			const appMeta = {
				...current.app_metadata ?? {},
				...attrs.app_metadata ?? {}
			};
			const ban = banUntil(attrs.ban_duration);
			const [row] = await sql`
        UPDATE usuarios SET email = ${email}, encrypted_password = ${hash},
          user_metadata = ${sql.json(userMeta)}, app_metadata = ${sql.json(appMeta)},
          banned_until = ${ban === void 0 ? current.banned_until : ban}::timestamptz
        WHERE id = ${id}::uuid RETURNING *`;
			if (ban) await endAllSessions(sql, id);
			return {
				data: { user: toAuthUser(row) },
				error: null
			};
		} catch (e) {
			return fail(e?.message ?? "Não foi possível atualizar a conta.");
		}
	},
	async deleteUser(id) {
		try {
			await (await getSql())`DELETE FROM usuarios WHERE id = ${id}::uuid`;
			return {
				data: { user: null },
				error: null
			};
		} catch (e) {
			return fail(e?.message ?? "Não foi possível excluir a conta.");
		}
	}
};
var cleanPath = (path) => String(path ?? "").replace(/^\/+/, "");
var validPath = (path) => !!path && path.length <= 500 && !path.includes("..") && !/[\0\\]/.test(path);
/** Endereço público do app (APP_URL), para a imagem do link no WhatsApp/Instagram. */
function publicBase() {
	const raw = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
	if (!raw) return "";
	return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}
/** Link assinado para ler um arquivo: /api/arquivos/<bucket>/<path>?e=<expira>&s=<assinatura>. */
function signedFileUrl(bucket, path, ttlSeconds) {
	const exp = Math.ceil((Date.now() / 1e3 + ttlSeconds) / 86400) * 86400;
	const encoded = path.split("/").map(encodeURIComponent).join("/");
	return `${publicBase()}/api/arquivos/${encodeURIComponent(bucket)}/${encoded}?e=${exp}&s=${sign(`get:${bucket}:${path}:${exp}`)}`;
}
function checkFileUrl(bucket, path, exp, sig) {
	const e = Number(exp);
	return Number.isFinite(e) && e * 1e3 > Date.now() && verifySignature(`get:${bucket}:${path}:${e}`, sig);
}
/** Token de envio (createSignedUploadUrl), válido por 2 horas para um caminho. */
function uploadToken(bucket, path) {
	const exp = Math.floor(Date.now() / 1e3) + 7200;
	return `${exp}.${sign(`put:${bucket}:${path}:${exp}`)}`;
}
function checkUploadToken(bucket, path, token) {
	const [exp, sig] = String(token ?? "").split(".");
	const e = Number(exp);
	return Number.isFinite(e) && e * 1e3 > Date.now() && !!sig && verifySignature(`put:${bucket}:${path}:${e}`, sig);
}
async function saveFile(bucket, path, data, contentType) {
	await (await getSql())`
    INSERT INTO arquivos (bucket, path, content_type, size, data)
    VALUES (${bucket}, ${path}, ${contentType || "application/octet-stream"}, ${data.byteLength}, ${Buffer.from(data)})
    ON CONFLICT (bucket, path) DO UPDATE SET content_type = EXCLUDED.content_type, size = EXCLUDED.size, data = EXCLUDED.data`;
}
async function readFile(bucket, path) {
	const [row] = await (await getSql())`
    SELECT content_type, data, updated_at FROM arquivos WHERE bucket = ${bucket} AND path = ${path} LIMIT 1`;
	return row ?? null;
}
function bucketApi(bucket) {
	return {
		async createSignedUrl(path, ttl) {
			const p = cleanPath(path);
			if (!validPath(p)) return {
				data: null,
				error: { message: "Caminho inválido" }
			};
			return {
				data: {
					signedUrl: signedFileUrl(bucket, p, ttl),
					path: p
				},
				error: null
			};
		},
		async createSignedUrls(paths, ttl) {
			return {
				data: (paths ?? []).map((path) => {
					const p = cleanPath(path);
					return validPath(p) ? {
						path: p,
						signedUrl: signedFileUrl(bucket, p, ttl),
						error: null
					} : {
						path: p,
						signedUrl: null,
						error: "Caminho inválido"
					};
				}),
				error: null
			};
		},
		async createSignedUploadUrl(path) {
			const p = cleanPath(path);
			if (!validPath(p)) return {
				data: null,
				error: { message: "Caminho inválido" }
			};
			const token = uploadToken(bucket, p);
			return {
				data: {
					path: p,
					token,
					signedUrl: `/api/arquivos/${encodeURIComponent(bucket)}/${p.split("/").map(encodeURIComponent).join("/")}?token=${token}`
				},
				error: null
			};
		},
		async upload(path, body, opts) {
			const p = cleanPath(path);
			if (!validPath(p)) return {
				data: null,
				error: { message: "Caminho inválido" }
			};
			await saveFile(bucket, p, body instanceof Uint8Array ? body : body instanceof ArrayBuffer ? new Uint8Array(body) : new Uint8Array(await body.arrayBuffer()), opts?.contentType ?? "application/octet-stream");
			return {
				data: { path: p },
				error: null
			};
		},
		async list(prefix, opts) {
			try {
				const sql = await getSql();
				const base = cleanPath(prefix).replace(/\/+$/, "");
				const like = `${base ? `${base}/` : ""}`;
				return {
					data: (await sql`
          SELECT path, size, created_at, updated_at, content_type FROM arquivos
          WHERE bucket = ${bucket} AND starts_with(path, ${like}) AND position('/' in substr(path, ${like.length + 1})) = 0
          ORDER BY path LIMIT ${opts?.limit ?? 1e3}`).map((r) => ({
						name: r.path.slice(like.length),
						id: r.path,
						created_at: r.created_at,
						updated_at: r.updated_at,
						metadata: {
							size: r.size,
							mimetype: r.content_type
						}
					})).filter((r) => !opts?.search || r.name.includes(opts.search)),
					error: null
				};
			} catch (e) {
				return {
					data: null,
					error: { message: e?.message ?? "Erro ao listar arquivos." }
				};
			}
		},
		async remove(paths) {
			try {
				const sql = await getSql();
				const list = (paths ?? []).map(cleanPath).filter(validPath);
				if (list.length) await sql`DELETE FROM arquivos WHERE bucket = ${bucket} AND path = ANY(${list}::text[])`;
				return {
					data: list.map((name) => ({ name })),
					error: null
				};
			} catch (e) {
				return {
					data: null,
					error: { message: e?.message ?? "Erro ao apagar arquivos." }
				};
			}
		}
	};
}
/**
* Para o TypeScript, o cliente tem o tipo do supabase-js (só o tipo; o pacote não
* vai para o build). Em execução é este cliente do Postgres.
*/
function createDbClient() {
	return {
		from: (table) => new Query(table),
		auth: { admin: authAdmin },
		storage: { from: (bucket) => bucketApi(bucket) }
	};
}
export { checkFileUrl, checkUploadToken, createDbClient, readFile, saveFile, signedFileUrl };
