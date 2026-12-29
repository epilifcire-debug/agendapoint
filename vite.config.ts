import { defineConfig, loadEnv } from "vite";
import { readFileSync, writeFileSync } from "node:fs";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Build próprio (fora do Lovable): TanStack Start + Nitro em Node (Docker / Shard Cloud).
export default defineConfig(({ command, mode }) => {
  // Em desenvolvimento, disponibiliza o .env também para o código de servidor (process.env).
  for (const [k, v] of Object.entries(loadEnv(mode, process.cwd(), ""))) process.env[k] ??= v;
  const versao = JSON.parse(readFileSync("package.json", "utf8")).version as string;
  // O service worker leva a versão do app: arquivo diferente a cada versão = aviso "Nova versão pronta" no celular.
  const sw = readFileSync("public/sw.js", "utf8");
  const swNovo = sw.replace(/const VERSION = "[^"]*";/, `const VERSION = "${versao}";`);
  if (swNovo !== sw) writeFileSync("public/sw.js", swNovo);
  return {
  // Versão mostrada no rodapé do login (v*.*.*), vinda do package.json.
  define: { __APP_VERSION__: JSON.stringify(versao) },
  server: { port: 3000, host: true },
  resolve: {
    alias: { "@": `${process.cwd()}/src` },
    dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core"],
  },
  css: { transformer: "lightningcss" },
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      server: { entry: "server" },
      importProtection: { behavior: "error", client: { files: ["**/server/**"], specifiers: ["server-only"] } },
    }),
    ...(command === "build" ? [nitro({ preset: "node-server" })] : []),
    viteReact(),
  ],
  };
});
