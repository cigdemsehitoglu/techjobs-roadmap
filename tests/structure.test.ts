import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { RoadmapChoice, RoadmapFile } from "../scripts/lib/types.ts";
import { structureErrors } from "../scripts/lib/validate.ts";

const title = { vi: "x", en: "x" };
const roadmap = (choices: RoadmapChoice[], only: Record<string, string[]> = {}): RoadmapFile => ({
  slug: "r",
  choices,
  sections: [
    { id: "s", title, topics: ["java", "go", "spring", "sql"].map((topic) => ({ topic, skills: [topic], only_with: only[topic] })) },
  ],
});

describe("structureErrors", () => {
  it("accepts a valid choice and dependency", () => {
    assert.deepEqual(structureErrors(roadmap([{ id: "language", title, topics: ["java", "go"], primary: true }], { spring: ["java"] })), []);
  });
  it("rejects unknown topics, single-topic choices, overlaps and duplicate ids", () => {
    const errors = structureErrors(
      roadmap([{ id: "a", title, topics: ["java", "rust"] }, { id: "a", title, topics: ["java"] }]),
    ).join("\n");
    for (const part of ['unknown topic "rust"', "at least 2", 'in choices "a"', 'duplicate choice "a"']) assert.ok(errors.includes(part), part);
  });
  it("rejects only_with chains, loops and unknown topics", () => {
    assert.equal(structureErrors(roadmap([], { spring: ["java"], java: ["sql"] })).length, 1);
    assert.equal(structureErrors(roadmap([], { java: ["go"], go: ["java"] })).length, 2);
    assert.equal(structureErrors(roadmap([], { java: ["java"] })).length, 1);
    assert.equal(structureErrors(roadmap([], { java: ["nope"] })).length, 1);
  });
});
