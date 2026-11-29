"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ALLOWLIST, BLAST, FAILED_TESTS, FINDINGS, ISSUE_COUNT, NOTES_TOTAL, AC_TOTAL, PR, REPORTS_TOTAL, SHOWN_AT, toolLabel } from "@/lib/visuals/case-pr-review";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; shownAt: number; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const NODES: readonly Place[] = [
  { icon: "steps", x: 140, y: 130, w: 48, tone: "violet", shownAt: 0, face: [{ en: "Issues", bn: "issue" }, { en: `#1–#${ISSUE_COUNT}`, bn: `#1–#${ISSUE_COUNT}` }] },
  { icon: "db", x: 310, y: 240, w: 48, tone: "blue", shownAt: SHOWN_AT.notes, face: [{ en: "Notes", bn: "নোট" }, { en: `${NOTES_TOTAL}`, bn: `${NOTES_TOTAL}টা` }] },
  { icon: "change", x: 480, y: 130, w: 48, tone: "yellow", shownAt: SHOWN_AT.pr, face: [{ en: `PR #${PR.number}`, bn: `PR #${PR.number}` }, { en: `${PR.files} files`, bn: `${PR.files}টা file` }] },
  { icon: "user", x: 650, y: 240, w: 52, tone: "violet", shownAt: SHOWN_AT.reviewer, face: [{ en: "Reviewer", bn: "রিভিউয়ার" }, { en: "fresh", bn: "নতুন" }] },
  { icon: "globe", x: 480, y: 395, w: 48, tone: "blue", shownAt: SHOWN_AT.blast, face: [{ en: "Blast", bn: "ব্লাস্ট" }, { en: "radius", bn: "রেডিয়াস" }] },
];
const LAPTOP = { x: 130, y: 395 };

/** Where a link starts or ends: on the edge of the cube. */
function anchor(i: number, toward: readonly [number, number]): readonly [number, number] {
  const n = NODES[i];
  const dx = toward[0] - n.x;
  const dy = toward[1] - n.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = n.w + 10;
  return [Math.round((n.x + (dx / len) * r) * 100) / 100, Math.round((n.y + (dy / len) * r) * 100) / 100];
}

/** Seven small report sheets under the reviewer. */
const SHEETS = Array.from({ length: REPORTS_TOTAL }, (_, k) => 650 - ((REPORTS_TOTAL - 1) * 20) / 2 + k * 20);

/** From seven issues to a reviewed PR, with a switch for how the reviewer is made read-only. */
export function CasePrReviewStage({ step, reduced, onLive }: StageProps) {
  const [enforced, setEnforced] = useState(false);
  const label = useBn("From seven issues to a reviewed PR", "সাতটা issue থেকে রিভিউ-করা PR");
  const group = useBn("How the reviewer is read-only", "রিভিউয়ার কীভাবে read-only");
  const promptOnly = useBn("Prompt only", "শুধু prompt");
  const toolsList = useBn("Tools list", "tools list");
  const tools = toolLabel(enforced);
  const toolPill = enforced ? { en: `${tools} tools`, bn: `${tools}টা টুল` } : { en: "all tools", bn: "সব টুল" };
  const failedIds = `${FAILED_TESTS[0]}${FAILED_TESTS.slice(1).map((t) => ` · ${t.slice(3)}`).join("")}`;
  const centres = NODES.map((n): readonly [number, number] => [n.x, n.y]);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === SHOWN_AT.notes || step === SHOWN_AT.gaps} />
        {NODES.map((n, i) => (
          <Tile key={`tile-${i}`} x={n.x} y={n.y + n.w * 0.75} w={n.w * 1.55} active={step === n.shownAt || (i === 4 && step === SHOWN_AT.predictions)} />
        ))}
        {NODES.slice(1).map((n, k) => {
          const shown = step >= n.shownAt;
          const active = step === n.shownAt;
          const a = anchor(k, centres[k + 1]);
          const b = anchor(k + 1, centres[k]);
          return (
            <g key={`link-${k}`}>
              <Link id={`pr-review-link-${k}`} from={a} to={b} state={shown ? (active ? "request" : "response") : "idle"} />
              {!reduced && active ? <Traveller path={linkPath(a, b)} colour="#d0683a" /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === SHOWN_AT.notes || step === SHOWN_AT.gaps} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · QA" bn="আপনি · QA" tone="green" />

        {NODES.map((n, i) => {
          const shown = step >= n.shownAt;
          const reviewerTone: Tone = enforced ? "green" : "violet";
          const icon: IconName = i === 3 && enforced ? "tick" : n.icon;
          return (
            <IsoCube
              key={`cube-${i}`}
              x={n.x}
              y={n.y}
              w={n.w}
              tone={i === 3 ? reviewerTone : n.tone}
              icon={icon}
              active={step === n.shownAt}
              dim={!shown}
              lines={n.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)}
            />
          );
        })}

        {step === 0 ? <Pill x={140} y={57} en="no criteria yet" bn="ক্রাইটেরিয়া নেই" /> : null}
        {step >= SHOWN_AT.notes ? <Pill x={310} y={317} en={`${NOTES_TOTAL} notes · ${AC_TOTAL} AC`} bn={`${NOTES_TOTAL}টা note · ${AC_TOTAL} AC`} tone="green" /> : null}
        {step >= SHOWN_AT.gaps ? <Pill x={310} y={347} en="Gap: check order" bn="ফাঁক: check-এর ক্রম" /> : null}
        {step >= SHOWN_AT.pr ? <Pill x={480} y={57} en={`+${PR.added} / −${PR.removed}`} bn={`+${PR.added} / −${PR.removed}`} /> : null}
        {step >= SHOWN_AT.reviewer ? <Pill x={650} y={162} en={toolPill.en} bn={toolPill.bn} tone={enforced ? "green" : "paper"} /> : null}
        {step === SHOWN_AT.reviewer ? <Pill x={650} y={322} en="fresh context" bn="নতুন context" /> : null}
        {step >= SHOWN_AT.reports ? <Pill x={650} y={322} en={`${REPORTS_TOTAL} reports · ${FINDINGS.important} Important`} bn={`${REPORTS_TOTAL}টা রিপোর্ট · ${FINDINGS.important} Important`} tone="green" /> : null}
        {step >= SHOWN_AT.reports
          ? SHEETS.map((sx) => <rect key={sx} x={sx - 7} y={345} width={14} height={18} rx={2} fill="#fffaf2" stroke="#1d1b18" strokeWidth={1.8} />)
          : null}
        {step >= SHOWN_AT.blast ? <Pill x={480} y={472} en={`${BLAST.endpoints} endpoints · ${BLAST.pages} pages`} bn={`${BLAST.endpoints}টা endpoint · ${BLAST.pages}টা page`} /> : null}
        {step >= SHOWN_AT.predictions ? <Pill x={650} y={430} en={`failed: ${failedIds}`} bn={`ফেল: ${failedIds}`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!enforced} aria-label={promptOnly} onClick={() => { setEnforced(false); onLive(false); }}>
          <T en="Prompt only" bn="শুধু prompt" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={enforced} aria-label={toolsList} onClick={() => { setEnforced(true); onLive(true); }}>
          <T en={`Tools list (${ALLOWLIST.length})`} bn={`tools list (${ALLOWLIST.length}টা)`} />
        </button>
      </div>
    </div>
  );
}
