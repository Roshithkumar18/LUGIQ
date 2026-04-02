import { LayoutDashboard, BarChart3, Package, Lightbulb, Luggage } from "lucide-react";

const BRAND_COLORS = {
  Safari: "#6c63ff",
  Skybags: "#ff6584",
  "American Tourister": "#43e8b0",
  VIP: "#ffd166",
  Aristocrat: "#ff9a3c",
  "Nasher Miles": "#a78bfa",
};

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "comparison", label: "Brand Compare", icon: BarChart3 },
  { id: "products", label: "Products", icon: Package },
  { id: "insights", label: "Agent Insights", icon: Lightbulb },
];

export default function Sidebar({ activePage, setActivePage, filters, setFilters, brands }) {
  const toggleBrand = (brand) => {
    setFilters((f) => ({
      ...f,
      brands: f.brands.includes(brand) ? f.brands.filter((b) => b !== brand) : [...f.brands, brand],
    }));
  };

  return (
    <aside style={{
      position: "fixed", top: 0, left: 0, bottom: 0, width: 240,
      background: "var(--bg2)", borderRight: "1px solid var(--border)",
      display: "flex", flexDirection: "column", zIndex: 100, overflowY: "auto",
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg, var(--accent), #a78bfa)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Luggage size={16} color="white" />
          </div>
          <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 16, color: "var(--text)" }}>
            LugIQ
          </span>
        </div>
        <p style={{ fontSize: 11, color: "var(--text-muted)", letterSpacing: "0.05em" }}>
          COMPETITIVE INTELLIGENCE
        </p>
      </div>

      {/* Nav */}
      <nav style={{ padding: "12px 8px" }}>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setActivePage(id)} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%",
            padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer",
            background: activePage === id ? "var(--bg4)" : "transparent",
            color: activePage === id ? "var(--text)" : "var(--text-muted)",
            fontFamily: "DM Sans, sans-serif", fontSize: 13, fontWeight: activePage === id ? 600 : 400,
            transition: "all 0.15s", marginBottom: 2, textAlign: "left",
          }}>
            <Icon size={15} style={{ color: activePage === id ? "var(--accent)" : "inherit" }} />
            {label}
            {id === "insights" && (
              <span style={{
                marginLeft: "auto", background: "var(--accent)", color: "white",
                fontSize: 10, fontWeight: 700, padding: "1px 6px", borderRadius: 10,
              }}>AI</span>
            )}
          </button>
        ))}
      </nav>

      <hr style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0 16px" }} />

      {/* Filters */}
      <div style={{ padding: "16px 16px", flex: 1 }}>
        <p style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)", fontWeight: 600, marginBottom: 12 }}>
          Filters
        </p>

        {/* Brand toggles */}
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, fontWeight: 500 }}>Brands</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 20 }}>
          {brands.map((brand) => {
            const active = filters.brands.includes(brand);
            return (
              <button key={brand} onClick={() => toggleBrand(brand)} style={{
                display: "flex", alignItems: "center", gap: 8, padding: "6px 8px",
                borderRadius: 6, border: "1px solid", cursor: "pointer", background: "none",
                borderColor: active ? BRAND_COLORS[brand] + "44" : "var(--border)",
                transition: "all 0.15s", textAlign: "left", fontFamily: "DM Sans, sans-serif",
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                  background: active ? BRAND_COLORS[brand] : "var(--bg4)",
                  transition: "background 0.15s",
                }} />
                <span style={{ fontSize: 12, color: active ? "var(--text)" : "var(--text-muted)", fontWeight: active ? 500 : 400 }}>
                  {brand}
                </span>
              </button>
            );
          })}
        </div>

        {/* Category */}
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, fontWeight: 500 }}>Category</p>
        <select value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
          style={{
            width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid var(--border)",
            background: "var(--bg3)", color: "var(--text)", fontSize: 12, marginBottom: 16,
            fontFamily: "DM Sans, sans-serif", outline: "none", cursor: "pointer",
          }}>
          {["All", "Cabin", "Check-in", "Set"].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        {/* Min Rating */}
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, fontWeight: 500 }}>
          Min Rating: <span style={{ color: "var(--accent4)" }}>{filters.minRating > 0 ? `${filters.minRating}★` : "All"}</span>
        </p>
        <input type="range" min={0} max={4} step={0.5} value={filters.minRating}
          onChange={(e) => setFilters((f) => ({ ...f, minRating: parseFloat(e.target.value) }))}
          style={{ width: "100%", accentColor: "var(--accent)", marginBottom: 16 }} />

        {/* Sentiment */}
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginBottom: 8, fontWeight: 500 }}>Sentiment</p>
        <select value={filters.sentiment} onChange={(e) => setFilters((f) => ({ ...f, sentiment: e.target.value }))}
          style={{
            width: "100%", padding: "8px 10px", borderRadius: 6, border: "1px solid var(--border)",
            background: "var(--bg3)", color: "var(--text)", fontSize: 12, marginBottom: 16,
            fontFamily: "DM Sans, sans-serif", outline: "none", cursor: "pointer",
          }}>
          {["All", "High", "Medium", "Low"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        {/* Reset */}
        <button onClick={() => setFilters({
          brands: ["Safari", "Skybags", "American Tourister", "VIP", "Aristocrat", "Nasher Miles"],
          priceRange: [0, 20000], minRating: 0, category: "All", sentiment: "All",
        })} style={{
          width: "100%", padding: "8px", borderRadius: 6, border: "1px solid var(--border)",
          background: "transparent", color: "var(--text-muted)", fontSize: 12, cursor: "pointer",
          fontFamily: "DM Sans, sans-serif", transition: "all 0.15s",
        }}>
          Reset Filters
        </button>
      </div>

      {/* Footer */}
      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
        <p style={{ fontSize: 10, color: "var(--text-muted)", textAlign: "center" }}>
          Mock Data · Amazon India · 2024
        </p>
      </div>
    </aside>
  );
}
