// Kosong = relative. Dev pakai proxy Vite (vite.config.js → /api),
// prod bisa override via VITE_API_BASE kalau backend di host lain.
const BASE = import.meta.env.VITE_API_BASE || "";

export async function search({ html, url, selector, algorithm, topN }) {
  const res = await fetch(`${BASE}/api/search`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      html, url, selector, algorithm,
      topN: topN === Infinity ? 0 : topN,
    }),
  });
  if (!res.ok) throw new Error(`search failed: ${res.status}`);
  return res.json();
}

export async function parse({ html, url }) {
  const res = await fetch(`${BASE}/api/parse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ html, url }),
  });
  if (!res.ok) throw new Error(`parse failed: ${res.status}`);
  return res.json();
}

export function wireParents(root) {
  if (!root) return null;
  (function walk(n, parent, depth) {
    n.parent = parent;
    n.depth = depth ?? n.depth ?? 0;
    for (const c of n.children || []) walk(c, n, (n.depth ?? 0) + 1);
  })(root, null, 0);
  return root;
}
