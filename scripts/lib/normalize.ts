// Folds the free-text fields of job_profiles into a few stable values.

import type { SeniorityBand } from "./types.ts";

/** job_profiles.seniority is free text ("mid-senior", "junior/senior", "staff"…). */
export function seniorityBand(raw: string | null | undefined): SeniorityBand {
  const value = (raw ?? "").toLowerCase().trim();
  if (!value || value === "unknown" || value === "null" || value === "n/a") return "unknown";
  // A range ("junior/senior", "mid-to-principal") counts as its lower end: the job is open to it.
  const first = value.split(/[\/,]|\bto\b|\bor\b/)[0].trim();
  if (/intern|fresher|trainee|graduate|entry|thực tập/.test(first)) return "intern_fresher";
  if (/junior|associate/.test(first)) return "junior";
  if (/mid|middle|intermediate/.test(first)) return "mid";
  if (/senior|experienced/.test(first)) return "senior";
  if (/lead|principal|staff|manager|head|director|architect|vp|chief|executive/.test(first)) return "lead_plus";
  return "unknown";
}

const CITY_ALIASES: Record<string, string> = {
  "ha-noi": "hanoi",
  "hn": "hanoi",
  "ho-chi-minh": "ho-chi-minh-city",
  "hcm": "ho-chi-minh-city",
  "hcmc": "ho-chi-minh-city",
  "tp-ho-chi-minh": "ho-chi-minh-city",
  "saigon": "ho-chi-minh-city",
  "danang": "da-nang",
};

/** geo_city slug with duplicates merged (ha-noi → hanoi). */
export function cityKey(raw: string | null | undefined): string | null {
  const value = (raw ?? "").toLowerCase().trim();
  if (!value || value === "unknown") return null;
  return CITY_ALIASES[value] ?? value;
}

/** Parses a JSON array column; anything else becomes []. */
export function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.length > 0) : [];
  } catch {
    return [];
  }
}
