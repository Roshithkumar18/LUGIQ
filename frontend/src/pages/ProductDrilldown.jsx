import { useState } from "react";
import { BRAND_COLORS, formatCurrency, getSentimentLabel } from "../utils/brandColors";
import { Search, ChevronDown, ChevronUp, CheckCircle, XCircle } from "lucide-react";

export default function ProductDrilldown({ filteredProducts }) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("avg_rating");
  const [sortDir, setSortDir] = useState("desc");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;

  const searched = filteredProducts.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.brand.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...searched].sort((a, b) => {
    const diff = a[sortBy] - b[sortBy];
    return sortDir === "desc" ? -diff : diff;
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (key) => {
    if (sortBy === key) setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    else { setSortBy(key); setSortDir("desc"); }
    setPage(1);
  };

  const COLS = [
    { key: "name", label: "Product", sortable: false },
    { key: "brand", label: "Brand", sortable: false },
    { key: "category", label: "Category", sortable: false },
    { key: "price", label: "Price", sortable: true },
    { key: "discount_pct", label: "Discount", sortable: true },
    { key: "avg_rating", label: "Rating", sortable: true },
    { key: "review_count", label: "Reviews", sortable: true },
    { key: "sentiment_score", label: "Sentiment", sortable: true },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Drilldown</h1>
          <p className="page-subtitle">{sorted.length} products · click any row to see details</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products..."
              style={{
                paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8,
                background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8,
                color: "var(--text)", fontSize: 13, fontFamily: "DM Sans, sans-serif",
                outline: "none", width: 220,
              }} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                {COLS.map((c) => (
                  <th key={c.key} onClick={() => c.sortable && toggleSort(c.key)}
                    style={{ cursor: c.sortable ? "pointer" : "default" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      {c.label}
                      {c.sortable && sortBy === c.key && (sortDir === "desc" ? <ChevronDown size={10} /> : <ChevronUp size={10} />)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.map((p) => {
                const { label, cls } = getSentimentLabel(p.sentiment_score);
                const isSelected = selectedProduct?.product_id === p.product_id;
                return (
                  <>
                    <tr key={p.product_id} onClick={() => setSelectedProduct(isSelected ? null : p)}
                      style={{ cursor: "pointer", background: isSelected ? "rgba(108,99,255,0.06)" : "transparent" }}>
                      <td style={{ maxWidth: 280 }}>
                        <span style={{ fontWeight: 500, color: "var(--text)", fontSize: 12, lineHeight: 1.3 }}>{p.name}</span>
                      </td>
                      <td>
                        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: BRAND_COLORS[p.brand], flexShrink: 0 }} />
                          <span style={{ fontSize: 12 }}>{p.brand}</span>
                        </span>
                      </td>
                      <td><span className="tag tag-purple" style={{ fontSize: 10 }}>{p.category}</span></td>
                      <td style={{ fontWeight: 600, color: "var(--text)" }}>{formatCurrency(p.price)}</td>
                      <td style={{ color: "var(--accent2)" }}>{p.discount_pct}%</td>
                      <td style={{ color: "var(--accent4)" }}>{p.avg_rating}★</td>
                      <td>{p.review_count.toLocaleString()}</td>
                      <td>
                        <span className={`tag ${cls}`}>{label}</span>
                      </td>
                    </tr>
                    {isSelected && (
                      <tr key={`${p.product_id}-detail`}>
                        <td colSpan={8} style={{ background: "var(--bg3)", padding: 20 }}>
                          <ProductDetail product={p} />
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 16 }}>
            <button className="btn btn-ghost" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Page {page} of {totalPages}</span>
            <button className="btn btn-ghost" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductDetail({ product: p }) {
  const aspects = Object.entries(p.aspect_scores);

  const FAKE_PROS = [
    "Smooth spinner wheels handle rough airport floors with ease",
    "Lightweight polycarbonate shell keeps bag within airline weight limits",
    "TSA-approved lock functions reliably across international travel",
  ];
  const FAKE_CONS = [
    "Inner lining feels cheaply finished compared to outer shell quality",
    "Telescoping handle shows slight wobble after extended daily use",
    "Hard shell surface prone to visible scratches from routine handling",
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
      {/* Product info */}
      <div>
        <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)", marginBottom: 8, fontWeight: 600 }}>Product Details</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {[
            ["Name", p.name],
            ["Brand", p.brand],
            ["Category", p.category],
            ["Size", p.size],
            ["Selling Price", formatCurrency(p.price)],
            ["List Price (MRP)", formatCurrency(p.mrp)],
            ["Discount", `${p.discount_pct}%`],
            ["Avg Rating", `${p.avg_rating} ★`],
            ["Review Count", p.review_count.toLocaleString()],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: "var(--text-muted)" }}>{k}</span>
              <span style={{ color: "var(--text)", fontWeight: 500 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Aspect scores */}
      <div>
        <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)", marginBottom: 8, fontWeight: 600 }}>Aspect Scores</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {aspects.map(([a, score]) => (
            <div key={a}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <span style={{ fontSize: 12, color: "var(--text-dim)", textTransform: "capitalize" }}>{a}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: score >= 0.7 ? "var(--accent3)" : score >= 0.4 ? "var(--accent4)" : "var(--accent2)" }}>
                  {(score * 100).toFixed(0)}/100
                </span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{
                  width: `${score * 100}%`,
                  background: score >= 0.7 ? "var(--accent3)" : score >= 0.4 ? "var(--accent4)" : "var(--accent2)",
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Review themes */}
      <div>
        <p style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)", marginBottom: 8, fontWeight: 600 }}>Review Themes</p>
        <p style={{ fontSize: 11, fontWeight: 700, color: "var(--accent3)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>✓ Top Praise</p>
        <ul className="pro-con-list" style={{ marginBottom: 12 }}>
          {FAKE_PROS.map((pro, i) => (
            <li key={i}><CheckCircle size={11} className="pro-icon" />{pro}</li>
          ))}
        </ul>
        <p style={{ fontSize: 11, fontWeight: 700, color: "var(--accent2)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>✗ Top Complaints</p>
        <ul className="pro-con-list">
          {FAKE_CONS.map((con, i) => (
            <li key={i}><XCircle size={11} className="con-icon" />{con}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
