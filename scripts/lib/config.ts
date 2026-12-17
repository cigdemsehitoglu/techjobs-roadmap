// Thresholds for tiers and citations. techjobs.vn reads the tier from the bundle, so these live here only.

/** core: listed as a requirement in at least this share of the role's jobs. */
export const CORE_MUST_SHARE = 0.25;
/** recommended: a requirement in at least this share… */
export const RECOMMENDED_MUST_SHARE = 0.08;
/** …or a requirement or a plus in at least this share. */
export const RECOMMENDED_ANY_SHARE = 0.15;

export const MAX_CITATIONS = 6;
/** A company is cited at most this many times per topic, so evidence is not one employer's wording. */
export const MAX_CITATIONS_PER_COMPANY = 1;

/** Roadmaps built from fewer jobs show a small-sample note. */
export const SMALL_SAMPLE_JOBS = 40;
