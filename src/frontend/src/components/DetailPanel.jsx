import { useState, useMemo } from 'react';
import Icon from './Icons';
import { flattenTree, cssPath, pathToRoot, treeToJSON, treeStats } from '../lib/parser';

const S = {
  panel:   { width: 340, height: "100%", background: "var(--surface)", borderLeft: "1px solid var(--border)", display: "flex", flexDirection: "column", flexShrink: 0 },
  tabs:    { display: "flex", borderBottom: "1px solid var(--border)", padding: "0 8px" },
  tab:   a => ({ padding: "14px 14px 12px", fontSize: 12.5, fontWeight: 700, color: a?"var(--ink)":"var(--sub-ink)", borderBottom: a?"2px solid var(--accent-deep)":"2px solid transparent", marginBottom: -1, transition: "all 0.15s", display: "flex", alignItems: "center", gap: 6 }),
  body:    { flex: 1, overflowY: "auto", padding: "16px 18px" },
  empty:   { padding: 40, textAlign: "center", color: "var(--sub-ink)", fontSize: 13, lineHeight: 1.6 },
  badge:   { display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent-deep)", fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700 },
  kvRow:   { display: "grid", gridTemplateColumns: "90px 1fr", gap: 10, padding: "8px 0", borderTop: "1px dashed var(--border)", alignItems: "flex-start" },
  kvKey:   { fontSize: 11, fontWeight: 700, color: "var(--sub-ink)", textTransform: "uppercase", letterSpacing: "0.05em", paddingTop: 2 },
  kvVal:   { fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--ink)", wordBreak: "break-word" },
  code:    { fontFamily: "var(--font-mono)", fontSize: 11.5, lineHeight: 1.55, background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 10, padding: 12, wordBreak: "break-word", whiteSpace: "pre-wrap", color: "var(--ink)", maxHeight: 180, overflowY: "auto" },
  secHead: { fontSize: 11, fontWeight: 700, color: "var(--sub-ink)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8, marginTop: 18, display: "flex", alignItems: "center", gap: 6 },
  match: a => ({ padding: "10px 12px", borderRadius: 10, background: a?"var(--match)":"var(--bg)", border: `1px solid ${a?"var(--match-deep)":"var(--border)"}`, cursor: "pointer", marginBottom: 6, transition: "all 0.15s" }),
};

export default function DetailPanel({ tree, selectedNode, traversal, onSelectNode, config, tweaks, setTweaks }) {
  const [tab, setTab] = useState("node");

  const matches = useMemo(() => {
    if (!traversal || !tree) return [];
    const all = flattenTree(tree);
    return traversal.matches.map(id => all.find(n => n.id === id)).filter(Boolean);
  }, [traversal, tree]);

  return (
    <aside style={S.panel}>
      <div style={S.tabs}>
        <button style={S.tab(tab==="node")}    onClick={() => setTab("node")}><Icon name="info"    size={12}/> Node</button>
        <button style={S.tab(tab==="matches")} onClick={() => setTab("matches")}>
          <Icon name="search" size={12}/> Matches
          {matches.length > 0 && <span style={{background:"var(--match)", color:"var(--match-deep)", padding:"1px 7px", borderRadius:999, fontSize:10, fontWeight:800, marginLeft:2}}>{matches.length}</span>}
        </button>
        <button style={S.tab(tab==="json")}    onClick={() => setTab("json")}><Icon name="code"    size={12}/> JSON</button>
        <button style={S.tab(tab==="tweaks")}  onClick={() => setTab("tweaks")}><Icon name="sliders" size={12}/> Style</button>
      </div>

      <div style={S.body}>
        {tab==="node"    && <NodeDetail node={selectedNode} tree={tree} onSelectNode={onSelectNode}/>}
        {tab==="matches" && <MatchList  matches={matches} traversal={traversal} selectedNode={selectedNode} onSelectNode={onSelectNode} config={config}/>}
        {tab==="json"    && <JsonTab    tree={tree} selectedNode={selectedNode} traversal={traversal} config={config}/>}
        {tab==="tweaks"  && <TweaksTab  tweaks={tweaks} setTweaks={setTweaks}/>}
      </div>
    </aside>
  );
}

/* ── JSON tab ── */
function JsonTab({ tree, selectedNode, traversal, config }) {
  const [mode, setMode] = useState("full");
  const [copied, setCopied] = useState(false);

  const SCHEMA = {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "title": "DomTreeNode", "type": "object",
    "required": ["id","tag","depth","attrs","text","children"],
    "properties": {
      "id":       { "type":"string",  "description":"Unique id, e.g. 'n0'" },
      "tag":      { "type":"string",  "description":"Lowercase tag name" },
      "depth":    { "type":"integer", "minimum":0 },
      "attrs":    { "type":"object",  "additionalProperties":{"type":"string"} },
      "text":     { "type":"string",  "description":"Direct text content" },
      "children": { "type":"array",   "items":{"$ref":"#"} },
      "outerHTML":{ "type":"string",  "description":"Optional truncated outerHTML" }
    }
  };

  let body = "", filename = "tree.json";
  if (!tree) {
    body = "// no tree yet — run the visualizer first";
  } else if (mode === "schema") {
    body = JSON.stringify(SCHEMA, null, 2); filename = "dom-tree.schema.json";
  } else if (mode === "node") {
    body = selectedNode ? JSON.stringify(treeToJSON(selectedNode, {includeOuter:true}), null, 2) : "// select a node in the canvas";
    filename = "node.json";
  } else if (mode === "response") {
    body = JSON.stringify({
      source: config.source==="url" ? {type:"url", value:config.url||"(mock)"} : {type:"html"},
      query: { algorithm:config.algorithm, selector:config.selector, topMode:config.topMode, topN:config.topMode==="top"?config.topN:null },
      stats: treeStats(tree),
      traversal: traversal ? { algorithm:traversal.algorithm, visitedCount:traversal.visitedCount, matches:traversal.matches, timeMs:+traversal.timeMs.toFixed(3), steps:traversal.steps.length } : null,
      tree: treeToJSON(tree),
    }, null, 2);
    filename = "response.json";
  } else {
    body = JSON.stringify(treeToJSON(tree), null, 2);
  }

  const copy = () => { navigator.clipboard.writeText(body); setCopied(true); setTimeout(() => setCopied(false), 1200); };
  const dl   = () => { const a = Object.assign(document.createElement("a"), {href:URL.createObjectURL(new Blob([body],{type:"application/json"})), download:filename}); a.click(); };

  const chip = (id, label) => (
    <button key={id} onClick={() => setMode(id)} style={{padding:"5px 10px", borderRadius:999, border:`1.5px solid ${mode===id?"var(--accent-deep)":"var(--border-strong)"}`, background:mode===id?"var(--accent-soft)":"var(--surface)", color:mode===id?"var(--accent-deep)":"var(--ink)", fontSize:11.5, fontWeight:700}}>{label}</button>
  );

  return (
    <div>
      <div style={{fontSize:12.5, color:"var(--sub-ink)", marginBottom:10, lineHeight:1.5}}>The shape your backend returns. Nested, recursive, no parent refs.</div>
      <div style={{display:"flex", gap:6, flexWrap:"wrap", marginBottom:12}}>
        {chip("full","Full tree")}{chip("node","Selected node")}{chip("response","API response")}{chip("schema","Schema")}
      </div>
      <div style={{display:"flex", gap:6, marginBottom:8}}>
        <button onClick={copy} style={{flex:1, padding:"7px 10px", borderRadius:9, border:"1.5px solid var(--border-strong)", background:copied?"var(--accent-soft)":"var(--surface)", color:copied?"var(--accent-deep)":"var(--ink)", fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:6}}>
          <Icon name={copied?"check":"copy"} size={12}/>{copied?"Copied":"Copy JSON"}
        </button>
        <button onClick={dl} disabled={!tree} style={{flex:1, padding:"7px 10px", borderRadius:9, border:"1.5px solid var(--border-strong)", background:"var(--surface)", color:"var(--ink)", fontSize:12, fontWeight:700, display:"flex", alignItems:"center", justifyContent:"center", gap:6, opacity:tree?1:0.5}}>
          <Icon name="upload" size={12} style={{transform:"rotate(180deg)"}}/>{filename}
        </button>
      </div>
      <pre style={{margin:0, fontFamily:"var(--font-mono)", fontSize:11, lineHeight:1.55, background:"var(--bg)", border:"1px solid var(--border)", borderRadius:10, padding:12, color:"var(--ink)", maxHeight:480, overflow:"auto", whiteSpace:"pre", wordBreak:"normal"}}>{body}</pre>
      <div style={{marginTop:12, padding:"10px 12px", background:"var(--accent-soft)", borderRadius:10, fontSize:11.5, color:"var(--accent-deep)", lineHeight:1.5}}>
        <b>Contract:</b> each node has <code>id · tag · depth · attrs · text · children[]</code>. <code>outerHTML</code> is optional. <code>parent</code> refs are rebuilt on the client.
      </div>
    </div>
  );
}

/* ── Node detail ── */
function NodeDetail({ node, tree, onSelectNode }) {
  const [copied, setCopied] = useState(false);
  if (!node) return (
    <div style={S.empty}>
      <div style={{width:50, height:50, borderRadius:14, background:"var(--bg)", color:"var(--sub-ink)", display:"grid", placeItems:"center", margin:"0 auto 12px"}}><Icon name="info" size={22}/></div>
      <div style={{fontWeight:700, color:"var(--ink)", marginBottom:4}}>No node selected</div>
      <div>Click a node in the tree to see its attributes, text, and outer HTML.</div>
    </div>
  );

  const copy = t => { navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1200); };
  const path = cssPath(node);

  return (
    <div>
      <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:4}}>
        <div style={S.badge}><Icon name="tree" size={12}/>&lt;{node.tag}&gt;</div>
        <span style={{fontSize:11, color:"var(--sub-ink)", fontWeight:600}}>depth {node.depth}</span>
      </div>

      {node.text && (
        <div style={{marginTop:12, padding:"10px 12px", background:"var(--accent-soft)", borderRadius:10, fontSize:13, color:"var(--ink)", lineHeight:1.5, borderLeft:"3px solid var(--accent-deep)"}}>
          "{node.text}"
        </div>
      )}

      <div style={S.secHead}>Attributes</div>
      {Object.keys(node.attrs).length === 0
        ? <div style={{fontSize:12, color:"var(--sub-ink)", fontStyle:"italic"}}>no attributes</div>
        : Object.entries(node.attrs).map(([k,v]) => (
            <div key={k} style={S.kvRow}>
              <span style={S.kvKey}>{k}</span>
              <span style={S.kvVal}>{v || <em style={{color:"var(--sub-ink)"}}>(empty)</em>}</span>
            </div>
          ))
      }

      <div style={S.secHead}>Structure</div>
      <div style={S.kvRow}><span style={S.kvKey}>children</span><span style={S.kvVal}>{node.children.length}</span></div>
      <div style={S.kvRow}><span style={S.kvKey}>depth</span><span style={S.kvVal}>{node.depth}</span></div>

      <div style={S.secHead}>
        CSS path
        <button onClick={() => copy(path)} style={{marginLeft:"auto", color:copied?"var(--accent-deep)":"var(--sub-ink)", display:"flex", alignItems:"center", gap:4, fontSize:10, fontWeight:700}}>
          <Icon name={copied?"check":"copy"} size={11}/>{copied?"copied":"copy"}
        </button>
      </div>
      <div style={S.code}>{path}</div>

      {node.parent && (
        <>
          <div style={S.secHead}>Ancestors</div>
          <div style={{display:"flex", flexWrap:"wrap", gap:4, alignItems:"center"}}>
            {pathToRoot(node).slice(0,-1).map((id, i, arr) => {
              const n = flattenTree(tree).find(x => x.id===id);
              if (!n) return null;
              return (
                <span key={id} style={{display:"flex", alignItems:"center", gap:4}}>
                  <button onClick={() => onSelectNode(n)} style={{padding:"3px 8px", borderRadius:6, background:"var(--bg)", border:"1px solid var(--border)", fontFamily:"var(--font-mono)", fontSize:11, fontWeight:600, color:"var(--ink)"}}>
                    &lt;{n.tag}&gt;
                  </button>
                  {i < arr.length-1 && <span style={{color:"var(--sub-ink)"}}>›</span>}
                </span>
              );
            })}
          </div>
        </>
      )}

      <div style={S.secHead}>Outer HTML</div>
      <div style={S.code}>{node.outerHTML || "(empty)"}</div>
    </div>
  );
}

/* ── Match list ── */
function MatchList({ matches, traversal, selectedNode, onSelectNode, config }) {
  if (!traversal) return (
    <div style={S.empty}>
      <div style={{fontWeight:700, color:"var(--ink)", marginBottom:4}}>No run yet</div>
      <div>Run a traversal to see matched nodes.</div>
    </div>
  );
  return (
    <div>
      <div style={{padding:"10px 12px", borderRadius:10, background:"var(--bg)", border:"1px solid var(--border)", marginBottom:14, fontSize:12, color:"var(--sub-ink)"}}>
        <div style={{color:"var(--ink)", fontWeight:700, fontSize:12.5, marginBottom:3}}>
          {traversal.algorithm.toUpperCase()} · query <span style={{fontFamily:"var(--font-mono)", color:"var(--accent-deep)"}}>{config.selector||"—"}</span>
        </div>
        Found <b style={{color:"var(--match-deep)"}}>{matches.length}</b> match{matches.length===1?"":"es"} in <b>{traversal.timeMs.toFixed(2)} ms</b> after visiting <b>{traversal.visitedCount}</b> nodes.
      </div>
      {matches.length === 0
        ? <div style={{padding:20, textAlign:"center", color:"var(--sub-ink)", fontSize:12.5}}>No matches found.</div>
        : matches.map((n,i) => (
            <div key={n.id} style={S.match(selectedNode?.id===n.id)} onClick={() => onSelectNode(n)}>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:3}}>
                <span style={{fontFamily:"var(--font-mono)", fontSize:12.5, fontWeight:700, color:selectedNode?.id===n.id?"var(--match-deep)":"var(--ink)"}}>
                  #{i+1} &lt;{n.tag}&gt;
                  {n.attrs.id   && <span style={{color:"var(--sub-ink)", fontWeight:500}}> #{n.attrs.id}</span>}
                  {!n.attrs.id && n.attrs.class && <span style={{color:"var(--sub-ink)", fontWeight:500}}> .{n.attrs.class.split(/\s+/)[0]}</span>}
                </span>
                <span style={{fontSize:10, color:"var(--sub-ink)", fontFamily:"var(--font-mono)", fontWeight:600}}>d{n.depth}</span>
              </div>
              {n.text && <div style={{fontSize:11.5, color:"var(--sub-ink)", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"}}>{n.text}</div>}
            </div>
          ))
      }
    </div>
  );
}

/* ── Tweaks tab ── */
export function TweaksTab({ tweaks, setTweaks }) {
  const set = (k, v) => setTweaks({...tweaks, [k]:v});
  const chips = (key, opts) => (
    <div style={{display:"flex", gap:6, flexWrap:"wrap"}}>
      {opts.map(o => (
        <button key={o.id} onClick={() => set(key,o.id)} style={{padding:"6px 11px", borderRadius:999, border:`1.5px solid ${tweaks[key]===o.id?"var(--accent-deep)":"var(--border-strong)"}`, background:tweaks[key]===o.id?"var(--accent-soft)":"var(--surface)", color:tweaks[key]===o.id?"var(--accent-deep)":"var(--ink)", fontSize:12, fontWeight:700, display:"flex", alignItems:"center", gap:6}}>
          {o.swatch && <span style={{width:12, height:12, borderRadius:4, background:o.swatch, display:"inline-block"}}/>}
          {o.label}
        </button>
      ))}
    </div>
  );
  const Row = ({label, children}) => (
    <div style={{marginBottom:16}}>
      <div style={S.secHead}>{label}</div>
      {children}
    </div>
  );
  return (
    <div>
      <div style={{fontSize:12.5, color:"var(--sub-ink)", marginBottom:10, lineHeight:1.5}}>Tune the look without rebuilding the tree.</div>
      <Row label="Palette">
        {chips("palette",[{id:"sage",label:"Sage",swatch:"oklch(0.78 0.08 150)"},{id:"peach",label:"Peach",swatch:"oklch(0.82 0.08 40)"},{id:"lavender",label:"Lavender",swatch:"oklch(0.78 0.08 300)"}])}
      </Row>
      <Row label="Node shape">
        {chips("nodeStyle",[{id:"rounded",label:"Rounded"},{id:"pill",label:"Pill"},{id:"square",label:"Square"}])}
      </Row>
      <Row label="Edge style">
        {chips("edgeStyle",[{id:"curved",label:"Curved"},{id:"step",label:"Step"},{id:"straight",label:"Straight"}])}
      </Row>
    </div>
  );
}
