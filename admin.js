const enc = new TextEncoder();
const hex = (bytes) =>
  Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
const digest = async (value) =>
  hex(await crypto.subtle.digest("SHA-256", enc.encode(value)));
export async function matches(password, verifier) {
  if (
    typeof password !== "string" ||
    !password ||
    password.length > 256 ||
    !/^([a-f0-9]{32}):[a-f0-9]{64}$/.test(verifier)
  )
    return false;
  const [salt, expected] = verifier.split(":");
  let data = enc.encode(password);
  for (let i = 0; i < 6; i++) {
    const key = await crypto.subtle.importKey("raw", data, "PBKDF2", false, [
      "deriveBits",
    ]);
    data = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: enc.encode(salt + i),
        iterations: 100000,
      },
      key,
      256,
    );
  }
  const actual = hex(data);
  let diff = 0;
  for (let i = 0; i < 64; i++)
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
const cookie = "__Host-sjpp=";
function reply(data, status = 200, token) {
  const headers = { "Cache-Control": "private, no-store" };
  if (token !== undefined)
    headers["Set-Cookie"] =
      cookie +
      token +
      "; Secure; HttpOnly; Path=/; SameSite=Strict; Max-Age=" +
      (token ? 1800 : 0);
  return Response.json(data, { status, headers });
}
export async function admin(req, env, path) {
  const db = env.DB,
    now = Math.floor(Date.now() / 1000);
  if (!env.ADMIN_ACCOUNT) return reply({ error: "offline" }, 503);
  const account = JSON.parse(env.ADMIN_ACCOUNT);
  const token = (req.headers.get("cookie") || "")
    .split(/;\s*/)
    .find((part) => part.startsWith(cookie))
    ?.slice(cookie.length);
  const key = async (token) => digest(token + account.verifier);
  const denied = () => reply({ error: "invalid" }, 401);
  const totals = async () =>
    db
      .prepare(
        "SELECT count(*) AS total, count(CASE WHEN stage=0 THEN 1 END) AS registered, count(CASE WHEN stage=1 THEN 1 END) AS review, count(CASE WHEN stage=2 THEN 1 END) AS matching, count(CASE WHEN stage=3 THEN 1 END) AS support FROM registrations",
      )
      .bind()
      .first();
  if (path === "/api/admin-logout") {
    if (token)
      await db
        .prepare("DELETE FROM admin_sessions WHERE token=?")
        .bind(await key(token))
        .run();
    return reply({ ok: true }, 200, "");
  }
  if (path === "/api/admin-summary") {
    if (
      !token ||
      !(await db
        .prepare("SELECT 1 FROM admin_sessions WHERE token=? AND expires>?")
        .bind(await key(token), now)
        .first())
    )
      return denied();
    return reply({ totals: await totals() });
  }
  if (path !== "/api/admin-login") return denied();
  const { email, id } = await req.json();
  const identifier = String(email || "")
    .trim()
    .toLowerCase();
  const bucket = await digest(
    (req.headers.get("CF-Connecting-IP") || "local") +
      ":" +
      Math.floor(now / 600),
  );
  await db.prepare("DELETE FROM admin_limits WHERE expires<=?").bind(now).run();
  const limiter = await db
    .prepare(
      "INSERT INTO admin_limits(bucket,count,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET count=count+1 RETURNING count",
    )
    .bind(bucket, now + 600)
    .first();
  if (limiter.count > 8) return reply({ error: "limit" }, 429);
  if (
    !(await matches(id, account.verifier)) ||
    !identifier ||
    ![account.user, account.email].includes(identifier)
  )
    return denied();
  const session = crypto.randomUUID() + crypto.randomUUID();
  await db
    .prepare("DELETE FROM admin_sessions WHERE expires<=?")
    .bind(now)
    .run();
  await db
    .prepare("INSERT INTO admin_sessions(token,expires) VALUES(?,?)")
    .bind(await key(session), now + 1800)
    .run();
  await db
    .prepare("DELETE FROM admin_limits WHERE bucket=?")
    .bind(bucket)
    .run();
  return reply({ totals: await totals() }, 200, session);
}
