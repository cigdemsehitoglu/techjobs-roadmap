# TechJobs Roadmap

Career roadmaps for tech jobs in Vietnam, built from real job descriptions.

Lộ trình nghề IT tại Việt Nam, dựng từ mô tả công việc thật: mỗi chủ đề ghi rõ bao nhiêu job yêu cầu nó và trích nguyên văn câu trong JD.

Each roadmap is a set of topics, like [roadmap.sh](https://roadmap.sh). Unlike roadmap.sh, every topic carries evidence from job postings on [techjobs.vn](https://techjobs.vn), which collects jobs from Vietnamese companies' own career pages:

- **Demand:** how many jobs open at some point in the last year (since July 2026, when techjobs.vn started collecting) list the topic as a requirement or a plus, split by seniority.
- **Tier:** `core`, `recommended` or `optional`, computed from that demand rather than chosen by hand. A topic changes tier only when its share crosses a threshold by a margin, so tiers do not flip between updates. Roles with a small sample (under 100 jobs or 30 companies, or one employer above 15%) show shares without a tier. A level with at least 30 jobs at 15 companies, none above 20%, also has tiers of its own (`tier_by_level`).
- **Citations:** postings on the employers' own career pages, each with the company, the job title, the JD line that asks for the skill and a link. Open jobs come first; closed ones fill up a topic that has few and are marked `closed`.
- **Jobs abroad:** a role still rare in Vietnam (Forward Deployed Engineer) also counts jobs from companies abroad, read once from their public job boards. The roadmap says how many, and they stop counting 90 days after they were read, since nothing checks them again.
- **Choices:** topics that stand in for each other (Java or Go, AWS or Azure). Knowing one is enough; techjobs.vn counts them as one when it compares a CV.

Signed-in users on techjobs.vn can compare their CV with a roadmap and see which topics they still lack, ranked by how many jobs ask for them.

## Layout

| Path | What it holds |
|---|---|
| `roles.json` | One entry per roadmap: titles, family and the job roles it is built from |
| `taxonomy/skills.json` | Skill slugs with labels, aliases (spellings searched in JDs and CVs), category and parents |
| `topics/<topic>/{vi,en}.md` | Topic text, shared by every roadmap that uses the topic |
| `roadmaps/<slug>/roadmap.json` | Sections and topics of one roadmap, with the skill slugs each topic stands for |
| `roadmaps/<slug>/{vi,en}.md` | Roadmap intro |
| `abroad/<slug>.json` | Jobs outside Vietnam a roadmap also counts: skills per job, the JD line for each, and the link |
| `evidence/<slug>.json` | Generated: demand, tier and citations per topic |
| `dist/roadmaps.json` | Generated: one bundle with content, evidence and taxonomy, read by the site and by techjobs.vn |
| `scripts/` | Generators and checks (Node, no dependencies) |
| `deploy/` | Daily job on the techjobs.vn cluster that rebuilds the bundle from the live jobs |
| `src/` | The static website (Next.js App Router and Tailwind CSS, exported as plain HTML) |

## Commands

Node 22.23 or later. The scripts need no `npm install`; the website does.

```bash
npm run propose -- --db path/to/job-hub.db --role backend   # skill demand for a role, to draft a roadmap
npm run evidence -- --db path/to/job-hub.db                 # regenerate evidence/*.json from a jobs snapshot
npm run bundle                                              # write dist/roadmaps.json
npm run validate                                            # every topic has content and evidence
npm run check-links                                         # every resource link answers
npm test

npm install
npm run dev                                                 # website on http://localhost:3001
npm run build                                               # static site in site-dist/
npm run lint
```

The jobs database is a SQLite snapshot of techjobs.vn (tables `jobs`, `job_profiles`, `companies`). It is opened read-only and is not part of this repository. Generated evidence is committed, so the site builds without it.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Topic text is welcome in pull requests; evidence files are regenerated, not edited by hand.

## License

Code and topic text: [MIT](LICENSE). Quoted lines belong to the job postings they come from and are cited with a link to the posting.
