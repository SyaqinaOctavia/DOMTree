import { useState, useRef } from 'react';
import Icon from './Icons';
import SAMPLE_HTML from '../data/sampleHTML';

const S = {
  panel:   { width: 340, height: "100%", background: "var(--surface)", borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column", flexShrink: 0 },
  header:  { padding: "20px 22px 14px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 },
  logo:    { width: 34, height: 34, borderRadius: 10, background: "linear-gradient(140deg, var(--accent), var(--accent-deep))", display: "grid", placeItems: "center", color: "white", boxShadow: "0 2px 8px color-mix(in oklab, var(--accent) 50%, transparent)" },
  title:   { fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em", margin: 0 },
  sub:     { fontSize: 11, color: "var(--sub-ink)", margin: 0, fontWeight: 500, letterSpacing: "0.04em", textTransform: "uppercase" },
  body:    { flex: 1, overflowY: "auto", padding: "18px 22px 20px" },
  section: { marginBottom: 22 },
  label:   { fontSize: 11, fontWeight: 700, color: "var(--sub-ink)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 },
  tabs:    { display: "flex", gap: 4, padding: 4, background: "var(--bg)", borderRadius: 12, marginBottom: 12 },
  tab:   a => ({ flex: 1, padding: "8px 10px", borderRadius: 9, fontSize: 12.5, fontWeight: 600, background: a ? "var(--surface)" : "transparent", color: a ? "var(--ink)" : "var(--sub-ink)", boxShadow: a ? "0 1px 3px rgba(46,42,38,0.08)" : "none", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "all 0.15s" }),
  input:   { width: "100%", padding: "10px 12px", border: "1.5px solid var(--border-strong)", borderRadius: 10, fontSize: 13, background: "var(--surface)", transition: "border-color 0.15s, box-shadow 0.15s" },
  textarea:{ width: "100%", padding: "10px 12px", border: "1.5px solid var(--border-strong)", borderRadius: 10, fontSize: 12, fontFamily: "var(--font-mono)", background: "var(--surface)", resize: "none", minHeight: 140, lineHeight: 1.55, transition: "border-color 0.15s" },
  drop:  d => ({ border: `1.5px dashed ${d ? "var(--accent-deep)" : "var(--border-strong)"}`, borderRadius: 12, padding: 22, textAlign: "center", background: d ? "var(--accent-soft)" : "var(--bg)", color: "var(--sub-ink)", transition: "all 0.15s", cursor: "pointer" }),
  grid2:   { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 },
  algo:  a => ({ padding: "12px 10px", borderRadius: 12, border: `1.5px solid ${a ? "var(--accent-deep)" : "var(--border-strong)"}`, background: a ? "var(--accent-soft)" : "var(--surface)", color: a ? "var(--accent-deep)" : "var(--ink)", fontSize: 13, fontWeight: 700, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transition: "all 0.15s" }),
  row2:    { display: "flex", gap: 8 },
  topN:  a => ({ flex: 1, padding: "9px 10px", borderRadius: 10, border: `1.5px solid ${a ? "var(--accent-deep)" : "var(--border-strong)"}`, background: a ? "var(--accent-soft)" : "var(--surface)", color: a ? "var(--accent-deep)" : "var(--ink)", fontSize: 12.5, fontWeight: 600, transition: "all 0.15s" }),
  run:     { width: "100%", padding: "13px 16px", background: "linear-gradient(140deg, var(--accent-deep), color-mix(in oklab, var(--accent-deep) 70%, var(--current-deep)))", color: "white", borderRadius: 12, fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 3px 10px color-mix(in oklab, var(--accent-deep) 35%, transparent)", transition: "transform 0.1s" },
  hint:    { fontSize: 11, color: "var(--sub-ink)", marginTop: 6, lineHeight: 1.5 },
  chips:   { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 },
  chip:    { padding: "4px 9px", borderRadius: 999, background: "var(--bg)", border: "1px solid var(--border)", fontSize: 11, fontWeight: 600, color: "var(--sub-ink)", fontFamily: "var(--font-mono)", transition: "all 0.1s" },
};

function Chip({ label, onClick }) {
  return (
    <button style={S.chip} onClick={onClick}
      onMouseEnter={e => e.currentTarget.style.background = "var(--accent-soft)"}
      onMouseLeave={e => e.currentTarget.style.background = "var(--bg)"}
    >{label}</button>
  );
}

export default function InputPanel({ config, setConfig, onRun, loading, hasTree }) {
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const set = (patch) => setConfig({ ...config, ...patch });

  const handleFile = (file) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = e => set({ source: "file", html: e.target.result, url: "", fileName: file.name });
    r.readAsText(file);
  };

  return (
    <aside style={S.panel}>
      {/*====== Header ======*/}
      <div style={S.header}>
        <div style={S.logo}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="5" r="2.2"/><circle cx="5.5" cy="18" r="2.2"/><circle cx="18.5" cy="18" r="2.2"/>
            <path d="M12 7.2v3.5M12 10.7l-5.5 5.5M12 10.7l5.5 5.5"/>
          </svg>
        </div>
        <div>
          <h1 style={S.title}>Tubes 2 Stima</h1>
          <p style={S.sub}>DOM tree visualizer</p>
        </div>
      </div>

      <div style={S.body}>
        {/*====== Source ======*/}
        <div style={S.section}>
          <div style={S.label}><span style={{fontSize:14}}>🌱</span> Input source</div>
          <div style={S.tabs}>
            <button style={S.tab(config.source==="url")} onClick={() => set({source:"url"})}>
              <Icon name="link" size={13}/> URL
            </button>
            <button style={S.tab(config.source!=="url")} onClick={() => set({source:"html"})}>
              <Icon name="code" size={13}/> HTML
            </button>
          </div>

          {config.source === "url" ? (
            <>
              <input style={S.input} type="text" placeholder="https://example.com" value={config.url}
                onChange={e => set({url: e.target.value})}
                onFocus={e => { e.target.style.borderColor="var(--accent-deep)"; e.target.style.boxShadow="0 0 0 3px var(--accent-soft)"; }}
                onBlur={e  => { e.target.style.borderColor="var(--border-strong)"; e.target.style.boxShadow="none"; }}
              />
              <div style={S.chips}>
                {["example.com","news.ycombinator.com","wikipedia.org/wiki/Tree"].map(u =>
                  <Chip key={u} label={u} onClick={() => set({url:"https://"+u})}/>
                )}
              </div>
              <div style={S.hint}>Backend will fetch and strip the HTML before sending it back.</div>
            </>
          ) : (
            <>
              <div style={S.drop(drag)}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
              >
                <Icon name="upload" size={22} style={{color:"var(--accent-deep)", marginBottom:6}}/>
                <div style={{fontSize:12.5, fontWeight:600, color:"var(--ink)"}}>{config.fileName || "Drop .html file here"}</div>
                <div style={{fontSize:11, marginTop:2}}>or click to browse</div>
                <input ref={fileRef} type="file" accept=".html,.htm,text/html" style={{display:"none"}}
                  onChange={e => handleFile(e.target.files[0])}/>
              </div>
              <textarea style={{...S.textarea, marginTop:10}} placeholder="…or paste HTML here"
                value={config.html}
                onChange={e => set({html: e.target.value, fileName:""})}
                onFocus={e => e.target.style.borderColor="var(--accent-deep)"}
                onBlur={e  => e.target.style.borderColor="var(--border-strong)"}
              />
              <button style={{...S.chip, marginTop:6, display:"inline-flex", alignItems:"center", gap:4}}
                onClick={() => set({source:"html", html:SAMPLE_HTML, url:"", fileName:""})}
                onMouseEnter={e => e.currentTarget.style.background="var(--accent-soft)"}
                onMouseLeave={e => e.currentTarget.style.background="var(--bg)"}
              ><Icon name="sparkle" size={11}/> Try sample page</button>
            </>
          )}
        </div>

        {/*====== Algorithm ======*/}
        <div style={S.section}>
          <div style={S.label}><span style={{fontSize:14}}>🔍</span> Traversal algorithm</div>
          <div style={S.grid2}>
            {[{id:"bfs",label:"BFS",note:"breadth-first"},{id:"dfs",label:"DFS",note:"depth-first"}].map(a => (
              <button key={a.id} style={S.algo(config.algorithm===a.id)} onClick={() => set({algorithm:a.id})}>
                <span style={{fontSize:14,fontWeight:800}}>{a.label}</span>
                <span style={{fontSize:11,fontWeight:500,color:"var(--sub-ink)"}}>{a.note}</span>
              </button>
            ))}
          </div>
        </div>

        {/*====== Selector ======*/}
        <div style={S.section}>
          <div style={S.label}><span style={{fontSize:14}}>🎯</span> CSS selector / search</div>
          <input style={{...S.input, fontFamily:"var(--font-mono)", fontSize:12.5}}
            type="text" placeholder=".card h3  or  button.cta" value={config.selector}
            onChange={e => set({selector: e.target.value})}
            onFocus={e => { e.target.style.borderColor="var(--accent-deep)"; e.target.style.boxShadow="0 0 0 3px var(--accent-soft)"; }}
            onBlur={e  => { e.target.style.borderColor="var(--border-strong)"; e.target.style.boxShadow="none"; }}
          />
          <div style={S.chips}>
            {["h1",".card","a[href]","img","button.cta"].map(s =>
              <Chip key={s} label={s} onClick={() => set({selector:s})}/>
            )}
          </div>
        </div>

        {/*====== Top N ======*/}
        <div style={S.section}>
          <div style={S.label}><span style={{fontSize:14}}>✨</span> Results to show</div>
          <div style={S.row2}>
            <button style={S.topN(config.topMode==="all")} onClick={() => set({topMode:"all"})}>All matches</button>
            <button style={S.topN(config.topMode==="top")} onClick={() => set({topMode:"top"})}>Top N</button>
          </div>
          {config.topMode === "top" && (
            <div style={{marginTop:10, display:"flex", alignItems:"center", gap:10}}>
              <input type="range" min="1" max="20" value={config.topN}
                onChange={e => set({topN:+e.target.value})}
                style={{flex:1, accentColor:"var(--accent-deep)"}}/>
              <span style={{fontFamily:"var(--font-mono)", fontWeight:700, fontSize:13, minWidth:28, textAlign:"right", color:"var(--accent-deep)"}}>{config.topN}</span>
            </div>
          )}
        </div>
      </div>

      {/*====== Run ======*/}
      <div style={{padding:"14px 22px 20px", borderTop:"1px solid var(--border)"}}>
        <button style={{...S.run, opacity:loading?0.7:1, cursor:loading?"wait":"pointer"}}
          disabled={loading} onClick={onRun}
          onMouseDown={e => e.currentTarget.style.transform="scale(0.98)"}
          onMouseUp={e   => e.currentTarget.style.transform="scale(1)"}
          onMouseLeave={e => e.currentTarget.style.transform="scale(1)"}
        >
          {loading
            ? <><span style={{display:"inline-block",animation:"spin 1s linear infinite"}}><Icon name="spinner" size={15}/></span> Fetching from backend…</>
            : <><Icon name="sparkle" size={14}/>{hasTree ? "Re-run visualization" : "Visualize tree"}</>
          }
        </button>
      </div>
    </aside>
  );
}
