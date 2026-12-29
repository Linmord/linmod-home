const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};
const jsonRes = (obj, status = 200) => new Response(JSON.stringify(obj), {
  status,
  headers: { ...cors, "Content-Type": "application/json; charset=utf-8" },
});

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (!env.PRESENCE_KV) return jsonRes({ online: false, error: "kv_not_bound" });

  if (request.method === "GET") {
    const cur = await env.PRESENCE_KV.get("current", { type: "json" });
    if (!cur || !cur.app) return jsonRes({ online: false });
    return jsonRes({ online: true, ...cur });
  }
  if (request.method === "POST") {
    let body;
    try { body = await request.json(); } catch (e) { return jsonRes({ error: "bad json" }, 400); }
    if (!body || body.key !== env.UPDATE_KEY) return jsonRes({ error: "unauthorized" }, 401);
    const app = String(body.app || "").slice(0, 60);
    if (!app) return jsonRes({ error: "app required" }, 400);
    const title = String(body.title || "").slice(0, 200);
    const proc = String(body.process || "").slice(0, 60);
    const icon = (typeof body.icon === "string" && body.icon.startsWith("data:image/") && body.icon.length < 12000) ? body.icon : "";
    const now = Date.now();
    const cur = await env.PRESENCE_KV.get("current", { type: "json" });
    const sameApp = cur && cur.app === app && cur.process === proc;
    const same = sameApp && cur.title === title;
    if (same && now - (cur.ts || 0) < 300000) return jsonRes({ ok: true, cached: true });
    if (sameApp && now - (cur.ts || 0) < 20000) return jsonRes({ ok: true, cached: true, throttled: true });
    const obj = { app, title, process: proc, icon: icon || (same ? cur.icon : ""), ts: now };
    await env.PRESENCE_KV.put("current", JSON.stringify(obj), { expirationTtl: 900 });
    return jsonRes({ ok: true, cached: false, ts: now });
  }
  return jsonRes({ error: "method not allowed" }, 405);
}
