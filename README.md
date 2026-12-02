# 🎬 CineVault — Procedural Poster, Semantic Prompt & Movie Concierge

**CineVault** is a zero-dependency, interactive cinema recommendation web app and procedural poster archive built with semantic HTML, Tailwind CSS, and modular vanilla JavaScript.

Instead of relying on brittle third-party poster APIs or expiring image URLs, CineVault deterministically synthesizes **one-of-a-kind SVG cinema posters** for every movie in its catalog and powers natural-language discovery completely client-side.

---

## ✨ Key Features

- **Natural-Language Prompt Search (`src/search-engine.js`):** Describe what you want in plain English—such as *"fun movie with vehicles"*, *"rainy night romance in Paris"*, or *"mind-bending twist not horror"*—using a weighted concept-lexicon scorer with synonym expansion, negation filtering, and explainable **Match Insight** banners.
- **Interactive Concierge Chat Drawer:** A guided slide-over curator that narrows down your mood, pacing, and setting in 2–3 turns with quick-reply chips and free-text follow-ups.
- **Persistent Watchlist (`localStorage`):** Bookmark films directly from the recommendation stage or the full poster gallery, filter by saved favorites, and copy your formatted watchlist to the clipboard.
- **Deterministic Procedural SVG Poster Engine (`src/poster-engine.js`):** Uses an **FNV-1a 32-bit string hash** paired with a **Mulberry32 PRNG** to compute unique HSL color harmonies, starfield/bokeh particles, typography wrapping, and distinct geometric & symbolic motifs per film.
- **Expandable Production Dossier:** Click any recommended title (or press `Enter` / `Space`) to smoothly expand a CSS grid-row animated drawer revealing release date, runtime, MPAA/FSK age ratings, plot synopsis, **Iconic Scene**, **Emotional State & Afterglow**, principal cast, studio, filming locations, and story setting.
- **Tier 2 Retrieval-Augmented AI Concierge (`src/ai-concierge.js`):** Slide-over conversational curator with an optional **✨ AI Mode** (Bring-Your-Own-Key for **Google Gemini** or **OpenAI**) that retrieves the top 12 semantic candidates locally and reranks them via strict JSON schema so the LLM never hallucinates movies outside the vault—with automatic fallback to Tier 1 offline mode.
---

## 🗂️ Project Structure

```text
cinevault/
├── movie-recommender.html   # Standalone single-file build (open directly in any browser)
├── README.md                # Project overview & architecture documentation
├── FEATURE-PLAN.md          # Hybrid client-side + RAG LLM discovery roadmap
└── src/
    ├── movies-data.js       # Curated film dataset & schema hydration
    ├── poster-engine.js     # Deterministic FNV-1a + Mulberry32 SVG poster & emotion engine
    ├── search-engine.js     # Client-side semantic concept & negation scorer (Tier 1)
    ├── ai-concierge.js      # Retrieval-Augmented Generation (RAG) LLM ranker (Tier 2)
    └── app.js               # State management, Concierge chat, watchlist & gallery UI
```

---

## 🚀 Running Locally or on GitHub Pages

1. **Zero-Build Standalone:** Open `movie-recommender.html` directly in any modern browser—no `npm install` or bundler required.
2. **GitHub Pages:** Push this repository to GitHub, open **Settings → Pages**, select your main branch root, and rename or link `movie-recommender.html` as `index.html`.