import { describe, it } from "node:test";
import assert from "node:assert/strict";
import type { JobRow } from "../scripts/lib/db.ts";
import { jobKind, roadmapEvidence, tierFor } from "../scripts/lib/evidence.ts";
import { Taxonomy } from "../scripts/lib/taxonomy.ts";
import type { RoadmapFile } from "../scripts/lib/types.ts";

const taxonomy = new Taxonomy({
  skills: {
    kafka: { label: "Kafka", category: "data", same_as: ["apache-kafka"] },
    go: { label: "Go", category: "language", same_as: ["golang"], aliases: ["Golang"], case_sensitive: true },
  },
});

let nextId = 1;
function job(partial: Partial<JobRow>): JobRow {
  const id = nextId++;
  return {
    id,
    company_slug: `co-${id}`,
    company_name: `Company ${id}`,
    external_id: `ext ${id}`,
    title: "Backend Engineer",
    apply_url: null,
    description: "",
    seen_at: "2026-09-01",
    role_bucket: "Backend Developer",
    seniority: "senior",
    city: "hanoi",
    must: [],
    nice: [],
    ...partial,
  };
}

const roadmap: RoadmapFile = {
  slug: "backend",
  sections: [
    { id: "s", title: { vi: "S", en: "S" }, topics: [{ topic: "kafka", skills: ["kafka"] }, { topic: "go", skills: ["go"] }] },
  ],
};

describe("tierFor", () => {
  it("uses must-have share first", () => {
    assert.equal(tierFor(0.3, 0.3), "core");
    assert.equal(tierFor(0.1, 0.1), "recommended");
    assert.equal(tierFor(0.02, 0.2), "recommended");
    assert.equal(tierFor(0.02, 0.05), "optional");
  });
});

describe("jobKind", () => {
  it("prefers must over nice", () => {
    assert.equal(jobKind({ must: ["kafka"], nice: ["kafka"] }, new Set(["kafka"])), "must");
    assert.equal(jobKind({ must: [], nice: ["kafka"] }, new Set(["kafka"])), "nice");
    assert.equal(jobKind({ must: ["java"], nice: [] }, new Set(["kafka"])), null);
  });
});

describe("roadmapEvidence", () => {
  const jobs = [
    job({ must: ["apache-kafka"], description: "<ul><li>Experience with Apache Kafka</li></ul>", seniority: "junior" }),
    job({ must: ["kafka"], description: "<p>Kafka</p>", company_slug: "same", seen_at: "2026-09-10" }),
    job({ must: ["kafka"], description: "<p>Strong Kafka skills</p>", company_slug: "same", seen_at: "2026-09-09" }),
    job({ nice: ["golang"], description: "<li>Nice to have: Golang or Rust</li>", city: "da-nang" }),
    job({ must: ["java"], description: "<p>Java</p>", city: null }),
  ];
  const ev = roadmapEvidence(roadmap, jobs, taxonomy, "2026-09-15");

  it("counts demand over all the role's jobs", () => {
    assert.equal(ev.open_jobs, 5);
    const kafka = ev.topics.kafka.demand;
    assert.equal(kafka.jobs_must, 3);
    assert.equal(kafka.pct_must, 0.6);
    assert.equal(kafka.by_seniority.junior, 1);
    assert.equal(kafka.by_seniority.senior, 2);
    assert.equal(ev.topics.kafka.tier, "core");
  });

  it("counts synonyms through same_as", () => {
    assert.equal(ev.topics.go.demand.jobs_nice, 1);
    assert.equal(ev.topics.go.tier, "recommended");
  });

  it("cites each company once before citing it again, and quotes the JD", () => {
    const companies = ev.topics.kafka.citations.map((c) => c.company_slug);
    assert.equal(companies.length, 3);
    assert.equal(new Set(companies.slice(0, 2)).size, 2);
    const quoted = ev.topics.kafka.citations.find((c) => c.quote?.includes("Apache Kafka"));
    assert.ok(quoted);
    assert.equal(quoted!.url, `https://techjobs.vn/companies/${quoted!.company_slug}/jobs/${encodeURIComponent(quoted!.external_id)}`);
    assert.equal(ev.topics.go.citations[0].quote, "Nice to have: Golang or Rust");
  });

  it("skips a repost whose quoted line is already cited", () => {
    const reposts = [
      job({ must: ["kafka"], description: "<li>Strong Kafka skills</li>", company_slug: "re" }),
      job({ must: ["kafka"], description: "<li>Strong Kafka skills</li>", company_slug: "re" }),
    ];
    const cites = roadmapEvidence(roadmap, reposts, taxonomy, "2026-09-15").topics.kafka.citations;
    assert.equal(cites.length, 1);
  });

  it("records the jobs by seniority and city", () => {
    assert.equal(ev.jobs_by_seniority.senior, 4);
    assert.deepEqual(ev.topics.go.demand.top_cities, [{ city: "da-nang", jobs: 1 }]);
  });
});
