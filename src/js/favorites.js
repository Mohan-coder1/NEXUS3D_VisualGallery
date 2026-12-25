/**
 * Favourites persistence and synchronization module.
 * Uses localStorage with a safe in-memory fallback when storage is unavailable.
 */

const STORAGE_KEY = 'nexus3d_favorites_v1';
let memoryFallback = new Set();

/**
 * Loads saved favourite item IDs from localStorage.
 * @param {Set<string>} validIds - Known gallery item IDs for validation.
 * @returns {Set<string>}
 */
export function loadFavorites(validIds) {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const cleaned = parsed.filter((id) => typeof id === 'string' && (!validIds || validIds.has(id)));
    memoryFallback = new Set(cleaned);
    return new Set(cleaned);
  } catch {
    return new Set(memoryFallback);
  }
}

/**
 * Persists the favourite item IDs set to localStorage.
 * @param {Set<string>} favoriteIds
 */
export function saveFavorites(favoriteIds) {
  const list = Array.from(favoriteIds);
  memoryFallback = new Set(list);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Storage quota or private browsing restriction — keep in-memory copy
  }
}

/**
 * Toggles an artwork's favourite status and saves the updated state.
 * @param {string} id
 * @param {Set<string>} favoriteIds
 * @returns {boolean} New favourite status (true if now favourited).
 */
export function toggleFavorite(id, favoriteIds) {
  let nextState;
  if (favoriteIds.has(id)) {
    favoriteIds.delete(id);
    nextState = false;
  } else {
    favoriteIds.add(id);
    nextState = true;
  }
  saveFavorites(favoriteIds);
  return nextState;
}
