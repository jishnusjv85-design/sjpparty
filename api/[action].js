// Route only the known application API to the operator-controlled HTTPS Worker.
export const config = { runtime: "edge" };
export default async function handler(req) {
  const path = new URL(req.url).pathname;
  const unavailable = () =>
    Response.json(
      { error: "offline" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  if (
    req.method !== "POST" ||
    req.headers.get("X-SJP") !== "1" ||
    req.headers.get("Origin") !== new URL(req.url).origin ||
    !/^\/api\/(check|register|login|status|admin-login|admin-summary|admin-logout)$/.test(
      path,
    )
  )
    return new Response(null, { status: 403 });
  if (!process.env.SJPP_API_ORIGIN) return unavailable();
  const upstream = new URL(process.env.SJPP_API_ORIGIN);
  if (
    upstream.protocol !== "https:" ||
    upstream.origin === new URL(req.url).origin
  )
    return unavailable();
  const headers = new Headers({
    "Content-Type": req.headers.get("Content-Type") || "application/json",
    "X-SJP": "1",
  });
  const cookie = req.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((v) => v.startsWith("__Host-sjpp="));
  if (cookie) headers.set("cookie", cookie);
  try {
    const response = await fetch(upstream.origin + path, {
      method: "POST",
      headers,
      body: await req.arrayBuffer(),
      redirect: "manual",
    });
    if (!response.headers.get("content-type")?.includes("application/json"))
      return unavailable();
    const out = new Headers({
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    const session = response.headers.get("set-cookie");
    if (session?.startsWith("__Host-sjpp=")) out.set("set-cookie", session);
    return new Response(response.body, {
      status: response.status,
      headers: out,
    });
  } catch {
    return unavailable();
  }
}
