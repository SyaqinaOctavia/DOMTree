export function parseHTML(htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, "text/html");
  let idCounter = 0;

  function walk(domNode, parent = null, depth = 0) {
    if (!domNode || domNode.nodeType !== 1) return null;
    const attrs = {};
    for (const a of domNode.attributes || []) attrs[a.name] = a.value;

    let directText = "";
    for (const child of domNode.childNodes)
      if (child.nodeType === 3) directText += child.nodeValue;
    directText = directText.replace(/\s+/g, " ").trim();

    const node = {
      id: `n${idCounter++}`,
      tag: domNode.tagName.toLowerCase(),
      attrs, text: directText, children: [], parent, depth
    };

    for (const child of domNode.childNodes) {
      const c = walk(child, node, depth + 1);
      if (c) node.children.push(c);
    }

    node.outerHTML = domNode.outerHTML
      ? domNode.outerHTML.replace(/\s+/g, " ").slice(0, 400)
      : "";

    return node;
  }

  return walk(doc.documentElement);
}

export function flattenTree(root) {
  const list = [];
  function walk(n) { list.push(n); n.children.forEach(walk); }
  if (root) walk(root);
  return list;
}

export function treeStats(root) {
  const all = flattenTree(root);
  const maxDepth = all.reduce((m, n) => Math.max(m, n.depth), 0);
  const byTag = {};
  for (const n of all) byTag[n.tag] = (byTag[n.tag] || 0) + 1;
  return { total: all.length, maxDepth, byTag };
}

export function matchSelector(node, selector) {
  if (!selector || !selector.trim()) return false;
  return selector.trim().split(/\s*,\s*/).some(p => matchSingle(node, p));
}

function matchSingle(node, sel) {
  sel = sel.trim();
  if (!sel) return false;
  const tokens = sel.match(/([a-zA-Z][\w-]*)|\.([\w-]+)|#([\w-]+)|\[([^\]]+)\]/g) || [];
  if (!tokens.length) return false;
  for (const t of tokens) {
    if (t.startsWith(".")) {
      if (!(node.attrs.class || "").split(/\s+/).includes(t.slice(1))) return false;
    } else if (t.startsWith("#")) {
      if (node.attrs.id !== t.slice(1)) return false;
    } else if (t.startsWith("[")) {
      const inner = t.slice(1, -1);
      const [k, v] = inner.split("=").map(s => s && s.replace(/['"]/g, "").trim());
      if (v === undefined) { if (!(k in node.attrs)) return false; }
      else if (node.attrs[k] !== v) return false;
    } else {
      if (node.tag !== t.toLowerCase()) return false;
    }
  }
  return true;
}

export function matchText(node, query) {
  if (!query || !query.trim()) return false;
  const q = query.toLowerCase();
  if (node.tag.includes(q)) return true;
  if ((node.text || "").toLowerCase().includes(q)) return true;
  for (const k of Object.keys(node.attrs)) {
    if (k.toLowerCase().includes(q) || (node.attrs[k] || "").toLowerCase().includes(q)) return true;
  }
  return false;
}

export function treeToJSON(node, opts = {}) {
  if (!node) return null;
  const includeOuter = opts.includeOuter ?? false;
  function walk(n) {
    const o = { id: n.id, tag: n.tag, depth: n.depth, attrs: n.attrs || {}, text: n.text || "", children: n.children.map(walk) };
    if (includeOuter && n.outerHTML) o.outerHTML = n.outerHTML;
    return o;
  }
  return walk(node);
}

export function cssPath(node) {
  const parts = [];
  let cur = node;
  while (cur && cur.tag !== "#document") {
    let p = cur.tag;
    if (cur.attrs.id) p += "#" + cur.attrs.id;
    else if (cur.attrs.class) p += "." + cur.attrs.class.split(/\s+/).filter(Boolean).join(".");
    parts.unshift(p);
    cur = cur.parent;
  }
  return parts.join(" > ");
}

export function pathToRoot(node) {
  const path = [];
  let cur = node;
  while (cur) { path.unshift(cur.id); cur = cur.parent; }
  return path;
}
