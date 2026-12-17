import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cityKey, parseJsonArray, seniorityBand } from "../scripts/lib/normalize.ts";
import { Taxonomy, parentsClosure } from "../scripts/lib/taxonomy.ts";
import { loadTaxonomy } from "../scripts/lib/content.ts";

describe("seniorityBand", () => {
  const cases: [string | null, string][] = [
    ["senior", "senior"],
    ["Mid-Senior", "mid"],
    ["junior/senior", "junior"],
    ["mid-to-principal", "mid"],
    ["intern", "intern_fresher"],
    ["fresher", "intern_fresher"],
    ["staff", "lead_plus"],
    ["head", "lead_plus"],
    ["unknown", "unknown"],
    [null, "unknown"],
  ];
  for (const [raw, band] of cases) it(`${raw} → ${band}`, () => assert.equal(seniorityBand(raw), band));
});

describe("cityKey and parseJsonArray", () => {
  it("merges city spellings", () => {
    assert.equal(cityKey("ha-noi"), "hanoi");
    assert.equal(cityKey("hanoi"), "hanoi");
    assert.equal(cityKey(""), null);
  });
  it("parses JSON arrays defensively", () => {
    assert.deepEqual(parseJsonArray('["a",1,"b",""]'), ["a", "b"]);
    assert.deepEqual(parseJsonArray("not json"), []);
    assert.deepEqual(parseJsonArray('{"a":1}'), []);
  });
});

describe("Taxonomy", () => {
  const t = new Taxonomy({
    skills: {
      go: { label: "Go", category: "language", same_as: ["golang"], aliases: ["golang"], case_sensitive: true },
      "spring-boot": { label: "Spring Boot", category: "framework", same_as: ["spring"], parents: ["java"] },
      java: { label: "Java", category: "language" },
    },
  });
  it("maps synonyms to the canonical slug", () => {
    assert.equal(t.canonical("golang"), "go");
    assert.equal(t.canonical("unknown-thing"), "unknown-thing");
    assert.deepEqual(t.profileSlugs("go"), ["go", "golang"]);
  });
  it("does not search lower-case slugs for case-sensitive skills", () => {
    assert.deepEqual(t.textTerms("go"), ["Go", "golang"]);
  });
  it("searches slugs as words for other skills", () => {
    assert.ok(t.textTerms("spring-boot").includes("spring boot"));
  });
  it("follows parents", () => {
    assert.deepEqual([...parentsClosure(t, ["spring-boot"])].sort(), ["java", "spring-boot"]);
  });
  it("rejects a slug claimed by two skills", () => {
    assert.throws(
      () => new Taxonomy({ skills: { a: { label: "A", category: "x", same_as: ["z"] }, b: { label: "B", category: "x", same_as: ["z"] } } }),
      /belongs to both/,
    );
  });
  it("loads the repository taxonomy without conflicts, and every parent exists", () => {
    const repo = loadTaxonomy();
    for (const [slug, skill] of Object.entries(repo.skills)) {
      for (const parent of skill.parents ?? []) assert.ok(repo.has(parent), `${slug} → ${parent}`);
    }
  });
});
