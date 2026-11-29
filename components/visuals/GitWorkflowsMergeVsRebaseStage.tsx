"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_RANGE,
  MAX_RANGE,
  MIN_RANGE,
  bisectRun,
  bisectTests,
  mergeLog,
  normalizeRange,
  rangeChain,
  rebaseLog,
  sceneFor,
} from "@/lib/visuals/git-workflows-merge-vs-rebase";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Node = { key: string; label: string; x: number; y: number; tone: Tone; dim?: boolean; active?: boolean };
type Edge = { key: string; from: string; to: string; state: "idle" | "request" | "response" | "skipped"; travel?: boolean };

const COL = { A: 170, B: 270, C: 370, D: 370, E: 470, M: 570, D2: 470, E2: 570, F: 570 };
const TOP = { main: 100, feat: 190 };
const BOT = { main: 330, feat: 420 };
const CUBE_W = 24;
const ANCHOR_R = 32;

const r2 = (v: number) => Math.round(v * 100) / 100;

/** A point on the edge of a commit cube, not in its middle. */
function anchor(a: Node, b: Node): readonly [number, number] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return [r2(a.x + (dx / len) * ANCHOR_R), r2(a.y + (dy / len) * ANCHOR_R)];
}

const STRIP = { x0: 190, width: 420, y: 244, h: 36 };

export function GitWorkflowsMergeVsRebaseStage({ step, reduced, onLive }: StageProps) {
  const [range, setRange] = useState(DEFAULT_RANGE);
  const scene = sceneFor(step);
  const n = normalizeRange(range);
  const tests = bisectTests(n);
  const run = bisectRun(n);
  const chain = rangeChain(n).join(" → ");

  const label = useBn(
    scene.bisect
      ? `Bisect on ${n} commits needs ${tests} tests`
      : `Merge and rebase of the same work: the merge log has ${mergeLog()} commits, the rebase log has ${rebaseLog()}`,
    scene.bisect
      ? `${n}টি commit-এ bisect-এ ${tests}টি test লাগে`
      : `একই কাজের merge আর rebase: merge লগে ${mergeLog()}টি commit, rebase লগে ${rebaseLog()}টি`,
  );
  const group = useBn("Bisect range", "bisect রেঞ্জ");
  const sliderLabel = useBn("Commits in the bad range", "bad রেঞ্জে commit সংখ্যা");

  // ----- the two histories (steps 0 to 5) -----
  const top: Node[] = [
    { key: "tA", label: "A", x: COL.A, y: TOP.main, tone: "blue" },
    { key: "tB", label: "B", x: COL.B, y: TOP.main, tone: "blue" },
    { key: "tC", label: "C", x: COL.C, y: TOP.main, tone: "blue" },
    { key: "tD", label: "D", x: COL.D, y: TOP.feat, tone: "violet" },
    { key: "tE", label: "E", x: COL.E, y: TOP.feat, tone: "violet" },
  ];
  if (scene.merged) top.push({ key: "tM", label: "M", x: COL.M, y: TOP.main, tone: "green", active: step === 1 });
  const bottom: Node[] = [
    { key: "bA", label: "A", x: COL.A, y: BOT.main, tone: "blue" },
    { key: "bB", label: "B", x: COL.B, y: BOT.main, tone: "blue" },
    { key: "bC", label: "C", x: COL.C, y: BOT.main, tone: "blue" },
    { key: "bD", label: "D", x: COL.D, y: BOT.feat, tone: "violet", dim: scene.orphaned, active: step === 0 },
    { key: "bE", label: "E", x: COL.E, y: BOT.feat, tone: "violet", dim: scene.orphaned },
  ];
  if (scene.rebased) {
    bottom.push({ key: "bD2", label: "D'", x: COL.D2, y: BOT.main, tone: "green", active: step === 2 });
    bottom.push({ key: "bE2", label: "E'", x: COL.E2, y: BOT.main, tone: "green", active: step === 2 });
  }
  if (scene.teammate) bottom.push({ key: "bF", label: "F", x: COL.F, y: BOT.feat, tone: "yellow", active: true });
  const all = [...top, ...bottom];
  const byKey = (k: string) => all.find((nd) => nd.key === k) as Node;

  const edges: Edge[] = [
    { key: "tAB", from: "tA", to: "tB", state: "response" },
    { key: "tBC", from: "tB", to: "tC", state: "response" },
    { key: "tBD", from: "tB", to: "tD", state: "request" },
    { key: "tDE", from: "tD", to: "tE", state: "request" },
    { key: "bAB", from: "bA", to: "bB", state: "response" },
    { key: "bBC", from: "bB", to: "bC", state: "response" },
    { key: "bBD", from: "bB", to: "bD", state: scene.orphaned ? "skipped" : "request" },
    { key: "bDE", from: "bD", to: "bE", state: scene.orphaned ? "skipped" : "request" },
  ];
  if (scene.merged) {
    edges.push({ key: "tCM", from: "tC", to: "tM", state: "response" });
    edges.push({ key: "tEM", from: "tE", to: "tM", state: "request", travel: step === 1 });
  }
  if (scene.rebased) {
    edges.push({ key: "bCD2", from: "bC", to: "bD2", state: "response", travel: step === 2 });
    edges.push({ key: "bD2E2", from: "bD2", to: "bE2", state: "response" });
  }
  if (scene.teammate) edges.push({ key: "bEF", from: "bE", to: "bF", state: "request" });

  const topNote = scene.summary
    ? { en: `${mergeLog()} commits · fork`, bn: `${mergeLog()}টা commit · ফর্ক` }
    : scene.merged
      ? { en: "M: new commit", bn: "M: নতুন commit" }
      : null;
  const bottomNote = scene.summary
    ? { en: `${rebaseLog()} commits · line`, bn: `${rebaseLog()}টা commit · লাইন` }
    : scene.rebased
      ? { en: "D', E': new commits", bn: "D', E': নতুন commit" }
      : null;
  const underNote =
    step === 5
      ? { en: "F is built on old E", bn: "F পুরোনো E-র ওপর" }
      : scene.orphaned
        ? { en: "old D, E abandoned", bn: "পুরোনো D, E বাদ" }
        : null;

  // ----- the bisect strip (steps 6 and 7) -----
  const gap = n > 32 ? 1 : 2;
  const cw = r2((STRIP.width - gap * (n - 1)) / n);
  const cellX = (i: number) => r2(STRIP.x0 + (i - 1) * (cw + gap));
  const testNo = new Map(run.probes.map((p, k) => [p.index, k + 1] as const));
  const probeBad = new Map(run.probes.map((p) => [p.index, p.bad] as const));
  const cells = Array.from({ length: n }, (_, k) => k + 1);
  const firstBadX = r2(cellX(run.firstBad) + cw / 2);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {!scene.bisect ? (
          <g>
            {all.map((nd) => (
              <Tile key={`tile-${nd.key}`} x={nd.x} y={nd.y + 24} w={40} active={!!nd.active} />
            ))}
            {edges.map((e) => {
              const a = byKey(e.from);
              const b = byKey(e.to);
              const p1 = anchor(a, b);
              const p2 = anchor(b, a);
              return (
                <g key={e.key}>
                  <Link id={`gwmr-${e.key}`} from={p1} to={p2} state={e.state} bend={0} />
                  {e.travel && !reduced ? <Traveller path={linkPath(p1, p2, 0)} colour="#d0683a" /> : null}
                </g>
              );
            })}
            {all.map((nd) => (
              <IsoCube key={nd.key} x={nd.x} y={nd.y} w={CUBE_W} tone={nd.tone} active={!!nd.active} dim={!!nd.dim} lines={[<SvgT key="l" en={nd.label} bn={nd.label} />]} />
            ))}

            <Pill x={110} y={38} en="Merge" bn="মার্জ" tone="green" />
            <Pill x={60} y={TOP.main} en="main" bn="মেইন" />
            <Pill x={250} y={TOP.feat} en="feature" bn="ফিচার" />
            <Pill x={110} y={268} en="Rebase" bn="রিবেস" tone="green" />
            <Pill x={60} y={BOT.main} en="main" bn="মেইন" />
            <Pill x={250} y={BOT.feat} en="feature" bn="ফিচার" />

            {topNote ? <Pill className="dts-hop" x={700} y={TOP.main} en={topNote.en} bn={topNote.bn} tone={scene.summary ? "paper" : "green"} /> : null}
            {bottomNote ? <Pill className="dts-hop" x={700} y={BOT.main} en={bottomNote.en} bn={bottomNote.bn} tone="green" /> : null}
            {scene.summary ? <Pill className="dts-hop" x={700} y={215} en="same files" bn="একই ফাইল" /> : null}
            {scene.teammate ? <Pill className="dts-hop" x={700} y={BOT.feat} en="teammate's F" bn="সহকর্মীর F" /> : null}
            {underNote ? <Pill className="dts-hop" x={step === 5 ? 520 : 420} y={478} en={underNote.en} bn={underNote.bn} /> : null}
          </g>
        ) : (
          <g>
            <Tile x={110} y={262 + 30} w={62} />
            <Tile x={690} y={262 + 30} w={62} />
            <Tile x={400} y={268} w={230} active />
            <IsoCube x={110} y={262} w={40} tone="green" lines={[<SvgT key="g" en="good" bn="ভালো" />]} />
            <IsoCube x={690} y={262} w={40} tone="yellow" active lines={[<SvgT key="b" en="bad" bn="খারাপ" />]} />
            {cells.map((i) => {
              const tested = testNo.has(i);
              const isFirst = i === run.firstBad;
              const bad = probeBad.get(i) === true;
              const fill = scene.retest ? "#fffaf2" : tested ? (bad ? "#d0683a" : "#4f9a58") : isFirst ? "#f4c9a8" : "#efe6d6";
              return (
                <g key={i}>
                  <rect
                    x={cellX(i)}
                    y={STRIP.y}
                    width={cw}
                    height={STRIP.h}
                    rx={2}
                    fill={fill}
                    fillOpacity={scene.retest || tested || isFirst ? 1 : 0.6}
                    stroke="#46413b"
                    strokeWidth={isFirst && !scene.retest ? 3 : 1}
                    strokeDasharray={scene.retest ? "3 3" : undefined}
                  />
                  {!scene.retest && tested && cw >= 18 ? (
                    <text x={r2(cellX(i) + cw / 2)} y={STRIP.y + 23} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fffaf2">
                      {testNo.get(i)}
                    </text>
                  ) : null}
                </g>
              );
            })}
            <Pill className="dts-hop" x={400} y={150} en={`${n} commits · ${tests} tests`} bn={`${n}টা commit · ${tests}টা test`} tone="green" />
            {!scene.retest ? <Pill className="dts-hop" x={firstBadX} y={210} en="first bad commit" bn="প্রথম bad commit" tone="green" /> : null}
            {!scene.retest ? <Pill className="dts-hop" x={400} y={400} en={chain} bn={chain} /> : null}
            {scene.retest ? <Pill className="dts-hop" x={400} y={210} en="new commits, new IDs" bn="নতুন commit, নতুন ID" /> : null}
            {scene.retest ? <Pill className="dts-hop" x={400} y={400} en="run the tests again" bn="test আবার চালান" tone="green" /> : null}
          </g>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Commits in range" bn="রেঞ্জে commit" />
          <input
            type="range"
            min={MIN_RANGE}
            max={MAX_RANGE}
            step={1}
            value={range}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = normalizeRange(Number(e.target.value));
              setRange(v);
              onLive(v);
            }}
          />
          <strong>{range}</strong>
        </label>
      </div>
    </div>
  );
}
