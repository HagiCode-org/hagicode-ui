/**
 * How well a palette query matches an entry. Both texts are expected in the normalized form the palette compares in
 * (lower case, no diacritics). A higher score is a better match; `null` is no match.
 *
 * Tiers, best first: the label equals the query, starts with it, has a word that starts with it, contains it; then the
 * extra search text has a word that starts with it or contains it; then every word of the query is found somewhere;
 * last the query's letters appear in order in the label ("gst" finds "General Settings"). Inside the last tier a
 * tighter run of letters scores higher.
 */
export const PALETTE_MATCH_SCORES = {
  exact: 100,
  prefix: 90,
  wordStart: 80,
  label: 70,
  searchWordStart: 50,
  search: 40,
  allWords: 30,
  subsequence: 10,
} as const

/** Characters a word starts after. */
const WORD_BOUNDARY = /[\s\-_./:>·,()[\]]/

function hasWordStartingWith(text: string, needle: string): boolean {
  let from = 0
  for (;;) {
    const index = text.indexOf(needle, from)
    if (index < 0) {
      return false
    }
    if (index === 0 || WORD_BOUNDARY.test(text.charAt(index - 1))) {
      return true
    }
    from = index + 1
  }
}

/** Score in 0..9 for the query's letters in order in the text, higher for a tighter span; null when they are not all there. */
function subsequenceScore(text: string, needle: string): number | null {
  let position = -1
  let first = -1
  for (const char of needle) {
    if (char === ' ') {
      continue
    }
    position = text.indexOf(char, position + 1)
    if (position < 0) {
      return null
    }
    if (first < 0) {
      first = position
    }
  }
  if (first < 0) {
    return null
  }
  const span = position - first + 1
  const letters = needle.replace(/ /g, '').length
  return Math.round((letters / span) * 9)
}

export function scorePaletteMatch(needle: string, label: string, search: string): number | null {
  if (!needle) {
    return 0
  }
  if (label === needle) {
    return PALETTE_MATCH_SCORES.exact
  }
  if (label.startsWith(needle)) {
    return PALETTE_MATCH_SCORES.prefix
  }
  if (hasWordStartingWith(label, needle)) {
    return PALETTE_MATCH_SCORES.wordStart
  }
  if (label.includes(needle)) {
    return PALETTE_MATCH_SCORES.label
  }
  if (hasWordStartingWith(search, needle)) {
    return PALETTE_MATCH_SCORES.searchWordStart
  }
  if (search.includes(needle)) {
    return PALETTE_MATCH_SCORES.search
  }
  const words = needle.split(/\s+/).filter(Boolean)
  if (words.length > 1 && words.every((word) => label.includes(word) || search.includes(word))) {
    return PALETTE_MATCH_SCORES.allWords
  }
  // A one-letter query would match almost everything this way, so the letters-in-order tier needs two.
  if (needle.replace(/ /g, '').length < 2) {
    return null
  }
  const loose = subsequenceScore(label, needle)
  return loose === null ? null : PALETTE_MATCH_SCORES.subsequence + loose
}
