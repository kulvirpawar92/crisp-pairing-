import { useState, useRef } from "react";
import Head from "next/head";

const FLAVOURS = {
  "Ready Salted":         { emoji: "🧂", c: "#C2362C", deep: "#8E2018", foil: "#E7B4AE" },
  "Salt & Vinegar":       { emoji: "⚡", c: "#1E8E4E", deep: "#0F5E31", foil: "#A8DCBC" },
  "Cheese & Onion":       { emoji: "🧀", c: "#1C5FB8", deep: "#103E7C", foil: "#A9C5EC" },
  "Prawn Cocktail":       { emoji: "🦐", c: "#E0608E", deep: "#A8385F", foil: "#F6C6D6" },
  "Smoky Bacon":          { emoji: "🥓", c: "#9A2E2E", deep: "#671B1B", foil: "#DDA9A9" },
  "Pickled Onion":        { emoji: "🧅", c: "#6B3FA0", deep: "#48256F", foil: "#CAB6E4" },
  "Beef":                 { emoji: "🥩", c: "#A23A2A", deep: "#6F2318", foil: "#E0AFA4" },
  "Sour Cream & Chive":   { emoji: "🌿", c: "#1F9C84", deep: "#106B59", foil: "#A8E0D3" },
  "Worcestershire Sauce": { emoji: "🍶", c: "#B0471D", deep: "#7C2F10", foil: "#E7B79C" },
  "Paprika":              { emoji: "🫑", c: "#D9621F", deep: "#9E4310", foil: "#F2C098" },
};
const FALLBACK = { emoji: "🥔", c: "#B98A2E", deep: "#84611C", foil: "#E8D2A0" };
const SUGGESTIONS = ["Cheese & pickle","BLT","Tuna mayo","Egg mayo","Ham & mustard","Chicken tikka","Coronation chicken","Brie & cranberry"];

const INK = "#211B12";
const CREAM = "#F4ECD9";
const PAPER = "#FFFCF4";
const RED = "#D83A2B";

function scoreNum(s) {
  const m = String(s || "").match(/(\d+(\.\d+)?)/);
  return m ? Math.max(0, Math.min(10, parseFloat(m[1]))) : 0;
}

export default function CrispPairing() {
  const [sandwich, setSandwich] = useState("");
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const inputRef = useRef(null);

  async function getPairing(text) {
    if (!text.trim() || loading) return;
    setLoading(true); setResult(null); setError(null);
    try {
      const res = await fetch("/api/pair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sandwich: text }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err.message || "The crisp oracle is having a tea break. Give it another go.");
    } finally {
      setLoading(false);
    }
  }

  const f  = result ? (FLAVOURS[result.crisp] || FALLBACK) : FALLBACK;
  const sc = result ? scoreNum(result.pairing_score) : 0;

  return (
    <>
      <Head>
        <title>Crisp Pairing</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Name your sandwich. We'll match it to its one true crisp." />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#D83A2B" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Hanken+Grotesk:wght@500;600;700;800&display=swap" rel="stylesheet" />
      </Head>

      <div style={S.page}>
        <div style={S.grain} />
        <div style={S.shell}>
          <header style={S.header}>
            <div style={S.kicker}><span style={S.kickerDot} /> EST. LUNCHTIME · GREAT BRITAIN</div>
            <h1 style={S.title}>Crisp<span style={{ color: RED }}>·</span>Pairing</h1>
            <p style={S.subtitle}>Name your sandwich. We'll match it to its one true crisp. 🥪</p>
          </header>

          <div style={S.inputRow}>
            <div style={S.inputWrap}>
              <span style={S.inputIcon}>🥪</span>
              <input
                ref={inputRef}
                style={S.input}
                type="text"
                placeholder="e.g. cheese & pickle on white…"
                value={sandwich}
                onChange={(e) => setSandwich(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && getPairing(sandwich)}
              />
            </div>
            <button
              style={{ ...S.btn, ...(loading || !sandwich.trim() ? S.btnOff : {}) }}
              onClick={() => getPairing(sandwich)}
              disabled={loading || !sandwich.trim()}
            >
              {loading ? "Pairing…" : "Pair it"}<span style={S.btnArrow}>→</span>
            </button>
          </div>

          <div style={S.chips}>
            <span style={S.tryLabel}>Popular orders</span>
            <div style={S.chipRow}>
              {SUGGESTIONS.map((s) => (
                <button key={s} style={S.chip} onClick={() => { setSandwich(s); getPairing(s); }}>{s}</button>
              ))}
            </div>
          </div>

          {loading && (
            <div style={S.loadingBox}>
              <div style={S.fryer}>
                <span style={{ ...S.bubble, animationDelay: "0s" }} />
                <span style={{ ...S.bubble, animationDelay: ".18s" }} />
                <span style={{ ...S.bubble, animationDelay: ".36s" }} />
              </div>
              <p style={S.loadingText}>Consulting the crisp oracle…</p>
            </div>
          )}

          {result && !loading && (
            <div style={{ ...S.packet, background: f.c, boxShadow: `0 18px 50px -12px ${f.deep}88, inset 0 0 0 1px ${f.deep}` }}>
              <div style={{ ...S.foil, background: `linear-gradient(180deg,#fff 0%,${f.foil} 45%,#cfd2d6 55%,#fff 100%)` }}>
                <div style={S.crimp} />
              </div>
              <div style={S.packetBody}>
                <div style={S.packetTopRow}>
                  <span style={S.matchTag}>YOUR MATCH</span>
                  <span style={S.bigEmoji}>{f.emoji}</span>
                </div>
                <h2 style={S.crispName}>{result.crisp}</h2>
                <div style={S.meterWrap}>
                  <div style={S.meterHead}>
                    <span style={S.meterLabel}>CRISPOMETER</span>
                    <span style={S.meterScore}>{result.pairing_score}</span>
                  </div>
                  <div style={S.meterTrack}>
                    {Array.from({ length: 10 }).map((_, i) => (
                      <span key={i} style={{ ...S.meterSeg, background: i < Math.round(sc) ? "#fff" : "rgba(255,255,255,0.22)" }} />
                    ))}
                  </div>
                </div>
                <p style={S.reason}>{result.reason}</p>
                <div style={S.mention}>
                  <span style={S.mentionLabel}>If they're out, grab</span>
                  <span style={S.mentionVal}>{result.honourable_mention}</span>
                </div>
              </div>
              <button style={S.again} onClick={() => { setResult(null); inputRef.current?.focus(); }}>
                Pair another →
              </button>
            </div>
          )}

          {error && (
            <div style={S.errorBox}>
              <span style={{ fontSize: 20 }}>🫤</span>
              <p style={S.errorText}>{error}</p>
            </div>
          )}

          {!result && !loading && !error && <p style={S.footnote}>Crisp wisdom, served fresh.</p>}
        </div>

        <style>{`
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: ${CREAM}; }
          @keyframes bob { 0%,100%{ transform:translateY(0);opacity:.5 } 50%{ transform:translateY(-12px);opacity:1 } }
          @keyframes pop { 0%{ transform:scale(.94) translateY(10px);opacity:0 } 100%{ transform:scale(1) translateY(0);opacity:1 } }
          ::placeholder { color:#B8AE97; }
          input:focus { outline:none; }
        `}</style>
      </div>
    </>
  );
}

const S = {
  page: { position:"relative", minHeight:"100vh", width:"100%", background:`radial-gradient(120% 80% at 50% -10%,#FBF4E2 0%,${CREAM} 55%,#ECE1C7 100%)`, display:"flex", alignItems:"center", justifyContent:"center", padding:"32px 18px", fontFamily:'"Hanken Grotesk",system-ui,sans-serif', color:INK, overflow:"hidden" },
  grain: { position:"fixed", inset:0, pointerEvents:"none", opacity:0.06, zIndex:0, backgroundImage:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" },
  shell: { position:"relative", zIndex:1, width:"100%", maxWidth:460, background:PAPER, borderRadius:28, padding:"30px 26px 26px", border:`1.5px solid ${INK}`, boxShadow:`10px 12px 0 ${INK},0 30px 60px -30px rgba(33,27,18,0.55)` },
  header: { textAlign:"center", marginBottom:22 },
  kicker: { display:"inline-flex", alignItems:"center", gap:7, fontSize:10.5, fontWeight:700, letterSpacing:"0.22em", color:"#9A8C6E", marginBottom:12 },
  kickerDot: { width:6, height:6, borderRadius:"50%", background:RED, display:"inline-block" },
  title: { fontFamily:'"Bricolage Grotesque",system-ui,sans-serif', fontWeight:800, fontSize:50, lineHeight:0.92, letterSpacing:"-0.035em", color:INK },
  subtitle: { marginTop:12, fontSize:15.5, lineHeight:1.45, color:"#6F6450", fontWeight:500, maxWidth:320, marginLeft:"auto", marginRight:"auto" },
  inputRow: { display:"flex", gap:9, marginBottom:16 },
  inputWrap: { flex:1, position:"relative", display:"flex", alignItems:"center" },
  inputIcon: { position:"absolute", left:14, fontSize:17, pointerEvents:"none" },
  input: { width:"100%", padding:"14px 14px 14px 42px", borderRadius:14, border:`1.5px solid ${INK}`, background:"#fff", fontSize:15, fontWeight:500, fontFamily:"inherit", color:INK, boxShadow:`2px 2px 0 ${INK}` },
  btn: { background:RED, color:"#fff", border:`1.5px solid ${INK}`, borderRadius:14, padding:"0 18px", fontSize:15, fontWeight:800, fontFamily:'"Bricolage Grotesque",sans-serif', cursor:"pointer", whiteSpace:"nowrap", display:"inline-flex", alignItems:"center", gap:6, boxShadow:`2px 2px 0 ${INK}` },
  btnArrow: { fontSize:16 },
  btnOff: { opacity:0.45, cursor:"not-allowed" },
  chips: { marginBottom:6 },
  tryLabel: { display:"block", fontSize:11, fontWeight:700, letterSpacing:"0.16em", color:"#A89A7C", marginBottom:9, textTransform:"uppercase" },
  chipRow: { display:"flex", flexWrap:"wrap", gap:7 },
  chip: { background:"#FFF7E4", border:`1.5px solid ${INK}`, borderRadius:999, padding:"7px 13px", fontSize:12.5, fontWeight:600, fontFamily:"inherit", color:INK, cursor:"pointer", boxShadow:`1.5px 1.5px 0 ${INK}`, whiteSpace:"nowrap" },
  loadingBox: { textAlign:"center", padding:"34px 0 14px" },
  fryer: { display:"flex", gap:10, justifyContent:"center", marginBottom:16, height:24 },
  bubble: { width:14, height:14, borderRadius:"50%", background:RED, display:"inline-block", animation:"bob 1.1s ease-in-out infinite" },
  loadingText: { fontSize:14.5, fontWeight:600, color:"#8A7C62", fontStyle:"italic" },
  packet: { marginTop:20, borderRadius:20, overflow:"hidden", position:"relative", animation:"pop .4s cubic-bezier(.2,.8,.25,1) both" },
  foil: { height:30, position:"relative" },
  crimp: { position:"absolute", inset:0, backgroundImage:"repeating-linear-gradient(90deg,rgba(0,0,0,0.18) 0 2px,transparent 2px 7px)", opacity:0.6 },
  packetBody: { padding:"20px 22px 8px" },
  packetTopRow: { display:"flex", alignItems:"center", justifyContent:"space-between" },
  matchTag: { fontSize:10.5, fontWeight:800, letterSpacing:"0.2em", color:"rgba(255,255,255,0.82)", border:"1.5px solid rgba(255,255,255,0.6)", borderRadius:999, padding:"4px 10px" },
  bigEmoji: { fontSize:42, lineHeight:1, filter:"drop-shadow(0 2px 4px rgba(0,0,0,0.25))" },
  crispName: { marginTop:12, fontFamily:'"Bricolage Grotesque",sans-serif', fontWeight:800, fontSize:38, lineHeight:1.0, letterSpacing:"-0.03em", color:"#fff", textShadow:"0 2px 0 rgba(0,0,0,0.18)" },
  meterWrap: { marginTop:18 },
  meterHead: { display:"flex", alignItems:"baseline", justifyContent:"space-between", marginBottom:7 },
  meterLabel: { fontSize:10.5, fontWeight:800, letterSpacing:"0.2em", color:"rgba(255,255,255,0.8)" },
  meterScore: { fontFamily:'"Bricolage Grotesque",sans-serif', fontWeight:800, fontSize:18, color:"#fff" },
  meterTrack: { display:"flex", gap:4 },
  meterSeg: { flex:1, height:9, borderRadius:3, transition:"background .3s" },
  reason: { marginTop:18, fontSize:15, lineHeight:1.55, fontWeight:500, color:"rgba(255,255,255,0.95)" },
  mention: { marginTop:16, display:"flex", flexDirection:"column", gap:2, borderTop:"1.5px dashed rgba(255,255,255,0.35)", paddingTop:13 },
  mentionLabel: { fontSize:11, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:"rgba(255,255,255,0.7)" },
  mentionVal: { fontSize:16, fontWeight:700, color:"#fff" },
  again: { width:"100%", marginTop:16, background:"rgba(0,0,0,0.22)", color:"#fff", border:"none", borderTop:"1.5px solid rgba(255,255,255,0.2)", padding:"13px 0", fontSize:13.5, fontWeight:700, fontFamily:"inherit", cursor:"pointer" },
  errorBox: { marginTop:18, display:"flex", alignItems:"center", gap:12, background:"#FFF2EE", border:`1.5px solid ${INK}`, borderRadius:14, padding:"14px 16px", boxShadow:`2px 2px 0 ${INK}` },
  errorText: { fontSize:13, fontWeight:600, color:"#9A2E1E" },
  footnote: { textAlign:"center", marginTop:22, fontSize:12.5, fontWeight:600, color:"#B0A484" },
};
