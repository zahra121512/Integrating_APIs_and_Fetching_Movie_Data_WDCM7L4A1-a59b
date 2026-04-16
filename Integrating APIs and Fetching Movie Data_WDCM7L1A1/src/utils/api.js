// ════════════════════════════════════════════════════════════════════════════
// api.js — All external API calls in one place
// ════════════════════════════════════════════════════════════════════════════

import { OMDB_API_KEY } from '../config';

// ─────────────────────────── LESSON 4 START ──────────────────────────────
// Integrating APIs and Fetching Movie Data
// Goal   : Use fetch() to call the OMDb API and get real movie data.
// Output : Movie posters and titles appear in the chat after onboarding.

// omdbSearch — search OMDb for movies matching a title keyword.
// Tries both the original query AND a cleaned version (removes dots/colons)
// so titles like "S.H.I.E.L.D." still find results.
export async function omdbSearch(query) {
  if (!OMDB_API_KEY) { console.warn('[OMDb] No API key — add VITE_OMDB_API_KEY to .env'); return []; }

  const original = query.trim();
  // Clean up punctuation that breaks OMDb search
  const cleaned = original
    .replace(/\.(?=[A-Za-z])/g, '')  // remove dots between letters (S.H.I.E.L.D → SHIELD)
    .replace(/[:.]/g, ' ')           // replace colons/dots with spaces
    .replace(/\s+/g, ' ')            // collapse multiple spaces
    .trim();

  const terms = [...new Set([original, cleaned])]; // deduplicate

  // fetch one search term and return the results array
  const fetchTerm = term =>
    fetch(`https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(term)}&type=movie`)
      .then(r => r.json())
      .then(d => d.Response === 'True' ? d.Search : [])
      .catch(() => []);

  // Run both searches in parallel and merge, deduplicating by imdbID
  const seen = new Set(), merged = [];
  for (const arr of await Promise.all(terms.map(fetchTerm)))
    for (const m of arr)
      if (!seen.has(m.imdbID)) { seen.add(m.imdbID); merged.push(m); }
  return merged;
}

// omdbDetails — fetch full details for one movie using its IMDb ID.
// Returns: Title, Plot, Cast, Director, Ratings, Runtime, Language, Poster, etc.
export async function omdbDetails(imdbID) {
  if (!OMDB_API_KEY || !imdbID) return null;
  try {
    const d = await fetch(
      `https://www.omdbapi.com/?apikey=${OMDB_API_KEY}&i=${imdbID}&plot=full`
    ).then(r => r.json());
    return d.Response === 'True' ? d : null;
  } catch { return null; }
}

// ─────────────────────────── LESSON 4 END ────────────────────────────────
