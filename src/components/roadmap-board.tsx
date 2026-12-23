"use client";

import { Check } from "lucide-react";
import type { Locale, Tier } from "../../scripts/lib/types.ts";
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
  skip: "opacity-55",
};

/** One topic as a small node: tier rail, title, share of jobs requiring it. */
function TopicNode({ topic, status, locale }: { topic: BoardTopic; status?: Status; locale: Locale }) {
  const t = UI[locale];
  const pct = Math.round(topic.pctMust * 100);
  const tierText = t.tier[topic.tier];
  const statusText = status && t.status[status];
  return (
    <button
      type="button"
      onClick={() => setHash(topic.id)}
      title={[topic.title, tierText, t.pctMust(pct), statusText].filter(Boolean).join(" · ")}
      className={cn(
        "relative flex w-full items-center gap-2 rounded-md border border-border bg-card py-1.5 pr-2 pl-3.5 text-left outline-none transition-colors",
        "hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        topic.tier === "core" && "border-foreground/35",
        topic.tier === "optional" && "border-dashed",
        status && STATUS_NODE[status],
      )}
    >
      <span className={cn("absolute inset-y-1.5 left-1 w-1 rounded-full", TIER_RAIL[topic.tier])} aria-hidden />
      <span className={cn("min-w-0 flex-1 text-sm leading-snug font-medium", status === "skip" && "line-through")}>
        {topic.title}
        <span className="sr-only">
          {" "}
          · {tierText}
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

/**
 * A stack of topic nodes on one side of the spine. On phones every node hangs off a spine on the left;
 * from `md` each side draws a dashed bracket that meets the section node in the middle.
 */
function TopicCluster({
  side,
  topics,
  progress,
  locale,
}: {
  side: "left" | "right";
  topics: BoardTopic[];
  progress: Progress;
  locale: Locale;
}) {
  const last = topics.length - 1;
  return (
    <ul className={cn("flex flex-col", side === "left" ? "md:items-end" : "md:items-start")}>
      {topics.map((topic, index) => (
        <li
          key={topic.id}
          className={cn(
            "relative w-full py-[3px] pl-8 md:max-w-72",
            // Tick from the spine (phones) or from the bracket (md+) to the node.
            "after:absolute after:top-1/2 after:left-3 after:w-5 after:border-t-2 after:border-dashed after:border-brand/45",
            // The bracket: a dashed vertical joining the ticks, from the first node's middle to the last's.
            "before:hidden md:before:absolute md:before:block md:before:border-l-2 md:before:border-dashed md:before:border-brand/45",
            index === 0 ? "md:before:top-1/2" : "md:before:top-0",
            index === last ? "md:before:bottom-1/2" : "md:before:bottom-0",
            last === 0 && "md:before:hidden",
            side === "left"
              ? "md:pr-5 md:pl-0 md:before:right-0 md:after:right-0 md:after:left-auto"
              : "md:pl-5 md:before:left-0 md:after:left-0",
          )}
        >
          <TopicNode topic={topic} status={progress[topic.id]} locale={locale} />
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
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {TIERS.map((tier) => (
            <TierLabel key={tier} tier={tier} locale={locale} className="text-foreground" />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">{t.legend}</p>
      </div>

      <ol
        className={cn(
          "relative flex flex-col gap-7 pb-2",
          // The spine: left on phones, centred from md.
          "before:absolute before:inset-y-0 before:left-3 before:w-[3px] before:-translate-x-1/2 before:rounded-full before:bg-brand/70 md:before:left-1/2",
        )}
      >
        {data.sections.map((section) => {
          const half = Math.ceil(section.topics.length / 2);
          const left = section.topics.slice(0, half);
          const right = section.topics.slice(half);
          return (
            <li
              key={section.id}
              className="flex flex-col gap-2 md:grid md:grid-cols-[minmax(0,1fr)_13rem_minmax(0,1fr)] md:items-center md:gap-0"
            >
              <div className="relative flex md:order-2 md:items-center md:justify-center md:self-stretch">
                {/* Dashed arms from the section node out to each side's bracket. */}
                {left.length > 0 && (
                  <span className="absolute top-1/2 right-1/2 left-0 hidden border-t-2 border-dashed border-brand/45 md:block" aria-hidden />
                )}
                {right.length > 0 && (
                  <span className="absolute top-1/2 right-0 left-1/2 hidden border-t-2 border-dashed border-brand/45 md:block" aria-hidden />
                )}
                <h2 className="relative z-10 w-fit max-w-full rounded-lg border-2 border-foreground bg-brand-muted px-3.5 py-2 text-center font-heading text-sm leading-snug font-semibold text-foreground">
                  {section.title}
                </h2>
              </div>
              <div className="md:order-1">
                <TopicCluster side="left" topics={left} progress={progress} locale={locale} />
              </div>
              <div className="md:order-3">
                <TopicCluster side="right" topics={right} progress={progress} locale={locale} />
              </div>
            </li>
          );
        })}
      </ol>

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
