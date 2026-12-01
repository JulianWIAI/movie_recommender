/**
 * CineVault Procedural SVG Poster & Emotional Resonance Engine
 * Generates deterministic, zero-dependency vector poster art and
 * affective viewing profiles from each film's metadata.
 */

/**
 * Computes a deterministic 32-bit FNV-1a hash from a string seed.
 * @param {string} str
 * @returns {number} Unsigned 32-bit integer
 */
export function hashMovieSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/**
 * Creates a deterministic Mulberry32 pseudo-random number generator.
 * @param {number} seed
 * @returns {function(): number} Float in [0, 1)
 */
export function seededRandom(seed) {
    let s = seed >>> 0;
    return function () {
        s = (s + 0x6D2B79F5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Escapes XML-reserved characters for safe inline SVG text rendering.
 * @param {string} str
 * @returns {string}
 */
export function escapeXML(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

/**
 * Wraps long movie titles cleanly across up to 3 lines for poster typography.
 * @param {string} title
 * @param {number} maxCharsPerLine
 * @returns {string[]}
 */
export function wrapPosterTitle(title, maxCharsPerLine = 18) {
    const words = title.split(/\s+/);
    const lines = [];
    let current = "";

    for (const word of words) {
        if ((current + " " + word).trim().length <= maxCharsPerLine) {
            current = (current + " " + word).trim();
        } else {
            if (current) lines.push(current);
            current = word.length > maxCharsPerLine ? word.slice(0, maxCharsPerLine - 1) + "…" : word;
        }
        if (lines.length === 3) break;
    }
    if (current && lines.length < 3) {
        lines.push(current);
    }
    return lines;
}

/**
 * Derives an emotional resonance badge and afterglow summary for a movie.
 * @param {Object} movie
 * @returns {{ badge: string, description: string }}
 */
export function getMovieEmotionalProfile(movie) {
    const seed = hashMovieSeed(`${movie.title}|${movie.director}|${movie.year}`);
    const g = movie.genres;

    const romanceProfiles = [
        { badge: "💗 Tender Longing", description: "Leaves you with an ache of bittersweet nostalgia and a heightened sensitivity to fleeting glances and unspoken words." },
        { badge: "✨ Warm Euphoria", description: "Wraps you in buoyant optimism, romantic wonder, and an irresistible urge to believe in serendipity." },
        { badge: "🥀 Poignant Catharsis", description: "Stirs deep emotional vulnerability—bringing a quiet lump to your throat followed by a profound appreciation for human connection." },
        { badge: "🌅 Soulful Afterglow", description: "Lingers like golden-hour sunlight, evoking calm reflection on timing, devotion, and the choices that shape a life." }
    ];

    const psychProfiles = [
        { badge: "🌀 Lingering Unease", description: "Keeps your mind racing long after the credits roll, questioning every motive, memory, and shadow in the room." },
        { badge: "⚡ Electric Tension", description: "Locks you into heightened vigilance and breathless suspense, leaving an adrenaline-charged pulse in its wake." },
        { badge: "🪞 Introspective Vertigo", description: "Holds up an unsettling mirror to identity and obsession, provoking deep late-night contemplation." },
        { badge: "🧩 Cerebral Fascination", description: "Stimulates sharp analytical curiosity as puzzle pieces click together in unexpected, haunting alignment." }
    ];

    const scifiProfiles = [
        { badge: "🌌 Cosmic Awe", description: "Expands your sense of scale and possibility, leaving you humbled by time, memory, and the vastness of the universe." },
        { badge: "🔮 Surreal Wonder", description: "Places you in a lucid, dreamlike trance where imagination and philosophy blur effortlessly." }
    ];

    const dramaProfiles = [
        { badge: "🔥 Fierce Resolve", description: "Ignites moral clarity and emotional resilience, leaving you energized by human grit and transformation." },
        { badge: "🎭 Deep Empathy", description: "Immerses you fully in another life's triumphs and fractures, fostering quiet compassion." }
    ];

    if (g.includes("Romance") && g.includes("Psychological")) {
        return seed % 2 === 0 ? romanceProfiles[seed % romanceProfiles.length] : psychProfiles[seed % psychProfiles.length];
    }
    if (g.includes("Romance")) return romanceProfiles[seed % romanceProfiles.length];
    if (g.includes("Psychological")) return psychProfiles[seed % psychProfiles.length];
    if (g.includes("Sci-Fi") || g.includes("Fantasy")) return scifiProfiles[seed % scifiProfiles.length];
    return dramaProfiles[seed % dramaProfiles.length];
}

/**
 * Generates a complete, self-contained SVG cinema poster string for a movie.
 * @param {Object} movie
 * @returns {string} HTML/SVG markup
 */
export function generatePosterSVG(movie) {
    const seed = hashMovieSeed(`${movie.title}|${movie.year}|${movie.director}|${movie.genres.join(",")}`);
    const rand = seededRandom(seed);

    let baseHue = seed % 360;
    if (movie.genres.includes("Romance")) {
        baseHue = (325 + (seed % 55)) % 360;
    } else if (movie.genres.includes("Psychological")) {
        baseHue = (210 + (seed % 85)) % 360;
    } else if (movie.genres.includes("Sci-Fi") || movie.genres.includes("Fantasy")) {
        baseHue = (175 + (seed % 65)) % 360;
    }

    const compHue = (baseHue + 135 + (seed % 60)) % 360;
    const bg1 = `hsl(${baseHue}, 52%, 8%)`;
    const bg2 = `hsl(${(baseHue + 22) % 360}, 58%, 20%)`;
    const accent = `hsl(${baseHue}, 88%, 82%)`;
    const secondary = `hsl(${compHue}, 85%, 64%)`;
    const glowColor = `hsl(${compHue}, 90%, 56%)`;

    let particlesSVG = "";
    const particleCount = 14 + (seed % 14);
    for (let i = 0; i < particleCount; i++) {
        const px = Math.floor(24 + rand() * 252);
        const py = Math.floor(54 + rand() * 212);
        const pr = (0.7 + rand() * 2.1).toFixed(1);
        const op = (0.2 + rand() * 0.65).toFixed(2);
        const fill = i % 3 === 0 ? secondary : "#ffffff";
        particlesSVG += `<circle cx="${px}" cy="${py}" r="${pr}" fill="${fill}" opacity="${op}"/>`;
    }

    const titleLines = wrapPosterTitle(movie.title, 18);
    const titleStartY = titleLines.length === 1 ? 326 : titleLines.length === 2 ? 314 : 304;
    const fontSize = titleLines.some((l) => l.length > 15) ? 18 : 21;
    const titleSVG = titleLines
        .map(
            (line, idx) =>
                `<text x="150" y="${titleStartY + idx * 24}" text-anchor="middle" fill="#ffffff" font-family="Playfair Display, Georgia, serif" font-size="${fontSize}" font-weight="700" letter-spacing="1.2">${escapeXML(line.toUpperCase())}</text>`
        )
        .join("");

    const cx = 150 + Math.floor((rand() - 0.5) * 18);
    const cy = 164 + Math.floor((rand() - 0.5) * 14);
    const rot = Math.floor(rand() * 360);
    const artStyle = seed % 6;

    const motifs = [
        `<circle cx="${cx}" cy="${cy}" r="66" fill="none" stroke="${secondary}" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.55"/><ellipse cx="${cx}" cy="${cy}" rx="94" ry="24" transform="rotate(${(rot % 50) - 25} ${cx} ${cy})" fill="none" stroke="${accent}" stroke-width="2.5" opacity="0.85"/><circle cx="${cx}" cy="${cy}" r="42" fill="${bg1}" stroke="${accent}" stroke-width="1.8"/>`,
        `<circle cx="${cx - 24}" cy="${cy}" r="48" fill="${glowColor}" fill-opacity="0.2" stroke="${accent}" stroke-width="2"/><circle cx="${cx + 24}" cy="${cy}" r="48" fill="${secondary}" fill-opacity="0.2" stroke="${secondary}" stroke-width="2"/>`,
        `<rect x="92" y="106" width="116" height="116" rx="58" fill="none" stroke="${accent}" stroke-width="2" opacity="0.8"/><rect x="108" y="122" width="84" height="84" rx="42" fill="none" stroke="${secondary}" stroke-width="2" stroke-dasharray="18 8"/><circle cx="150" cy="164" r="10" fill="${secondary}"/>`,
        `<polygon points="150,96 212,216 88,216" fill="${glowColor}" fill-opacity="0.18" stroke="${accent}" stroke-width="2.4"/><line x1="48" y1="154" x2="122" y2="154" stroke="#ffffff" stroke-width="2" opacity="0.8"/>`,
        `<path d="M62 164 Q150 96 238 164 Q150 232 62 164 Z" fill="${glowColor}" fill-opacity="0.18" stroke="${accent}" stroke-width="2.4"/><circle cx="150" cy="164" r="34" fill="none" stroke="${secondary}" stroke-width="2.5"/><circle cx="150" cy="164" r="16" fill="${bg1}" stroke="${accent}" stroke-width="1.5"/>`,
        `<polygon points="150,88 162,152 226,164 162,176 150,240 138,176 74,164 138,152" fill="${glowColor}" fill-opacity="0.32" stroke="${accent}" stroke-width="1.8"/>`
    ];

    const rawTagline = movie.tagline || movie.posterTheme?.tagline || "A CINEMA FEATURE";
    const shortTagline = rawTagline.length > 48 ? rawTagline.slice(0, 45) + "..." : rawTagline;

    return `
        <svg viewBox="0 0 300 450" class="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Unique artwork poster for ${escapeXML(movie.title)}">
            <defs>
                <linearGradient id="bg-${movie.id}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="${bg1}"/>
                    <stop offset="100%" stop-color="${bg2}"/>
                </linearGradient>
                <radialGradient id="glow-${movie.id}" cx="50%" cy="36%" r="48%">
                    <stop offset="0%" stop-color="${glowColor}" stop-opacity="0.38"/>
                    <stop offset="100%" stop-color="${bg1}" stop-opacity="0"/>
                </radialGradient>
            </defs>
            <rect width="300" height="450" fill="url(#bg-${movie.id})"/>
            <rect width="300" height="450" fill="url(#glow-${movie.id})"/>
            <rect x="14" y="14" width="272" height="422" rx="10" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
            <text x="150" y="42" text-anchor="middle" fill="${accent}" font-family="Inter, sans-serif" font-size="8.5" font-weight="600" letter-spacing="2.8">
                A FILM BY ${escapeXML(movie.director.toUpperCase())}
            </text>
            ${particlesSVG}
            ${motifs[artStyle]}
            <line x1="55" y1="278" x2="245" y2="278" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
            ${titleSVG}
            <text x="150" y="396" text-anchor="middle" fill="${accent}" font-family="Inter, sans-serif" font-size="7.5" font-weight="500" letter-spacing="1.4" opacity="0.92">
                ${escapeXML(shortTagline)}
            </text>
            <text x="150" y="420" text-anchor="middle" fill="rgba(255,255,255,0.6)" font-family="Inter, sans-serif" font-size="8" font-weight="600" letter-spacing="2.3">
                ${movie.year} &bull; ${escapeXML(movie.ageRestriction)}
            </text>
        </svg>
        <div class="poster-shine absolute inset-0 pointer-events-none"></div>
    `;
}