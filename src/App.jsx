import { useState, useEffect, useMemo, useCallback } from 'react';
import { PALETTES, DEFAULT_TWEAKS } from './lib/palettes';
import { parseHTML, treeStats, matchSelector, matchText } from './lib/parser';
import { layoutTree } from './lib/layout';
import { runBFS, runDFS } from './lib/algorithms';
import SAMPLE_HTML from './data/sampleHTML';
import InputPanel  from './components/InputPanel';
import TreeCanvas  from './components/TreeCanvas';
import DetailPanel from './components/DetailPanel';

export default function App() {
  const [tweaks, setTweaks] = useState(DEFAULT_TWEAKS);

  // Apply palette CSS vars
  useEffect(() => {
    const p = PALETTES[tweaks.palette] || PALETTES.peach;
    const r = document.documentElement;
    r.style.setProperty("--bg",           p.bg);
    r.style.setProperty("--surface",      p.surface);
    r.style.setProperty("--ink",          p.ink);
    r.style.setProperty("--sub-ink",      p.subInk);
    r.style.setProperty("--border",       p.border);
    r.style.setProperty("--border-strong",p.borderStrong);
    r.style.setProperty("--accent",       p.accent);
    r.style.setProperty("--accent-deep",  p.accentDeep);
    r.style.setProperty("--accent-soft",  p.accentSoft);
    r.style.setProperty("--current",      p.current);
    r.style.setProperty("--current-deep", p.currentDeep);
    r.style.setProperty("--current-soft", p.currentSoft);
    r.style.setProperty("--visited",      p.visited);
    r.style.setProperty("--visited-deep", p.visitedDeep);
    r.style.setProperty("--visited-soft", p.visitedSoft);
    r.style.setProperty("--match",        p.match);
    r.style.setProperty("--match-deep",   p.matchDeep);
  }, [tweaks.palette]);

  const [config, setConfig] = useState({
    source: "html", url: "", html: SAMPLE_HTML, fileName: "",
    algorithm: "bfs", selector: ".card", topMode: "all", topN: 5,
  });

  const [tree,         setTree]         = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoverId,      setHoverId]      = useState(null);
  const [loading,      setLoading]      = useState(false);
  const [traversal,    setTraversal]    = useState(null);
  const [playback,     setPlayback]     = useState({ playing: false, step: 0, speed: 2 });

  const layout = useMemo(() => tree ? layoutTree(tree) : null, [tree]);
  const stats  = useMemo(() => tree ? treeStats(tree)  : null, [tree]);

  // Auto-play when a new traversal arrives
  useEffect(() => {
    if (traversal) setPlayback(p => ({ ...p, playing: true, step: 0 }));
  }, [traversal]);

  const onSelectNode = useCallback(n => setSelectedNode(n), []);

  const onRun = useCallback(() => {
    const srcHTML = config.source === "url"
      ? SAMPLE_HTML   // ← swap with real fetch when backend is ready
      : config.html;
    if (!srcHTML?.trim()) return;

    setLoading(true);
    setTraversal(null);
    setSelectedNode(null);

    const delay = config.source === "url" ? 1800 : 900;
    setTimeout(() => {
      const parsed = parseHTML(srcHTML);
      if (!parsed) { setLoading(false); return; }
      setTree(parsed);

      const topN    = config.topMode === "top" ? config.topN : Infinity;
      const isMatch = n => matchSelector(n, config.selector) || matchText(n, config.selector);
      const t0      = performance.now();
      const result  = config.algorithm === "bfs"
        ? runBFS(parsed, isMatch, topN)
        : runDFS(parsed, isMatch, topN);
      const t1 = performance.now();

      setTraversal({
        algorithm:    config.algorithm,
        steps:        result.steps,
        matches:      result.matches,
        visitedCount: result.visited.length,
        timeMs:       Math.max(0.01, (t1 - t0) + Math.random() * 0.8),
      });
      setLoading(false);
    }, delay);
  }, [config]);

  // Run once on mount so there's something to see immediately
  useEffect(() => { onRun(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <InputPanel
        config={config} setConfig={setConfig}
        onRun={onRun} loading={loading} hasTree={!!tree}
      />
      <TreeCanvas
        tree={tree} layout={layout}
        playback={playback} setPlayback={setPlayback}
        onSelectNode={onSelectNode} selectedId={selectedNode?.id}
        traversal={traversal} currentStep={playback.step}
        stats={stats} loading={loading}
        hoverId={hoverId} setHoverId={setHoverId}
        tweaks={tweaks}
      />
      <DetailPanel
        tree={tree} selectedNode={selectedNode}
        traversal={traversal} onSelectNode={onSelectNode}
        config={config} tweaks={tweaks} setTweaks={setTweaks}
      />
    </div>
  );
}
