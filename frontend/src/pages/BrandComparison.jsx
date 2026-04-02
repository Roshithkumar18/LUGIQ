import { useState } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
} from "recharts";
import { BRAND_COLORS, formatCurrency } from "../utils/brandColors";
import { CheckCircle, XCircle, ArrowUpDown, Zap, Key } from "lucide-react";

const GROQ_MODEL = "llama-3.3-70b-versatile";

async function callGroq(apiKey, prompt, maxTokens = 600) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: GROQ_MODEL, messages: [{ role: "user", content: prompt }], temperature: 0.3, max_tokens: maxTokens }),
  });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e?.error?.message || `Groq ${res.status}`); }
  const data = await res.json();
  return data.choices[0].message.content;
}

const METRICS = [
  { key: "avg_price", label: "Avg Price", format: (v) => formatCurrency(v) },
  { key: "avg_discount_pct", label: "Avg Discount", format: (v) => `${v}%` },
  { key: "avg_rating", label: "Avg Rating", format: (v) => `${v}★` },
  { key: "total_reviews", label: "Total Reviews", format: (v) => v.toLocaleString() },
  { key: "sentiment_score", label: "Sentiment Score", format: (v) => v },
  { key: "positive_review_pct", label: "Positive Reviews", format: (v) => `${v}%` },
];

export default function BrandComparison({ filteredBrands, filteredProducts }) {
  const [sortBy, setSortBy] = useState("sentiment_score");
  const [sortDir, setSortDir] = useState("desc");
  const [activeTab, setActiveTab] = useState("table");

  // Head-to-head AI compare
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [compareLoading, setCompareLoading] = useState(false);
  const [compareResult, setCompareResult] = useState(null);
  const [compareError, setCompareError] = useState("");

  const sorted = [...filteredBrands].sort((a, b) => {
    const diff = a[sortBy] - b[sortBy];
    return sortDir === "desc" ? -diff : diff;
  });

  const toggleSort = (key) => {
    if (sortBy === key) setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    else { setSortBy(key); setSortDir("desc"); }
  };

  const aspects = ["wheels", "handle", "material", "zipper", "size", "durability"];
  const radarData = aspects.map((a) => {
    const entry = { subject: a.charAt(0).toUpperCase() + a.slice(1) };
    filteredBrands.forEach((b) => { entry[b.brand] = (b.aspect_scores[a] || 0) * 100; });
    return entry;
  });

  const ratingData = filteredBrands.map((b) => ({
    brand: b.brand.split(" ")[0], fullBrand: b.brand,
    rating: b.avg_rating, sentiment: (b.sentiment_score * 100).toFixed(0),
    fill: BRAND_COLORS[b.brand],
  }));

  const handleCompare = async () => {
    if (!compareA || !compareB || compareA === compareB) { setCompareError("Select two different brands."); return; }
    if (!apiKey) { setShowKey(true); setCompareError("Enter your Groq API key first."); return; }
    setCompareLoading(true);
    setCompareError("");
    setCompareResult(null);
    try {
      const a = filteredBrands.find((b) => b.brand === compareA);
      const bBrand = filteredBrands.find((b) => b.brand === compareB);
      const fmtAspects = (br) => Object.entries(br.aspect_scores || {}).map(([k, v]) => `${k}=${(v * 100).toFixed(0)}`).join(", ");
      const fmtThemes = (br) => {
        if (br.positive_themes) {
          return `Top strength: ${br.positive_themes[0]?.theme} (${br.positive_themes[0]?.mentions} mentions) — "${br.positive_themes[0]?.sample_quote}"\nTop weakness: ${br.negative_themes?.[0]?.theme} (${br.negative_themes?.[0]?.mentions} mentions) — "${br.negative_themes?.[0]?.sample_quote}"`;
        }
        return `Top pro: "${br.top_pros?.[0]}"\nTop con: "${br.top_cons?.[0]}"`;
      };

      const prompt = `You are a competitive intelligence analyst. Compare these two Amazon India luggage brands for a buyer deciding between them:

${compareA}:
- Price: Rs${a.avg_price} avg | Discount: ${a.avg_discount_pct}% | Rating: ${a.avg_rating} | Sentiment: ${a.sentiment_score} | Reviews: ${a.total_reviews}
- Price Band: ${a.price_band}
- ${fmtThemes(a)}
- Aspect scores: ${fmtAspects(a)}

${compareB}:
- Price: Rs${bBrand.avg_price} avg | Discount: ${bBrand.avg_discount_pct}% | Rating: ${bBrand.avg_rating} | Sentiment: ${bBrand.sentiment_score} | Reviews: ${bBrand.total_reviews}
- Price Band: ${bBrand.price_band}
- ${fmtThemes(bBrand)}
- Aspect scores: ${fmtAspects(bBrand)}

Write a head-to-head comparison in exactly 3 paragraphs:
Paragraph 1: How they differ on price, sentiment, and key aspect scores. Be specific with numbers.
Paragraph 2: State clearly which brand wins overall and WHY, citing specific data.
Paragraph 3: For which type of buyer is each brand better suited? Give a concrete decision recommendation.

No headers. No bullet points. No fluff. Every sentence grounded in data.`;

      const result = await callGroq(apiKey, prompt, 600);
      setCompareResult(result);
    } catch (e) {
      setCompareError(`Error: ${e.message}`);
    }
    setCompareLoading(false);
  };

  const brandNames = filteredBrands.map((b) => b.brand);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Brand Comparison</h1>
          <p className="page-subtitle">Side-by-side competitive benchmarking across {filteredBrands.length} brands</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="tab-bar">
        {[["table", "Comparison Table"], ["radar", "Aspect Radar"], ["charts", "Metric Charts"], ["procon", "Pros & Cons"], ["headtohead", "AI Head-to-Head"]].map(([id, label]) => (
          <button key={id} className={`tab ${activeTab === id ? "active" : ""}`} onClick={() => setActiveTab(id)}>{label}{id === "headtohead" && <span style={{ marginLeft: 6, background: "var(--accent)", color: "white", fontSize: 10, fontWeight: 700, padding: "1px 5px", borderRadius: 8 }}>AI</span>}</button>
        ))}
      </div>

      {/* TABLE */}
      {activeTab === "table" && (
        <div className="card">
          <div style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Brand</th>
                  <th>Price Band</th>
                  {METRICS.map((m) => (
                    <th key={m.key} onClick={() => toggleSort(m.key)} style={{ cursor: "pointer" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        {m.label} <ArrowUpDown size={10} style={{ color: sortBy === m.key ? "var(--accent)" : "inherit" }} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((b, idx) => (
                  <tr key={b.brand}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 24, height: 24, borderRadius: 6, background: BRAND_COLORS[b.brand] + "22", border: `1px solid ${BRAND_COLORS[b.brand]}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: BRAND_COLORS[b.brand] }}>{idx + 1}</div>
                        <span style={{ fontWeight: 600, color: "var(--text)" }}>{b.brand}</span>
                      </div>
                    </td>
                    <td><span className={`tag ${b.price_band === "Premium" ? "tag-purple" : b.price_band === "Mid-range" ? "tag-yellow" : "tag-orange"}`}>{b.price_band}</span></td>
                    {METRICS.map((m) => {
                      const vals = filteredBrands.map((fb) => fb[m.key]);
                      const max = Math.max(...vals);
                      const isMax = b[m.key] === max;
                      const isBad = m.key === "avg_discount_pct" && isMax;
                      const isMin = b[m.key] === Math.min(...vals);
                      return (
                        <td key={m.key}>
                          <span style={{ fontWeight: isMax && !isBad ? 700 : 400, color: isBad ? "var(--accent2)" : isMax ? BRAND_COLORS[b.brand] : isMin ? "var(--text-muted)" : "var(--text-dim)" }}>
                            {m.format(b[m.key])}{isMax && !isBad ? " ↑" : ""}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 12 }}>↑ = highest value in category. Click column headers to sort.</p>
        </div>
      )}

      {/* RADAR */}
      {activeTab === "radar" && (
        <div className="grid-2">
          <div className="card">
            <h3 className="section-title">Aspect Quality Radar</h3>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>Scores for wheels, handle, material, zipper, size & durability (0–100)</p>
            <ResponsiveContainer width="100%" height={320}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                {filteredBrands.map((b) => (
                  <Radar key={b.brand} name={b.brand} dataKey={b.brand} stroke={BRAND_COLORS[b.brand]} fill={BRAND_COLORS[b.brand]} fillOpacity={0.08} strokeWidth={2} />
                ))}
              </RadarChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
              {filteredBrands.map((b) => (
                <span key={b.brand} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--text-muted)" }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: BRAND_COLORS[b.brand], display: "inline-block" }} />{b.brand}
                </span>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 className="section-title">Aspect Scores by Brand</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {filteredBrands.map((b) => (
                <div key={b.brand}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: BRAND_COLORS[b.brand] }} />
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{b.brand}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                    {aspects.map((a) => (
                      <div key={a}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                          <span style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "capitalize" }}>{a}</span>
                          <span style={{ fontSize: 10, color: "var(--text-dim)" }}>{((b.aspect_scores[a] || 0) * 100).toFixed(0)}</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${(b.aspect_scores[a] || 0) * 100}%`, background: BRAND_COLORS[b.brand] }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CHARTS */}
      {activeTab === "charts" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="grid-2">
            <div className="card">
              <h3 className="section-title">Rating Comparison</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={ratingData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="brand" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                  <YAxis domain={[0, 5]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                  <Tooltip content={({ active, payload }) => active && payload?.length ? (
                    <div className="custom-tooltip">
                      <p className="value" style={{ color: payload[0]?.payload?.fill }}>{payload[0]?.payload?.fullBrand}</p>
                      <p className="label">Rating: {payload[0]?.value}★</p>
                    </div>
                  ) : null} />
                  <Bar dataKey="rating" radius={[4, 4, 0, 0]}>{ratingData.map((e, i) => <Cell key={i} fill={e.fill} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <h3 className="section-title">Sentiment Score Comparison</h3>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={ratingData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="brand" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                  <Tooltip content={({ active, payload }) => active && payload?.length ? (
                    <div className="custom-tooltip">
                      <p className="value" style={{ color: payload[0]?.payload?.fill }}>{payload[0]?.payload?.fullBrand}</p>
                      <p className="label">Sentiment: {payload[0]?.value}%</p>
                    </div>
                  ) : null} />
                  <Bar dataKey="sentiment" radius={[4, 4, 0, 0]}>{ratingData.map((e, i) => <Cell key={i} fill={e.fill} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* PROS & CONS */}
      {activeTab === "procon" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 16 }}>
          {filteredBrands.map((b) => (
            <div key={b.brand} className="card">
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: BRAND_COLORS[b.brand] }} />
                <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 15, color: "var(--text)" }}>{b.brand}</span>
                <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-muted)" }}>{b.avg_rating}★ · {b.total_reviews.toLocaleString()} reviews</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: "var(--accent3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>✓ Top Praised</p>
                  {(b.positive_themes || []).map((t, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                        <CheckCircle size={11} color="var(--accent3)" />
                        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{t.theme}</span>
                        <span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: "auto" }}>{t.mentions}</span>
                      </div>
                      {t.sample_quote && <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.4, paddingLeft: 17, fontStyle: "italic" }}>"{t.sample_quote.slice(0, 80)}…"</p>}
                    </div>
                  ))}
                  {!b.positive_themes && (b.top_pros || []).map((p, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 6, marginBottom: 6, listStyle: "none" }}>
                      <CheckCircle size={12} color="var(--accent3)" style={{ marginTop: 2, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: "var(--text-dim)" }}>{p}</span>
                    </li>
                  ))}
                </div>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: "var(--accent2)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>✗ Top Complaints</p>
                  {(b.negative_themes || []).map((t, i) => (
                    <div key={i} style={{ marginBottom: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                        <XCircle size={11} color="var(--accent2)" />
                        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{t.theme}</span>
                        <span style={{ fontSize: 10, color: "var(--text-muted)", marginLeft: "auto" }}>{t.mentions}</span>
                      </div>
                      {t.sample_quote && <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.4, paddingLeft: 17, fontStyle: "italic" }}>"{t.sample_quote.slice(0, 80)}…"</p>}
                    </div>
                  ))}
                  {!b.negative_themes && (b.top_cons || []).map((c, i) => (
                    <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 6, marginBottom: 6, listStyle: "none" }}>
                      <XCircle size={12} color="var(--accent2)" style={{ marginTop: 2, flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: "var(--text-dim)" }}>{c}</span>
                    </li>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI HEAD-TO-HEAD */}
      {activeTab === "headtohead" && (
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3 className="section-title" style={{ marginBottom: 16 }}>AI Head-to-Head Comparison</h3>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>Select two brands and let Llama 3.3 write a decision-ready analyst comparison — who wins, why, and for which buyer.</p>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end", flexWrap: "wrap" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Brand A</label>
                <select value={compareA} onChange={(e) => setCompareA(e.target.value)}
                  style={{ padding: "8px 12px", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: 13, fontFamily: "DM Sans, sans-serif", outline: "none", minWidth: 180, cursor: "pointer" }}>
                  <option value="">Select brand…</option>
                  {brandNames.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div style={{ fontSize: 16, color: "var(--text-muted)", paddingBottom: 8 }}>vs</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Brand B</label>
                <select value={compareB} onChange={(e) => setCompareB(e.target.value)}
                  style={{ padding: "8px 12px", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: 13, fontFamily: "DM Sans, sans-serif", outline: "none", minWidth: 180, cursor: "pointer" }}>
                  <option value="">Select brand…</option>
                  {brandNames.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <button onClick={() => setShowKey((v) => !v)}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text-muted)", fontSize: 12, cursor: "pointer", fontFamily: "DM Sans, sans-serif" }}>
                <Key size={12} /> {showKey ? "Hide Key" : "API Key"}
              </button>
              <button onClick={handleCompare} disabled={compareLoading}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 18px", background: "linear-gradient(135deg, #6c63ff, #a78bfa)", border: "none", borderRadius: 8, color: "white", fontSize: 13, fontWeight: 600, cursor: compareLoading ? "not-allowed" : "pointer", opacity: compareLoading ? 0.6 : 1, fontFamily: "DM Sans, sans-serif" }}>
                {compareLoading ? <><div className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Comparing…</> : <><Zap size={14} /> Compare</>}
              </button>
            </div>
            {showKey && (
              <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12 }}>
                <Key size={13} color="var(--text-muted)" />
                <input value={apiKey} onChange={(e) => { setApiKey(e.target.value); setCompareError(""); }} placeholder="gsk_… (Groq API key)" type="password"
                  style={{ flex: 1, padding: "8px 12px", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: 13, fontFamily: "DM Sans, sans-serif", outline: "none" }} />
                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Free at console.groq.com</span>
              </div>
            )}
            {compareError && <p style={{ marginTop: 10, fontSize: 13, color: "var(--accent2)" }}>{compareError}</p>}
          </div>

          {compareResult && compareA && compareB && (
            <div className="card" style={{ border: `1px solid rgba(108,99,255,0.3)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: BRAND_COLORS[compareA] }} />
                <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 15, color: "var(--text)" }}>{compareA}</span>
                <span style={{ color: "var(--text-muted)", fontSize: 13 }}>vs</span>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: BRAND_COLORS[compareB] }} />
                <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 15, color: "var(--text)" }}>{compareB}</span>
                <span className="tag tag-purple" style={{ marginLeft: "auto" }}>AI Analysis</span>
              </div>

              {/* Quick stat diff */}
              {(() => {
                const a = filteredBrands.find((b) => b.brand === compareA);
                const b = filteredBrands.find((b) => b.brand === compareB);
                if (!a || !b) return null;
                const rows = [
                  { label: "Avg Price", aVal: `₹${a.avg_price.toLocaleString()}`, bVal: `₹${b.avg_price.toLocaleString()}`, winner: a.avg_price < b.avg_price ? "a" : "b", lowerBetter: true },
                  { label: "Discount", aVal: `${a.avg_discount_pct}%`, bVal: `${b.avg_discount_pct}%`, winner: a.avg_discount_pct < b.avg_discount_pct ? "a" : "b", lowerBetter: true },
                  { label: "Rating", aVal: `${a.avg_rating}★`, bVal: `${b.avg_rating}★`, winner: a.avg_rating > b.avg_rating ? "a" : "b", lowerBetter: false },
                  { label: "Sentiment", aVal: `${(a.sentiment_score * 100).toFixed(0)}%`, bVal: `${(b.sentiment_score * 100).toFixed(0)}%`, winner: a.sentiment_score > b.sentiment_score ? "a" : "b", lowerBetter: false },
                  { label: "Wheels", aVal: `${(a.aspect_scores?.wheels * 100).toFixed(0)}/100`, bVal: `${(b.aspect_scores?.wheels * 100).toFixed(0)}/100`, winner: (a.aspect_scores?.wheels || 0) > (b.aspect_scores?.wheels || 0) ? "a" : "b", lowerBetter: false },
                  { label: "Zipper", aVal: `${(a.aspect_scores?.zipper * 100).toFixed(0)}/100`, bVal: `${(b.aspect_scores?.zipper * 100).toFixed(0)}/100`, winner: (a.aspect_scores?.zipper || 0) > (b.aspect_scores?.zipper || 0) ? "a" : "b", lowerBetter: false },
                ];
                return (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 16 }}>
                    {rows.map((row) => (
                      <div key={row.label} style={{ padding: "8px 12px", borderRadius: 8, background: "var(--bg3)", border: "1px solid var(--border)" }}>
                        <p style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.06em" }}>{row.label}</p>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                          <span style={{ fontWeight: row.winner === "a" ? 700 : 400, color: row.winner === "a" ? BRAND_COLORS[compareA] : "var(--text-muted)" }}>{row.aVal}</span>
                          <span style={{ fontWeight: row.winner === "b" ? 700 : 400, color: row.winner === "b" ? BRAND_COLORS[compareB] : "var(--text-muted)" }}>{row.bVal}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}

              <p style={{ fontSize: 13, color: "var(--text-dim)", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{compareResult}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
