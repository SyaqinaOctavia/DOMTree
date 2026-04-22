export function layoutTree(root, opts = {}) {
  const hSpacing = opts.hSpacing ?? 64;
  const vSpacing = opts.vSpacing ?? 110;
  let leafCounter = 0;
  const positions = {};

  function firstPass(node) {
    if (node.children.length === 0) {
      positions[node.id] = { x: leafCounter * hSpacing, y: node.depth * vSpacing };
      leafCounter++;
      return;
    }
    node.children.forEach(firstPass);
    const first = positions[node.children[0].id].x;
    const last  = positions[node.children[node.children.length - 1].id].x;
    positions[node.id] = { x: (first + last) / 2, y: node.depth * vSpacing };
  }

  if (!root) return { positions: {}, width: 0, height: 0 };
  firstPass(root);

  const all  = Object.values(positions);
  const minX = Math.min(...all.map(p => p.x));
  const maxX = Math.max(...all.map(p => p.x));
  const maxY = Math.max(...all.map(p => p.y));
  for (const k of Object.keys(positions)) positions[k].x -= minX;

  return { positions, width: maxX - minX + hSpacing, height: maxY + vSpacing };
}
