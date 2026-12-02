/**
 * CineVault UI & State Controller
 * Coordinates non-repeating random recommendations, semantic prompt search,
 * conversational Concierge chat, persistent localStorage watchlist, and poster gallery.
 */

import { buildMovieCatalog } from "./movies-data.js";
import {
    escapeXML,
    generatePosterSVG,
    getMovieEmotionalProfile
} from "./poster-engine.js";
import { searchMoviesByPrompt } from "./search-engine.js";
import { loadAiConfig, queryRagConcierge, saveAiConfig } from "./ai-concierge.js";

const WATCHLIST_STORAGE_KEY = "cinevault_saved_watchlist_v1";

export function initCineVault(rawTuples = []) {
    const MOVIES = buildMovieCatalog(rawTuples);

    let currentMovieIndex = -1;
    let activeFilter = "all";
    let activePromptMatches = [];
    let promptMatchCursor = 0;
    let isDrawerOpen = false;
    let isGalleryView = false;
    let savedMovieIds = new Set();
    let aiConfig = loadAiConfig();
        const stored = JSON.parse(localStorage.getItem(WATCHLIST_STORAGE_KEY) || "[]");
        if (Array.isArray(stored)) savedMovieIds = new Set(stored);
    } catch {
        savedMovieIds = new Set();
    }

    const recommendBtn = document.getElementById("recommend-btn");
    const genreFilterBar = document.getElementById("genre-filter-bar");
    const movieStage = document.getElementById("movie-stage");
    const titleTrigger = document.getElementById("title-trigger");
    const detailsDrawer = document.getElementById("movie-details-drawer");
    const chevronIcon = document.getElementById("chevron-icon");
    const toggleHintText = document.getElementById("toggle-hint-text");

    const promptSearchForm = document.getElementById("prompt-search-form");
    const promptInput = document.getElementById("prompt-input");
    const matchReasonBanner = document.getElementById("match-reason-banner");
    const matchReasonText = document.getElementById("match-reason-text");
    const nextPromptMatchBtn = document.getElementById("next-prompt-match-btn");

    const viewToggleBtn = document.getElementById("view-toggle-btn");
    const viewToggleLabel = document.getElementById("view-toggle-label");
    const recommenderView = document.getElementById("recommender-view");
    const galleryView = document.getElementById("gallery-view");
    const galleryGrid = document.getElementById("gallery-grid");
    const galleryVisibleCount = document.getElementById("gallery-visible-count");
    const gallerySearchInput = document.getElementById("gallery-search-input");
    const galleryGenreSelect = document.getElementById("gallery-genre-select");

    function persistWatchlist() {
        try {
            localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(Array.from(savedMovieIds)));
        } catch {
            // Ignore storage quota errors
        }
        const badge = document.getElementById("watchlist-count-badge");
        if (badge) badge.textContent = String(savedMovieIds.size);
    }

    function toggleBookmark(movieId) {
        if (savedMovieIds.has(movieId)) {
            savedMovieIds.delete(movieId);
        } else {
            savedMovieIds.add(movieId);
        }
        persistWatchlist();
        if (isGalleryView) renderMovieGallery();
    }

    function getFilteredIndices() {
        const matches = [];
        for (let i = 0; i < MOVIES.length; i++) {
            const g = MOVIES[i].genres;
            if (activeFilter === "all") matches.push(i);
            else if (activeFilter === "romance" && g.includes("Romance")) matches.push(i);
            else if (activeFilter === "psychological" && g.includes("Psychological")) matches.push(i);
            else if (activeFilter === "scifi" && (g.includes("Sci-Fi") || g.includes("Fantasy"))) matches.push(i);
            else if (activeFilter === "drama" && (g.includes("Drama") || g.includes("Thriller") || g.includes("Crime") || g.includes("Mystery"))) matches.push(i);
        }
        return matches.length > 0 ? matches : MOVIES.map((_, idx) => idx);
    }

    function getNextRandomMovieIndex() {
        const pool = getFilteredIndices();
        if (pool.length <= 1) return pool[0] ?? 0;

        let candidate = pool[Math.floor(Math.random() * pool.length)];
        let attempts = 0;
        while (candidate === currentMovieIndex && attempts < 20) {
            candidate = pool[Math.floor(Math.random() * pool.length)];
            attempts++;
        }
        return candidate;
    }

    function setDetailsDrawerState(open) {
        isDrawerOpen = open;
        detailsDrawer.classList.toggle("open", open);
        chevronIcon.classList.toggle("rotate-180", open);
        toggleHintText.textContent = open ? "Hide Dossier" : "Inspect Dossier";
        titleTrigger.setAttribute("aria-expanded", String(open));
    }

    function renderMovieRecommendation(index, matchMeta = null) {
        const movie = MOVIES[index];
        const emotion = getMovieEmotionalProfile(movie);
        currentMovieIndex = index;

        movieStage.classList.remove("hidden");
        setDetailsDrawerState(false);

        if (matchReasonBanner && matchReasonText) {
            if (matchMeta?.reasons?.length) {
                matchReasonBanner.classList.remove("hidden");
                matchReasonText.textContent = `${matchMeta.reasons.join(" • ")} (${matchMeta.rank} of ${matchMeta.total} matches)`;
            } else {
                matchReasonBanner.classList.add("hidden");
            }
        }

        document.getElementById("movie-title-display").textContent = movie.title;
        document.getElementById("movie-year-badge").textContent = movie.releaseDate;
        document.getElementById("movie-runtime-badge").textContent = movie.runtime;
        document.getElementById("movie-age-badge").textContent = movie.ageRestriction;
        document.getElementById("movie-emotion-badge").textContent = emotion.badge;
        document.getElementById("movie-genres-inline").textContent = movie.genres.join(" • ");
        document.getElementById("poster-container").innerHTML = generatePosterSVG(movie);
        document.getElementById("movie-director").textContent = movie.director;
        document.getElementById("movie-plot").textContent = movie.plot;
        document.getElementById("movie-scene").textContent = `“${movie.iconicScene}”`;
        document.getElementById("movie-emotion-details").innerHTML =
            `<strong class="text-fuchsia-200 font-semibold">${escapeXML(emotion.badge)}:</strong> ${escapeXML(emotion.description)}`;
        document.getElementById("movie-company").textContent = movie.movieCompany;
        document.getElementById("movie-release-details").textContent = `${movie.releaseDate} (${movie.runtime})`;
        document.getElementById("movie-age-details").textContent = `${movie.ageRestriction} — ${movie.ageRestrictionNote}`;
        document.getElementById("movie-location").textContent = movie.location;
        document.getElementById("movie-setting").textContent = movie.setting;
    }

    function renderMovieGallery() {
        const query = (gallerySearchInput.value || "").trim().toLowerCase();
        const genreFilter = galleryGenreSelect.value;

        const entries = MOVIES.map((movie, idx) => ({
            movie,
            idx,
            emotion: getMovieEmotionalProfile(movie)
        })).filter(({ movie, emotion }) => {
            if (genreFilter === "bookmarked" && !savedMovieIds.has(movie.id)) return false;
            if (genreFilter === "romance" && !movie.genres.includes("Romance")) return false;
            if (genreFilter === "psychological" && !movie.genres.includes("Psychological")) return false;
            if (genreFilter === "scifi" && !(movie.genres.includes("Sci-Fi") || movie.genres.includes("Fantasy"))) return false;
            if (genreFilter === "drama" && !(movie.genres.includes("Drama") || movie.genres.includes("Thriller") || movie.genres.includes("Crime") || movie.genres.includes("Mystery"))) return false;

            if (!query) return true;
            return `${movie.title} ${movie.director} ${movie.year} ${movie.genres.join(" ")} ${movie.plot} ${emotion.badge}`
                .toLowerCase()
                .includes(query);
        });

        galleryVisibleCount.textContent = String(entries.length);
        galleryGrid.innerHTML = entries
            .map(({ movie, idx, emotion }) => {
                const saved = savedMovieIds.has(movie.id);
                return `
                <div class="relative group bg-cinema-900/90 border border-zinc-800/90 hover:border-amber-400/60 rounded-2xl overflow-hidden shadow-lg transition-all flex flex-col">
                    <button type="button" data-bookmark-id="${movie.id}" class="gallery-bookmark-btn absolute top-2.5 right-2.5 z-10 p-2 rounded-full border ${saved ? "bg-rose-500/90 border-rose-300 text-white" : "bg-zinc-950/70 border-white/15 text-zinc-200"}">
                        ★
                    </button>
                    <button type="button" data-movie-index="${idx}" class="gallery-card text-left flex-grow flex flex-col cursor-pointer">
                        <div class="w-full aspect-[2/3] relative overflow-hidden bg-zinc-950">${generatePosterSVG(movie)}</div>
                        <div class="p-3 flex-grow flex flex-col justify-between gap-1.5">
                            <div>
                                <h3 class="font-serif font-bold text-sm text-white group-hover:text-amber-300 line-clamp-2">${escapeXML(movie.title)}</h3>
                                <p class="text-[11px] text-zinc-400 mt-0.5 truncate">${movie.year} &bull; ${escapeXML(movie.director)}</p>
                            </div>
                            <span class="inline-block text-[10px] font-medium text-fuchsia-300 bg-fuchsia-500/10 border border-fuchsia-500/20 px-2 py-0.5 rounded-md truncate">${escapeXML(emotion.badge)}</span>
                        </div>
                    </button>
                </div>`;
            })
            .join("");
    }

    promptSearchForm?.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = promptInput?.value || "";
        activePromptMatches = searchMoviesByPrompt(MOVIES, q);
        promptMatchCursor = 0;
        if (activePromptMatches.length > 0) {
            const top = activePromptMatches[0];
            renderMovieRecommendation(top.idx, {
                reasons: top.reasons,
                rank: 1,
                total: Math.min(activePromptMatches.length, 15)
            });
        } else {
            renderMovieRecommendation(getNextRandomMovieIndex());
        }
    });

    nextPromptMatchBtn?.addEventListener("click", () => {
        if (!activePromptMatches.length) return;
        const maxPool = Math.min(activePromptMatches.length, 15);
        promptMatchCursor = (promptMatchCursor + 1) % maxPool;
        const match = activePromptMatches[promptMatchCursor];
        renderMovieRecommendation(match.idx, {
            reasons: match.reasons,
            rank: promptMatchCursor + 1,
            total: maxPool
        });
    });

    recommendBtn?.addEventListener("click", () => {
        activePromptMatches = [];
        renderMovieRecommendation(getNextRandomMovieIndex());
    });

    genreFilterBar?.addEventListener("click", (e) => {
        const pill = e.target.closest(".filter-pill");
        if (!pill) return;
        activeFilter = pill.dataset.filter;
        renderMovieRecommendation(getNextRandomMovieIndex());
    });

    titleTrigger?.addEventListener("click", () => setDetailsDrawerState(!isDrawerOpen));
    viewToggleBtn?.addEventListener("click", () => {
        isGalleryView = !isGalleryView;
        recommenderView.classList.toggle("hidden", isGalleryView);
        galleryView.classList.toggle("hidden", !isGalleryView);
        viewToggleLabel.textContent = isGalleryView ? "Back to Recommender" : "Browse All Artwork";
        if (isGalleryView) renderMovieGallery();
    });

    gallerySearchInput?.addEventListener("input", renderMovieGallery);
    galleryGenreSelect?.addEventListener("change", renderMovieGallery);
    galleryGrid?.addEventListener("click", (e) => {
        const bm = e.target.closest(".gallery-bookmark-btn");
        if (bm) {
            toggleBookmark(bm.dataset.bookmarkId);
            return;
        }
        const card = e.target.closest(".gallery-card");
        if (!card) return;
        isGalleryView = false;
        recommenderView.classList.remove("hidden");
        galleryView.classList.add("hidden");
        viewToggleLabel.textContent = "Browse All Artwork";
        renderMovieRecommendation(Number(card.dataset.movieIndex));
        setDetailsDrawerState(true);
    });

    persistWatchlist();

    return {
        getAiConfig: () => aiConfig,
        setAiConfig: (nextConfig) => {
            aiConfig = nextConfig;
            saveAiConfig(aiConfig);
        },
        askRagConcierge: (query, history = []) =>
            queryRagConcierge(MOVIES, query, history, aiConfig)
    };
}