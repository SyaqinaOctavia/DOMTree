export function runBFS(root, isMatch, topN = Infinity) {
  if (!root) return { steps: [], visited: [], matches: [] };
  const steps = [], visited = [], matches = [], queue = [root];
  while (queue.length > 0 && matches.length < topN) {
    const node = queue.shift();
    visited.push(node.id);
    steps.push({ type: "visit", nodeId: node.id, frontier: queue.map(n => n.id), matchCount: matches.length });
    if (isMatch && isMatch(node)) {
      matches.push(node.id);
      steps.push({ type: "match", nodeId: node.id, frontier: queue.map(n => n.id), matchCount: matches.length });
      if (matches.length >= topN) break;
    }
    for (const c of node.children) queue.push(c);
  }
  return { steps, visited, matches };
}

export function runDFS(root, isMatch, topN = Infinity) {
  if (!root) return { steps: [], visited: [], matches: [] };
  const steps = [], visited = [], matches = [], stack = [root];
  while (stack.length > 0 && matches.length < topN) {
    const node = stack.pop();
    visited.push(node.id);
    steps.push({ type: "visit", nodeId: node.id, frontier: stack.map(n => n.id), matchCount: matches.length });
    if (isMatch && isMatch(node)) {
      matches.push(node.id);
      steps.push({ type: "match", nodeId: node.id, frontier: stack.map(n => n.id), matchCount: matches.length });
      if (matches.length >= topN) break;
    }
    for (let i = node.children.length - 1; i >= 0; i--) stack.push(node.children[i]);
  }
  return { steps, visited, matches };
}
