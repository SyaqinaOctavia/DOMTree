import { useState, useRef, useEffect, useMemo } from 'react';
import Icon from './Icons';
import { flattenTree, pathToRoot } from '../lib/parser';

const S = {
  wrap:    { flex: 1, height: "100%", position: "relative", background: "var(--bg)", overflow: "hidden", display: "flex", flexDirection: "column" },
  toolbar: { height: 54, display: "flex", alignItems: "center", padding: "0 18px", gap: 10, borderBottom: "1px solid var(--border)", background: "color-mix(in oklab, var(--surface) 70%, transparent)", backdropFilter: "blur(8px)", flexShrink: 0, zIndex: 3 },
  pbGroup: { display: "flex", alignItems: "center", gap: 2, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 3, boxShadow: "var(--shadow-sm)" },
  iconBtn: { width: 34, height: 34, borderRadius: 9, display: "grid", placeItems: "center", color: "var(--ink)", background: "transparent", transition: "all 0.12s" },
  playBtn: { width: 38, height: 34, borderRadius: 9, display: "grid", placeItems: "center", color: "white", background: "linear-gradient(140deg, var(--accent-deep), color-mix(in oklab, var(--accent-deep) 70%, var(--current-deep)))", boxShadow: "0 2px 6px color-mix(in oklab, var(--accent-deep) 30%, transparent)" },
  speedSel:{ padding: "6px 10px", borderRadius: 9, border: "1px solid var(--border-strong)", background: "var(--surface)", fontSize: 12.5, fontWeight: 600, color: "var(--ink)", cursor: "pointer" },
  progWrap:{ flex: 1, height: 6, background: "var(--border)", borderRadius: 10, position: "relative", overflow: "hidden", cursor: "pointer" },
  progFill:p => ({ position: "absolute", inset: 0, width: `${p}%`, background: "linear-gradient(90deg, var(--accent), var(--current))", borderRadius: 10, transition: "width 0.15s ease-out" }),
  stepCnt: { fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--sub-ink)", fontWeight: 600, minWidth: 72, textAlign: "right" },
  statBar: { position: "absolute", top: 66, left: 18, zIndex: 2, display: "flex", gap: 10, pointerEvents: "none" },
  statCard:{ background: "color-mix(in oklab, var(--surface) 92%, transparent)", backdropFilter: "blur(8px)", border: "1px solid var(--border)", borderRadius: 12, padding: "8px 14px", boxShadow: "var(--shadow-sm)", minWidth: 86, pointerEvents: "auto" },
  statLbl: { fontSize: 10, fontWeight: 700, color: "var(--sub-ink)", textTransform: "uppercase", letterSpacing: "0.08em" },
  statVal: { fontFamily: "var(--font-mono)", fontSize: 17, fontWeight: 700, color: "var(--ink)", marginTop: 2, lineHeight: 1.1 },
  canvas:  { flex: 1, position: "relative", overflow: "hidden" },
  svg:     { position: "absolute", top: 0, left: 0, userSelect: "none" },
  empty:   { position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--sub-ink)", gap: 12, pointerEvents: "none" },
  loading: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "color-mix(in oklab, var(--bg) 88%, transparent)", backdropFilter: "blur(4px)", zIndex: 10 },
  zoom:    { position: "absolute", bottom: 20, right: 20, display: "flex", flexDirection: "column", gap: 2, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: 3, boxShadow: "var(--shadow-md)", zIndex: 3 },
  legend:  { position: "absolute", bottom: 20, left: 20, display: "flex", gap: 14, background: "color-mix(in oklab, var(--surface) 92%, transparent)", backdropFilter: "blur(8px)", border: "1px solid var(--border)", borderRadius: 12, padding: "8px 14px", boxShadow: "var(--shadow-sm)", fontSize: 11, fontWeight: 600, color: "var(--sub-ink)", zIndex: 3 },
  dot:   c => ({ width: 10, height: 10, borderRadius: 3, background: c, display: "inline-block", marginRight: 6, verticalAlign: "middle" }),
};

export default function TreeCanvas({
  tree, layout, playback, setPlayback, onSelectNode, selectedId,
  traversal, currentStep, stats, loading, hoverId, setHoverId, tweaks
}) {
  const containerRef = useRef(null);
  const [view, setView] = useState({ x: 40, y: 40, scale: 0.9 });
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({});
  const [size, setSize] = useState({ w: 800, h: 600 });

  useEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(() => {
      setSize({ w: containerRef.current.clientWidth, h: containerRef.current.clientHeight });
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Fit view whenever a new tree loads
  useEffect(() => {
    if (!layout || !tree) return;
    const padding = 80;
    const sx = size.w / (layout.width  + 2 * padding);
    const sy = size.h / (layout.height + 2 * padding);
    const scale = Math.min(sx, sy, 1.1);
    setView({ scale, x: (size.w - layout.width * scale) / 2, y: 40 });
  }, [tree?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fitView = () => {
    if (!layout) return;
    const padding = 80;
    const sx = size.w / (layout.width  + 2 * padding);
    const sy = size.h / (layout.height + 2 * padding);
    const scale = Math.min(sx, sy, 1.1);
    setView({ scale, x: (size.w - layout.width * scale) / 2, y: 40 });
  };

  // Pan
  const onMouseDown = e => {
    if (e.target.closest("[data-node]")) return;
    setDragging(true);
    dragRef.current = { x: view.x, y: view.y, startX: e.clientX, startY: e.clientY };
  };
  useEffect(() => {
    if (!dragging) return;
    const mv = e => setView(v => ({ ...v, x: dragRef.current.x + e.clientX - dragRef.current.startX, y: dragRef.current.y + e.clientY - dragRef.current.startY }));
    const up = () => setDragging(false);
    window.addEventListener("mousemove", mv);
    window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); };
  }, [dragging]);

  // Zoom (needs passive:false so we can preventDefault)
  const viewRef = useRef(view);
  useEffect(() => { viewRef.current = view; }, [view]);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = e => {
      e.preventDefault();
      const v = viewRef.current;
      const delta = -e.deltaY * 0.0015;
      const newScale = Math.max(0.2, Math.min(2.5, v.scale * (1 + delta)));
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const ratio = newScale / v.scale;
      setView({ scale: newScale, x: mx - (mx - v.x) * ratio, y: my - (my - v.y) * ratio });
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, []);

  const zoomBy = f => {
    const newScale = Math.max(0.2, Math.min(2.5, view.scale * f));
    const cx = size.w / 2, cy = size.h / 2, ratio = newScale / view.scale;
    setView({ scale: newScale, x: cx - (cx - view.x) * ratio, y: cy - (cy - view.y) * ratio });
  };

  // Anim state
  const anim = useMemo(() => {
    if (!traversal || currentStep < 0) return { visited: new Set(), current: null, matches: new Set(), frontier: new Set() };
    const visited = new Set(), matches = new Set();
    let current = null, frontier = new Set();
    for (let i = 0; i <= currentStep && i < traversal.steps.length; i++) {
      const s = traversal.steps[i];
      if (s.type === "visit") visited.add(s.nodeId);
      if (s.type === "match") matches.add(s.nodeId);
      current = s.nodeId; frontier = new Set(s.frontier);
    }
    return { visited, current, matches, frontier };
  }, [traversal, currentStep]);

  const hoverPath = useMemo(() => {
    if (!hoverId || !tree) return new Set();
    const node = flattenTree(tree).find(n => n.id === hoverId);
    return node ? new Set(pathToRoot(node)) : new Set();
  }, [hoverId, tree]);

  const nodes = useMemo(() => tree ? flattenTree(tree) : [], [tree]);

  const edges = useMemo(() => {
    if (!tree || !layout) return [];
    const out = [];
    for (const n of nodes)
      for (const c of n.children) {
        const p1 = layout.positions[n.id], p2 = layout.positions[c.id];
        if (p1 && p2) out.push({ parent: n.id, child: c.id, x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y });
      }
    return out;
  }, [tree, layout, nodes]);

  const edgePath = e => {
    if (tweaks.edgeStyle === "straight") return `M ${e.x1} ${e.y1+18} L ${e.x2} ${e.y2-18}`;
    const my = (e.y1 + e.y2) / 2;
    if (tweaks.edgeStyle === "step") return `M ${e.x1} ${e.y1+18} L ${e.x1} ${my} L ${e.x2} ${my} L ${e.x2} ${e.y2-18}`;
    return `M ${e.x1} ${e.y1+18} C ${e.x1} ${my}, ${e.x2} ${my}, ${e.x2} ${e.y2-18}`;
  };

  const nodeColor = n => {
    if (anim.matches.has(n.id))                     return { fill:"var(--match)",       stroke:"var(--match-deep)",    text:"var(--ink)" };
    if (anim.current === n.id)                       return { fill:"var(--current)",     stroke:"var(--current-deep)",  text:"white" };
    if (anim.visited.has(n.id))                      return { fill:"var(--visited-soft)",stroke:"var(--visited-deep)",  text:"var(--visited-deep)" };
    if (anim.frontier.has(n.id))                     return { fill:"var(--accent-soft)", stroke:"var(--accent-deep)",   text:"var(--accent-deep)" };
    if (hoverPath.has(n.id) && hoverId !== n.id)     return { fill:"color-mix(in oklab, var(--accent-soft) 70%, white)", stroke:"var(--accent)", text:"var(--accent-deep)" };
    if (selectedId === n.id)                         return { fill:"var(--ink)",         stroke:"var(--ink)",           text:"white" };
    return { fill:"var(--surface)", stroke:"var(--border-strong)", text:"var(--ink)" };
  };

  const edgeColor = e => {
    if (hoverPath.has(e.parent) && hoverPath.has(e.child)) return { color:"var(--accent-deep)", width:2.4 };
    if (anim.matches.has(e.child))                          return { color:"var(--match-deep)",  width:2.4 };
    if (anim.visited.has(e.child) || anim.current===e.child)return { color:"var(--visited)",     width:2 };
    return { color:"var(--border-strong)", width:1.5 };
  };

  // Playback ticker
  useEffect(() => {
    if (!playback.playing || !traversal) return;
    if (currentStep >= traversal.steps.length - 1) { setPlayback(p => ({...p, playing:false})); return; }
    const t = setTimeout(() => setPlayback(p => ({...p, step: Math.min(traversal.steps.length-1, p.step+1)})), 600 / playback.speed);
    return () => clearTimeout(t);
  }, [playback.playing, playback.speed, currentStep, traversal, setPlayback]);

  const totalSteps = traversal ? traversal.steps.length : 0;
  const pct = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  return (
    <div style={S.wrap}>
      {/* Toolbar */}
      <div style={S.toolbar}>
        <div style={S.pbGroup}>
          <button style={S.iconBtn} title="Reset" disabled={!traversal}
            onClick={() => setPlayback(p => ({...p, step:0, playing:false}))}>
            <Icon name="reset" size={15}/>
          </button>
          <button style={S.playBtn} title={playback.playing?"Pause":"Play"} disabled={!traversal}
            onClick={() => {
              if (!traversal) return;
              if (currentStep >= totalSteps-1) setPlayback(p => ({...p, step:0, playing:true}));
              else setPlayback(p => ({...p, playing:!p.playing}));
            }}>
            <Icon name={playback.playing?"pause":"play"} size={14}/>
          </button>
          <button style={S.iconBtn} title="Step" disabled={!traversal}
            onClick={() => setPlayback(p => ({...p, step:Math.min(totalSteps-1,p.step+1), playing:false}))}>
            <Icon name="step" size={14}/>
          </button>
        </div>

        <select style={S.speedSel} value={playback.speed}
          onChange={e => setPlayback(p => ({...p, speed:+e.target.value}))}>
          <option value="0.5">0.5×</option>
          <option value="1">1×</option>
          <option value="2">2×</option>
          <option value="4">4×</option>
          <option value="8">8×</option>
        </select>

        <div style={{flex:1, display:"flex", alignItems:"center", gap:12, marginLeft:8}}>
          <div style={S.progWrap} onClick={e => {
            if (!traversal) return;
            const pct = (e.clientX - e.currentTarget.getBoundingClientRect().left) / e.currentTarget.offsetWidth;
            setPlayback(p => ({...p, step:Math.floor(pct*totalSteps), playing:false}));
          }}>
            <div style={S.progFill(pct)}/>
          </div>
          <div style={S.stepCnt}>{traversal ? `${currentStep+1} / ${totalSteps}` : "no run"}</div>
        </div>

        <span style={{fontSize:11, fontWeight:700, color:"var(--sub-ink)", letterSpacing:"0.05em", textTransform:"uppercase"}}>
          {traversal?.algorithm?.toUpperCase() ?? ""}
        </span>
      </div>

      {/* Stats */}
      {stats && (
        <div style={S.statBar}>
          <div style={S.statCard}><div style={S.statLbl}>Max depth</div><div style={S.statVal}>{stats.maxDepth}</div></div>
          <div style={S.statCard}><div style={S.statLbl}>Total nodes</div><div style={S.statVal}>{stats.total}</div></div>
          {traversal && <>
            <div style={S.statCard}>
              <div style={S.statLbl}>Visited</div>
              <div style={S.statVal}>{Math.min(currentStep+1, traversal.visitedCount)}<span style={{fontSize:12, color:"var(--sub-ink)", fontWeight:500}}>{" / "+traversal.visitedCount}</span></div>
            </div>
            <div style={S.statCard}><div style={S.statLbl}>Matches</div><div style={{...S.statVal, color:"var(--match-deep)"}}>{traversal.matches.length}</div></div>
            <div style={S.statCard}>
              <div style={S.statLbl}>Time</div>
              <div style={S.statVal}>{traversal.timeMs.toFixed(2)}<span style={{fontSize:11, color:"var(--sub-ink)", fontWeight:500}}> ms</span></div>
            </div>
          </>}
        </div>
      )}

      {/* Canvas */}
      <div ref={containerRef} style={{...S.canvas, cursor:dragging?"grabbing":"grab"}} onMouseDown={onMouseDown}>
        {!tree && !loading && (
          <div style={S.empty}>
            <div style={{width:90, height:90, borderRadius:28, background:"var(--accent-soft)", display:"grid", placeItems:"center", color:"var(--accent-deep)", boxShadow:"inset 0 1px 2px rgba(255,255,255,0.9), 0 8px 24px color-mix(in oklab, var(--accent) 20%, transparent)"}}>
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="5" r="2.2"/><circle cx="5.5" cy="18" r="2.2"/><circle cx="18.5" cy="18" r="2.2"/>
                <path d="M12 7.2v3.5M12 10.7l-5.5 5.5M12 10.7l5.5 5.5"/>
              </svg>
            </div>
            <div style={{fontSize:17, fontWeight:700, color:"var(--ink)", marginTop:4}}>Ready to bloom</div>
            <div style={{fontSize:13, maxWidth:320, textAlign:"center", lineHeight:1.55}}>Paste a URL or drop an HTML file on the left, then hit <b>Visualize tree</b>.</div>
          </div>
        )}

        {loading && <LoadingState/>}

        {tree && layout && (
          <svg style={S.svg} width={size.w} height={size.h}>
            <g transform={`translate(${view.x},${view.y}) scale(${view.scale})`}>
              {edges.map(e => {
                const { color, width } = edgeColor(e);
                return <path key={`${e.parent}-${e.child}`} d={edgePath(e)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" style={{transition:"stroke 0.3s, stroke-width 0.3s"}}/>;
              })}
              {nodes.map(n => {
                const p = layout.positions[n.id];
                if (!p) return null;
                const { fill, stroke, text } = nodeColor(n);
                const isCur = anim.current === n.id, isMtch = anim.matches.has(n.id);
                const label = "<" + n.tag + ">";
                const sub = n.attrs.id ? "#"+n.attrs.id : n.attrs.class ? "."+n.attrs.class.split(/\s+/)[0] : n.text ? (n.text.length>18?n.text.slice(0,18)+"…":n.text) : "";
                const w  = Math.max(72, label.length*7 + (sub?sub.length*6:0) + 24);
                const rx = tweaks.nodeStyle==="pill"?18:tweaks.nodeStyle==="square"?4:10;
                return (
                  <g key={n.id} transform={`translate(${p.x},${p.y})`} data-node={n.id} style={{cursor:"pointer"}}
                    onClick={e => { e.stopPropagation(); onSelectNode(n); }}
                    onMouseEnter={() => setHoverId(n.id)}
                    onMouseLeave={() => setHoverId(null)}
                  >
                    {(isCur||isMtch) && <rect x={-w/2-3} y={-21} width={w+6} height={42} rx={rx+3} fill="none" stroke={isMtch?"var(--match-deep)":"var(--current-deep)"} strokeWidth="2" opacity="0.5" style={{animation:"pulse 1.2s ease-out infinite"}}/>}
                    <rect x={-w/2} y={-18} width={w} height={36} rx={rx} fill={fill} stroke={stroke} strokeWidth={selectedId===n.id?2:1.4} style={{transition:"fill 0.25s, stroke 0.25s", filter:isCur||isMtch?"drop-shadow(0 4px 10px rgba(46,42,38,0.16))":"drop-shadow(0 1px 2px rgba(46,42,38,0.05))"}}/>
                    <text x="0" y="1" textAnchor="middle" dominantBaseline="middle" fontFamily="var(--font-mono)" fontSize="12" fontWeight="700" fill={text} style={{transition:"fill 0.25s"}}>
                      {label}{sub && <tspan fontWeight="400" opacity="0.75"> {sub}</tspan>}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        )}

        {/* Zoom controls */}
        {tree && (
          <div style={S.zoom}>
            <button style={S.iconBtn} title="Zoom in"  onClick={() => zoomBy(1.2)}><Icon name="zoomIn"  size={15}/></button>
            <button style={S.iconBtn} title="Zoom out" onClick={() => zoomBy(0.83)}><Icon name="zoomOut" size={15}/></button>
            <button style={S.iconBtn} title="Fit"      onClick={fitView}><Icon name="fit" size={15}/></button>
            <div style={{textAlign:"center", fontSize:10, fontFamily:"var(--font-mono)", color:"var(--sub-ink)", padding:"3px 0", fontWeight:600}}>{Math.round(view.scale*100)}%</div>
          </div>
        )}

        {/* Legend */}
        {tree && traversal && (
          <div style={S.legend}>
            <span><span style={S.dot("var(--current)")}/>current</span>
            <span><span style={S.dot("var(--visited-soft)")}/>visited</span>
            <span><span style={S.dot("var(--accent-soft)")}/>frontier</span>
            <span><span style={S.dot("var(--match)")}/>match</span>
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingState() {
  const [phase, setPhase] = useState(0);
  const phases = ["Contacting backend…","Fetching HTML…","Parsing DOM…","Building tree structure…","Almost there…"];
  useEffect(() => {
    const t = setInterval(() => setPhase(p => Math.min(phases.length-1, p+1)), 380);
    return () => clearInterval(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:"color-mix(in oklab, var(--bg) 88%, transparent)", backdropFilter:"blur(4px)", zIndex:10 }}>
      <div style={{background:"var(--surface)", border:"1px solid var(--border)", borderRadius:20, padding:"28px 36px", boxShadow:"var(--shadow-md)", minWidth:280, textAlign:"center"}}>
        <div style={{display:"inline-block", animation:"spin 1s linear infinite", color:"var(--accent-deep)", marginBottom:10}}><Icon name="spinner" size={28}/></div>
        <div style={{fontSize:14, fontWeight:700, marginBottom:14}}>Growing your tree…</div>
        <div style={{display:"flex", flexDirection:"column", gap:6, textAlign:"left"}}>
          {phases.map((p, i) => (
            <div key={i} style={{fontSize:12, fontFamily:"var(--font-mono)", color:i<=phase?"var(--ink)":"var(--sub-ink)", opacity:i<=phase?1:0.45, display:"flex", alignItems:"center", gap:8, transition:"all 0.3s"}}>
              <span style={{width:14, height:14, borderRadius:4, background:i<phase?"var(--accent)":i===phase?"var(--current)":"var(--border)", display:"inline-grid", placeItems:"center", color:"white", fontSize:10, fontWeight:800, transition:"background 0.3s"}}>
                {i < phase && <Icon name="check" size={9}/>}
              </span>
              {p}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
