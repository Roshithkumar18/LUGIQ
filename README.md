# LugIQ — Luggage Competitive Intelligence Dashboard

> Built for the Moonshot AI Agent Internship Assignment  
> A competitive intelligence dashboard for luggage brands on Amazon India

---

## Quick Start

### 1. Run the dashboard (frontend only — no backend needed)
```bash
cd frontend/
npm install
npm run dev
# → Open http://localhost:5173
```

### 2. AI features (Agent Insights + AI Head-to-Head)
- Get a **free Groq API key** at [console.groq.com](https://console.groq.com)
- Click **"Groq API Key"** button on the Agent Insights or Brand Comparison pages
- Paste your key and click **"Generate AI Insights"**
- AI runs **Llama 3.3 70B** via Groq — fast, free, no backend required

### 3. Production build
```bash
cd frontend/
npm run build
# → Static files in frontend/dist/
```

---

## Project Structure

```
luggage-dashboard/
├── data/
│   ├── generate_mock_data.py   # Mock data generator
│   └── mock_data.json          # Pre-generated dataset (enriched with themes)
├── frontend/
│   ├── public/
│   │   └── mock_data.json      # Copy served to browser
│   └── src/
│       ├── App.jsx             # Root: routing, global filters, data loading
│       ├── App.css             # Full design system (CSS variables, components)
│       ├── components/
│       │   └── Sidebar.jsx     # Navigation + filter panel
│       ├── pages/
│       │   ├── Overview.jsx         # KPI cards, brand table, 4 charts
│       │   ├── BrandComparison.jsx  # Table, radar, pros/cons, AI head-to-head
│       │   ├── ProductDrilldown.jsx # Sortable product table + detail expand
│       │   └── AgentInsights.jsx    # AI narrative insights + Why Winning + static findings
│       └── utils/
│           └── brandColors.js  # Brand color map + formatting helpers
└── README.md
```

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Charts | Recharts |
| Icons | Lucide React |
| Fonts | Syne (headers) + DM Sans (body) via Google Fonts |
| Data | Python-generated JSON (mock, enriched with review themes) |
| AI Insights | Groq API — llama-3.3-70b-versatile (free, browser-side) |
| Styling | Pure CSS with design tokens (no UI framework) |

**No backend required.** All AI calls are made directly from the browser to the Groq API.

---

## Brands Covered

| Brand | Price Band | Avg Price | Products | Sentiment |
|---|---|---|---|---|
| Nasher Miles | Premium | ~₹5,800 | 10 | 0.85 |
| American Tourister | Premium | ~₹6,700 | 10 | 0.82 |
| Safari | Mid-range | ~₹4,700 | 10 | 0.71 |
| VIP | Mid-range | ~₹4,900 | 10 | 0.69 |
| Skybags | Mid-range | ~₹3,900 | 10 | 0.65 |
| Aristocrat | Budget | ~₹2,800 | 10 | 0.55 |

---

## Dashboard Views

### 1. Overview
- Total brands, products, reviews, and avg market rating KPIs
- Brand snapshot table (sortable, with sentiment bars)
- Price vs MRP bar chart by brand
- Discount dependency chart (horizontal bar)
- Price vs Sentiment scatter (value positioning map)
- Review sentiment breakdown (stacked bar: positive/neutral/negative)

### 2. Brand Comparison — 5 tabs
- **Comparison Table** — all metrics side-by-side, sortable, best values highlighted
- **Aspect Radar** — wheels, handle, material, zipper, size, durability overlaid
- **Metric Charts** — rating + sentiment score bar charts
- **Pros & Cons** — top praised/complained themes with mention counts and real customer quotes per brand
- **AI Head-to-Head** *(new)* — pick any two brands, get a decision-ready analyst comparison via Llama 3.3

### 3. Product Drilldown
- Search by product name or brand
- Sortable columns: price, discount, rating, review count, sentiment
- Click any row to expand a detail panel with aspect scores and themes

### 4. Agent Insights *(fully rebuilt)*

**AI-generated (requires Groq key):**
- **5 Non-Obvious Insights** — strategic patterns, contradictions, risks, and opportunities tagged as OPPORTUNITY / RISK / TREND / ANOMALY / STRATEGY. Grounded in specific brand names and numbers.
- **Why Each Brand is Winning or Losing** — click to expand any brand for a 3-paragraph McKinsey-style narrative: why they're winning/losing, biggest strength + vulnerability, and one concrete strategic recommendation.

**Always-on (no key needed):**
- **5 Data-Derived Findings** — computed automatically: market leader analysis, discount anomaly, VFM leader, zipper risk brand, wheel superiority opportunity
- **Value-for-Money Score** — sentiment normalised by price band (0–100)
- **Anomaly Detection** — flags where star rating and sentiment diverge (rating inflation)
- **Review Theme Frequency Heatmap** — positive and negative mention volumes per brand, all brands side by side

---

## Filters (Sidebar)

| Filter | Type | Description |
|---|---|---|
| Brands | Multi-toggle | Show/hide individual brands across all views |
| Category | Dropdown | Filter by Cabin / Check-in / Set |
| Min Rating | Slider | 0–4 stars minimum threshold |
| Sentiment | Dropdown | All / High (≥0.7) / Medium (0.4–0.7) / Low (<0.4) |

All filters apply globally and update every chart, table, and metric in real time.

---

## Data Schema (enriched)

### brand_summaries additions
```json
{
  "positioning_tag": "Premium Disruptor",
  "positive_themes": [
    { "theme": "Wheel Performance", "mentions": 512, "sample_quote": "Best spinner wheels I've ever experienced…" }
  ],
  "negative_themes": [
    { "theme": "Price Perception", "mentions": 267, "sample_quote": "Expensive for an Indian brand…" }
  ]
}
```

---

## Sentiment Methodology

Sentiment score = `(avg_rating - 1) / 4`  normalised to 0–1.

- **≥ 0.70** → Positive (green)
- **0.40–0.69** → Neutral (yellow)
- **< 0.40** → Negative (red)

Aspect-level scores (wheels, handle, material, zipper, size, durability) simulate NLP keyword extraction from customer reviews per brand.

---

## Limitations

1. **Mock data** — not scraped from live Amazon India. Patterns are realistic, not real-time.
2. **Sentiment model** — rating normalisation, not NLP. For production, run Groq llama-3.3-70b on actual review text.
3. **Review cap** — 500 reviews stored in JSON for file size. Full counts in brand summaries.
4. **No time-series** — trend over time not in mock data.

## Future Improvements

- Live scraping with Playwright + proxy rotation
- Full NLP sentiment on actual review text via Groq
- Review trust signals (suspicious repetition, verified vs unverified ratio)
- Price history charts
- Export to CSV / PDF report

---

Built for Moonshot AI Agent Internship Assignment 2026.  
Stack: React + Vite + Recharts + Groq (Llama 3.3 70B) + Python mock data
