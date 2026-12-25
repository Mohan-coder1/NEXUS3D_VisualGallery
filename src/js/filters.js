/**
 * Pure filtering, searching, sorting, and category count calculations.
 */

export const CATEGORY_LIST = [
  'All',
  'Nature',
  'Architecture',
  'Technology',
  'Space',
  'Abstract',
  'Wildlife'
];

/**
 * Normalizes a string for case-insensitive matching.
 * @param {string} value
 * @returns {string}
 */
function normalizeText(value = '') {
  return String(value).trim().toLowerCase();
}

/**
 * Checks whether an item matches the active search query.
 * Searches across image title, category, and creator attribution.
 * @param {object} item
 * @param {string} query
 * @returns {boolean}
 */
export function matchesSearch(item, query) {
  const q = normalizeText(query);
  if (!q) return true;
  return (
    normalizeText(item.title).includes(q) ||
    normalizeText(item.category).includes(q) ||
    normalizeText(item.artist).includes(q)
  );
}

/**
 * Filters gallery items by category, favourites toggle, and search query.
 * @param {Array<object>} items
 * @param {{ category: string, searchQuery: string, favoritesOnly: boolean, favoriteIds: Set<string> }} state
 * @returns {Array<object>}
 */
export function filterItems(items, { category, searchQuery, favoritesOnly, favoriteIds }) {
  return items.filter((item) => {
    if (favoritesOnly && !favoriteIds.has(item.id)) {
      return false;
    }
    if (!favoritesOnly && category !== 'All' && item.category !== category) {
      return false;
    }
    return matchesSearch(item, searchQuery);
  });
}

/**
 * Sorts gallery items deterministically based on selected sort mode.
 * @param {Array<object>} items
 * @param {'newest' | 'az' | 'za'} sortMode
 * @returns {Array<object>}
 */
export function sortItems(items, sortMode = 'newest') {
  const copy = [...items];
  if (sortMode === 'az') {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  if (sortMode === 'za') {
    return copy.sort((a, b) => b.title.localeCompare(a.title));
  }
  // Default: newest first (by ISO date, then deterministic order)
  return copy.sort((a, b) => {
    const diff = new Date(b.date).getTime() - new Date(a.date).getTime();
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
}

/**
 * Computes item counts per category (respecting current search query) plus total favourites.
 * @param {Array<object>} items
 * @param {{ searchQuery: string, favoriteIds: Set<string> }} state
 * @returns {{ byCategory: Record<string, number>, favorites: number }}
 */
export function computeCounts(items, { searchQuery, favoriteIds }) {
  const byCategory = {};
  for (const cat of CATEGORY_LIST) {
    byCategory[cat] = 0;
  }

  let favorites = 0;

  for (const item of items) {
    const matches = matchesSearch(item, searchQuery);
    if (matches) {
      byCategory.All += 1;
      if (byCategory[item.category] !== undefined) {
        byCategory[item.category] += 1;
      }
      if (favoriteIds.has(item.id)) {
        favorites += 1;
      }
    }
  }

  return { byCategory, favorites };
}
