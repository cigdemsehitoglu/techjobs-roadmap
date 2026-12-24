import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { buildBundle, serializeBundle } from "../scripts/lib/bundle.ts";
import { findRole, loadEvidence } from "../scripts/lib/content.ts";
import { evidenceFromBundle, installBundle, pickEvidence, refreshBundle } from "../scripts/lib/refresh.ts";
import { SCHEMA_VERSION, type Bundle, type RoadmapEvidence, type RoadmapFile } from "../scripts/lib/types.ts";

const ROADMAP: RoadmapFile = { slug: "x", sections: [{ id: "s", title: { vi: "s", en: "s" }, topics: [{ topic: "go", skills: ["go"] }] }] };

function evidence(date: string, jobs: number, over: { open?: number; mentions?: number; quotes?: number } = {}): RoadmapEvidence {
  return {
    schema_version: SCHEMA_VERSION,
    snapshot_date: date,
    jobs,
    open_jobs: over.open ?? jobs,
    topics: { go: { skills: ["go"], tier: "core", demand: { jobs_any: over.mentions ?? jobs }, citations: Array(over.quotes ?? 5).fill({}) } },
  } as unknown as RoadmapEvidence;
}

function bundle(overrides: Partial<Bundle> = {}): Bundle {
  return { schema_version: SCHEMA_VERSION, snapshot_date: "2026-12-01", families: [], roadmaps: [], topics: {}, taxonomy: {}, ...overrides };
}

function target(current?: string): { dir: string; path: string } {
  const dir = mkdtempSync(join(tmpdir(), "refresh-"));
  const path = join(dir, "roadmaps.json");
  if (current !== undefined) writeFileSync(path, current);
  return { dir, path };
}

describe("pickEvidence", () => {
  const pick = (now: [string, RoadmapEvidence][], last: [string, RoadmapEvidence][], roadmap = ROADMAP) =>
    pickEvidence(new Map(now), new Map(last), { roadmapFor: () => roadmap });
  const steady = (date: string): [string, RoadmapEvidence][] => ["a", "b"].map((slug) => [slug, evidence(date, 100)]);

  it("keeps the last numbers only for the role that suddenly lost its jobs", () => {
    const { evidence: picked, kept } = pick(
      [...steady("2026-12-20"), ["dba", evidence("2026-12-20", 40)]],
      [...steady("2026-12-19"), ["dba", evidence("2026-12-19", 100)]],
    );
    assert.equal(picked.get("a")?.snapshot_date, "2026-12-20");
    assert.equal(picked.get("dba")?.jobs, 100);
    assert.deepEqual([...kept.keys()], ["dba"]);
  });

  it("sees a fault that leaves the 90-day job count alone", () => {
    for (const fault of [{ open: 2 }, { mentions: 0 }, { quotes: 1 }]) {
      const { kept } = pick(
        [...steady("2026-12-20"), ["dba", evidence("2026-12-20", 100, fault)]],
        [...steady("2026-12-19"), ["dba", evidence("2026-12-19", 100)]],
      );
      assert.deepEqual([...kept.keys()], ["dba"], JSON.stringify(fault));
    }
  });

  it("lets a handful of open jobs come and go", () => {
    const small = (date: string, open: number): [string, RoadmapEvidence][] => [["fde", evidence(date, 137, { open })]];
    assert.equal(pick([...steady("2026-12-20"), ...small("2026-12-20", 3)], [...steady("2026-12-19"), ...small("2026-12-19", 7)]).kept.size, 0);
  });

  it("takes fresh numbers when no topic had a quote before either", () => {
    const quiet = (date: string): [string, RoadmapEvidence][] => [["a", evidence(date, 100, { quotes: 0 })]];
    assert.equal(pick(quiet("2026-12-20"), quiet("2026-12-19")).kept.size, 0);
  });

  it("believes a drop that lasts", () => {
    const { evidence: picked } = pick(
      [...steady("2026-12-20"), ["dba", evidence("2026-12-20", 40)]],
      [...steady("2026-12-19"), ["dba", evidence("2026-12-10", 100)]],
    );
    assert.equal(picked.get("dba")?.jobs, 40);
  });

  it("does not keep numbers counted for other skills", () => {
    const edited: RoadmapFile = { ...ROADMAP, sections: [{ ...ROADMAP.sections[0], topics: [{ topic: "go", skills: ["go", "gin"] }] }] };
    const { evidence: picked } = pick(
      [...steady("2026-12-20"), ["dba", evidence("2026-12-20", 40)]],
      [...steady("2026-12-19"), ["dba", evidence("2026-12-19", 100)]],
      edited,
    );
    assert.equal(picked.get("dba")?.jobs, 40);
  });

  it("fails when most roles lost their jobs", () => {
    assert.throws(
      () => pick(["a", "b", "c"].map((s, i) => [s, evidence("2026-12-20", i ? 0 : 100)]), ["a", "b", "c"].map((s) => [s, evidence("2026-12-19", 100)])),
      /2 of 3 roadmaps/,
    );
  });

  it("still fails months later, and takes the drop when told to", () => {
    const now = new Map(["a", "b"].map((s) => [s, evidence("2026-12-20", 40)]));
    const last = new Map(["a", "b"].map((s) => [s, evidence("2026-07-20", 100)]));
    assert.throws(() => pickEvidence(now, last, { roadmapFor: () => ROADMAP }), /REFRESH_ACCEPT_DROP/);
    assert.deepEqual(pickEvidence(now, last, { roadmapFor: () => ROADMAP, acceptDrop: true }).evidence, now);
  });
});

describe("refreshBundle", () => {
  const SLUG = "backend";
  const DATE = "2026-12-20";
  /** `count` open backend jobs, `withGo` of them asking for Go. */
  const jobsDb = (count: number, withGo: number): DatabaseSync => {
    const db = new DatabaseSync(":memory:");
    db.exec(`CREATE TABLE companies (slug TEXT, name TEXT);
      CREATE TABLE jobs (id INTEGER PRIMARY KEY, company_slug TEXT, external_id TEXT, title TEXT, apply_url TEXT, description TEXT,
        posted_at TEXT, first_seen_at TEXT, last_seen_at TEXT, closed_at TEXT, missing_since TEXT);
      CREATE TABLE job_profiles (job_id INTEGER, role_bucket TEXT, seniority TEXT, geo_city TEXT, skills_must_have TEXT,
        skills_nice_to_have TEXT, insufficient_jd TEXT);`);
    const bucket = findRole(SLUG).role_buckets[0];
    for (let i = 1; i <= count; i++) {
      db.prepare("INSERT INTO jobs VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL)").run(
        i, `co-${i}`, `e${i}`, `Job ${i}`, `https://co-${i}.example/jobs/${i}`, "<li>Strong Golang experience</li>", DATE, DATE, DATE,
      );
      db.prepare("INSERT INTO job_profiles VALUES (?, ?, 'mid', NULL, ?, '[]', '0')").run(i, bucket, i <= withGo ? '["go"]' : "[]");
    }
    return db;
  };
  const goTier = (b: Bundle) => b.roadmaps.find((r) => r.slug === SLUG)?.sections.flatMap((s) => s.topics).find((t) => t.id === "go")?.tier;
  const refresh = (db: DatabaseSync, installed: Bundle | null) => refreshBundle(db, installed, { acceptDrop: true }).bundle;

  it("holds the installed tier near a threshold, not the committed one", () => {
    const core = refresh(jobsDb(200, 60), null);
    assert.equal(goTier(core), "core");
    const recommended = refresh(jobsDb(200, 40), core);
    assert.equal(goTier(recommended), "recommended");
    // 24% is within the buffer of the 25% threshold: each side keeps the level it had.
    assert.equal(goTier(refresh(jobsDb(200, 48), core)), "core");
    assert.equal(goTier(refresh(jobsDb(200, 48), recommended)), "recommended");
  });

  it("keeps an installed roadmap that slips just under the minimum", () => {
    const before = refresh(jobsDb(45, 20), null);
    const listed = (b: Bundle) => b.roadmaps.some((r) => r.slug === SLUG);
    assert.equal(listed(refresh(jobsDb(35, 15), before)), true);
    assert.equal(listed(refresh(jobsDb(35, 15), { ...before, roadmaps: [] })), false);
  });

  it("starts over when the roadmap counted other roles", () => {
    const core = refresh(jobsDb(200, 60), null);
    const other = { ...core, roadmaps: core.roadmaps.map((r) => ({ ...r, role_buckets: ["Other"] })) };
    assert.equal(goTier(refresh(jobsDb(200, 48), other)), "recommended");
  });

  it("refuses a database that lost nearly everything", () => {
    assert.throws(() => refreshBundle(jobsDb(200, 60), null), /is the jobs database complete/);
  });
});

describe("evidenceFromBundle", () => {
  it("gives back the evidence the bundle was built from", () => {
    const built = buildBundle();
    const slug = built.roadmaps[0].slug;
    assert.deepEqual(evidenceFromBundle(built, slug), loadEvidence(slug));
    assert.equal(evidenceFromBundle(built, "no-such-roadmap"), null);
  });
});

describe("buildBundle", () => {
  it("keeps a published roadmap that slips just under the minimum, and does not add a new one", () => {
    const slug = buildBundle().roadmaps[0].slug;
    const slipped = (s: string) => {
      const committed = loadEvidence(s);
      return committed && s === slug ? { ...committed, jobs: 35 } : committed;
    };
    const has = (published: string[]) => buildBundle(slipped, new Set(published)).roadmaps.some((r) => r.slug === slug);
    assert.equal(has([slug]), true);
    assert.equal(has([]), false);
  });
});

describe("installBundle", () => {
  it("writes a missing bundle and leaves no temporary file", () => {
    const t = target();
    assert.equal(installBundle(bundle(), t.path), "updated");
    assert.equal(readFileSync(t.path, "utf8"), serializeBundle(bundle()));
    assert.deepEqual(readdirSync(t.dir), ["roadmaps.json"]);
  });

  it("does not touch an identical bundle", () => {
    const t = target(serializeBundle(bundle()));
    utimesSync(t.path, 1, 1);
    assert.equal(installBundle(bundle(), t.path), "unchanged");
    assert.equal(statSync(t.path).mtimeMs, 1000);
  });

  it("refuses a schema the site does not read", () => {
    const live = serializeBundle(bundle());
    const t = target(live);
    assert.throws(() => installBundle(bundle({ schema_version: SCHEMA_VERSION + 1 }), t.path), /deploy job-hub first/);
    assert.equal(readFileSync(t.path, "utf8"), live);
  });

  it("replaces a corrupt file", () => {
    const t = target("{");
    assert.equal(installBundle(bundle(), t.path), "updated");
  });
});
