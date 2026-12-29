// Draws a roadmap as an SVG with each skill's share of job ads, for the README and for sharing.
//   node scripts/diagram.ts --role backend            writes docs/images/backend.svg
//   node scripts/diagram.ts --role backend --locale vi --out <file>

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { requireString, parseArgs } from "./lib/args.ts";
import { findRole, loadEvidence, loadRoadmap, loadTopic } from "./lib/content.ts";
import type { Locale } from "./lib/types.ts";

const WIDTH = 1200;
const LEFT = 250;
const PER_ROW = 5;
const CHIP_W = 176;
const CHIP_H = 44;
const GAP = 10;
const ROW = CHIP_H + 18;
const TOP = 108;
const FONT = "font-family=\"-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif\"";

const TEXT = {
  en: {
    read: (jobs: number, companies: number, where: string) => `${jobs} job ads read at ${companies} companies${where}. The number is the share of ads that mention the skill.`,
    vietnam: " in Vietnam",
    more: (n: number) => `Top ${PER_ROW} skills per group; ${n} more on techjobs.vn/roadmaps`,
  },
  vi: {
    read: (jobs: number, companies: number, where: string) => `Đọc từ ${jobs} tin tuyển dụng của ${companies} công ty${where}. Con số là tỉ lệ tin có nhắc tới kỹ năng.`,
    vietnam: " tại Việt Nam",
    more: (n: number) => `${PER_ROW} kỹ năng nhiều nhất mỗi nhóm; còn ${n} kỹ năng nữa ở techjobs.vn/roadmaps`,
  },
};

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** Titles are written for a page: a chip has room for the part before the first bracket or "and". */
const short = (title: string, max: number) => {
  const head = title.replace(/\s*\(.*\)$/, "");
  const cut = head.length > max ? head.split(/ and | và |, /)[0] : head;
  return cut.length > max ? `${cut.slice(0, max - 1).trimEnd()}…` : cut;
};

export function roadmapSvg(slug: string, locale: Locale): string {
  const role = findRole(slug);
  const evidence = loadEvidence(slug);
  if (!evidence) throw new Error(`${slug}: no evidence/${slug}.json`);
  const text = TEXT[locale];
  const summary = text.read(evidence.jobs, evidence.companies, evidence.abroad ? "" : text.vietnam);
  let hidden = 0;
  const rows = loadRoadmap(slug).sections.map((section) => {
    const topics = section.topics
      .map((ref) => ({ title: loadTopic(ref.topic, locale)?.title ?? ref.topic, share: evidence.topics[ref.topic].demand.jobs_any / evidence.jobs }))
      .sort((a, b) => b.share - a.share);
    hidden += Math.max(0, topics.length - PER_ROW);
    return { title: section.title[locale], topics: topics.slice(0, PER_ROW) };
  });
  const height = TOP + rows.length * ROW + 36;
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" role="img" aria-label="${xml(role.title[locale])}: ${xml(summary)}" ${FONT}>`,
    `<rect x=".5" y=".5" width="${WIDTH - 1}" height="${height - 1}" rx="16" fill="#fff" stroke="#e2e8f0"/>`,
    `<text x="32" y="50" font-size="28" font-weight="700" fill="#0f172a">${xml(role.title[locale])}</text>`,
    `<text x="32" y="78" font-size="15" fill="#475569">${xml(summary)}</text>`,
    `<line x1="${LEFT - 22}" y1="${TOP + CHIP_H / 2}" x2="${LEFT - 22}" y2="${TOP + (rows.length - 1) * ROW + CHIP_H / 2}" stroke="#c7d2fe" stroke-width="3"/>`,
  ];
  rows.forEach((row, i) => {
    const y = TOP + i * ROW;
    const mid = y + CHIP_H / 2;
    out.push(`<circle cx="${LEFT - 22}" cy="${mid}" r="7" fill="#4f46e5"/>`);
    out.push(`<text x="${LEFT - 42}" y="${mid + 5}" text-anchor="end" font-size="14" font-weight="600" fill="#0f172a">${xml(short(row.title, 26))}</text>`);
    row.topics.forEach((topic, j) => {
      const x = LEFT + j * (CHIP_W + GAP);
      const pct = Math.round(topic.share * 100);
      out.push(`<rect x="${x}" y="${y}" width="${CHIP_W}" height="${CHIP_H}" rx="8" fill="#eef2ff" stroke="#c7d2fe"/>`);
      out.push(`<text x="${x + 12}" y="${y + 23}" font-size="14" fill="#0f172a">${xml(short(topic.title, 15))}</text>`);
      out.push(`<text x="${x + CHIP_W - 10}" y="${y + 23}" text-anchor="end" font-size="14" font-weight="700" fill="#3730a3">${pct}%</text>`);
      out.push(`<rect x="${x + 12}" y="${y + 32}" width="${CHIP_W - 24}" height="4" rx="2" fill="#c7d2fe"/>`);
      out.push(`<rect x="${x + 12}" y="${y + 32}" width="${Math.max(2, Math.round((CHIP_W - 24) * topic.share))}" height="4" rx="2" fill="#4f46e5"/>`);
    });
  });
  if (hidden) out.push(`<text x="${LEFT}" y="${height - 20}" font-size="13" fill="#64748b">${xml(text.more(hidden))} · ${evidence.snapshot_date}</text>`);
  out.push("</svg>");
  return `${out.join("\n")}\n`;
}

if (import.meta.main) {
  const args = parseArgs(process.argv.slice(2));
  const slug = requireString(args, "role", "Use a slug from roles.json, e.g. --role backend");
  const locale: Locale = args.locale === "vi" ? "vi" : "en";
  const file = typeof args.out === "string" ? args.out : join("docs/images", locale === "en" ? `${slug}.svg` : `${slug}.${locale}.svg`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, roadmapSvg(slug, locale));
  console.log(file);
}
