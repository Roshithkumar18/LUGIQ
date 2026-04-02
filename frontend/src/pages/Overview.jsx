import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, CartesianGrid, Cell,
} from "recharts";
import { BRAND_COLORS, formatCurrency, getSentimentLabel } from "../utils/brandColors";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="label">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="value" style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Overview({ data, filteredBrands, filteredProducts }) {
  const totalReviews = filteredBrands.reduce((s, b) => s + b.total_reviews, 0);
  const avgSentiment = filteredBrands.length
    ? (filteredBrands.reduce((s, b) => s + b.sentiment_score, 0) / filteredBrands.length).toFixed(2)
    : 0;
  const avgRating = filteredBrands.length
    ? (filteredBrands.reduce((s, b) => s + b.avg_rating, 0) / filteredBrands.length).toFixed(2)
    : 0;

  const topBrand = [...filteredBrands].sort((a, b) => b.sentiment_score - a.sentiment_score)[0];

  const priceData = filteredBrands.map((b) => ({
    brand: b.brand.split(" ")[0],
    fullBrand: b.brand,
    avgPrice: b.avg_price,
    avgMrp: b.avg_mrp,
    fill: BRAND_COLORS[b.brand],
  }));

  const discountData = filteredBrands.map((b) => ({
    brand: b.brand.split(" ")[0],
    fullBrand: b.brand,
    discount: b.avg_discount_pct,
    fill: BRAND_COLORS[b.brand],
  })).sort((a, b) => b.discount - a.discount);

  const scatterData = filteredBrands.map((b) => ({
    x: b.avg_price,
    y: b.sentiment_score * 100,
    brand: b.brand,
    fill: BRAND_COLORS[b.brand],
  }));

  const sentimentData = filteredBrands.map((b) => ({
    brand: b.brand.split(" ")[0],
    fullBrand: b.brand,
    positive: b.positive_review_pct,
    negative: b.negative_review_pct,
    neutral: Math.max(0, 100 - b.positive_review_pct - b.negative_review_pct),
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Market Overview</h1>
          <p className="page-subtitle">Amazon India luggage competitive intelligence · {filteredBrands.length} brands tracked</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className="tag tag-green" style={{ fontSize: 12 }}>Live Dashboard</span>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Mock Data · 2024</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid-4">
        <div className="stat-card" style={{ "--accent-color": "var(--accent)" }}>
          <p className="stat-label">Brands Tracked</p>
          <p className="stat-value">{filteredBrands.length}</p>
          <p className="stat-sub">{filteredProducts.length} products analyzed</p>
        </div>
        <div className="stat-card" style={{ "--accent-color": "var(--accent3)" }}>
          <p className="stat-label">Total Reviews</p>
          <p className="stat-value">{totalReviews.toLocaleString()}</p>
          <p className="stat-sub">Across all filtered brands</p>
        </div>
        <div className="stat-card" style={{ "--accent-color": "var(--accent4)" }}>
          <p className="stat-label">Avg Market Rating</p>
          <p className="stat-value">{avgRating}★</p>
          <p className="stat-sub">Weighted by review count</p>
        </div>
        <div className="stat-card" style={{ "--accent-color": topBrand ? BRAND_COLORS[topBrand.brand] : "var(--accent)" }}>
          <p className="stat-label">Sentiment Leader</p>
          <p className="stat-value" style={{ fontSize: 18, paddingTop: 4 }}>{topBrand?.brand.split(" ")[0] || "—"}</p>
          <p className="stat-sub">Score: {topBrand?.sentiment_score || "—"} / 1.00</p>
        </div>
      </div>

      {/* Brand summary table */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 className="section-title">Brand Snapshot</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Brand</th>
                <th>Price Band</th>
                <th>Avg Price</th>
                <th>Avg Discount</th>
                <th>Avg Rating</th>
                <th>Reviews</th>
                <th>Sentiment</th>
                <th>Sentiment Score</th>
              </tr>
            </thead>
            <tbody>
              {[...filteredBrands].sort((a, b) => b.sentiment_score - a.sentiment_score).map((b) => {
                const { label, cls } = getSentimentLabel(b.sentiment_score);
                return (
                  <tr key={b.brand}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: BRAND_COLORS[b.brand] }} />
                        <span style={{ fontWeight: 600, color: "var(--text)" }}>{b.brand}</span>
                      </div>
                    </td>
                    <td><span className={`tag tag-${b.price_band === "Premium" ? "purple" : b.price_band === "Mid-range" ? "yellow" : "orange"}`}>{b.price_band}</span></td>
                    <td style={{ color: "var(--text)", fontWeight: 500 }}>{formatCurrency(b.avg_price)}</td>
                    <td style={{ color: "var(--accent2)" }}>{b.avg_discount_pct}%</td>
                    <td style={{ color: "var(--accent4)" }}>{b.avg_rating}★</td>
                    <td>{b.total_reviews.toLocaleString()}</td>
                    <td><span className={`tag ${cls}`}>{label}</span></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div className="sentiment-bar" style={{ width: 80 }}>
                          <div className="sentiment-fill" style={{ width: `${b.sentiment_score * 100}%`, background: BRAND_COLORS[b.brand] }} />
                        </div>
                        <span style={{ fontSize: 12 }}>{b.sentiment_score}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid-2">
        {/* Price vs MRP chart */}
        <div className="card">
          <h3 className="section-title">Avg Price vs MRP by Brand</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={priceData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="brand" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                <div className="custom-tooltip">
                  <p className="label">{payload[0]?.payload?.fullBrand}</p>
                  <p className="value" style={{ color: "#6c63ff" }}>Selling Price: {formatCurrency(payload[0]?.value)}</p>
                  <p className="value" style={{ color: "var(--text-muted)" }}>MRP: {formatCurrency(payload[1]?.value)}</p>
                </div>
              ) : null} />
              <Bar dataKey="avgPrice" name="Selling Price" radius={[4, 4, 0, 0]}>
                {priceData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
              <Bar dataKey="avgMrp" name="MRP" fill="var(--bg4)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Discount chart */}
        <div className="card">
          <h3 className="section-title">Avg Discount % (Higher = More Discount-Dependent)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={discountData} layout="vertical" margin={{ top: 4, right: 40, left: 40, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" tickFormatter={(v) => `${v}%`} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis type="category" dataKey="brand" tick={{ fill: "var(--text-muted)", fontSize: 11 }} width={70} />
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div className="custom-tooltip">
                  <p className="label">{payload[0]?.payload?.fullBrand}</p>
                  <p className="value" style={{ color: payload[0]?.fill }}>Discount: {payload[0]?.value}%</p>
                </div>
              ) : null} />
              <Bar dataKey="discount" radius={[0, 4, 4, 0]}>
                {discountData.map((e, i) => <Cell key={i} fill={e.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Price vs Sentiment scatter + review sentiment */}
      <div className="grid-2">
        <div className="card">
          <h3 className="section-title">Price vs Sentiment (Value Map)</h3>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12 }}>
            Top-right = high price + high sentiment (Premium justified). Bottom-left = budget + low sentiment.
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart margin={{ top: 4, right: 20, left: 8, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" dataKey="x" name="Avg Price" tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} tick={{ fill: "var(--text-muted)", fontSize: 11 }} label={{ value: "Avg Price →", position: "insideBottom", offset: -12, fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis type="number" dataKey="y" name="Sentiment" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "var(--text-muted)", fontSize: 11 }} label={{ value: "Sentiment %", angle: -90, position: "insideLeft", fill: "var(--text-muted)", fontSize: 11 }} />
              <Tooltip content={({ active, payload }) => active && payload?.length ? (
                <div className="custom-tooltip">
                  <p className="value" style={{ color: payload[0]?.payload?.fill }}>{payload[0]?.payload?.brand}</p>
                  <p className="label">Price: {formatCurrency(payload[0]?.payload?.x)}</p>
                  <p className="label">Sentiment: {payload[0]?.payload?.y.toFixed(0)}%</p>
                </div>
              ) : null} />
              <Scatter data={scatterData}>
                {scatterData.map((e, i) => <Cell key={i} fill={e.fill} r={10} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="section-title">Review Sentiment Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={sentimentData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="brand" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                <div className="custom-tooltip">
                  <p className="label">{payload[0]?.payload?.fullBrand}</p>
                  {payload.map((p, i) => <p key={i} className="value" style={{ color: p.fill }}>{p.name}: {p.value?.toFixed(1)}%</p>)}
                </div>
              ) : null} />
              <Bar dataKey="positive" name="Positive" stackId="a" fill="#43e8b0" />
              <Bar dataKey="neutral" name="Neutral" stackId="a" fill="var(--bg4)" />
              <Bar dataKey="negative" name="Negative" stackId="a" fill="#ff6584" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
