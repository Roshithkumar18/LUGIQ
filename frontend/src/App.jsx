import { useState, useEffect } from "react";
import Overview from "./pages/Overview";
import BrandComparison from "./pages/BrandComparison";
import ProductDrilldown from "./pages/ProductDrilldown";
import AgentInsights from "./pages/AgentInsights";
import Sidebar from "./components/Sidebar";
import "./App.css";

export default function App() {
  const [data, setData] = useState(null);
  const [activePage, setActivePage] = useState("overview");
  const [filters, setFilters] = useState({
    brands: ["Safari", "Skybags", "American Tourister", "VIP", "Aristocrat", "Nasher Miles"],
    priceRange: [0, 20000],
    minRating: 0,
    category: "All",
    sentiment: "All",
  });

  useEffect(() => {
    fetch("/mock_data.json").then((r) => r.json()).then((d) => setData(d));
  }, []);

  if (!data) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner" />
        <p>Loading intelligence data...</p>
      </div>
    );
  }

  const filteredProducts = data.products.filter((p) => {
    return (
      filters.brands.includes(p.brand) &&
      p.price >= filters.priceRange[0] &&
      p.price <= filters.priceRange[1] &&
      p.avg_rating >= filters.minRating &&
      (filters.category === "All" || p.category === filters.category) &&
      (filters.sentiment === "All" ||
        (filters.sentiment === "High" && p.sentiment_score >= 0.7) ||
        (filters.sentiment === "Medium" && p.sentiment_score >= 0.4 && p.sentiment_score < 0.7) ||
        (filters.sentiment === "Low" && p.sentiment_score < 0.4))
    );
  });

  const filteredBrands = data.brand_summaries.filter((b) => filters.brands.includes(b.brand));

  const pages = {
    overview: <Overview data={data} filteredBrands={filteredBrands} filteredProducts={filteredProducts} />,
    comparison: <BrandComparison filteredBrands={filteredBrands} filteredProducts={filteredProducts} />,
    products: <ProductDrilldown filteredProducts={filteredProducts} allBrands={data.brand_summaries} />,
    insights: <AgentInsights data={data} filteredBrands={filteredBrands} filteredProducts={filteredProducts} />,
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} setActivePage={setActivePage} filters={filters} setFilters={setFilters} brands={data.brand_summaries.map((b) => b.brand)} />
      <main className="main-content">
        <div className="page-wrapper">{pages[activePage]}</div>
      </main>
    </div>
  );
}
