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

async function forwardToWorker(request, url) {
  const target = "https://aitsuki-presence.w2638301509.workers.dev/presence?_=" + Date.now();
  const init = {
    method: request.method,
    headers: { "Content-Type": "application/json" },
    cf: { cacheTtl: 0, cacheEverything: false },
  };
  if (request.method === "POST") init.body = await request.text();
  const r = await fetch(target, init);
  const txt = await r.text();
  return new Response(txt, { status: r.status, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  try {
    if (env.PRESENCE_DO) {
      const id = env.PRESENCE_DO.idFromName("global-presence-v1");
      const stub = env.PRESENCE_DO.get(id);
      const u = new URL(request.url);
      return stub.fetch("https://presence.internal/presence" + u.search, {
        method: request.method,
        headers: { "Content-Type": "application/json" },
        body: request.method === "POST" ? await request.text() : undefined
      });
    }
  } catch (e) {}
  try {
    return await forwardToWorker(request, new URL(request.url));
  } catch (e) {
    return jsonRes({ online: false, error: "upstream_unreachable" }, 502);
  }
}
