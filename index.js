/**
 * Entrada para a Shard Cloud (app Node).
 * O build (.output) vai pronto no GitHub: a Shard só sobe o servidor, sem montar nada
 * (montar no servidor encostava no teto de 512 MB). Se o código mudou e o .output não
 * acompanhou, o build roda aqui como reserva e avisa no log.
 * Regra do repositório: mudou o código, rode `npm run build` e mande o .output junto.
 */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const outDir = join(root, ".output");
const serverEntry = join(outDir, "server", "index.mjs");
const stampFile = join(outDir, ".build-stamp");

function walk(dir, list = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, list);
    else list.push(full);
  }
  return list;
}

// Pelo conteúdo (não pela data): o git não guarda a data dos arquivos, então só o conteúdo dá a mesma marca aqui e na Shard.
function fingerprint() {
  const h = createHash("sha256");
  for (const f of ["package.json", "vite.config.ts", "tsconfig.json"]) {
    if (existsSync(join(root, f))) h.update(readFileSync(join(root, f)));
  }
  for (const dir of ["src", "public", "db"]) {
    if (!existsSync(join(root, dir))) continue;
    for (const f of walk(join(root, dir)).sort()) {
      if (f.endsWith(`${join("public", "sw.js")}`)) continue; // o build reescreve a versão dele
      h.update(f.slice(root.length).replaceAll("\\", "/"));
      h.update(readFileSync(f));
    }
  }
  // "false" ou vazio é o mesmo que não ter a variável (o app só liga com "true"), então não muda a marca
  for (const [k, v] of Object.entries(process.env).sort()) if (k.startsWith("VITE_") && v && v !== "false") h.update(`${k}=${v}`);
  return h.digest("hex");
}

const stamp = fingerprint();
// `npm run build` chama `node index.js --marcar` no fim: grava a marca do código que gerou este .output
if (process.argv.includes("--marcar")) {
  writeFileSync(stampFile, stamp);
  console.log("[agendapoint] Marca do build gravada.");
  process.exit(0);
}
const upToDate = existsSync(serverEntry) && existsSync(stampFile) && readFileSync(stampFile, "utf8") === stamp;

if (!upToDate) {
  console.log("[agendapoint] O .output não bate com o código: gerando o build aqui (rode npm run build e mande o .output para o GitHub).");
  const started = Date.now();
  const result = spawnSync("npx", ["vite", "build"], {
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production", NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ""} --max-old-space-size=448`.trim() },
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    console.error("[agendapoint] O build falhou. Veja o log acima.");
    process.exit(result.status ?? 1);
  }
  writeFileSync(stampFile, stamp);
  console.log(`[agendapoint] Build pronto em ${Math.round((Date.now() - started) / 1000)}s.`);
} else {
  console.log("[agendapoint] Build já atualizado, iniciando.");
}

process.env.PORT ??= "80";
process.env.HOST ??= "0.0.0.0";
process.env.NODE_ENV = "production";
console.log(`[agendapoint] Servidor na porta ${process.env.PORT}.`);
await import(pathToFileURL(serverEntry).href);
