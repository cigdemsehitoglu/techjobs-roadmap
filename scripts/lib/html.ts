// Turns a job description (HTML, sometimes double-escaped) into plain text lines.

const NAMED: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
  laquo: "«",
  raquo: "»",
  bull: "•",
  middot: "·",
  times: "×",
  copy: "©",
  reg: "®",
  trade: "™",
  deg: "°",
  euro: "€",
  zwj: "",
  zwnj: "",
  shy: "",
  ensp: " ",
  emsp: " ",
  thinsp: " ",
  szlig: "ß",
  Dstrok: "Đ",
  dstrok: "đ",
  ETH: "Đ",
  eth: "đ",
};

// Combining marks for &agrave; &Ocirc; &uuml; … (Latin-1 style accented letters).
const MARKS: Record<string, string> = {
  grave: "̀",
  acute: "́",
  circ: "̂",
  tilde: "̃",
  uml: "̈",
  ring: "̊",
  cedil: "̧",
};

function decodeOnce(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#\d+|[A-Za-z][A-Za-z0-9]*);/g, (whole, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return whole;
      if (code === 0xa0) return " ";
      return String.fromCodePoint(code);
    }
    if (body in NAMED) return NAMED[body];
    const accent = /^([A-Za-z])(grave|acute|circ|tilde|uml|ring|cedil)$/.exec(body);
    if (accent) return (accent[1] + MARKS[accent[2]]).normalize("NFC");
    return whole;
  });
}

/** Decodes HTML entities, including text that was escaped twice (&amp;agrave;). */
export function decodeEntities(input: string): string {
  let current = input;
  for (let i = 0; i < 3; i++) {
    const next = decodeOnce(current);
    if (next === current) break;
    current = next;
  }
  return current;
}

const BLOCK_BREAK = /<\s*(br|\/p|\/li|\/div|\/h[1-6]|\/tr|\/ul|\/ol|\/section|\/article|\/blockquote|\/dd|\/dt)\b[^>]*>/gi;
const LIST_ITEM = /<\s*li\b[^>]*>/gi;
const BLOCK_OPEN = /<\s*(p|div|h[1-6]|tr|ul|ol|section|article|blockquote|dd|dt)\b[^>]*>/gi;

/** Plain text lines of a JD, in document order, without empty lines. */
export function htmlToLines(html: string): string[] {
  // Descriptions stored escaped (&lt;p&gt;) become real tags first.
  let text = /&lt;\s*\/?\s*[a-z]/i.test(html) && !/<\s*\/?\s*[a-z]/i.test(html) ? decodeEntities(html) : html;
  text = text
    .replace(/<\s*(script|style)\b[\s\S]*?<\s*\/\s*\1\s*>/gi, " ")
    .replace(BLOCK_BREAK, "\n")
    .replace(LIST_ITEM, "\n• ")
    .replace(BLOCK_OPEN, "\n")
    .replace(/<[^>]*>/g, " ");
  text = decodeEntities(text)
    // Some boards store markdown: drop its backslash escapes (Hands\-on → Hands-on).
    .replace(/\\([!-/:-@[-`{-~])/g, "$1");
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \s]+/g, " ").trim())
    .map((line) => line.replace(/^[•·\-*–—▪◦●]\s*/, "").trim())
    .filter((line) => line.length > 0);
}

/** Splits a long line into sentences so a quote stays short. */
export function splitSentences(line: string): string[] {
  if (line.length <= 240) return [line];
  return line
    // Sentence ends, and bullets glued to the previous sentence ("…programming.- Master in Java").
    // Also sentences glued without a space ("Injection.Good knowledge").
    .split(/(?<=[.!?;])\s+(?=\S)|(?<=[.!?;:])\s*[-•–]\s*(?=\p{Lu})|\s+[-•–]\s+(?=\p{Lu})|(?<=[\p{Ll})][.!?])(?=\p{Lu}\p{Ll})/u)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
