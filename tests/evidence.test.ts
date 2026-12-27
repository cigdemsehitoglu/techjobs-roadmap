import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { abroadExpiry, abroadJobs, coveredDays, isEmployerPosting, loadRoadmapJobs, loadRoleJobs, mergeReposts, titleKey, type JobRow } from "../scripts/lib/db.ts";
import { jobKind, previousTiers, rankedLevels, roadmapEvidence, sampleSize, tierFor } from "../scripts/lib/evidence.ts";
import { DEMAND_WINDOW_DAYS } from "../scripts/lib/config.ts";
import { Taxonomy } from "../scripts/lib/taxonomy.ts";
import type { AbroadFile, RoadmapFile } from "../scripts/lib/types.ts";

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
    apply_url: `https://careers.example.vn/${id}`,
    description: "",
    open: true,
    first_seen_at: "2026-09-01",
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

  it("keeps the previous tier until a share crosses a threshold by the buffer", () => {
    assert.equal(tierFor(0.23, 0.3, "core"), "core");
    assert.equal(tierFor(0.21, 0.3, "core"), "recommended");
    assert.equal(tierFor(0.26, 0.3, "recommended"), "recommended");
    assert.equal(tierFor(0.29, 0.3, "recommended"), "core");
    assert.equal(tierFor(0.07, 0.1, "recommended"), "recommended");
    assert.equal(tierFor(0.05, 0.1, "recommended"), "optional");
    assert.equal(tierFor(0.09, 0.16, "optional"), "optional");
    assert.equal(tierFor(0.03, 0.19, "optional"), "recommended");
    assert.equal(tierFor(0.4, 0.5, "optional"), "core");
  });

  it("ignores a previous tier of another schema or of other skills", () => {
    const ev = roadmapEvidence(roadmap, [job({ must: ["kafka"] })], taxonomy, "2026-12-22");
    const ref = { topic: "kafka", skills: ["kafka"] };
    assert.equal(previousTiers(ev, ref)?.tier, "core");
    assert.equal(previousTiers(ev, { topic: "kafka", skills: ["kafka", "go"] }), undefined);
    assert.equal(previousTiers({ ...ev, schema_version: 1 }, ref), undefined);
    assert.equal(previousTiers(null, ref), undefined);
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
    job({ must: ["kafka"], description: "<p>Kafka in production</p>", company_slug: "same", seen_at: "2026-09-10" }),
    job({ must: ["kafka"], description: "<p>Strong Kafka skills</p>", company_slug: "same", seen_at: "2026-09-09" }),
    job({ nice: ["golang"], description: "<li>Nice to have: Golang or Rust</li>", city: "da-nang" }),
    job({ must: ["java"], description: "<p>Java</p>", city: null }),
  ];
  const ev = roadmapEvidence(roadmap, jobs, taxonomy, "2026-09-15");

  it("counts demand over all the role's jobs", () => {
    assert.equal(ev.jobs, 5);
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

describe("citations", () => {
  const line = "<li>Strong Kafka skills</li>";
  const cite = (partial: Partial<JobRow>) =>
    roadmapEvidence(roadmap, [job({ must: ["kafka"], description: line, ...partial })], taxonomy, "2026-12-22").topics.kafka;

  it("cites closed jobs after every open one, marked closed, without reading more ads than it needs", () => {
    let reads = 0;
    const ad = (id: number, open: boolean, seen_at: string) => {
      const row = job({ id, company_slug: `co-${id}`, open, seen_at, must: ["kafka"] });
      Object.defineProperty(row, "description", { get: () => (reads++, `<p>Kafka experience, team ${id}.</p>`) });
      return row;
    };
    const closed = Array.from({ length: 30 }, (_, i) => ad(100 + i, false, "2026-12-20"));
    const ev = roadmapEvidence(roadmap, [...closed, ad(1, true, "2026-01-01"), ad(2, true, "2026-01-02")], taxonomy, "2026-12-21");
    const { citations, demand } = ev.topics.kafka;
    assert.equal(demand.jobs_must, 32);
    assert.deepEqual(citations.map((c) => [c.job_id, c.closed ?? false]).slice(0, 3), [[2, false], [1, false], [100, true]]);
    assert.equal(citations.length, 10);
    assert.equal(reads, 10);
  });

  it("leaves out job boards and jobs without a line to quote", () => {
    assert.deepEqual(cite({ apply_url: "https://www.linkedin.com/jobs/view/1" }).citations, []);
    assert.deepEqual(cite({ description: "<p>Backend work</p>" }).citations, []);
    assert.equal(cite({}).citations.length, 1);
  });

  it("tells an employer's site from a job board", () => {
    assert.equal(isEmployerPosting("https://job-boards.greenhouse.io/acme/jobs/1"), true);
    assert.equal(isEmployerPosting("https://itviec.com/it-jobs/x"), false);
    assert.equal(isEmployerPosting("https://notitviec.com/x"), true);
    assert.equal(isEmployerPosting(null), false);
    assert.equal(isEmployerPosting("not a url"), false);
    assert.equal(isEmployerPosting("mailto:jobs@example.com?subject=CV"), false);
  });
});

describe("mergeReposts", () => {
  it("keeps one job per company and title, open first, then newest", () => {
    const a = job({ company_slug: "x", title: "Backend Engineer (Hà Nội)", open: false, first_seen_at: "2026-12-10" });
    const b = job({ company_slug: "x", title: "backend engineer - Hà Nội", open: true, first_seen_at: "2026-11-01" });
    const c = job({ company_slug: "y", title: "Backend Engineer - Hà Nội" });
    assert.deepEqual(mergeReposts([a, b, c]).map((j) => j.id), [b.id, c.id]);
  });

  it("drops requisition numbers but keeps levels and languages apart", () => {
    assert.equal(titleKey("Java Developer REQ-102938"), titleKey("Java Developer"));
    assert.equal(titleKey("Java Developer (Hà Nội)"), titleKey("Java Developer - Ho Chi Minh City"));
    assert.equal(titleKey("[HN/HCM] Java Developer"), titleKey("Java Developer"));
    assert.notEqual(titleKey("C++ Developer"), titleKey("C# Developer"));
    assert.notEqual(titleKey("Developer 1"), titleKey("Developer 2"));
  });
});

describe("sampleSize", () => {
  const many = (jobs: number, companies: number) =>
    Array.from({ length: jobs }, (_, i) => ({ company_slug: `c${i % companies}` }));
  it("needs enough jobs and companies, with no dominant employer", () => {
    assert.equal(sampleSize(many(100, 30)), "ok");
    assert.equal(sampleSize(many(99, 30)), "small");
    assert.equal(sampleSize(many(200, 29)), "small");
    assert.equal(sampleSize([...many(100, 40), ...Array.from({ length: 20 }, () => ({ company_slug: "big" }))]), "one_employer");
    assert.equal(sampleSize([]), "small");
  });
  it("keeps showing tiers until a limit is missed by a tenth", () => {
    assert.equal(sampleSize(many(92, 30), "ok"), "ok");
    assert.equal(sampleSize(many(89, 30), "ok"), "small");
    assert.equal(sampleSize(many(92, 30), "small"), "small");
  });
});

describe("levels", () => {
  const many = (n: number, companies: number, over: Partial<JobRow> = {}) =>
    Array.from({ length: n }, (_, i) => job({ company_slug: `c${i % companies}`, ...over }));

  it("ranks a level only with enough jobs and companies of its own", () => {
    const jobs = [
      ...many(30, 15, { seniority: "senior" }),
      ...many(29, 15, { seniority: "junior" }),
      ...many(40, 14, { seniority: "mid" }),
      ...many(60, 30, { seniority: "unknown" }),
    ];
    assert.deepEqual(rankedLevels(jobs), ["senior"]);
    assert.deepEqual(rankedLevels(many(30, 15).concat(many(10, 1))), [], "one employer behind too many of them");
    assert.deepEqual(rankedLevels(jobs, ["junior", "mid"]), ["junior", "mid", "senior"], "a ranked level stays within the slack");
  });

  it("gives a topic the tier of each ranked level's own jobs", () => {
    const jobs = [
      ...many(15, 15, { seniority: "senior", must: ["kafka"] }),
      ...many(15, 15, { seniority: "senior" }),
      ...many(3, 3, { seniority: "junior", must: ["kafka"] }),
      ...many(57, 19, { seniority: "junior" }),
      ...many(5, 5, { seniority: "mid", must: ["kafka"] }),
    ];
    const ev = roadmapEvidence(roadmap, jobs, taxonomy, "2026-12-22");
    assert.deepEqual(ev.ranked_levels, ["junior", "senior"]);
    assert.deepEqual(ev.topics.kafka.tier_by_level, { junior: "optional", senior: "core" });
    assert.equal(ev.topics.kafka.demand.must_by_seniority.senior, 15);
    assert.equal(ev.topics.kafka.demand.must_by_seniority.mid, 5);
  });

  it("holds a level's last tier near a threshold, and accepts evidence without levels", () => {
    const jobs = (n: number) => [...many(n, 15, { seniority: "mid", must: ["kafka"] }), ...many(100 - n, 50, { seniority: "mid" })];
    const core = roadmapEvidence(roadmap, jobs(26), taxonomy, "2026-12-21");
    assert.equal(core.topics.kafka.tier_by_level.mid, "core");
    assert.equal(roadmapEvidence(roadmap, jobs(23), taxonomy, "2026-12-22", core).topics.kafka.tier_by_level.mid, "core");
    assert.equal(roadmapEvidence(roadmap, jobs(23), taxonomy, "2026-12-22").topics.kafka.tier_by_level.mid, "recommended");
    const old = structuredClone(core) as Partial<typeof core> & Pick<typeof core, "topics">;
    delete old.ranked_levels;
    for (const topic of Object.values(old.topics)) delete (topic as Partial<typeof topic>).tier_by_level;
    assert.equal(roadmapEvidence(roadmap, jobs(23), taxonomy, "2026-12-22", old as typeof core).topics.kafka.tier_by_level.mid, "recommended");
  });
});

function jobsDb(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE companies (slug TEXT, name TEXT);
      CREATE TABLE jobs (id INTEGER, company_slug TEXT, external_id TEXT, title TEXT, apply_url TEXT, description TEXT,
        posted_at TEXT, first_seen_at TEXT, last_seen_at TEXT, closed_at TEXT, missing_since TEXT);
      CREATE TABLE job_profiles (job_id INTEGER, role_bucket TEXT, seniority TEXT, geo_city TEXT,
        skills_must_have TEXT, skills_nice_to_have TEXT, insufficient_jd TEXT);`);
  return db;
}

describe("loadRoleJobs", () => {
  it("reads the jobs open at some point in the window", () => {
    const db = jobsDb();
    const add = (id: number, first: string, closed: string | null, missing: string | null = null, thin = "0", seen = "2026-12-22T01:00:00Z") => {
      db.prepare("INSERT INTO jobs VALUES (?, ?, ?, ?, NULL, 'jd', NULL, ?, ?, ?, ?)").run(id, `c${id}`, `e${id}`, "Dev", first, seen, closed, missing);
      db.prepare("INSERT INTO job_profiles VALUES (?, 'Backend Developer', 'mid', NULL, '[]', '[]', ?)").run(id, thin);
    };
    add(1, "2026-10-01T00:00:00Z", null);
    add(2, "2026-06-01T00:00:00Z", "2026-11-30T08:00:00Z"); // closed inside the window
    add(3, "2026-06-01T00:00:00Z", "2026-09-20T08:00:00Z"); // closed before it
    add(4, "2026-12-23T00:00:00Z", null); // not seen yet
    add(5, "2026-12-01T00:00:00Z", null, null, "1"); // too thin to profile
    add(6, "2026-12-01T00:00:00Z", null, "2026-12-20T00:00:00Z"); // gone from the site
    add(7, "2026-10-01T00:00:00Z", null, null, "0", "2026-12-10T00:00:00Z"); // never marked closed, but no longer seen
    add(8, "2026-06-01T00:00:00Z", null, null, "0", "2026-09-01T00:00:00Z"); // the same, before the window
    const jobs = loadRoleJobs(db, ["Backend Developer"], "2026-12-22", 90);
    assert.deepEqual(jobs.map((j) => [j.id, j.open]), [[1, true], [2, false], [6, false], [7, false]]);
    assert.deepEqual(jobs.map((j) => j.description), ["jd", "jd", "jd", "jd"]);
    db.close();
  });
});

describe("coveredDays", () => {
  it("is the age of the database until that reaches the window", () => {
    const db = jobsDb();
    assert.equal(coveredDays(db, "2026-12-27"), DEMAND_WINDOW_DAYS);
    db.prepare("INSERT INTO jobs VALUES (1, 'c', 'e', 'Dev', NULL, '', NULL, '2026-07-29T14:02:17Z', '2026-12-27', NULL, NULL)").run();
    assert.equal(coveredDays(db, "2026-12-27"), 151);
    assert.equal(coveredDays(db, "2027-07-29"), 365);
    assert.equal(coveredDays(db, "2028-01-01"), 365);
    db.close();
  });
});

describe("jobs abroad", () => {
  const file: AbroadFile = {
    collected_at: "2026-12-24",
    jobs: [
      {
        company_slug: "acme", company_name: "Acme", title: "Forward Deployed Engineer", url: "https://jobs.example.com/1", location: "Paris",
        seniority: "mid", seen_at: "2026-12-01", must: ["kafka"], nice: ["go"], quotes: { kafka: "You run Kafka in production.", go: "Go is a plus." },
      },
    ],
  };

  it("counts them from the day they were collected until the window has passed", () => {
    assert.equal(abroadJobs(null, "2026-12-24").length, 0);
    // The jobs database can be a few days older than the file.
    assert.equal(abroadJobs(file, "2026-12-22", 90).length, 1);
    assert.equal(abroadJobs(file, "2027-03-23", 90).length, 1);
    assert.equal(abroadJobs(file, "2027-03-24", 90).length, 0);
  });

  it("picks local jobs by title words, whatever their role", () => {
    const db = jobsDb();
    ["Forward-Deployed Engineer", "AI Engineer (FDE)", "FDEX Clerk", "Backend Engineer"].forEach((title, id) => {
      db.prepare("INSERT INTO jobs VALUES (?, ?, ?, ?, NULL, '', NULL, '2026-12-01', '2026-12-22', NULL, NULL)").run(id + 1, `c${id}`, `e${id}`, title);
      db.prepare("INSERT INTO job_profiles VALUES (?, 'Backend Developer', 'mid', NULL, '[]', '[]', '0')").run(id + 1);
    });
    const jobs = loadRoadmapJobs(db, { role_buckets: [], title_terms: ["forward deployed", "FDE"] }, file, "2026-12-22");
    assert.deepEqual(jobs.map((j) => j.id), [1, 2, -1]);
    db.close();
  });

  it("quotes the stored line and links the employer's page, after jobs in Vietnam", () => {
    const local = job({ seen_at: "2026-11-01", must: ["kafka"], description: "<p>Experience with Kafka is required.</p>" });
    const ev = roadmapEvidence(roadmap, [...abroadJobs(file, "2026-12-24"), local], taxonomy, "2026-12-24", null, file.collected_at);
    const [first, second] = ev.topics.kafka.citations;
    assert.equal(first.job_id, local.id);
    assert.deepEqual([second.url, second.quote, second.abroad], ["https://jobs.example.com/1", "You run Kafka in production.", true]);
    assert.equal(ev.topics.go.citations[0].kind, "nice");
    assert.deepEqual([ev.jobs, ev.open_jobs, ev.abroad], [2, 1, { jobs: 1, companies: 1, collected_at: "2026-12-24" }]);
  });

  it("warns before they leave the window", () => {
    assert.equal(abroadExpiry("fde", null, "2027-06-01"), null);
    assert.equal(abroadExpiry("fde", file, "2027-02-23"), null);
    assert.match(abroadExpiry("fde", file, "2027-02-24")!, /1 jobs abroad stop counting in 28 days/);
    assert.match(abroadExpiry("fde", file, "2027-03-24")!, /too old/);
  });
});
