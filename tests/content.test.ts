import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ContentError, parseTopicMarkdown } from "../scripts/lib/content.ts";

describe("parseTopicMarkdown", () => {
  it("reads title, paragraph and resources", () => {
    const t = parseTopicMarkdown(
      "# Kafka\n\nA distributed log.\nUsed for events.\n\nVisit the following resources to learn more:\n\n- [@official@Kafka docs](https://kafka.apache.org/documentation/)\n- [@article@Intro](https://example.org/a)\n",
    );
    assert.equal(t.title, "Kafka");
    assert.equal(t.description, "A distributed log. Used for events.");
    assert.deepEqual(t.resources.map((r) => r.type), ["official", "article"]);
  });
  it("rejects unknown resource types and loose text after the list", () => {
    assert.throws(() => parseTopicMarkdown("# T\n\nText\n\n- [@blog@X](https://x.org)"), ContentError);
    assert.throws(() => parseTopicMarkdown("# T\n\nText\n\n- [@article@X](https://x.org)\n\nMore"), ContentError);
  });
  it("requires a title and a paragraph", () => {
    assert.throws(() => parseTopicMarkdown("Text only"), /missing "# Title"/);
    assert.throws(() => parseTopicMarkdown("# Title"), /missing description/);
  });
});
