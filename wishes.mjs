import { getStore } from "@netlify/blobs";

const headers = { "content-type": "application/json", "cache-control": "no-store" };

export default async (req) => {
  const store = getStore("wishes");

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return new Response('{"error":"bad request"}', { status: 400, headers }); }
    const n = String(body.n || "").trim().slice(0, 40);
    const m = String(body.m || "").trim().slice(0, 300);
    if (!n || !m) return new Response('{"error":"name and message required"}', { status: 400, headers });
    const t = Date.now();
    await store.setJSON(`${String(t).padStart(15, "0")}-${crypto.randomUUID().slice(0, 8)}`, { n, m, t });
    return new Response('{"ok":true}', { headers });
  }

  const { blobs } = await store.list();
  const keys = blobs.map((b) => b.key).sort().reverse().slice(0, 200);
  const items = await Promise.all(keys.map((k) => store.get(k, { type: "json" })));
  return new Response(JSON.stringify(items.filter(Boolean).map(({ n, m }) => ({ n, m }))), { headers });
};

export const config = { path: "/api/wishes" };
