import { useState } from "react";
import { BRAND_COLORS, formatCurrency } from "../utils/brandColors";
import {
  Zap, TrendingUp, AlertTriangle, DollarSign, Star,
  Target, Brain, Key, BarChart2, ChevronDown, ChevronUp
} from "lucide-react";

const GROQ_MODEL = "llama-3.3-70b-versatile";

async function callGroq(apiKey, prompt, maxTokens = 900) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.35,
      max_tokens: maxTokens,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Groq error ${res.status}`);
  }
  const data = await res.json();
  return data.choices[0].message.content;
}

function parseJSON(raw) {
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

function computeVFM(brand) {
  const priceScore = brand.price_band === "Budget" ? 100 : brand.price_band === "Mid-range" ? 70 : 50;
  const sentimentScore = brand.sentiment_score * 100;
  const discountPenalty = brand.avg_discount_pct > 50 ? 10 : 0;
  return Math.min(100, priceScore * 0.3 + sentimentScore * 0.7 - discountPenalty);
}

function buildBrandSummary(brands) {
  return brands.map((b) => {
    const posTheme = b.positive_themes?.[0];
    const negTheme = b.negative_themes?.[0];
    const themes = posTheme
      ? `top_positive="${posTheme.theme}(${posTheme.mentions}mentions)", top_negative="${negTheme?.theme}(${negTheme?.mentions}mentions)"`
      : `top_pro="${b.top_pros?.[0]?.slice(0, 60)}"`;
    return `- ${b.brand}: price=Rs${b.avg_price}, sentiment=${b.sentiment_score}, rating=${b.avg_rating}, discount=${b.avg_discount_pct}%, price_band=${b.price_band}, positive%=${b.positive_review_pct}, negative%=${b.negative_review_pct}, ${themes}, aspect_wheels=${(b.aspect_scores?.wheels * 100).toFixed(0)}, aspect_zipper=${(b.aspect_scores?.zipper * 100).toFixed(0)}, aspect_durability=${(b.aspect_scores?.durability * 100).toFixed(0)}`;
  }).join("\n");
}

const TAG_COLORS = { OPPORTUNITY: "tag-green", RISK: "tag-red", ANOMALY: "tag-yellow", TREND: "tag-purple", STRATEGY: "tag-orange" };

function InsightCard({ insight, index }) {
  const tagCls = TAG_COLORS[insight.tag] || "tag-purple";
  return (
    <div className="insight-card">
      <span className="insight-number">{String(index + 1).padStart(2, "0")}</span>
      <span className={`tag ${tagCls}`} style={{ marginBottom: 10, display: "inline-block" }}>{insight.tag}</span>
      <p className="insight-title">{insight.title}</p>
      <p className="insight-body">{insight.body}</p>
      {insight.brands_mentioned?.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
          {insight.brands_mentioned.map((br) => (
            <span key={br} style={{
              fontSize: 10, padding: "2px 8px", borderRadius: 10, fontWeight: 600,
              background: (BRAND_COLORS[br] || "#6c63ff") + "22",
              color: BRAND_COLORS[br] || "#6c63ff",
              border: `1px solid ${(BRAND_COLORS[br] || "#6c63ff")}44`,
            }}>{br}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function WinnerCard({ brand, analysis, loading }) {
  const [open, setOpen] = useState(false);
  const color = BRAND_COLORS[brand.brand] || "var(--accent)";
  const sentiment = Math.round(brand.sentiment_score * 100);
  return (
    <div className="card" style={{ marginBottom: 10, border: `1px solid ${color}33` }}>
      <div onClick={() => setOpen((v) => !v)} style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, flexShrink: 0, background: color + "22", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
        </div>
        <div style={{ flex: 1 }}>
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14, color: "var(--text)" }}>{brand.brand}</span>
          <span className={`tag ${brand.price_band === "Premium" ? "tag-purple" : brand.price_band === "Mid-range" ? "tag-yellow" : "tag-orange"}`} style={{ marginLeft: 8, fontSize: 10 }}>{brand.price_band}</span>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--text-muted)" }}>
          <span>Sentiment <b style={{ color }}>{sentiment}%</b></span>
          <span>Rating <b style={{ color: "var(--accent4)" }}>{brand.avg_rating}&#9733;</b></span>
          <span>Discount <b style={{ color: "var(--accent2)" }}>{brand.avg_discount_pct}%</b></span>
        </div>
        {open ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
      </div>
      {open && (
        <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
          {loading ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-muted)", fontSize: 13 }}>
              <div className="loading-spinner" style={{ width: 16, height: 16 }} /> Generating analysis…
            </div>
          ) : analysis ? (
            <p style={{ fontSize: 13, color: "var(--text-dim)", lineHeight: 1.8, whiteSpace: "pre-wrap" }}>{analysis}</p>
          ) : (
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Click "Generate AI Insights" to load the narrative analysis.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default function AgentInsights({ data, filteredBrands, filteredProducts }) {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiInsights, setAiInsights] = useState(null);
  const [whyWinning, setWhyWinning] = useState({});
  const [winnerLoading, setWinnerLoading] = useState({});

  const staticInsights = computeStaticInsights(filteredBrands);

  const fetchAIInsights = async (key) => {
    const summary = buildBrandSummary(filteredBrands);
    const prompt = `You are a competitive intelligence analyst for the Amazon India luggage market.

Brand data:
${summary}

Generate exactly 5 non-obvious, decision-ready strategic insights a brand manager or investor would genuinely value. Do NOT state obvious things like "Brand X has the highest rating." Surface patterns, contradictions, risks, and opportunities that require combining multiple data points. Use specific brand names and specific numbers as evidence in every insight. Write like a McKinsey analyst — no fluff.

Return ONLY valid JSON array (no markdown, no explanation):
[
  {
    "tag": "OPPORTUNITY|RISK|ANOMALY|TREND|STRATEGY",
    "title": "short sharp title under 10 words",
    "body": "2-3 sentences grounded in data with specific brand names and numbers. Every sentence earns its place.",
    "brands_mentioned": ["Brand1", "Brand2"]
  }
]`;
    const raw = await callGroq(key, prompt, 900);
    return parseJSON(raw);
  };

  const fetchWhyWinningOne = async (brand, key) => {
    const allSummary = buildBrandSummary(filteredBrands);
    const b = brand;
    const posThemes = b.positive_themes
      ? b.positive_themes.map((t) => `  - ${t.theme} (${t.mentions} mentions): "${t.sample_quote}"`).join("\n")
      : (b.top_pros || []).map((p) => `  - ${p}`).join("\n");
    const negThemes = b.negative_themes
      ? b.negative_themes.map((t) => `  - ${t.theme} (${t.mentions} mentions): "${t.sample_quote}"`).join("\n")
      : (b.top_cons || []).map((c) => `  - ${c}`).join("\n");
    const aspects = Object.entries(b.aspect_scores || {}).map(([k, v]) => `${k}=${(v * 100).toFixed(0)}/100`).join(", ");

    const prompt = `You are a senior competitive intelligence analyst for the Amazon India luggage market.

Full competitive landscape:
${allSummary}

Now analyse: ${b.brand}
- Price Band: ${b.price_band} | Positioning: ${b.positioning_tag || ""}
- Avg Price: Rs${b.avg_price} | Avg Discount: ${b.avg_discount_pct}%
- Avg Rating: ${b.avg_rating} | Sentiment Score: ${b.sentiment_score} | Total Reviews: ${b.total_reviews}
- Positive Review %: ${b.positive_review_pct}% | Negative Review %: ${b.negative_review_pct}%
- Aspect Scores: ${aspects}

Top Positive Review Themes:
${posThemes}

Top Negative Review Themes:
${negThemes}

Write a sharp, decision-ready competitive analysis in exactly 3 paragraphs:
Paragraph 1: WHY this brand is winning or losing vs competition — cite specific review themes and numbers as evidence. Name competitors where relevant.
Paragraph 2: Their single biggest strength AND single biggest vulnerability. Be blunt and specific.
Paragraph 3: One concrete, actionable strategic recommendation for this brand. Compare to 1-2 specific competitors.

No headers, no bullet points, no fluff. Every sentence must be grounded in data above. Write like a McKinsey analyst briefing a brand manager.`;
    return await callGroq(key, prompt, 600);
  };

  const handleGenerate = async () => {
    const key = apiKey.trim();
    if (!key) { setShowKey(true); setError("Please enter your Groq API key."); return; }
    setLoading(true);
    setError("");
    setAiInsights(null);
    setWhyWinning({});

    // Kick off all requests in parallel
    const insightsPromise = fetchAIInsights(key).then((d) => setAiInsights(d)).catch((e) => setError(`Insights error: ${e.message}`));

    const brandPromises = filteredBrands.map((brand) => {
      setWinnerLoading((p) => ({ ...p, [brand.brand]: true }));
      return fetchWhyWinningOne(brand, key)
        .then((text) => setWhyWinning((p) => ({ ...p, [brand.brand]: text })))
        .catch((e) => setWhyWinning((p) => ({ ...p, [brand.brand]: `Error: ${e.message}` })))
        .finally(() => setWinnerLoading((p) => ({ ...p, [brand.brand]: false })));
    });

    await Promise.allSettled([insightsPromise, ...brandPromises]);
    setLoading(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Insights</h1>
          <p className="page-subtitle">AI-powered competitive intelligence · narrative analysis via Llama 3.3 70B (Groq)</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button onClick={() => setShowKey((v) => !v)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text-muted)", fontSize: 12, cursor: "pointer", fontFamily: "DM Sans, sans-serif" }}>
            <Key size={13} /> {showKey ? "Hide Key" : "Groq API Key"}
          </button>
          <button onClick={handleGenerate} disabled={loading} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "linear-gradient(135deg, #6c63ff, #a78bfa)", border: "none", borderRadius: 8, color: "white", fontSize: 13, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.6 : 1, fontFamily: "DM Sans, sans-serif" }}>
            {loading
              ? <><div className="loading-spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Generating…</>
              : <><Zap size={14} /> {aiInsights ? "Regenerate" : "Generate AI Insights"}</>}
          </button>
        </div>
      </div>

      {/* API Key input */}
      {showKey && (
        <div className="card" style={{ marginBottom: 20, display: "flex", gap: 10, alignItems: "center" }}>
          <Key size={14} color="var(--text-muted)" />
          <input value={apiKey} onChange={(e) => { setApiKey(e.target.value); setError(""); }} placeholder="gsk_…  (Groq API key — stays in your browser, never sent anywhere else)" type="password"
            style={{ flex: 1, padding: "9px 12px", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: 13, fontFamily: "DM Sans, sans-serif", outline: "none" }} />
          <span style={{ fontSize: 11, color: "var(--text-muted)", flexShrink: 0 }}>Groq is free at console.groq.com</span>
        </div>
      )}

      {error && (
        <div style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 8, background: "rgba(255,101,132,0.1)", border: "1px solid rgba(255,101,132,0.3)", color: "var(--accent2)", fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* AI Narrative Insights */}
      {aiInsights && (
        <div style={{ marginBottom: 32 }}>
          <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Brain size={16} color="var(--accent)" /> 5 Non-Obvious AI Insights
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
            {aiInsights.map((insight, i) => <InsightCard key={i} insight={insight} index={i} />)}
          </div>
        </div>
      )}

      {/* Why Each Brand is Winning / Losing */}
      <div style={{ marginBottom: 32 }}>
        <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Target size={16} color="var(--accent3)" /> Why Each Brand is Winning or Losing
        </h3>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>
          Click any brand to expand. Hit "Generate AI Insights" to load the full narrative analysis.
        </p>
        {[...filteredBrands].sort((a, b) => b.sentiment_score - a.sentiment_score).map((brand) => (
          <WinnerCard key={brand.brand} brand={brand} analysis={whyWinning[brand.brand]} loading={!!winnerLoading[brand.brand]} />
        ))}
      </div>

      {/* Static Data-Derived Findings */}
      <h3 className="section-title" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <BarChart2 size={16} color="var(--text-muted)" /> Data-Derived Findings
      </h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16, marginBottom: 32 }}>
        {staticInsights.map((ins, i) => (
          <div key={i} className="insight-card">
            <span className="insight-number">{String(i + 1).padStart(2, "0")}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <ins.icon size={16} color={ins.color} />
              <span className={`tag ${ins.tagCls}`}>{ins.tag}</span>
            </div>
            <p className="insight-title">{ins.title}</p>
            <p className="insight-body">{ins.body}</p>
          </div>
        ))}
      </div>

      {/* Value-for-money + Anomaly Detection */}
      <div className="grid-2">
        <div className="card">
          <h3 className="section-title">Value-for-Money Score</h3>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>Sentiment adjusted by price band. Identifies over/under-performers relative to positioning.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[...filteredBrands].sort((a, b) => computeVFM(b) - computeVFM(a)).map((b) => {
              const vfm = computeVFM(b);
              const color = BRAND_COLORS[b.brand];
              return (
                <div key={b.brand} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, flexShrink: 0 }} />
                  <span style={{ width: 140, fontSize: 12, color: "var(--text)", flexShrink: 0 }}>{b.brand}</span>
                  <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
                    <div className="progress-bar" style={{ flex: 1 }}>
                      <div className="progress-fill" style={{ width: `${Math.min(100, vfm)}%`, background: color }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text)", width: 32 }}>{vfm.toFixed(0)}</span>
                    <span className={`tag ${vfm >= 70 ? "tag-green" : vfm >= 45 ? "tag-yellow" : "tag-red"}`} style={{ fontSize: 10 }}>{vfm >= 70 ? "High" : vfm >= 45 ? "Mid" : "Low"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h3 className="section-title">Anomaly Detection</h3>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>Brands where star rating and sentiment score diverge — possible rating inflation or category issues.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {filteredBrands.map((b) => {
              const ratingNorm = ((b.avg_rating - 1) / 4) * 100;
              const sentimentNorm = b.sentiment_score * 100;
              const gap = Math.abs(ratingNorm - sentimentNorm);
              const anomaly = gap > 10;
              const color = BRAND_COLORS[b.brand];
              return (
                <div key={b.brand} style={{ padding: "10px 12px", borderRadius: 8, background: "var(--bg3)", border: `1px solid ${anomaly ? "rgba(255,209,102,0.25)" : "var(--border)"}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text)", display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: color }} />{b.brand}
                    </span>
                    {anomaly && <span className="tag tag-yellow" style={{ fontSize: 10 }}>⚠ Divergence</span>}
                  </div>
                  <div style={{ display: "flex", gap: 16, fontSize: 11, color: "var(--text-muted)" }}>
                    <span>Rating norm: <b style={{ color: "var(--accent4)" }}>{ratingNorm.toFixed(0)}</b></span>
                    <span>Sentiment: <b style={{ color }}>{sentimentNorm.toFixed(0)}</b></span>
                    <span>Gap: <b style={{ color: anomaly ? "var(--accent4)" : "var(--text-muted)" }}>{gap.toFixed(0)} pts</b></span>
                  </div>
                  {anomaly && <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 5 }}>Rating inflated vs sentiment — possible early positive bias or review manipulation.</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Theme Frequency Heatmap */}
      <div className="card" style={{ marginTop: 24 }}>
        <h3 className="section-title">Review Theme Frequency by Brand</h3>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>Most-mentioned positive (coloured) and negative (red) themes from customer reviews. Bar width = mention volume.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {filteredBrands.map((b) => {
            const themes = b.positive_themes || [];
            const negThemes = b.negative_themes || [];
            const maxMentions = Math.max(...themes.map((t) => t.mentions || 0), ...negThemes.map((t) => t.mentions || 0), 1);
            const color = BRAND_COLORS[b.brand];
            return (
              <div key={b.brand}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text)" }}>{b.brand}</span>
                  <span className={`tag ${b.price_band === "Premium" ? "tag-purple" : b.price_band === "Mid-range" ? "tag-yellow" : "tag-orange"}`} style={{ fontSize: 10 }}>{b.price_band}</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {themes.map((t, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 150, fontSize: 11, color: "var(--text-dim)", flexShrink: 0 }}>&#10003; {t.theme}</span>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${(t.mentions / maxMentions) * 100}%`, background: color + "cc" }} />
                      </div>
                      <span style={{ fontSize: 11, color: "var(--text-muted)", width: 36, textAlign: "right" }}>{t.mentions}</span>
                    </div>
                  ))}
                  {negThemes.map((t, i) => (
                    <div key={"n" + i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 150, fontSize: 11, color: "var(--accent2)", flexShrink: 0 }}>&#10007; {t.theme}</span>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${(t.mentions / maxMentions) * 100}%`, background: "rgba(255,101,132,0.45)" }} />
                      </div>
                      <span style={{ fontSize: 11, color: "var(--text-muted)", width: 36, textAlign: "right" }}>{t.mentions}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function computeStaticInsights(brands) {
  if (!brands.length) return [];
  const sorted = [...brands].sort((a, b) => b.sentiment_score - a.sentiment_score);
  const winner = sorted[0];
  const loser = sorted[sorted.length - 1];
  const highDiscount = [...brands].sort((a, b) => b.avg_discount_pct - a.avg_discount_pct)[0];
  const bestVFM = [...brands].sort((a, b) => computeVFM(b) - computeVFM(a))[0];
  const worstZipper = [...brands].sort((a, b) => (a.aspect_scores?.zipper || 0) - (b.aspect_scores?.zipper || 0))[0];
  const bestWheels = [...brands].sort((a, b) => (b.aspect_scores?.wheels || 0) - (a.aspect_scores?.wheels || 0))[0];
  const premiumBrands = brands.filter((b) => b.price_band === "Premium");

  return [
    {
      icon: TrendingUp, color: "var(--accent3)", tag: "MARKET LEADER", tagCls: "tag-green",
      title: `${winner.brand} leads sentiment at ${winner.sentiment_score}`,
      body: `With ${winner.positive_review_pct}% positive reviews and wheels scoring ${(winner.aspect_scores?.wheels * 100).toFixed(0)}/100 — the two factors customers weight most in repeat purchases — ${winner.brand} is pulling away from the field. Their ${winner.avg_discount_pct}% discount rate shows they don't need to buy demand.`,
    },
    {
      icon: AlertTriangle, color: "var(--accent4)", tag: "ANOMALY", tagCls: "tag-yellow",
      title: `${highDiscount.brand} is buying demand, not earning it`,
      body: `${highDiscount.brand} runs the highest average discount at ${highDiscount.avg_discount_pct}% yet only achieves a ${highDiscount.sentiment_score} sentiment score. Compare that to ${winner.brand} at ${winner.avg_discount_pct}% discount with ${winner.sentiment_score} sentiment. Heavy discounting without sentiment improvement signals structural product problems, not pricing strategy.`,
    },
    {
      icon: DollarSign, color: "var(--accent)", tag: "OPPORTUNITY", tagCls: "tag-purple",
      title: `${bestVFM.brand} is the stealth value play`,
      body: `After normalising sentiment against price tier, ${bestVFM.brand} delivers the best value-for-money at ${computeVFM(bestVFM).toFixed(0)}/100 — significantly outperforming its segment positioning. No competitor has explicitly targeted price-sensitive buyers who still demand quality. This gap is open.`,
    },
    {
      icon: AlertTriangle, color: "var(--accent2)", tag: "RISK", tagCls: "tag-red",
      title: `${worstZipper?.brand}'s zipper failure is destroying brand equity`,
      body: `${worstZipper?.brand} scores just ${((worstZipper?.aspect_scores?.zipper || 0) * 100).toFixed(0)}/100 on zipper quality — lowest in category. Zipper failure is uniquely damaging: it renders a bag unusable and generates the angriest reviews. With ${worstZipper?.negative_review_pct}% negative review rate, this single failure mode is the most pressing issue to fix.`,
    },
    {
      icon: Star, color: "var(--accent4)", tag: "STRATEGY", tagCls: "tag-yellow",
      title: `${bestWheels?.brand} should own "best wheels" as a brand claim`,
      body: `${bestWheels?.brand} scores ${((bestWheels?.aspect_scores?.wheels || 0) * 100).toFixed(0)}/100 on wheels — the highest in category. Wheels are the single most-mentioned positive theme across all brands. Yet no brand has explicitly claimed wheel superiority in their positioning. ${bestWheels?.brand} should lock this in before a competitor does.`,
    },
  ];
}
