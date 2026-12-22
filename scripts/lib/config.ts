// Thresholds for tiers and citations. techjobs.vn reads the tier from the bundle, so these live here only.

/** core: listed as a requirement in at least this share of the role's jobs. */
export const CORE_MUST_SHARE = 0.25;
/** recommended: a requirement in at least this share… */
export const RECOMMENDED_MUST_SHARE = 0.08;
/** …or a requirement or a plus in at least this share. */
export const RECOMMENDED_ANY_SHARE = 0.15;

/**
 * Demand counts every job open at some point in this many days, closed ones included. Counting only
 * the jobs open today makes tiers jump whenever one employer posts or closes a batch.
 */
export const DEMAND_WINDOW_DAYS = 90;

/**
 * The crawler sees every open job several times a day. A job not seen for this many days is gone,
 * even when nothing recorded that it closed.
 */
export const STALE_AFTER_DAYS = 3;

/** A topic keeps its last tier until its share crosses a threshold by this much. */
export const TIER_BUFFER = 0.03;
/** The 8% threshold is too low for the full buffer. */
export const TIER_BUFFER_RECOMMENDED_MUST = 0.018;

/** Stored per topic: more than the 6 readers show, so there are spares once some jobs close. */
export const MAX_CITATIONS = 10;
/** A company is cited at most this many times per topic, so evidence is not one employer's wording. */
export const MAX_CITATIONS_PER_COMPANY = 1;

/** A role with fewer jobs in the window is left out of the bundle until it has more. */
export const MIN_PUBLISH_JOBS = 40;

/** Below any of these the sample is "small": readers show the shares with a note and no tier. */
export const MIN_SAMPLE_JOBS = 100;
export const MIN_SAMPLE_COMPANIES = 30;
/** Above this share of the jobs, one employer's wording drives the numbers. */
export const MAX_EMPLOYER_SHARE = 0.15;

/**
 * Job boards. Their jobs count as demand, but are not quoted or linked: evidence points to the
 * employer's own posting.
 */
export const JOB_BOARD_HOSTS: readonly string[] = [
  "linkedin.com",
  "itviec.com",
  "vietnamworks.com",
  "topcv.vn",
  "topdev.vn",
  "careerviet.vn",
  "careerlink.vn",
  "cake.me",
  "indeed.com",
  "glints.com",
  "ybox.vn",
];
