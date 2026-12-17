import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { decodeEntities, htmlToLines, splitSentences } from "../scripts/lib/html.ts";
import { findQuote, termPattern } from "../scripts/lib/quote.ts";

describe("decodeEntities", () => {
  it("decodes Vietnamese accented letters written as Latin-1 entities", () => {
    assert.equal(decodeEntities("M&Ocirc; TẢ C&Ocirc;NG VIỆC"), "MÔ TẢ CÔNG VIỆC");
    assert.equal(decodeEntities("vận h&agrave;nh"), "vận hành");
  });
  it("decodes text that was escaped twice", () => {
    assert.equal(decodeEntities("h&amp;agrave;nh"), "hành");
  });
  it("decodes numeric entities and leaves unknown ones", () => {
    assert.equal(decodeEntities("&#7841; &#x1EA1; &foo;"), "ạ ạ &foo;");
  });
});

describe("htmlToLines", () => {
  it("splits list items and paragraphs into lines", () => {
    const lines = htmlToLines("<p><strong>Requirements</strong></p><ul><li>3+ years with <b>Java</b></li><li>Kafka&nbsp;or RabbitMQ</li></ul>");
    assert.deepEqual(lines, ["Requirements", "3+ years with Java", "Kafka or RabbitMQ"]);
  });
  it("handles descriptions stored escaped", () => {
    assert.deepEqual(htmlToLines("&lt;ul&gt;&lt;li&gt;Spring Boot&lt;/li&gt;&lt;/ul&gt;"), ["Spring Boot"]);
  });
  it("drops scripts and styles", () => {
    assert.deepEqual(htmlToLines("<style>.a{}</style><p>Go</p><script>x()</script>"), ["Go"]);
  });
});

describe("splitSentences", () => {
  it("keeps short lines whole", () => {
    assert.deepEqual(splitSentences("One. Two."), ["One. Two."]);
  });
  it("splits long lines on sentence ends", () => {
    const long = `${"a".repeat(150)}. ${"b".repeat(150)}.`;
    assert.equal(splitSentences(long).length, 2);
  });
});

describe("termPattern", () => {
  const matches = (term: string, text: string, cs = false) => termPattern(term, cs).regex.test(text);
  it("matches whole words only", () => {
    assert.ok(matches("java", "Strong Java skills"));
    assert.ok(!matches("java", "JavaScript developer"));
    assert.ok(!matches("Go", "Google Cloud", true));
    assert.ok(matches("Go", "Go or Rust", true));
  });
  it("does not let C match C++ or C#", () => {
    assert.ok(!matches("C", "C++ experience", true));
    assert.ok(!matches("C", "C# experience", true));
    assert.ok(matches("C", "C/C++ experience", true));
    assert.ok(matches("c++", "C/C++ experience"));
  });
  it("does not match Node inside Node.js but matches Node.js", () => {
    assert.ok(!matches("node", "Node.js"));
    assert.ok(matches("node.js", "Node.js, Express"));
  });
  it("treats spaces, hyphens and underscores alike", () => {
    assert.ok(matches("spring boot", "Spring-Boot 3"));
  });
});

describe("findQuote", () => {
  const pats = [termPattern("kafka")];
  it("prefers the line that reads like a requirement", () => {
    const quote = findQuote(["Our stack: Kafka", "Hands-on experience with Kafka streams in production"], pats);
    assert.equal(quote, "Hands-on experience with Kafka streams in production");
  });
  it("returns null when no line mentions the term", () => {
    assert.equal(findQuote(["Java and Spring"], pats), null);
  });
  it("clips long lines around the match", () => {
    const line = `${"lorem ipsum ".repeat(30)}experience with Kafka ${"dolor sit ".repeat(30)}`;
    const quote = findQuote([line], pats)!;
    assert.ok(quote.length <= 242, `length ${quote.length}`);
    assert.match(quote, /Kafka/);
    assert.match(quote, /^…/);
  });
  it("avoids benefit lines when a requirement line exists", () => {
    const quote = findQuote(["Benefit: Kafka training budget and insurance", "Experience with Kafka"], pats);
    assert.equal(quote, "Experience with Kafka");
  });
});

describe("JD clean-up", () => {
  it("drops markdown backslash escapes", () => {
    assert.deepEqual(htmlToLines("<p>Hands\\-on experience with C\\+\\+ \\& Rust</p>"), ["Hands-on experience with C++ & Rust"]);
  });
  it("splits bullets glued to the previous sentence", () => {
    const line = `${"Experience in Backend programming ".repeat(6)}.- Master in Java language, object-oriented programming.- Proficient in SQL: Oracle, Postgres`;
    const parts = splitSentences(line);
    assert.ok(parts.includes("Master in Java language, object-oriented programming."), JSON.stringify(parts));
  });
  it("matches SOLID only in capitals when the skill is case-sensitive", () => {
    assert.ok(!termPattern("SOLID", true).regex.test("Solid experience with AWS"));
    assert.ok(termPattern("SOLID", true).regex.test("Apply SOLID principles"));
  });
});

describe("glued sentences and fragments", () => {
  it("splits sentences with no space after the period", () => {
    const line = `${"Understanding of Thread and Executor ".repeat(6)}Injection.Good knowledge of data structures.Experience with MongoDB`;
    assert.ok(splitSentences(line).includes("Good knowledge of data structures."));
  });
  it("prefers a whole line over a lower-case fragment", () => {
    const quote = findQuote(["for configuration management with Ansible", "Experience with Ansible playbooks"], [termPattern("ansible")]);
    assert.equal(quote, "Experience with Ansible playbooks");
  });
});
