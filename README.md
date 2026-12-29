# TechJobs Roadmap

**Career roadmaps for 31 tech roles in Vietnam, built from what real job ads ask for.**

Lộ trình 31 nghề IT tại Việt Nam, dựng từ yêu cầu trong tin tuyển dụng thật.

[Tiếng Việt](README.vi.md) · [Open the roadmaps](https://techjobs.vn/roadmaps) · [Get the data](dist/roadmaps.json) · [Contribute](CONTRIBUTING.md)

[![Backend Developer roadmap, with the share of job ads that mention each skill](docs/images/backend.svg)](https://techjobs.vn/roadmaps/backend)

Most roadmaps are built on opinion. Here you can see how many employers ask for each skill, and read the line in the ad that says so.

## What the job ads ask for

| Role | Job ads read | Mentioned most |
|---|---:|---|
| [Backend Developer](https://techjobs.vn/roadmaps/backend) | 966 | REST APIs 55% · Java 53% · Docker and containers 43% |
| [AI / Machine Learning Engineer](https://techjobs.vn/roadmaps/ai-ml-engineer) | 659 | Python 77% · Large language models 45% · RAG and vector databases 40% |
| [DevOps Engineer](https://techjobs.vn/roadmaps/devops) | 493 | Kubernetes 69% · Terraform and Infrastructure as Code 65% · AWS 57% |
| [Data Analyst / BI](https://techjobs.vn/roadmaps/data-analyst) | 476 | SQL 66% · Python 49% · Power BI 48% |
| [Manual Tester](https://techjobs.vn/roadmaps/manual-tester) | 454 | Manual testing 69% · Test case design 53% · API testing 44% |
| [Frontend Developer](https://techjobs.vn/roadmaps/frontend) | 215 | React 69% · JavaScript 66% · CSS 60% |

Share of job ads that mention the skill. Snapshot of 2026-12-27; the live site updates every day.

## All 31 roadmaps

The live site is in Vietnamese. English text for every topic is in [`topics/`](topics).

- **Software development:** [Backend Developer](https://techjobs.vn/roadmaps/backend) · [Frontend Developer](https://techjobs.vn/roadmaps/frontend) · [Fullstack Developer](https://techjobs.vn/roadmaps/fullstack) · [Forward Deployed Engineer](https://techjobs.vn/roadmaps/forward-deployed-engineer) · [Mobile Developer](https://techjobs.vn/roadmaps/mobile) · [Embedded Engineer](https://techjobs.vn/roadmaps/embedded) · [Robotics Software Engineer](https://techjobs.vn/roadmaps/robotics) · [ERP / CRM Consultant & Developer](https://techjobs.vn/roadmaps/erp-crm-developer) · [Bridge System Engineer (BrSE)](https://techjobs.vn/roadmaps/brse)
- **Infrastructure and operations:** [DevOps Engineer](https://techjobs.vn/roadmaps/devops) · [Site Reliability Engineer (SRE)](https://techjobs.vn/roadmaps/sre) · [System Administrator](https://techjobs.vn/roadmaps/sysadmin) · [Network Engineer](https://techjobs.vn/roadmaps/network-engineer) · [Database Administrator (DBA)](https://techjobs.vn/roadmaps/database-administrator) · [IT Support](https://techjobs.vn/roadmaps/it-support)
- **Data and AI:** [AI / Machine Learning Engineer](https://techjobs.vn/roadmaps/ai-ml-engineer) · [Data Engineer](https://techjobs.vn/roadmaps/data-engineer) · [Data Scientist](https://techjobs.vn/roadmaps/data-scientist) · [Data Analyst / BI](https://techjobs.vn/roadmaps/data-analyst)
- **Testing and quality:** [Automation Tester / SDET](https://techjobs.vn/roadmaps/automation-tester) · [Manual Tester](https://techjobs.vn/roadmaps/manual-tester) · [Process Quality Assurance (PQA)](https://techjobs.vn/roadmaps/pqa)
- **Security:** [Security Engineer](https://techjobs.vn/roadmaps/security-engineer) · [GRC, Compliance and IT Audit](https://techjobs.vn/roadmaps/grc-compliance)
- **Architecture:** [Solution Architect](https://techjobs.vn/roadmaps/solution-architect)
- **Product and delivery:** [Business Analyst](https://techjobs.vn/roadmaps/business-analyst) · [Product Manager](https://techjobs.vn/roadmaps/product-manager) · [Product Owner](https://techjobs.vn/roadmaps/product-owner) · [Project Manager](https://techjobs.vn/roadmaps/project-manager)
- **Customer-facing technical roles:** [Pre-sales Engineer](https://techjobs.vn/roadmaps/presales-engineer)
- **Design:** [UX/UI Designer](https://techjobs.vn/roadmaps/ux-ui-designer)

## One skill, with its evidence

Docker is mentioned in 411 of the 966 backend job ads. It comes up in 53% of senior ads and 14% of intern and fresher ads (6 of 42, a small sample), so it can probably wait if you are just starting.

> "Experience with Docker and containerized deployments"
> — Eastgate Software, [Senior C#/.Net Developer](https://careers.eastgate-software.com/job/senior-c.net-developer-5380)

> "Thành thạo Linux, biết sử dụng Docker."
> — VNPAY, [Lập trình viên Backend (Golang)](https://tuyendung.vnpay.vn/tuyen-dung/%5Bhcm%5D-lap-trinh-vien-backend.html)

## How the numbers are made

- Jobs come mostly from companies' own career pages, collected by [techjobs.vn](https://techjobs.vn) since July 2026. Some come from job boards: they count in the numbers but are never quoted. A job counts for a year, also after it closes.
- A skill is `core`, `recommended` or `optional` depending on its share of the ads, not on our taste.
- Every quote names the company and the job, and links to the ad.

The rules and thresholds are in [docs/method.md](docs/method.md).

**What the numbers cannot tell you:** an ad that does not mention a skill may still need it. Few backend ads mention HTTP, but you will not get far without it. Some roles also have a small sample, and the roadmap says so.

## Use the data

[`dist/roadmaps.json`](dist/roadmaps.json) holds every roadmap, topic, share and quote. This lists the ten skills backend ads mention most:

```js
const url = "https://raw.githubusercontent.com/techjobs-vn/techjobs-roadmap/main/dist/roadmaps.json";
const { roadmaps } = await (await fetch(url)).json();
const topics = roadmaps.find((r) => r.slug === "backend").sections.flatMap((s) => s.topics);
topics.sort((a, b) => b.demand.pct_any - a.demand.pct_any);
console.table(topics.slice(0, 10).map((t) => ({ skill: t.id, share: t.demand.pct_any })));
```

## Contribute

Three things you can do in ten minutes, with nothing to install:

- [Suggest a free learning resource](https://github.com/techjobs-vn/techjobs-roadmap/issues/new?template=suggest-resource.yml), above all one in Vietnamese.
- [Report something wrong](https://github.com/techjobs-vn/techjobs-roadmap/issues/new?template=fix-content.yml).
- Edit a topic in [`topics/`](topics) from your browser and open a pull request.

[CONTRIBUTING.md](CONTRIBUTING.md) has the format, the layout of the repository and the commands.

If a roadmap helped you decide what to learn next, a star helps other people find it.

## License

Code and topic text: [MIT](LICENSE). Quoted lines belong to the job ads they come from. If you are the employer and want a quote removed, [open a request](https://github.com/techjobs-vn/techjobs-roadmap/issues/new?template=remove-quote.yml) or email support@techjobs.vn.
