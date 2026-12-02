/**
 * CineVault Tier 2: Retrieval-Augmented Ranking (RAG) AI Concierge
 * Combines local semantic retrieval (Top-12 candidates) with a Bring-Your-Own-Key
 * LLM reranker (Google Gemini or OpenAI) constrained strictly to the local vault.
 */

import { getMovieEmotionalProfile } from "./poster-engine.js";
import { searchMoviesByPrompt } from "./search-engine.js";

const AI_CONFIG_SESSION_KEY = "cinevault_tier2_ai_config_v1";

/**
 * Loads saved BYOK provider/key configuration from sessionStorage.
 * @returns {{ provider: "gemini"|"openai", apiKey: string }}
 */
export function loadAiConfig() {
    try {
        const parsed = JSON.parse(sessionStorage.getItem(AI_CONFIG_SESSION_KEY) || "null");
        if (parsed && typeof parsed.apiKey === "string") {
            return {
                provider: parsed.provider === "openai" ? "openai" : "gemini",
                apiKey: parsed.apiKey
            };
        }
    } catch {
        // Ignore storage errors
    }
    return { provider: "gemini", apiKey: "" };
}

/**
 * Persists BYOK provider/key configuration in sessionStorage.
 * @param {{ provider: "gemini"|"openai", apiKey: string }} config
 */
export function saveAiConfig(config) {
    try {
        if (!config.apiKey) {
            sessionStorage.removeItem(AI_CONFIG_SESSION_KEY);
        } else {
            sessionStorage.setItem(AI_CONFIG_SESSION_KEY, JSON.stringify(config));
        }
    } catch {
        // Ignore storage errors
    }
}

/**
 * Retrieves top-K candidates locally and asks the configured LLM to rank
 * and pitch up to 3 films strictly from the retrieved subset.
 *
 * @param {Array<Object>} movies - Full movie catalog
 * @param {string} userQuery - Combined user intent
 * @param {Array<{ role: string, text: string }>} conversationHistory
 * @param {{ provider: "gemini"|"openai", apiKey: string }} config
 * @returns {Promise<{ reply: string, picks: Array<{ idx: number, pitch: string }>, followUps: string[] }>}
 */
export async function queryRagConcierge(movies, userQuery, conversationHistory, config) {
    if (!config?.apiKey?.trim()) {
        throw new Error("Missing API key for Tier 2 RAG mode");
    }

    // 1. Local Retrieval Step: narrow catalog to Top 12 semantic candidates
    let retrieved = searchMoviesByPrompt(movies, userQuery).slice(0, 12);
    if (retrieved.length < 6) {
        const seen = new Set(retrieved.map((r) => r.idx));
        const step = Math.max(1, Math.floor(movies.length / 12));
        for (let i = 0; i < movies.length && retrieved.length < 12; i += step) {
            if (!seen.has(i)) {
                seen.add(i);
                retrieved.push({ idx: i, movie: movies[i], score: 1, reasons: ["Vault Highlight"] });
            }
        }
    }

    const candidateContext = retrieved.map(({ idx, movie }) => {
        const emotion = getMovieEmotionalProfile(movie);
        return {
            idx,
            id: movie.id,
            title: movie.title,
            year: movie.year,
            runtime: movie.runtime,
            genres: movie.genres,
            director: movie.director,
            emotion: emotion.badge,
            setting: movie.setting,
            plot: movie.plot
        };
    });

    const systemPrompt = [
        "You are the CineVault Concierge, a warm, insightful cinema curator.",
        "Recommend 1 to 3 films STRICTLY from the provided CANDIDATE_MOVIES JSON array.",
        "Never invent movies outside CANDIDATE_MOVIES.",
        "Respond ONLY with valid JSON matching this exact schema:",
        '{"reply":"short conversational intro (max 2 sentences)","picks":[{"idx":0,"pitch":"1-sentence tailored reason why it fits the user prompt"}],"followUps":["short follow-up chip 1","short follow-up chip 2"]}'
    ].join(" ");

    const userPayload = JSON.stringify({
        conversation: conversationHistory.slice(-6),
        latestRequest: userQuery,
        CANDIDATE_MOVIES: candidateContext
    });

    let rawJsonText = "";

    // 2. Augmented Generation Step
    if (config.provider === "openai") {
        const resp = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${config.apiKey.trim()}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                temperature: 0.4,
                response_format: { type: "json_object" },
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPayload }
                ]
            })
        });
        if (!resp.ok) throw new Error(`OpenAI API error (${resp.status})`);
        const data = await resp.json();
        rawJsonText = data.choices?.[0]?.message?.content || "{}";
    } else {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;
        const resp = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                systemInstruction: { parts: [{ text: systemPrompt }] },
                contents: [{ role: "user", parts: [{ text: userPayload }] }],
                generationConfig: {
                    temperature: 0.4,
                    responseMimeType: "application/json"
                }
            })
        });
        if (!resp.ok) throw new Error(`Gemini API error (${resp.status})`);
        const data = await resp.json();
        rawJsonText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    }

    // 3. Verification Step: ensure every returned index belongs to the retrieved vault slice
    const parsed = JSON.parse(rawJsonText);
    const validIdxSet = new Set(candidateContext.map((c) => c.idx));
    const verifiedPicks = (Array.isArray(parsed.picks) ? parsed.picks : [])
        .filter((p) => typeof p.idx === "number" && validIdxSet.has(p.idx))
        .slice(0, 3);

    if (verifiedPicks.length === 0) {
        throw new Error("No valid catalog indices returned by LLM");
    }

    return {
        reply: String(parsed.reply || "Here are the strongest matches from our vault:"),
        picks: verifiedPicks,
        followUps: Array.isArray(parsed.followUps) ? parsed.followUps.slice(0, 3) : []
    };
}