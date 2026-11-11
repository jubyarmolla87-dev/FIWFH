/**
 * Text normalisation shared by the build (card data attributes) and the
 * browser (search input). Keeping one implementation avoids mismatches.
 */
export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFC')
    // Bengali digits ০-৯ -> 0-9 so "২০২৬" and "2026" both match.
    .replace(/[\u09E6-\u09EF]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    // Keep letters, combining marks (essential for Bengali conjuncts), numbers.
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** True when every whitespace-separated token of `query` appears in `haystack`. */
export function matchesAll(haystack: string, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const h = normalize(haystack);
  return q.split(' ').every((token) => h.includes(token));
}
