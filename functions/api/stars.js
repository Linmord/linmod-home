const cors = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };
export async function onRequest(context) {
  const { request } = context;
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Methods": "GET, OPTIONS" } });
  }
  try {
    const r = await fetch("https://aitsuki-presence.w2638301509.workers.dev/stars?_=" + Date.now(), {
      method: "GET",
      cf: { cacheTtl: 0, cacheEverything: false }
    });
    const txt = await r.text();
    return new Response(txt, {
      status: r.status,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "X-Stars-Cache": r.headers.get("X-Stars-Cache") || "MISS" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: "upstream_unreachable", repos: {
      "Linmord/ypm-plugin-lingaiyuelx": { stars: 55, lang: "JavaScript" },
      "Linmord/teleai-maas-magpie-plugin": { stars: 3, lang: "JavaScript" },
      "Linmord/fanqie-desktop-enhanced": { stars: 1, lang: "TypeScript" }
    } }), { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8" } });
  }
}
