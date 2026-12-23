import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, readFileSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { serializeBundle } from "../scripts/lib/bundle.ts";
import { installBundle, pickEvidence } from "../scripts/lib/refresh.ts";
import type { Bundle, RoadmapEvidence } from "../scripts/lib/types.ts";

function evidence(date: string, quote: string | null): RoadmapEvidence {
  return { snapshot_date: date, topics: { go: { citations: [{ quote }] } } } as unknown as RoadmapEvidence;
}

function bundle(overrides: Partial<Bundle> = {}): Bundle {
  return { schema_version: 1, snapshot_date: "2026-12-01", families: [], roadmaps: [], topics: {}, taxonomy: {}, ...overrides };
}

function target(current?: string): { dir: string; path: string } {
  const dir = mkdtempSync(join(tmpdir(), "refresh-"));
  const path = join(dir, "roadmaps.json");
  if (current !== undefined) writeFileSync(path, current);
  return { dir, path };
}

describe("pickEvidence", () => {
  const committed = () => evidence("2026-09-15", "old");

  it("falls back only for the roadmap whose topic lost its quote", () => {
    const fresh = new Map([
      ["backend", evidence("2026-12-20", "new")],
      ["dba", evidence("2026-12-20", null)],
    ]);
    const { evidence: picked, kept } = pickEvidence(fresh, committed);
    assert.equal(picked.get("backend")?.snapshot_date, "2026-12-20");
    assert.equal(picked.get("dba")?.snapshot_date, "2026-09-15");
    assert.deepEqual([...kept], [["dba", ["go"]]]);
  });

  it("fails when most roadmaps have no jobs behind them", () => {
    const fresh = new Map(["a", "b", "c"].map((slug, i) => [slug, evidence("2026-12-20", i ? null : "new")]));
    assert.throws(() => pickEvidence(fresh, committed), /2 of 3 roadmaps/);
  });

  it("fails for a new roadmap without committed evidence to fall back on", () => {
    assert.throws(() => pickEvidence(new Map([["new", evidence("2026-12-20", null)]]), () => null), /no committed evidence/);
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
    assert.throws(() => installBundle(bundle({ schema_version: 2 }), t.path), /site reads schema_version 1/);
    assert.equal(readFileSync(t.path, "utf8"), live);
  });

  it("replaces a corrupt file", () => {
    const t = target("{");
    assert.equal(installBundle(bundle(), t.path), "updated");
  });
});
