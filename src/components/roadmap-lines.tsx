"use client";

import { useEffect, useRef, useState } from "react";

interface Lines {
  spine: string;
  branches: string;
}

/** Below this width the diagram is one column, with the spine on its left. */
const WIDE = "(min-width: 48rem)";
/** Phones: x of the spine, and the radius of the bend into a topic. */
const RAIL_X = 28;
const BEND = 10;

/** Curves through the nodes as laid out: the spine joins the sections, a branch leads to each topic. */
function measure(root: HTMLElement): Lines {
  const base = root.getBoundingClientRect();
  const wide = window.matchMedia(WIDE).matches;
  const spine: string[] = [];
  const branches: string[] = [];
  let last: { x: number; y: number } | null = null;
  let railEnd = 0;
  for (const row of root.querySelectorAll<HTMLElement>("[data-section]")) {
    const node = row.querySelector<HTMLElement>("[data-section-node]")?.getBoundingClientRect();
    if (!node) continue;
    const top = node.top - base.top;
    const bottom = node.bottom - base.top;
    const x = wide ? node.left - base.left + node.width / 2 : RAIL_X;
    const y = (top + bottom) / 2;
    if (last && wide) {
      const middle = (last.y + top) / 2;
      spine.push(`M${last.x},${last.y}C${last.x},${middle} ${x},${middle} ${x},${top}`);
    } else if (!last && !wide) {
      spine.push(`M${RAIL_X},${bottom}`);
    }
    last = { x, y: bottom };
    for (const topic of row.querySelectorAll<HTMLElement>("[data-topic-node]")) {
      const box = topic.getBoundingClientRect();
      const ty = box.top - base.top + box.height / 2;
      if (!wide) {
        branches.push(`M${RAIL_X},${ty - BEND}Q${RAIL_X},${ty} ${RAIL_X + BEND},${ty}H${box.left - base.left}`);
        railEnd = ty - BEND;
        continue;
      }
      const left = box.right <= node.left;
      const from = (left ? node.left : node.right) - base.left;
      const to = (left ? box.right : box.left) - base.left;
      const bend = (from + to) / 2;
      branches.push(`M${from},${y}C${bend},${y} ${bend},${ty} ${to},${ty}`);
    }
  }
  if (!wide && spine.length) spine.push(`V${railEnd}`);
  return { spine: spine.join(""), branches: branches.join("") };
}

/** The lines behind the diagram. Its parent holds the nodes and must be `relative`. */
export function RoadmapLines() {
  const ref = useRef<SVGSVGElement>(null);
  const [lines, setLines] = useState<Lines>({ spine: "", branches: "" });

  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    // Also runs once at the start, and again when fonts or a new width move the nodes.
    const observer = new ResizeObserver(() => setLines(measure(root)));
    observer.observe(root);
    for (const node of root.querySelectorAll("[data-section-node], [data-topic-node]")) observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <svg ref={ref} className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none" aria-hidden>
      <path d={lines.branches} className="stroke-brand/55" strokeWidth={1.75} strokeLinecap="round" />
      <path d={lines.spine} className="stroke-brand/80" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}
