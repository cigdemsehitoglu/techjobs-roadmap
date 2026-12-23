"use client";

// The spine of topics and the topic drawer. JD quotes are untrusted text: React
// renders them as text, and links pass through safeUrl.
import { useEffect, useRef } from "react";
import type { SeniorityBand } from "../../scripts/lib/types.ts";
import { TierLabel } from "@/components/tier-label";
import type { BoardData, TopicDetail } from "@/lib/data";
import { setHash, useHash } from "@/lib/hash";
import { cityName, UI, type UIStrings } from "@/lib/i18n";
import { STATUSES, useProgress, type Progress, type Status } from "@/lib/progress";
import { TEXT_LINK_CLASS, TIER_RAIL } from "@/lib/ui";
import { cn } from "@/lib/utils";

const STATUS_TEXT: Record<Status, string> = {
  done: "text-ok-foreground",
  learning: "text-warn-foreground",
  skip: "text-muted-foreground",
};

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
    <a className={TEXT_LINK_CLASS} href={url} rel="noopener" target="_blank">
      {children}
    </a>
  );
}

function Bar({ label, value, max, detail }: { label: string; value: number; max: number; detail: string }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr_6.5rem] items-center gap-2 text-xs">
      <span className="truncate">{label}</span>
      <span className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className="block h-full rounded-full bg-foreground/70" style={{ width: `${max ? Math.round((value / max) * 100) : 0}%` }} />
      </span>
      <span className="text-right tabular-nums text-muted-foreground">{detail}</span>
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
      {/* The spine: sections run down the middle, topics hang left and right (one column on phones). */}
      <ol className="relative mt-8 before:absolute before:inset-y-0 before:left-3 before:border-l-3 before:border-border md:before:left-1/2 md:before:-translate-x-1/2">
        {data.sections.map((section) => (
          <li className="relative mb-8" key={section.id}>
            <h2 className="relative z-10 mb-4 w-fit max-w-[90%] rounded-lg bg-foreground px-4 py-2 text-center font-heading text-sm font-semibold text-background md:mx-auto">
              {section.title}
            </h2>
            <ul className="grid grid-cols-1 gap-y-2.5 pl-8 md:grid-cols-2 md:gap-x-16 md:pl-0">
              {section.topics.map((node) => {
                side++;
                const left = side % 2 === 1;
                const status = progress[node.id];
                return (
                  <li
                    key={node.id}
                    className={cn(
                      "relative after:absolute after:top-1/2 after:-left-5 after:w-5 after:border-t-2 after:border-dashed after:border-border md:after:w-8",
                      left ? "md:col-start-1 md:after:left-auto md:after:-right-8" : "md:col-start-2 md:after:-left-8",
                    )}
                  >
                    <button
                      type="button"
                      className={cn(
                        "row-link relative flex w-full flex-col gap-1 rounded-lg border border-border bg-card py-2.5 pr-3 pl-5 text-left outline-none hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                        status === "done" && "bg-ok/10",
                        status === "skip" && "opacity-55",
                      )}
                      onClick={() => setHash(node.id)}
                    >
                      <span className={cn("absolute inset-y-1.5 left-1.5 w-1 rounded-full", TIER_RAIL[node.tier])} aria-hidden="true" />
                      <span className={cn("text-sm font-medium", status === "done" && "line-through")}>{node.title}</span>
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <TierLabel tier={node.tier} locale={data.locale} />
                        <span className="text-xs tabular-nums text-muted-foreground">
                          {Math.round(node.pctMust * 100)}% {t.pctRequired}
                        </span>
                      </span>
                      {status && <span className={cn("text-xs font-semibold", STATUS_TEXT[status])}>{t.status[status]}</span>}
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
        className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-full overflow-y-auto border-0 border-l border-border bg-card p-0 text-foreground backdrop:bg-black/35 sm:max-w-lg sm:rounded-l-lg"
        aria-labelledby="drawer-title"
        onClose={() => setHash(null)}
        onClick={(event) => {
          // A click on the backdrop lands on the dialog itself.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="flex flex-col gap-5 px-5 pt-5 pb-12">
          <header className="relative flex flex-col gap-1.5 pr-10">
            <p className="text-xs text-muted-foreground">{current ? data.topics[current].section : ""}</p>
            <h2 id="drawer-title" className="font-heading text-lg font-semibold">
              {current ? data.topics[current].title : ""}
            </h2>
            {current && <TierLabel tier={data.topics[current].tier} locale={data.locale} />}
            <button
              type="button"
              className="absolute top-0 right-0 inline-flex size-8 items-center justify-center rounded-lg text-2xl leading-none text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={t.drawer.close}
              onClick={() => dialogRef.current?.close()}
            >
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

const STATUS_BUTTON =
  "h-7 rounded-md border border-border bg-background px-2.5 text-xs font-medium transition-colors hover:bg-muted aria-pressed:border-select-rail aria-pressed:bg-select aria-pressed:font-semibold";
const H3 = "mb-2 text-sm font-semibold";
const H4 = "mt-3 mb-1 text-xs font-medium text-muted-foreground";
const NOTE = "mt-2 text-xs text-muted-foreground";

function TopicBody({ data, topic, t, status, onStatus }: TopicBodyProps) {
  const d = topic.demand;
  const ofJobs = t.drawer.ofJobs;
  const roles = Object.entries(d.by_role).sort((a, b) => b[1] - a[1]);
  const seniority = Object.entries(t.seniority) as [SeniorityBand, string][];

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group">
        {STATUSES.map((s) => (
          <button key={s} type="button" className={STATUS_BUTTON} aria-pressed={status === s} onClick={() => onStatus(s)}>
            {t.status[s]}
          </button>
        ))}
        <button type="button" className={STATUS_BUTTON} aria-pressed={status === null} onClick={() => onStatus(null)}>
          {t.status.clear}
        </button>
      </div>
      <p className="text-sm leading-relaxed">{topic.description}</p>

      <section>
        <h3 className={H3}>{t.drawer.demand}</h3>
        <div className="flex flex-col gap-1">
          <Bar label={t.drawer.required} value={d.jobs_must} max={data.open_jobs} detail={ofJobs(d.jobs_must, data.open_jobs)} />
          <Bar label={t.drawer.plus} value={d.jobs_nice} max={data.open_jobs} detail={ofJobs(d.jobs_nice, data.open_jobs)} />
          <h4 className={H4}>{t.drawer.bySeniority}</h4>
          {seniority.map(([band, label]) => {
            const totalBand = data.jobs_by_seniority[band] ?? 0;
            if (!totalBand) return null;
            const n = d.by_seniority[band] ?? 0;
            return <Bar key={band} label={label} value={n} max={totalBand} detail={ofJobs(n, totalBand)} />;
          })}
          {Object.keys(data.jobs_by_role).length > 1 && roles.length > 0 && (
            <>
              <h4 className={H4}>{t.drawer.byRole}</h4>
              {roles.map(([role, n]) => {
                const totalRole = data.jobs_by_role[role] ?? 0;
                return <Bar key={role} label={role} value={n} max={totalRole} detail={ofJobs(n, totalRole)} />;
              })}
            </>
          )}
          {d.top_cities.length > 0 && (
            <p className={NOTE}>
              {t.drawer.cities}: {d.top_cities.map((c) => `${cityName(c.city, data.locale)} (${c.jobs})`).join(", ")}
            </p>
          )}
          <p className={cn(NOTE, "mt-0")}>
            {t.drawer.skills}: {topic.skills.join(", ")}
          </p>
        </div>
      </section>

      <section>
        <h3 className={H3}>{t.drawer.evidence}</h3>
        <ol className="flex flex-col gap-4">
          {topic.citations.map((c, i) => (
            <li key={`${c.job_id}-${i}`}>
              <div className="text-sm">
                <span
                  className={cn(
                    "mr-1.5 inline-block rounded-sm border px-1.5 align-[0.1em] text-micro font-semibold uppercase tracking-wide",
                    c.kind === "must" ? "border-foreground" : "border-border text-muted-foreground",
                  )}
                >
                  {c.kind === "must" ? t.drawer.required : t.drawer.plus}
                </span>
                <strong className="font-semibold">{c.company_name}</strong>
                <span className="text-muted-foreground"> · {c.title}</span>
              </div>
              {c.quote ? (
                <blockquote className="my-1.5 border-l-3 border-border py-0.5 pl-3 text-sm italic">{c.quote}</blockquote>
              ) : (
                <p className="my-1.5 text-xs text-muted-foreground">{t.drawer.noQuote}</p>
              )}
              <div className="text-xs">
                <ExternalLink href={c.url}>{t.drawer.viewJob}</ExternalLink>
                {c.apply_url && (
                  <>
                    {" · "}
                    <ExternalLink href={c.apply_url}>{t.drawer.original}</ExternalLink>
                  </>
                )}
                {c.seen_at && <span className="text-muted-foreground"> · {c.seen_at}</span>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className={H3}>{t.drawer.resources}</h3>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
          {topic.resources.map((r) => (
            <li key={r.url}>
              <span className="text-micro uppercase tracking-wide text-muted-foreground">{r.type}</span>{" "}
              <ExternalLink href={r.url}>{r.title}</ExternalLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
