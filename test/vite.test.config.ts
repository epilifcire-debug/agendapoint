import { defineConfig } from "vite";
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify("teste") },
  resolve: { alias: { "@": `${process.cwd()}/src` } },
});
