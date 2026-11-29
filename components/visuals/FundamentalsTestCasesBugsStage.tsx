"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { movesSoFar, stateAt, visitedStates, type StateId } from "@/lib/visuals/fundamentals-test-cases-bugs";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; name: { en: string; bn: string } };

/** The states of the page's diagram: five in a row, Rejected and Deferred above, Reopen below. */
const PLACE: Record<StateId, Place> = {
  new: { x: 100, y: 300, w: 46, tone: "violet", icon: "plus", name: { en: "New", bn: "নতুন" } },
  open: { x: 250, y: 300, w: 46, tone: "yellow", icon: "user", name: { en: "Open", bn: "ওপেন" } },
  fixed: { x: 400, y: 300, w: 46, tone: "blue", icon: "change", name: { en: "Fixed", bn: "ফিক্সড" } },
  retest: { x: 550, y: 300, w: 46, tone: "yellow", icon: "replay", name: { en: "Retest", bn: "রিটেস্ট" } },
  closed: { x: 700, y: 300, w: 46, tone: "green", icon: "tick", name: { en: "Closed", bn: "বন্ধ" } },
  rejected: { x: 100, y: 140, w: 42, tone: "violet", icon: "collapse", name: { en: "Rejected", bn: "বাতিল" } },
  deferred: { x: 250, y: 140, w: 42, tone: "blue", icon: "clock", name: { en: "Deferred", bn: "স্থগিত" } },
  reopen: { x: 475, y: 430, w: 42, tone: "yellow", icon: "back", name: { en: "Reopen", bn: "রিওপেন" } },
};

const EDGES: readonly (readonly [StateId, StateId])[] = [
  ["new", "open"],
  ["open", "fixed"],
  ["fixed", "retest"],
  ["retest", "closed"],
  ["new", "rejected"],
  ["open", "deferred"],
  ["retest", "reopen"],
  ["reopen", "fixed"],
];

const r2 = (n: number) => Math.round(n * 100) / 100;
const hOf = (w: number) => w * 1.155;

/** Where a link starts or ends: just outside the cube, on the line to the other cube. */
function anchor(id: StateId, toward: StateId): readonly [number, number] {
  const a = PLACE[id];
  const b = PLACE[toward];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const r = Math.abs(ux) * a.w + Math.abs(uy) * hOf(a.w) + 7;
  return [r2(a.x + ux * r), r2(a.y + uy * r)];
}

/** The bug sits on the upper right edge of its cube (below Reopen it sits at the side). */
function bugAt(id: StateId): readonly [number, number] {
  const p = PLACE[id];
  if (id === "reopen") return [p.x + 64, p.y + 6];
  return [r2(p.x + p.w * 0.6), r2(p.y - hOf(p.w) / 2 - 12)];
}

const NOTE: Record<StateId, { en: string; bn: string }> = {
  new: { en: "not reviewed yet", bn: "এখনো দেখা হয়নি" },
  open: { en: "with a developer", bn: "ডেভেলপারের কাছে" },
  fixed: { en: "fix is in a build", bn: "ফিক্স বিল্ডে আছে" },
  retest: { en: "failed test runs again", bn: "ব্যর্থ টেস্ট আবার চলে" },
  reopen: { en: "failure still occurs", bn: "ব্যর্থতা এখনো ঘটে" },
  closed: { en: "fix is confirmed", bn: "ফিক্স নিশ্চিত" },
  rejected: { en: "not a defect", bn: "ত্রুটি নয়" },
  deferred: { en: "later release", bn: "পরের রিলিজে" },
};
const NOTE_FIXED_AGAIN = { en: "fixed again, retest next", bn: "আবার ঠিক, এরপর রিটেস্ট" };

/** A small bug: a body, a head and legs. Drawn at (0, 0). */
function Bug({ colour }: { colour: string }) {
  return (
    <g stroke="#1d1b18" strokeWidth="2" strokeLinecap="round" fill="none">
      <path d="M-9 -6L-15 -10M-10 0L-16 0M-9 6L-15 10M9 -6L15 -10M10 0L16 0M9 6L15 10" />
      <ellipse cx="0" cy="2" rx="9" ry="11" fill={colour} />
      <circle cx="0" cy="-11" r="5" fill={colour} />
      <path d="M0 -6V12" strokeWidth="1.2" opacity="0.5" />
    </g>
  );
}

/** One bug moving through the states of the life cycle, with a switch for a passing or failing retest. */
export function FundamentalsTestCasesBugsStage({ step, reduced, onLive }: StageProps) {
  const [passes, setPasses] = useState(true);
  const label = useBn("A bug moves through its states: New, Open, Fixed, Retest, Closed, Reopen", "একটা বাগ তার অবস্থাগুলো পার হয়: New, Open, Fixed, Retest, Closed, Reopen");
  const group = useBn("Retest result", "রিটেস্টের ফল");
  const passLabel = useBn("Retest passes", "রিটেস্ট পাস করে");
  const failLabel = useBn("Retest fails", "রিটেস্ট ব্যর্থ হয়");

  const current = stateAt(step, passes);
  const visited = visitedStates(step, passes);
  const moves = movesSoFar(step, passes);
  const lastMove = moves.length > 0 ? moves[moves.length - 1] : null;
  const sideStep = step >= 6;
  const bug = bugAt(current);
  const bugColour = current === "closed" ? "#4f9a58" : "#d0683a";
  const note = step === 5 && !passes ? NOTE_FIXED_AGAIN : NOTE[current];
  const closed = current === "closed";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        {(Object.keys(PLACE) as StateId[]).map((id) => {
          const p = PLACE[id];
          return <Tile key={id} x={p.x} y={p.y + p.w * 0.75} w={p.w * 1.55} active={id === current} />;
        })}

        {EDGES.map(([from, to]) => {
          const taken = moves.some((m) => m[0] === from && m[1] === to);
          const skipped = from === "retest" && to === "closed" && !passes && step >= 4;
          const state = skipped ? "skipped" : !taken ? "idle" : to === "closed" ? "response" : "request";
          const a = anchor(from, to);
          const b = anchor(to, from);
          const isLast = lastMove !== null && lastMove[0] === from && lastMove[1] === to;
          const showDot = !reduced && taken && (isLast || sideStep);
          return (
            <g key={`${from}-${to}`}>
              <Link id={`bug-link-${from}-${to}`} from={a} to={b} state={state} bend={0} />
              {showDot ? <Traveller path={linkPath(a, b, 0)} colour={to === "closed" ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}

        {(Object.keys(PLACE) as StateId[]).map((id) => {
          const p = PLACE[id];
          return <IsoCube key={id} x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={id === current} dim={!visited.includes(id)} lines={[<SvgT key={id} en={p.name.en} bn={p.name.bn} />]} />;
        })}

        {step >= 3 && step <= 5 ? (
          step === 3 ? (
            <Pill className="dts-hop" x={620} y={140} en="confirmation test" bn="কনফার্মেশন টেস্ট" />
          ) : (
            <Pill className="dts-hop" x={620} y={140} en={passes ? "retest passes" : "retest fails"} bn={passes ? "রিটেস্ট পাস" : "রিটেস্ট ব্যর্থ"} tone={passes ? "green" : "paper"} />
          )
        ) : null}

        {sideStep ? (
          <g>
            <Pill className="dts-hop" x={PLACE.rejected.x} y={68} en={NOTE.rejected.en} bn={NOTE.rejected.bn} />
            <Pill className="dts-hop" x={PLACE.deferred.x} y={68} en={NOTE.deferred.en} bn={NOTE.deferred.bn} />
          </g>
        ) : (
          <Pill className="dts-hop" x={200} y={455} en={note.en} bn={note.bn} tone={closed ? "green" : "paper"} />
        )}

        {sideStep ? null : <Pill className="dts-hop" x={680} y={450} en={closed ? "closed · confirmed" : "not closed yet"} bn={closed ? "বন্ধ · নিশ্চিত" : "এখনো বন্ধ নয়"} tone={closed ? "green" : "paper"} />}

        <g style={{ transform: `translate(${bug[0]}px, ${bug[1]}px)`, transition: reduced ? undefined : "transform 600ms ease" }}>
          <Bug colour={bugColour} />
        </g>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={passes} aria-label={passLabel} onClick={() => { setPasses(true); onLive(true); }}>
          <T en="Retest passes" bn="রিটেস্ট পাস করে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!passes} aria-label={failLabel} onClick={() => { setPasses(false); onLive(false); }}>
          <T en="Retest fails" bn="রিটেস্ট ব্যর্থ হয়" />
        </button>
      </div>
    </div>
  );
}
