export const BRAND_COLORS = {
  Safari: "#6c63ff",
  Skybags: "#ff6584",
  "American Tourister": "#43e8b0",
  VIP: "#ffd166",
  Aristocrat: "#ff9a3c",
  "Nasher Miles": "#a78bfa",
};

export const getBrandColor = (brand) => BRAND_COLORS[brand] || "#888";

export const formatCurrency = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export const formatPct = (n) => `${n}%`;

export const getSentimentLabel = (score) => {
  if (score >= 0.7) return { label: "Positive", cls: "tag-green" };
  if (score >= 0.4) return { label: "Neutral", cls: "tag-yellow" };
  return { label: "Negative", cls: "tag-red" };
};

export const getPriceBandColor = (band) => {
  if (band === "Premium") return "tag-purple";
  if (band === "Mid-range") return "tag-yellow";
  return "tag-orange";
};

export const stars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return "★".repeat(full) + (half ? "½" : "") + "☆".repeat(5 - full - half);
};
