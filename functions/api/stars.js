const cors = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "no-store",
};
export async function onRequest(context) {
  const { request } = context;
  const origin = new URL(request.url).origin;
  const cache = caches.default;
  const cacheKey = new Request(origin + "/__stars_cache_v1", { method: "GET" });
  const cached = await cache.match(cacheKey);
  if (cached) {
    const body = await cached.text();
    return new Response(body, { status: 200, headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "X-Cache": "HIT" } });
  }
  const repos = ["Linmord/ypm-plugin-lingaiyuelx", "Linmord/teleai-maas-magpie-plugin", "Linmord/fanqie-desktop-enhanced"];
  const fallback = {
    "Linmord/ypm-plugin-lingaiyuelx": { stars: 52, lang: "JavaScript" },
    "Linmord/teleai-maas-magpie-plugin": { stars: 3, lang: "JavaScript" },
    "Linmord/fanqie-desktop-enhanced": { stars: 1, lang: "TypeScript" }
  };
  const results = {};
  await Promise.all(repos.map(async (slug) => {
    try {
      const gr = await fetch("https://api.github.com/repos/" + slug, {
        headers: { "User-Agent": "AiTsuki-Presence-Worker", "Accept": "application/vnd.github+json" }
      });
      if (gr.ok) {
        const gj = await gr.json();
        results[slug] = { stars: gj.stargazers_count, lang: gj.language || "JavaScript" };
      }
    } catch (e) {}
    if (!results[slug]) results[slug] = fallback[slug];
  }));
  const payload = JSON.stringify({ ok: true, repos: results, ts: Date.now() });
  const resp = new Response(payload, {
    status: 200,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=600" }
  });
  try { await cache.put(cacheKey, resp.clone()); } catch (e) {}
  return resp;
}
