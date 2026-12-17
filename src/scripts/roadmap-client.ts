// Topic drawer and progress for a roadmap page. Builds DOM with textContent only: JD quotes are untrusted text.

type Status = "done" | "learning" | "skip";

interface Citation {
  company_name: string;
  title: string;
  url: string;
  apply_url: string | null;
  kind: "must" | "nice";
  seniority: string;
  seen_at: string | null;
  quote: string | null;
}

interface TopicData {
  title: string;
  description: string;
  resources: { type: string; title: string; url: string }[];
  tier: string;
  skills: string[];
  section: string;
  demand: {
    jobs_must: number;
    jobs_nice: number;
    jobs_any: number;
    by_seniority: Record<string, number>;
    by_role: Record<string, number>;
    top_cities: { city: string; jobs: number }[];
  };
  citations: Citation[];
}

interface Payload {
  data: {
    slug: string;
    open_jobs: number;
    jobs_by_seniority: Record<string, number>;
    jobs_by_role: Record<string, number>;
    topics: Record<string, TopicData>;
  };
  strings: Record<string, any>;
  total: number;
}

const STATUSES: Status[] = ["done", "learning", "skip"];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ""));
}

function safeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

function link(href: string, text: string): HTMLElement {
  const url = safeUrl(href);
  if (!url) return el("span", undefined, text);
  const a = el("a", undefined, text);
  a.href = url;
  a.rel = "noopener";
  a.target = "_blank";
  return a;
}

function bar(label: string, value: number, max: number, detail: string): HTMLElement {
  const row = el("div", "bar-row");
  row.append(el("span", "bar-label", label));
  const track = el("span", "bar-track");
  const fillEl = el("span", "bar-fill");
  fillEl.style.width = `${max ? Math.round((value / max) * 100) : 0}%`;
  track.append(fillEl);
  row.append(track, el("span", "bar-value", detail));
  return row;
}

export function initRoadmap(): void {
  const root = document.querySelector<HTMLElement>("article.roadmap");
  const json = document.querySelector<HTMLScriptElement>("script[data-roadmap-json]");
  const dialog = document.querySelector<HTMLDialogElement>("dialog[data-drawer]");
  if (!root || !json || !dialog) return;
  const { data, strings: s, total } = JSON.parse(json.textContent || "{}") as Payload;
  const storageKey = `techjobs-roadmap:${data.slug}`;
  let current: string | null = null;

  const load = (): Record<string, Status> => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch {
      return {};
    }
  };
  let progress = load();
  const save = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      /* private mode: progress lives for this page only */
    }
  };

  const paint = () => {
    root.querySelectorAll<HTMLButtonElement>("button[data-topic]").forEach((btn) => {
      const status = progress[btn.dataset.topic!];
      for (const st of STATUSES) btn.classList.toggle(`is-${st}`, status === st);
      const label = btn.querySelector<HTMLElement>("[data-status-label]");
      if (label) label.textContent = status ? s.status[status] : "";
    });
    const done = Object.values(progress).filter((v) => v === "done").length;
    const text = root.querySelector("[data-progress-text]");
    if (text) text.textContent = fill(s.progress, { n: done, total });
    const bar = root.querySelector<HTMLElement>("[data-progress-fill]");
    if (bar) bar.style.width = `${total ? (done / total) * 100 : 0}%`;
    dialog.querySelectorAll<HTMLButtonElement>("[data-set]").forEach((b) => {
      b.setAttribute("aria-pressed", String(current !== null && (progress[current] ?? "") === b.dataset.set));
    });
  };

  const open = (id: string) => {
    const topic = data.topics[id];
    if (!topic) return;
    current = id;
    const set = (key: string, node: Node | string) => {
      const target = dialog.querySelector(`[data-d="${key}"]`);
      if (!target) return;
      target.replaceChildren(node);
    };
    set("section", topic.section);
    set("title", topic.title);
    set("description", topic.description);

    const demand = el("div", "demand");
    const d = topic.demand;
    demand.append(
      bar(s.required, d.jobs_must, data.open_jobs, fill(s.ofJobs, { n: d.jobs_must, total: data.open_jobs })),
      bar(s.plus, d.jobs_nice, data.open_jobs, fill(s.ofJobs, { n: d.jobs_nice, total: data.open_jobs })),
    );
    demand.append(el("h4", undefined, s.bySeniority));
    for (const [band, label] of Object.entries(s.seniority as Record<string, string>)) {
      const totalBand = data.jobs_by_seniority[band] ?? 0;
      const n = d.by_seniority[band] ?? 0;
      if (!totalBand) continue;
      demand.append(bar(label, n, totalBand, fill(s.ofJobs, { n, total: totalBand })));
    }
    const roles = Object.entries(d.by_role).sort((a, b) => b[1] - a[1]);
    if (Object.keys(data.jobs_by_role).length > 1 && roles.length) {
      demand.append(el("h4", undefined, s.byRole));
      for (const [role, n] of roles) {
        const totalRole = data.jobs_by_role[role] ?? 0;
        demand.append(bar(role, n, totalRole, fill(s.ofJobs, { n, total: totalRole })));
      }
    }
    if (d.top_cities.length) {
      demand.append(
        el("p", "small muted", `${s.citiesLabel}: ${d.top_cities.map((c) => `${s.cities[c.city] ?? c.city} (${c.jobs})`).join(", ")}`),
      );
    }
    demand.append(el("p", "small muted", `${s.skills}: ${topic.skills.join(", ")}`));
    set("demand", demand);

    const items: HTMLElement[] = [];
    for (const c of topic.citations) {
      const item = el("li", "citation");
      const head = el("div", "citation-head");
      head.append(el("span", `kind kind-${c.kind}`, c.kind === "must" ? s.required : s.plus));
      head.append(el("strong", undefined, c.company_name));
      head.append(el("span", "muted", ` · ${c.title}`));
      item.append(head);
      if (c.quote) {
        item.append(el("blockquote", undefined, c.quote));
      } else {
        item.append(el("p", "small muted", s.noQuote));
      }
      const links = el("div", "citation-links small");
      links.append(link(c.url, s.viewJob));
      if (c.apply_url) {
        links.append(document.createTextNode(" · "));
        links.append(link(c.apply_url, s.original));
      }
      if (c.seen_at) links.append(el("span", "muted", ` · ${c.seen_at}`));
      item.append(links);
      items.push(item);
    }
    dialog.querySelector('[data-d="citations"]')?.replaceChildren(...items);

    const resources = topic.resources.map((r) => {
      const li = el("li");
      li.append(el("span", `res-type res-${r.type}`, r.type), document.createTextNode(" "), link(r.url, r.title));
      return li;
    });
    dialog.querySelector('[data-d="resources"]')?.replaceChildren(...resources);

    paint();
    if (!dialog.open) dialog.showModal();
    history.replaceState(null, "", `#${id}`);
  };

  root.addEventListener("click", (event) => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-topic]");
    if (btn) open(btn.dataset.topic!);
    if ((event.target as HTMLElement).closest("[data-reset]")) {
      progress = {};
      save();
      paint();
    }
  });
  dialog.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    if (target === dialog || target.closest("[data-close]")) dialog.close();
    const setBtn = target.closest<HTMLButtonElement>("[data-set]");
    if (setBtn && current) {
      const value = setBtn.dataset.set as Status | "";
      if (value) progress[current] = value;
      else delete progress[current];
      save();
      paint();
    }
  });
  dialog.addEventListener("close", () => {
    current = null;
    history.replaceState(null, "", location.pathname + location.search);
  });

  paint();
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash && data.topics[hash]) open(hash);
}
