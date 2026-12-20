import fs from "node:fs";
import { build } from "vite";
const assets = {};
for (const f of fs.readdirSync("dist/client", { recursive: true })) {
  const type = {
    js: "text/javascript",
    css: "text/css",
    html: "text/html",
    jpg: "image/jpeg",
    woff2: "font/woff2",
  }[f.split(".").pop()];
  if (type)
    assets["/" + f] = [type, fs.readFileSync("dist/client/" + f, "base64")];
}
await build({
  configFile: false,
  publicDir: false,
  define: { ASSETS: JSON.stringify(assets) },
  build: {
    outDir: "dist/server",
    ssr: "worker.js",
    rollupOptions: { output: { entryFileNames: "index.js" } },
  },
});
