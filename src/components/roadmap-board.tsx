"use client";

import { Check } from "lucide-react";
import type { Locale, Tier } from "../../scripts/lib/types.ts";
import { RoadmapLines } from "@/components/roadmap-lines";
import { TierLabel } from "@/components/tier-label";
import { TopicPanel } from "@/components/topic-panel";
import type { BoardData, BoardSection } from "@/lib/data";
import { setHash, useHash } from "@/lib/hash";
import { UI } from "@/lib/i18n";
import { useProgress, type Progress, type Status } from "@/lib/progress";
import { TIER_RAIL } from "@/lib/ui";
import { cn } from "@/lib/utils";

const TIERS: Tier[] = ["core", "recommended", "optional"];

type BoardTopic = BoardSection["topics"][number];

/** Node tint per status; the status is also spoken (sr-only) and in the title, never colour alone. */
const STATUS_NODE: Record<Status, string> = {
  done: "border-ok/50 bg-ok/10",
  learning: "border-warn/60 bg-warn/10",
  skip: "bg-muted/50 text-muted-foreground",
};

/** One topic as a small node: tier rail, title, share of jobs requiring it. */
function TopicNode({ topic, status, showTier, locale }: { topic: BoardTopic; status?: Status; showTier: boolean; locale: Locale }) {
  const t = UI[locale];
  const pct = Math.round(topic.pctMust * 100);
  const tier = showTier ? topic.tier : null;
  const tierText = tier && t.tier[tier];
  const statusText = status && t.status[status];
  return (
    <button
      type="button"
      onClick={() => setHash(topic.id)}
      title={[topic.title, tierText, t.pctMust(pct), statusText].filter(Boolean).join(" · ")}
      className={cn(
        "relative flex w-full items-center gap-2 rounded-md border border-border bg-card py-1.5 pr-2 pl-3.5 text-left outline-none transition-colors",
        "hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        tier === "core" && "border-foreground/35",
        tier === "optional" && "border-dashed",
        status && STATUS_NODE[status],
      )}
    >
      {tier && <span className={cn("absolute inset-y-1.5 left-1 w-1 rounded-full", TIER_RAIL[tier])} aria-hidden />}
      <span className={cn("min-w-0 flex-1 text-sm leading-snug font-medium", status === "skip" && "line-through")}>
        {topic.title}
        <span className="sr-only">
          {tierText ? ` · ${tierText}` : ""}
          {statusText ? ` · ${statusText}` : ""}
        </span>
      </span>
      {status === "done" && <Check className="size-3.5 shrink-0 text-ok-foreground" aria-hidden />}
      {status === "learning" && <span className="size-2 shrink-0 rounded-full bg-warn" aria-hidden />}
      <span className="shrink-0 text-micro tabular-nums text-muted-foreground" aria-hidden>
        {pct}%
      </span>
    </button>
  );
}

/** A stack of topic nodes on one side of the spine; one column under the section on phones. */
function TopicCluster({
  side,
  topics,
  progress,
  showTier,
  locale,
}: {
  side: "left" | "right";
  topics: BoardTopic[];
  progress: Progress;
  showTier: boolean;
  locale: Locale;
}) {
  return (
    <ul className={cn("flex flex-col gap-1.5 pl-8 md:pl-0", side === "left" ? "md:items-end" : "md:items-start")}>
      {topics.map((topic) => (
        <li
          key={topic.id}
          data-topic-node
          className="w-full md:max-w-72"
        >
          <TopicNode topic={topic} status={progress[topic.id]} showTier={showTier} locale={locale} />
        </li>
      ))}
    </ul>
  );
}

/**
 * The roadmap as a diagram: sections sit on a vertical spine, their topics hang in compact stacks
 * left and right. A node opens the topic panel; `#topic-id` links to it.
 */
export function RoadmapBoard({ data }: { data: BoardData }) {
  const { locale } = data;
  const t = UI[locale];
  const [progress, setProgress] = useProgress(data.slug);
  const showTier = data.sample === "ok";
  const hash = useHash();
  const openId = Object.hasOwn(data.topics, hash) ? hash : null;

  const setStatus = (id: string, status: Status | null) => {
    const next: Progress = { ...progress };
    if (status) next[id] = status;
    else delete next[id];
    setProgress(next);
  };

  return (
    <>
      <section className="rounded-lg bg-muted/40 ring-1 ring-border/80" aria-label={data.title}>
        <div className="flex flex-col gap-1.5 border-b border-border/80 px-4 py-3 md:px-6">
          {showTier && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {TIERS.map((tier) => (
                <TierLabel key={tier} tier={tier} locale={locale} className="text-foreground" />
              ))}
            </div>
          )}
          <p className="text-xs text-muted-foreground">{showTier ? t.legend : data.sample === "one_employer" ? t.oneEmployerSample : t.smallSample}</p>
        </div>

        <div className="relative">
          <RoadmapLines />
          <ol className="flex flex-col gap-8 px-4 py-5 md:gap-10 md:px-6 md:py-8">
            {data.sections.map((section, index) => {
              const half = Math.ceil(section.topics.length / 2);
              const left = section.topics.slice(0, half);
              const right = section.topics.slice(half);
              return (
                <li
                  key={section.id}
                  data-section
                  className="relative flex flex-col gap-2 md:grid md:grid-cols-[minmax(0,1fr)_15rem_minmax(0,1fr)] md:items-center md:gap-0 lg:grid-cols-[minmax(0,1fr)_21rem_minmax(0,1fr)]"
                >
                  <div className={cn("relative flex md:order-2 md:justify-center", index % 2 ? "md:left-5 lg:left-8" : "md:-left-5 lg:-left-8")}>
                    <h2
                      data-section-node
                      className="w-fit max-w-full rounded-lg border-2 border-foreground bg-brand-muted px-3.5 py-2 text-center font-heading text-sm leading-snug font-semibold text-balance text-foreground md:max-w-44"
                    >
                      {section.title}
                    </h2>
                  </div>
                  <div className="md:order-1">
                    <TopicCluster side="left" topics={left} progress={progress} showTier={showTier} locale={locale} />
                  </div>
                  <div className="md:order-3">
                    <TopicCluster side="right" topics={right} progress={progress} showTier={showTier} locale={locale} />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <TopicPanel
        data={data}
        topicId={openId}
        status={(openId && progress[openId]) || null}
        onStatus={(status) => openId && setStatus(openId, status)}
        onClose={() => setHash(null)}
      />
    </>
  );
}
