/**
 * Conexão com o Postgres da Shard (banco efcsys), no schema próprio do app.
 * Substitui o Supabase: tudo passa por aqui, só no servidor.
 */
import postgres from "postgres";
import schemaSql from "../../db/schema.sql?raw";

type Sql = ReturnType<typeof postgres>;

let sql: Sql | undefined;
let ready: Promise<void> | undefined;

export function dbSchema() {
  return (process.env.DB_SCHEMA || "agendapoint").replace(/[^a-z0-9_]/gi, "").toLowerCase() || "agendapoint";
}

/** Datas com fuso viram texto ISO, como o Supabase devolvia. */
const isoTimestamp = (value: string) => {
  const d = new Date(value.includes("T") ? value : value.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00"));
  return Number.isNaN(d.getTime()) ? value : d.toISOString();
};

function connect(): Sql {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Falta a variável DATABASE_URL (banco efcsys da Shard).");
  const schema = dbSchema();
  // A Shard entrega o endereço com ?ssl=true; o certificado é interno, então conecta com TLS sem validar a cadeia.
  const u = new URL(url);
  const wantsSsl = ["true", "require", "1"].includes(u.searchParams.get("ssl") ?? u.searchParams.get("sslmode") ?? "") || process.env.DATABASE_SSL === "true";
  u.searchParams.delete("ssl");
  u.searchParams.delete("sslmode");
  return postgres(u.toString(), {
    ssl: wantsSsl ? { rejectUnauthorized: false } : false,
    max: Number(process.env.DB_POOL_MAX || 5),
    idle_timeout: 30,
    connect_timeout: 15,
    prepare: false,
    onnotice: () => undefined,
    connection: { search_path: `${schema},public`, TimeZone: "UTC", application_name: "agendapoint" },
    types: {
      timestamptz: { to: 1184, from: [1184, 1114], serialize: (v: unknown) => (v instanceof Date ? v.toISOString() : String(v)), parse: isoTimestamp },
      date: { to: 1082, from: [1082], serialize: (v: unknown) => String(v), parse: (v: string) => v },
    },
  });
}

/** Conexão pronta, com as tabelas criadas (roda o schema uma vez por processo). */
export async function getSql(): Promise<Sql> {
  if (!sql) sql = connect();
  if (!ready) {
    const s = sql;
    ready = (async () => {
      await s.unsafe(`CREATE SCHEMA IF NOT EXISTS "${dbSchema()}"`);
      await s.unsafe(schemaSql);
      const { bootstrapMaster, duasEtapas } = await import("./authCore.server");
      await s.unsafe(duasEtapas().ddl); // tabelas das duas etapas (idempotente)
      await bootstrapMaster(s);
    })().catch((error) => {
      ready = undefined;
      throw error;
    });
  }
  await ready;
  return sql;
}
