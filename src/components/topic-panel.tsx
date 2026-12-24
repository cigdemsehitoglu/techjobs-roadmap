"use client";

// JD quotes are untrusted text: React renders them as text, and links pass through safeHref.
import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { SeniorityBand } from "../../scripts/lib/types.ts";
import { TierLabel } from "@/components/tier-label";
import type { BoardData, TopicDetail } from "@/lib/data";
import { cityName, formatDate, UI } from "@/lib/i18n";
import { STATUSES, type Status } from "@/lib/progress";
import { buttonClass } from "@/lib/ui";

const LEGEND = "text-legend font-medium text-muted-foreground";

/** Only http(s) links leave the page; anything else in the bundle is dropped. */
function safeHref(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
  } catch {
    return null;
  }
}

function OutLink({ url, className, children }: { url: string; className?: string; children: ReactNode }) {
  const href = safeHref(url);
  if (!href) return <span className={className}>{children}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${className ?? ""} underline-offset-2 hover:underline`}>
      {children}
    </a>
  );
}

/** Horizontal bars, each a count out of the jobs of its own row. */
function Bars({ title, rows }: { title: string; rows: { key: string; label: string; n: number; total: number }[] }) {
  if (rows.length === 0) return null;
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className={LEGEND}>{title}</h3>
      <ul className="flex flex-col gap-1">
        {rows.map(({ key, label, n, total }) => (
          <li key={key} className="grid grid-cols-[7.5rem_1fr_3.5rem] items-center gap-2 text-xs">
            <span className="truncate text-muted-foreground" title={label}>
              {label}
            </span>
            <span className="h-1.5 rounded-full bg-muted" aria-hidden>
              <span className="block h-full rounded-full bg-foreground/70" style={{ width: `${total ? (n / total) * 100 : 0}%` }} />
            </span>
            <span className="text-right tabular-nums">
              {n}
              <span className="text-muted-foreground">/{total}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface TopicPanelProps {
  data: BoardData;
  topicId: string | null;
  status: Status | null;
  onStatus: (status: Status | null) => void;
  onClose: () => void;
}

/** Side panel for one topic: what it is, the visitor's mark, how many jobs ask, the JD lines, where to learn it. */
export function TopicPanel({ data, topicId, status, onStatus, onClose }: TopicPanelProps) {
  const t = UI[data.locale];
  const dialogRef = useRef<HTMLDialogElement>(null);

  // topicId decides whether the panel is open; this keeps the modal in step.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (topicId && !dialog.open) dialog.showModal();
    else if (!topicId && dialog.open) dialog.close();
    // Going from one topic to another reuses the dialog, so start at its top.
    dialog.scrollTop = 0;
  }, [topicId]);

  return (
    <dialog
      ref={dialogRef}
      className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-full overflow-y-auto overscroll-contain border-0 bg-card p-0 text-sm text-foreground ring-1 ring-foreground/10 outline-none backdrop:bg-black/10 backdrop:backdrop-blur-xs sm:max-w-lg sm:rounded-l-lg"
      aria-labelledby="topic-title"
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className="relative flex min-h-full flex-col gap-4 p-5">
        <button
          type="button"
          className={buttonClass("ghost", "icon-sm", "absolute top-2 right-2")}
          aria-label={t.panel.close}
          title={t.panel.close}
          onClick={() => dialogRef.current?.close()}
        >
          <X aria-hidden />
        </button>
        {topicId && <TopicBody data={data} topic={data.topics[topicId]} status={status} onStatus={onStatus} />}
      </div>
    </dialog>
  );
}

function TopicBody({
  data,
  topic,
  status,
  onStatus,
}: {
  data: BoardData;
  topic: TopicDetail;
  status: Status | null;
  onStatus: (status: Status | null) => void;
}) {
  const { locale } = data;
  const t = UI[locale];
  const d = topic.demand;
  const levels = (Object.entries(t.seniority) as [SeniorityBand, string][])
    .map(([band, label]) => ({ key: band, label, n: d.by_seniority[band] ?? 0, total: data.jobs_by_seniority[band] ?? 0 }))
    .filter((row) => row.n > 0);
  // One role is the whole roadmap: its bar would repeat the numbers above.
  const roles =
    Object.keys(data.jobs_by_role).length > 1
      ? Object.entries(d.by_role)
          .sort((a, b) => b[1] - a[1])
          .map(([role, n]) => ({ key: role, label: role === "Abroad" ? t.panel.abroad : role, n, total: data.jobs_by_role[role] ?? 0 }))
      : [];

  return (
    <>
      <header className="flex flex-col gap-2 pr-8">
        {data.sample === "ok" && <TierLabel tier={topic.tier} locale={locale} />}
        <h2 id="topic-title" className="font-heading text-title font-semibold">
          {topic.title}
        </h2>
        <p className="text-xs text-muted-foreground">
          {t.pctMust(Math.round(d.pct_must * 100))} · {t.mustNice(d.jobs_must, d.jobs_nice)}
        </p>
      </header>

      <p className="leading-relaxed">{topic.description}</p>

      <div
        className="flex flex-wrap items-center gap-1.5 rounded-lg px-3 py-3 ring-1 ring-border/80"
        role="group"
        aria-label={t.markAs}
      >
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            className={buttonClass(status === s ? "default" : "outline")}
            aria-pressed={status === s}
            onClick={() => onStatus(status === s ? null : s)}
          >
            {t.status[s]}
          </button>
        ))}
        {status && (
          <button type="button" className={buttonClass("ghost")} onClick={() => onStatus(null)}>
            {t.clearMark}
          </button>
        )}
      </div>

      <Bars title={t.panel.bySeniority} rows={levels} />
      <Bars title={t.panel.byRole} rows={roles} />
      <div className="flex flex-col gap-1 text-xs text-muted-foreground">
        {d.top_cities.length > 0 && (
          <p>
            {t.panel.cities}: {d.top_cities.map((c) => `${cityName(c.city, locale)} (${c.jobs})`).join(", ")}
          </p>
        )}
        <p>
          {t.panel.skills}: {topic.skills.join(", ")}
        </p>
      </div>

      <section className="flex flex-col gap-2">
        <div>
          <h3 className={LEGEND}>{t.panel.evidence}</h3>
          {topic.citations.length > 0 && <p className="text-micro text-muted-foreground">{t.panel.evidenceHint}</p>}
        </div>
        {topic.citations.length === 0 && <p className="text-xs text-muted-foreground">{t.panel.noCitation}</p>}
        <ul className="flex flex-col divide-y divide-border rounded-lg ring-1 ring-border/80 empty:hidden">
          {topic.citations.map((c) => (
            <li key={c.job_id} className="flex flex-col gap-1 px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs">
                <span className={c.kind === "must" ? "status-chip status-chip--warn" : "status-chip"}>{t.kind[c.kind]}</span>
                <span className="truncate font-medium">{c.company_name}</span>
                {c.abroad && <span className="shrink-0 text-muted-foreground">{t.panel.abroad}</span>}
                {c.seen_at && (
                  <span className="ml-auto shrink-0 tabular-nums text-muted-foreground">{formatDate(c.seen_at, locale)}</span>
                )}
              </div>
              <OutLink url={c.url} className="font-medium">
                {c.title}
              </OutLink>
              <blockquote className="border-l-2 border-border pl-2 text-xs text-muted-foreground">“{c.quote}”</blockquote>
              {c.apply_url && !c.abroad && (
                <OutLink url={c.apply_url} className="inline-flex w-fit items-center gap-1 text-xs text-muted-foreground">
                  {t.panel.original}
                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                </OutLink>
              )}
            </li>
          ))}
        </ul>
      </section>

      {topic.resources.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className={LEGEND}>{t.panel.resources}</h3>
          <ul className="flex flex-col gap-1.5">
            {topic.resources.map((r) => (
              <li key={r.url} className="flex items-baseline gap-2">
                <span className="w-20 shrink-0 text-micro uppercase text-muted-foreground">{t.resourceType[r.type] ?? r.type}</span>
                <OutLink url={r.url} className="inline-flex items-center gap-1">
                  {r.title}
                  <ExternalLink className="size-3 shrink-0" aria-hidden />
                </OutLink>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
