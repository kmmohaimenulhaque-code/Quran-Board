const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'b',
  'i',
  'em',
  'strong',
  'blockquote',
  'ul',
  'ol',
  'li',
  'sup',
  'sub',
  'h1',
  'h2',
  'h3',
  'h4',
  'span',
  'div'
]);

const VOID_TAGS = new Set(['br']);

/**
 * Strips conservative trailing stray HTML tag letters left by upstream source typos
 * (e.g. Ibn Kathir 2:54 ending in `...were also forgiven." p`).
 * Only matches a lone `p` or `br` preceded by closing punctuation/quote + whitespace
 * at the very end of the string or right before `</p>` / `</div>`.
 */
export function cleanTrailingStrayTags(text: string): string {
  if (!text || typeof text !== 'string') return '';
  return text.replace(/([”"'’.)?!۔।])\s+(?:p|br)\s*(?=$|<\/(?:p|div)>)/gi, '$1');
}

/**
 * Strict allowlist HTML sanitizer for external Tafsir payloads.
 * Pure JS/TS so it runs identically in Vercel Serverless, Node tests, and client fallback.
 */
export function sanitizeTafsirHtml(rawHtml: string): string {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  // Remove dangerous block elements and their inner contents entirely.
  let cleaned = rawHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<\s*(script|style|iframe|object|embed|svg|math|noscript)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');

  // Rewrite or strip all remaining HTML tags against our strict allowlist.
  cleaned = cleaned.replace(/<\s*(\/?)\s*([a-zA-Z0-9-]+)(?:\s[^>]*)?>/g, (_match, slash, tagNameRaw) => {
    const tag = String(tagNameRaw).toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (slash === '/') {
      return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }
    return VOID_TAGS.has(tag) ? '<br>' : `<${tag}>`;
  });

  // Clean up redundant whitespace/breaks and conservative trailing stray tag typos.
  cleaned = cleaned
    .replace(/(?:<br>\s*){3,}/gi, '<br><br>')
    .replace(/\u00a0/g, ' ')
    .trim();

  return cleanTrailingStrayTags(cleaned).trim();
}

export function htmlToPlainText(html: string): string {
  return html
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(p|div|li|blockquote|h[1-4])\s*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Generates a clean sentence-boundary preview (~maxChars) from sanitized HTML.
 */
export function buildTafsirPreview(sanitizedHtml: string, maxChars = 420): {
  previewText: string;
  isTruncated: boolean;
} {
  const plain = htmlToPlainText(sanitizedHtml);
  if (plain.length <= maxChars) {
    return { previewText: plain, isTruncated: false };
  }

  const slice = plain.slice(0, maxChars);
  // Look for natural sentence boundary in English/Arabic/Bengali/Urdu.
  const boundaryIdx = Math.max(
    slice.lastIndexOf('. '),
    slice.lastIndexOf('۔ '),
    slice.lastIndexOf('। '),
    slice.lastIndexOf('! '),
    slice.lastIndexOf('? '),
    slice.lastIndexOf('\n')
  );

  if (boundaryIdx >= Math.floor(maxChars * 0.45)) {
    return { previewText: slice.slice(0, boundaryIdx + 1).trim(), isTruncated: true };
  }

  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxChars * 0.6) ? slice.slice(0, lastSpace) : slice;
  return { previewText: `${cut.trim()}…`, isTruncated: true };
}
