"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BRANCH,
  COMMITS,
  FILE,
  ORIGIN_AHEAD,
  caseFromLive,
  commandFor,
  commitsAt,
  mainMoved,
  mergePaused,
  parentsOfMainTip,
  pointersAt,
  type CommitId,
  type MergeCase,
} from "@/lib/visuals/git-basics-branch-merge";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const CUBE_W = 24;
const POS: Record<CommitId, Pt> = {
  C1: [80, 190],
  C2: [200, 190],
  C3: [320, 330],
  C4: [320, 190],
  C5: [440, 190],
};
const ORIGIN = { x: 690, y: 250, w: 56 };
const ORIGIN_PT: Pt = [ORIGIN.x, ORIGIN.y];

/** Where a link starts or ends: on the edge of a shape, not in its middle. */
function anchor(from: Pt, toward: Pt, r: number): Pt {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

function tone(id: CommitId): Tone {
  if (id === "C5") return "green";
  return COMMITS[id].lane === "main" ? "blue" : "violet";
}

type Words = { en: string; bn: string };

/** The one-line note of each step, for the selected case. */
function noteFor(step: number, c: MergeCase): Words {
  if (step <= 0) return { en: "each commit moves main", bn: "প্রতি commit-এ main সরে" };
  if (step === 1) return { en: "two pointers, one commit", bn: "দুই pointer, এক commit" };
  if (step === 2) return { en: `${BRANCH} is 1 commit ahead`, bn: `${BRANCH} 1 commit এগিয়ে` };
  if (step === 3) return mainMoved(c) ? { en: "main moved: branches diverge", bn: "main সরেছে: ব্রাঞ্চ আলাদা" } : { en: "main did not move", bn: "main সরেনি" };
  if (step === 4) return mainMoved(c) ? { en: "three-way: tips + ancestor", bn: "তিন দিক: মাথা + ancestor" } : { en: "C2 is directly behind C3", bn: "C2 ঠিক C3-র পিছনে" };
  if (step === 5) {
    if (!mainMoved(c)) return { en: "fast-forward: pointer moves", bn: "fast-forward: pointer সরে" };
    return mergePaused(step, c) ? { en: "merge paused: markers added", bn: "মার্জ থামল: marker বসল" } : { en: "new commit, 2 parents", bn: "নতুন commit, 2 parent" };
  }
  if (step === 6) {
    if (!mainMoved(c)) return { en: "no new commit: 1 parent", bn: "নতুন commit নেই: 1 parent" };
    return c === "conflict" ? { en: "fixed and committed: 2 parents", bn: "ঠিক করে commit: 2 parent" } : { en: "merge done: 2 parents", bn: "মার্জ শেষ: 2 parent" };
  }
  return { en: "fetch first, then push", bn: "আগে fetch, তারপর push" };
}

/** A commit chain with the branch pointers over it, and a control for how the two branches meet. */
export function GitBasicsBranchMergeStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<MergeCase>(caseFromLive(undefined));
  const commits = commitsAt(step, mode);
  const ptr = pointersAt(step, mode);
  const paused = mergePaused(step, mode);
  const diverged = mainMoved(mode);
  const tip = POS[ptr.main];
  const parents = parentsOfMainTip(step, mode);
  const note = noteFor(step, mode);
  const command = commandFor(step, mode);

  const label = useBn(
    `Git branches and merge, step ${step + 1}, main tip has ${parents} parent${parents === 1 ? "" : "s"}`,
    `Git ব্রাঞ্চ আর মার্জ, ধাপ ${step + 1}, main-এর মাথার parent ${parents}টি`,
  );
  const group = useBn("Did main move?", "main কি সরেছে?");
  const ffText = useBn("Main did not move", "main সরেনি");
  const mergeText = useBn("Main moved", "main সরেছে");
  const conflictText = useBn("Main moved, same line", "main সরেছে, একই লাইন");
  const commandPrefix = useBn("run: ", "চালান: ");

  // Which commits glow at this step.
  const active = new Set<CommitId>();
  if (step <= 1) active.add("C2");
  else if (step === 2) active.add("C3");
  else if (step === 3) active.add(ptr.main);
  else if (step === 4) {
    active.add(ptr.main);
    active.add("C3");
    if (diverged) active.add("C2");
  } else active.add(ptr.main);

  const edges: { from: CommitId; to: CommitId; ghost: boolean }[] = [];
  for (const id of commits) for (const p of COMMITS[id].parents) edges.push({ from: p, to: id, ghost: id === "C5" && paused });

  // Branch labels: main above its commit (right of a commit in the lower lane), the branch below.
  const mainOnLower = COMMITS[ptr.main].lane === "feature";
  const mainPill: Pt = mainOnLower ? [POS[ptr.main][0] + 50, POS[ptr.main][1] - 46] : [POS[ptr.main][0], POS[ptr.main][1] - 46];
  const featurePill: Pt | null = ptr.feature ? [POS[ptr.feature][0], POS[ptr.feature][1] + 56] : null;
  const headMain = ptr.head === "main";

  // The push link, from the main tip to origin.
  const pa = anchor(tip, ORIGIN_PT, 34);
  const pb = anchor(ORIGIN_PT, tip, ORIGIN.w + 10);
  const pushPath = linkPath(pa, pb, 0);
  const pushMid: Pt = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2];

  // The merge dot at step 5: the pointer moves (fast-forward) or the branch joins the new commit.
  const mergeFrom: CommitId = diverged ? "C3" : "C2";
  const mergeTo: CommitId = diverged ? "C5" : "C3";
  const mergePath = linkPath(anchor(POS[mergeFrom], POS[mergeTo], 34), anchor(POS[mergeTo], POS[mergeFrom], 34), 0);

  const choose = (next: MergeCase) => {
    setMode(next);
    onLive(next);
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Pill x={140} y={44} en="your laptop · local" bn="আপনার ল্যাপটপ · লোকাল" tone="green" />
        <Pill className="dts-hop" x={300} y={100} en={note.en} bn={note.bn} />

        {commits.map((id) => (
          <Tile key={`t-${id}`} x={POS[id][0]} y={POS[id][1] + CUBE_W * 0.75} w={CUBE_W * 1.55} active={active.has(id)} />
        ))}
        <Tile x={ORIGIN.x} y={ORIGIN.y + ORIGIN.w * 0.75} w={ORIGIN.w * 1.55} active={step >= 7} />

        {edges.map((e) => (
          <Link key={`${e.from}-${e.to}`} id={`gbm-link-${e.to}-${e.from}`} from={anchor(POS[e.from], POS[e.to], 34)} to={anchor(POS[e.to], POS[e.from], 34)} state={e.ghost ? "skipped" : "response"} bend={0} />
        ))}
        {step >= 7 ? <Link id="gbm-link-push" from={pa} to={pb} state="skipped" bend={0} /> : null}
        {!reduced && step === 5 ? <Traveller path={mergePath} colour="#d0683a" /> : null}
        {!reduced && step >= 7 ? <Traveller path={pushPath} reverse colour="#4f9a58" /> : null}
        {step >= 7 ? <Pill className="dts-hop" x={pushMid[0]} y={pushMid[1]} en="push rejected" bn="push reject" /> : null}

        {commits.map((id) => (
          <IsoCube
            key={id}
            x={POS[id][0]}
            y={POS[id][1]}
            w={CUBE_W}
            tone={tone(id)}
            active={active.has(id)}
            dim={id === "C5" && paused}
            lines={[<SvgT key="n" en={id} bn={id} />]}
          />
        ))}
        <IsoCube x={ORIGIN.x} y={ORIGIN.y} w={ORIGIN.w} tone="yellow" icon="server" active={step >= 7} dim={step < 7} lines={[<SvgT key="a" en="origin" bn="origin" />, <SvgT key="b" en="remote" bn="রিমোট" />]} />
        {step >= 7 ? <Pill className="dts-hop" x={ORIGIN.x} y={ORIGIN.y - ORIGIN.w * 1.155 - 18} en={`teammate pushed first · ${ORIGIN_AHEAD}`} bn={`সহকর্মী আগে push · ${ORIGIN_AHEAD}`} /> : null}

        <Pill className="dts-hop" x={mainPill[0]} y={mainPill[1]} en={headMain ? "HEAD → main" : "main"} bn={headMain ? "HEAD → main" : "main"} tone={headMain ? "green" : "paper"} />
        {featurePill ? <Pill className="dts-hop" x={featurePill[0]} y={featurePill[1]} en={headMain ? BRANCH : `HEAD → ${BRANCH}`} bn={headMain ? BRANCH : `HEAD → ${BRANCH}`} tone={headMain ? "paper" : "green"} /> : null}
        {step === 4 && diverged ? <Pill className="dts-hop" x={190} y={144} en="common ancestor" bn="কমন ancestor" /> : null}
        {paused ? <Pill className="dts-hop" x={POS.C5[0]} y={POS.C5[1] - 46} en={`conflict: 1 file`} bn={`কনফ্লিক্ট: 1 ফাইল`} /> : null}
        {paused ? <Pill className="dts-hop" x={500} y={POS.C5[1] + 56} en={FILE} bn={`ফাইল ${FILE}`} /> : null}

        <Pill x={320} y={452} en={`run: ${command}`} bn={`${commandPrefix}${command}`} tone="green" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "fast-forward"} aria-label={ffText} onClick={() => choose("fast-forward")}>
          <T en="Main did not move" bn="main সরেনি" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "merge-commit"} aria-label={mergeText} onClick={() => choose("merge-commit")}>
          <T en="Main moved" bn="main সরেছে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "conflict"} aria-label={conflictText} onClick={() => choose("conflict")}>
          <T en="Main moved, same line" bn="main সরেছে, একই লাইন" />
        </button>
      </div>
    </div>
  );
}
