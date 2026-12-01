# 🎬 CineVault — Procedural Poster & Movie Recommender

**CineVault** is a zero-dependency, interactive cinema recommendation web app and procedural poster archive built with semantic HTML, Tailwind CSS, and modular vanilla JavaScript.

Instead of relying on brittle third-party poster APIs or expiring image URLs, CineVault deterministically synthesizes **one-of-a-kind SVG cinema posters** for every movie in its 183-film catalog.

---

## ✨ Key Features

- **Non-Repeating Smart Randomizer:** Draws films from the catalog (or active genre filter) while ensuring consecutive recommendations never repeat.
- **Deterministic Procedural SVG Poster Engine (`poster-engine.js`):** Uses an **FNV-1a 32-bit string hash** paired with a **Mulberry32 PRNG** to compute unique HSL color harmonies, starfield/bokeh particles, typography wrapping, and **24 distinct geometric & symbolic motifs** per film.
- **Expandable Production Dossier:** Click any recommended title (or press `Enter` / `Space`) to smoothly expand a CSS grid-row animated drawer revealing:
  - Release date, runtime, and color-coded **MPAA + FSK age restriction** badges
  - Plot synopsis and **Iconic Scene** breakdown
  - **Emotional State & Afterglow** resonance profile
  - Principal cast, movie company/studio, filming locations, and story setting
- **Full-Catalog Artwork Gallery:** Toggle **Browse All Artwork** to explore all 183 custom posters in a responsive grid with live search (by title, director, year, genre, or emotional state) and instant dossier inspection.

---

## 🗂️ Project Structure

```text
cinevault/
├── movie-recommender.html   # Standalone single-file build (open directly in any browser)
├── README.md                # Project overview & architecture documentation
└── src/
    ├── movies-data.js       # Curated 183-film dataset & schema hydration
    ├── poster-engine.js     # Deterministic FNV-1a + Mulberry32 SVG poster & emotion engine
    └── app.js               # State management, accessible accordion drawer & gallery UI
```

---

## 🚀 Running Locally or on GitHub Pages

1. **Zero-Build Standalone:** Open `movie-recommender.html` directly in any modern browser—no `npm install` or bundler required.
2. **GitHub Pages:** Push this repository to GitHub, open **Settings → Pages**, select your main branch root, and rename or link `movie-recommender.html` as `index.html`.