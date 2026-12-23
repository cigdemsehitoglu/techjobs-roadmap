"use client";

// The spine of topics and the topic drawer. JD quotes are untrusted text: React
// renders them as text, and links pass through safeUrl.
import { useEffect, useRef } from "react";
import type { SeniorityBand } from "../../scripts/lib/types.ts";
import type { BoardData, TopicDetail } from "@/lib/data";
import { setHash, useHash } from "@/lib/hash";
import { cityName, UI, type UIStrings } from "@/lib/i18n";
import { STATUSES, useProgress, type Progress, type Status } from "@/lib/progress";

function safeUrl(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

function ExternalLink({ href, children }: { href: string; children: string }) {
  const url = safeUrl(href);
  if (!url) return <span>{children}</span>;
  return (
    <a href={url} rel="noopener" target="_blank">
      {children}
    </a>
  );
}

function Bar({ label, value, max, detail }: { label: string; value: number; max: number; detail: string }) {
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <span className="bar-track">
        <span className="bar-fill" style={{ width: `${max ? Math.round((value / max) * 100) : 0}%` }} />
      </span>
      <span className="bar-value">{detail}</span>
    </div>
  );
}

export function RoadmapBoard({ data }: { data: BoardData }) {
  const t = UI[data.locale];
  const [progress, setProgress] = useProgress(data.slug);
  const hash = useHash();
  const current = data.topics[hash] ? hash : null;
  const dialogRef = useRef<HTMLDialogElement>(null);

  // The hash decides whether the drawer is open; this keeps the modal in step.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (current && !dialog.open) dialog.showModal();
    else if (!current && dialog.open) dialog.close();
  }, [current]);

  const setStatus = (id: string, status: Status | null) => {
    const next: Progress = { ...progress };
    if (status) next[id] = status;
    else delete next[id];
    setProgress(next);
  };

  let side = 0;
  return (
    <>
      <ol className="spine">
        {data.sections.map((section) => (
          <li className="section" key={section.id}>
            <h2 className="section-title">{section.title}</h2>
            <ul className="topics">
              {section.topics.map((node) => {
                side++;
                const status = progress[node.id];
                return (
                  <li key={node.id} className={`topic-slot ${side % 2 ? "left" : "right"}`}>
                    <button
                      type="button"
                      className={`topic tier-${node.tier}${status ? ` is-${status}` : ""}`}
                      onClick={() => setHash(node.id)}
                    >
                      <span className="topic-title">{node.title}</span>
                      <span className="topic-meta">
                        <span className="marker" aria-hidden="true" />
                        <span className="tier-label">{t.tier[node.tier]}</span>
                        <span className="pct">
                          {Math.round(node.pctMust * 100)}% {t.pctRequired}
                        </span>
                      </span>
                      <span className="status-label">{status ? t.status[status] : ""}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      <dialog
        ref={dialogRef}
        className="drawer"
        aria-labelledby="drawer-title"
        onClose={() => setHash(null)}
        onClick={(event) => {
          // A click on the backdrop lands on the dialog itself.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="drawer-inner">
          <header className="drawer-head">
            <p className="muted small">{current ? data.topics[current].section : ""}</p>
            <h2 id="drawer-title">{current ? data.topics[current].title : ""}</h2>
            <button type="button" className="close" aria-label={t.drawer.close} onClick={() => dialogRef.current?.close()}>
              ×
            </button>
          </header>
          {current && (
            <TopicBody
              data={data}
              topic={data.topics[current]}
              t={t}
              status={progress[current] ?? null}
              onStatus={(status) => setStatus(current, status)}
            />
          )}
        </div>
      </dialog>
    </>
  );
}

interface TopicBodyProps {
  data: BoardData;
  topic: TopicDetail;
  t: UIStrings;
  status: Status | null;
  onStatus: (status: Status | null) => void;
}

function TopicBody({ data, topic, t, status, onStatus }: TopicBodyProps) {
  const d = topic.demand;
  const ofJobs = t.drawer.ofJobs;
  const roles = Object.entries(d.by_role).sort((a, b) => b[1] - a[1]);
  const seniority = Object.entries(t.seniority) as [SeniorityBand, string][];

  return (
    <>
      <div className="status-buttons" role="group">
        {STATUSES.map((s) => (
          <button key={s} type="button" aria-pressed={status === s} onClick={() => onStatus(s)}>
            {t.status[s]}
          </button>
        ))}
        <button type="button" aria-pressed={status === null} onClick={() => onStatus(null)}>
          {t.status.clear}
        </button>
      </div>
      <p>{topic.description}</p>

      <section>
        <h3>{t.drawer.demand}</h3>
        <div className="demand">
          <Bar label={t.drawer.required} value={d.jobs_must} max={data.open_jobs} detail={ofJobs(d.jobs_must, data.open_jobs)} />
          <Bar label={t.drawer.plus} value={d.jobs_nice} max={data.open_jobs} detail={ofJobs(d.jobs_nice, data.open_jobs)} />
          <h4>{t.drawer.bySeniority}</h4>
          {seniority.map(([band, label]) => {
            const totalBand = data.jobs_by_seniority[band] ?? 0;
            if (!totalBand) return null;
            const n = d.by_seniority[band] ?? 0;
            return <Bar key={band} label={label} value={n} max={totalBand} detail={ofJobs(n, totalBand)} />;
          })}
          {Object.keys(data.jobs_by_role).length > 1 && roles.length > 0 && (
            <>
              <h4>{t.drawer.byRole}</h4>
              {roles.map(([role, n]) => {
                const totalRole = data.jobs_by_role[role] ?? 0;
                return <Bar key={role} label={role} value={n} max={totalRole} detail={ofJobs(n, totalRole)} />;
              })}
            </>
          )}
          {d.top_cities.length > 0 && (
            <p className="small muted">
              {t.drawer.cities}: {d.top_cities.map((c) => `${cityName(c.city, data.locale)} (${c.jobs})`).join(", ")}
            </p>
          )}
          <p className="small muted">
            {t.drawer.skills}: {topic.skills.join(", ")}
          </p>
        </div>
      </section>

      <section>
        <h3>{t.drawer.evidence}</h3>
        <ol className="citations">
          {topic.citations.map((c, i) => (
            <li className="citation" key={`${c.job_id}-${i}`}>
              <div className="citation-head">
                <span className={`kind kind-${c.kind}`}>{c.kind === "must" ? t.drawer.required : t.drawer.plus}</span>
                <strong>{c.company_name}</strong>
                <span className="muted"> · {c.title}</span>
              </div>
              {c.quote ? <blockquote>{c.quote}</blockquote> : <p className="small muted">{t.drawer.noQuote}</p>}
              <div className="citation-links small">
                <ExternalLink href={c.url}>{t.drawer.viewJob}</ExternalLink>
                {c.apply_url && (
                  <>
                    {" · "}
                    <ExternalLink href={c.apply_url}>{t.drawer.original}</ExternalLink>
                  </>
                )}
                {c.seen_at && <span className="muted"> · {c.seen_at}</span>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3>{t.drawer.resources}</h3>
        <ul className="resources">
          {topic.resources.map((r) => (
            <li key={r.url}>
              <span className={`res-type res-${r.type}`}>{r.type}</span> <ExternalLink href={r.url}>{r.title}</ExternalLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
