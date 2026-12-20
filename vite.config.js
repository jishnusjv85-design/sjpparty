import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { api } from "./worker.js";
// The development server keeps private test data outside the public web root.
function local(server) {
  const db = new DatabaseSync(":memory:");
  db.exec(fs.readFileSync("drizzle/0000_employment.sql", "utf8"));
  db.exec(fs.readFileSync("drizzle/0001_admin.sql", "utf8"));
  const files = new Map();
  const env = {
    DB: {
      prepare(sql) {
        const stmt = db.prepare(sql);
        return {
          bind: (...args) => ({
            first: () => stmt.get(...args),
            run: () => stmt.run(...args),
          }),
        };
      },
    },
    BUCKET: { put: (k, b) => files.set(k, b), delete: (k) => files.delete(k) },
  };
  server.middlewares.use(async (req, res, next) => {
    if (!req.url.startsWith("/api/")) return next();
    try {
      const request = new Request("http://" + req.headers.host + req.url, {
        method: req.method,
        headers: req.headers,
        body: req,
        duplex: "half",
      });
      const response = await api(request, env, req.url);
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(await response.text());
    } catch {
      res.writeHead(503);
      res.end("{}");
    }
  });
}
export default {
  plugins: [
    {
      name: "local-sjp",
      configureServer: local,
      configurePreviewServer: local,
    },
  ],
};
