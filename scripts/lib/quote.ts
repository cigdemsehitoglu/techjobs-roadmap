// Finds the JD line that asks for a skill, to quote it as evidence.

import { splitSentences } from "./html.ts";

export const MAX_QUOTE = 240;

export interface TermPattern {
  term: string;
  regex: RegExp;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** A whole-word pattern: "go" must not match "google", "c" must not match "c#". */
export function termPattern(term: string, caseSensitive = false): TermPattern {
  const body = escapeRegex(term.trim()).replace(/\s+/g, "[\\s\\-_]+");
  const regex = new RegExp(`(?<![\\p{L}\\p{N}_+#.])${body}(?![\\p{L}\\p{N}_+#]|\\.[\\p{L}\\p{N}])`, caseSensitive ? "u" : "iu");
  return { term, regex };
}

// Words that mark a requirement line, in English and Vietnamese.
const REQUIREMENT_CUES =
  /(experience|experienced|knowledge|proficien|familiar|understanding|hands-on|skill|expert|strong|solid|ability|required|must|plus|preferred|advantage|kinh nghiệm|hiểu biết|thành thạo|nắm vững|nắm chắc|sử dụng|kiến thức|kỹ năng|yêu cầu|ưu tiên|có khả năng|làm việc với|am hiểu)/iu;

// Lines that are boilerplate rather than requirements.
const NOISE = /(equal opportunity|privacy|cookie|benefit|phúc lợi|bảo hiểm|salary|lương|thưởng|apply now|ứng tuyển ngay)/iu;

function clip(sentence: string, at: number, length: number): string {
  if (sentence.length <= MAX_QUOTE) return sentence;
  const half = Math.floor((MAX_QUOTE - length) / 2);
  let start = Math.max(0, at - half);
  let end = Math.min(sentence.length, start + MAX_QUOTE - 2);
  start = Math.max(0, end - (MAX_QUOTE - 2));
  if (start > 0) {
    const space = sentence.indexOf(" ", start);
    if (space !== -1 && space < at) start = space + 1;
  }
  if (end < sentence.length) {
    const space = sentence.lastIndexOf(" ", end);
    if (space > at + length) end = space;
  }
  return `${start > 0 ? "…" : ""}${sentence.slice(start, end).trim()}${end < sentence.length ? "…" : ""}`;
}

/**
 * The best line of the JD that mentions one of the patterns, or null.
 * Prefers lines that read like a requirement and that are long enough to make sense alone.
 */
export function findQuote(lines: string[], patterns: TermPattern[]): string | null {
  let best: { text: string; score: number } | null = null;
  lines.forEach((line, lineIndex) => {
    for (const sentence of splitSentences(line)) {
      if (sentence.length < 8) continue;
      for (const { regex } of patterns) {
        const match = regex.exec(sentence);
        if (!match) continue;
        let score = 0;
        if (REQUIREMENT_CUES.test(sentence)) score += 3;
        if (sentence.length >= 25) score += 2;
        if (sentence.length > MAX_QUOTE) score -= 1;
        if (NOISE.test(sentence)) score -= 4;
        // A fragment cut out of a longer sentence starts in lower case.
        if (/^\p{Ll}/u.test(sentence)) score -= 2;
        // Earlier lines are usually the requirements; keep it a tie-breaker only.
        score -= lineIndex / 1000;
        if (!best || score > best.score) {
          best = { text: clip(sentence, match.index, match[0].length), score };
        }
        break;
      }
    }
  });
  return best ? (best as { text: string }).text : null;
}
