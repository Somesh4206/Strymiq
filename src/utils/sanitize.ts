/**
 * HTML sanitizer for TVMaze summary fields.
 *
 * TVMaze returns summaries as HTML (p, b, i, br…). Strymiq never renders that
 * markup directly — it is stripped into safe plain text with paragraph breaks,
 * and entity references are decoded with a fixed map (no DOM, no eval).
 */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  eacute: "é",
  egrave: "è",
  agrave: "à",
  ccedil: "ç",
  uuml: "ü",
  ouml: "ö",
  auml: "ä",
 szlig: "ß",
  bull: "•",
  trade: "™",
  copy: "©",
  reg: "®",
  deg: "°",
  euro: "€",
  pound: "£",
  laquo: "«",
  raquo: "»",
  middot: "·",
  dagger: "†",
  permil: "‰",
  prime: "′",
  Prime: "″",
};

function decodeEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, code: string) => {
    if (code.startsWith("#x") || code.startsWith("#X")) {
      const num = parseInt(code.slice(2), 16);
      return Number.isFinite(num) ? String.fromCodePoint(num) : match;
    }
    if (code.startsWith("#")) {
      const num = parseInt(code.slice(1), 10);
      return Number.isFinite(num) ? String.fromCodePoint(num) : match;
    }
    const named = NAMED_ENTITIES[code];
    return named ?? match;
  });
}

/**
 * Converts TVMaze HTML summary into safe plain text.
 * <br> and </p> become line breaks; every other tag is removed.
 */
export function sanitizeSummary(html: string | null | undefined): string {
  if (!html) return "";
  const withoutTags = html
    .replace(/\r?\n/g, " ")
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\s*\/\s*p\s*>/gi, "\n\n")
    .replace(/<[^>]*>/g, "");
  return decodeEntities(withoutTags)
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Clamped plain-text excerpt for cards and rails. */
export function excerpt(text: string, max = 180): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > max * 0.6 ? lastSpace : max).trim()}…`;
}

/** Escapes user-provided text before it is stored/rendered (defense in depth). */
export function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
