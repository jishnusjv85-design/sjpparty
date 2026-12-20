import { admin } from "./admin.js";
import { normalize, invalid, emailOK, phoneOK } from "./src/validation.js";
const json = (body, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
export async function api(req, env, path) {
  if (
    req.method !== "POST" ||
    (req.headers.get("Origin") &&
      req.headers.get("Origin") !== new URL(req.url).origin) ||
    req.headers.get("X-SJP") !== "1"
  )
    return json({}, 403);
  if (Number(req.headers.get("Content-Length")) > 2200000)
    return json({ error: "resume" }, 413);
  const db = env.DB;
  if (path.startsWith("/api/admin-")) return admin(req, env, path);
  if (path === "/api/login") {
    const raw = await req.json();
    const { email } = normalize(raw);
    const id = String(raw.id || "")
      .trim()
      .toUpperCase();
    const row =
      emailOK(email) &&
      /^SJP-[A-F0-9]{32}$/.test(id) &&
      (await db
        .prepare("SELECT stage FROM registrations WHERE id=? AND email=?")
        .bind(id, email)
        .first());
    return row ? json({ stage: row.stage }) : json({ error: "invalid" }, 401);
  }
  if (path === "/api/status") {
    const { id } = await req.json();
    if (typeof id !== "string" || !/^SJP-[A-F0-9]{32}$/.test(id))
      return json({ error: "missing" }, 404);
    const row = await db
      .prepare("SELECT stage FROM registrations WHERE id=?")
      .bind(id)
      .first();
    return row
      ? json({ id, stage: row.stage })
      : json({ error: "missing" }, 404);
  }
  const check = path === "/api/check";
  if (!check && path !== "/api/register") return json({}, 404);
  const body = check ? null : await req.formData();
  const raw = check ? await req.json() : Object.fromEntries(body);
  const v = normalize(raw);
  const duplicate = () =>
    db
      .prepare(
        "SELECT 1 AS found FROM registrations WHERE email=? OR phone=? LIMIT 1",
      )
      .bind(emailOK(v.email) ? v.email : "", phoneOK(v.phone) ? v.phone : "")
      .first();
  const conflict = () => json({ error: "duplicate" }, 409);
  if (check)
    return (await duplicate()) ? conflict() : json({ available: true });
  const file = raw.resume?.name ? raw.resume : null;
  const error = await invalid(raw, file);
  if (error) return json({ error }, 400);
  if (await duplicate()) return conflict();
  const id = "SJP-" + crypto.randomUUID().replaceAll("-", "").toUpperCase();
  const key = file ? "resumes/" + crypto.randomUUID() + ".pdf" : null;
  if (file)
    await env.BUCKET.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: "application/pdf" },
    });
  try {
    await db
      .prepare(
        "INSERT INTO registrations(id,email,phone,name,dob,district,qualification,skills,resume_key,consent_version) VALUES(?,?,?,?,?,?,?,?,?,'v1')",
      )
      .bind(
        id,
        v.email,
        v.phone,
        v.name.trim(),
        v.dob,
        v.district,
        v.qualification.trim(),
        v.skills.trim(),
        key,
      )
      .run();
  } catch (e) {
    if (key) await env.BUCKET.delete(key);
    if (/unique constraint/i.test(e.message)) return conflict();
    throw e;
  }
  return json({ id, stage: 0 }, 201);
}
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path.startsWith("/api/")) {
      try {
        return await api(req, env, path);
      } catch {
        return json({ error: "offline" }, 503);
      }
    }
    const asset = ASSETS[path === "/" ? "/index.html" : path];
    if (!Array.isArray(asset))
      return new Response("Not found", { status: 404 });
    return new Response(
      Uint8Array.from(atob(asset[1]), (c) => c.charCodeAt(0)),
      { headers: { "Content-Type": asset[0] } },
    );
  },
};
