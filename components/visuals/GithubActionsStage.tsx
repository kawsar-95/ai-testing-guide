"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MAX_TURNS, SECRET_NAME, modeFor, resultOn, resultGoesTo, runnerOn, turnsUsed } from "@/lib/visuals/github-actions";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const LAPTOP = { x: 90, y: 215 };
const GH = { x: 350, y: 180, w: 62 };
const RUN = { x: 610, y: 180, w: 62 };
const SEC = { x: 350, y: 410, w: 46 };
const LOG = { x: 710, y: 410, w: 46 };

const round = (n: number) => Math.round(n * 100) / 100;

/** A point on the edge of a cube, toward another point. */
function edge(from: { x: number; y: number }, r: number, toward: Pt): Pt {
  const dx = toward[0] - from.x;
  const dy = toward[1] - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return [round(from.x + (dx / len) * r), round(from.y + (dy / len) * r)];
}

/** The middle of the curve that linkPath draws, for a link-time pill. */
function mid(a: Pt, b: Pt, bend: number): Pt {
  return [round((a[0] + b[0]) / 2 - ((b[1] - a[1]) * bend) / 2), round((a[1] + b[1]) / 2 + ((b[0] - a[0]) * bend) / 2)];
}

const L1A: Pt = [178, 200];
const L1B: Pt = [GH.x - 72, 190];
const L2A: Pt = [GH.x + 72, 170];
const L2B: Pt = [RUN.x - 72, 170];
const L5A: Pt = [RUN.x - 72, 205];
const L5B: Pt = [GH.x + 72, 205];
const L3A = edge(SEC, SEC.w + 10, [RUN.x, RUN.y]);
const L3B = edge(RUN, RUN.w + 10, [SEC.x, SEC.y]);
const L4A = edge(RUN, RUN.w + 10, [LOG.x, LOG.y]);
const L4B = edge(LOG, LOG.w + 10, [RUN.x, RUN.y]);

const NOTE_Y = (c: { y: number; w: number }) => round(c.y - c.w * 1.155 - 18);
const BAR = { x0: 262, y: 24, cell: 24, gap: 4 };

type Text = { en: string; bn: string };

/** A comment on the PR in interactive mode, or the run log in automation mode: the result is the aha. */
export function GithubActionsStage({ step, reduced, onLive }: StageProps) {
  const [automation, setAutomation] = useState(false);
  const mode = modeFor(automation);
  const runner = runnerOn(step);
  const result = resultOn(step);
  const used = turnsUsed(step);
  const toLog = result && automation;
  const toComment = result && !automation;

  const label = useBn(`GitHub Actions, ${mode} mode, result goes to the ${resultGoesTo(mode)}`, `GitHub Actions, ${automation ? "অটোমেশন" : "ইন্টারঅ্যাকটিভ"} মোড, ফলাফল যায় ${automation ? "রান লগে" : "PR কমেন্টে"}`);
  const group = useBn("Mode", "মোড");
  const interLabel = useBn("Interactive, no prompt", "ইন্টারঅ্যাকটিভ, prompt ছাড়া");
  const autoLabel = useBn("Automation, prompt set", "অটোমেশন, prompt আছে");

  const ghNote: Text | null =
    step === 0
      ? { en: "Claude GitHub App", bn: "Claude GitHub অ্যাপ" }
      : step === 1
        ? { en: "claude.yml", bn: "ফাইল claude.yml" }
        : step === 2
          ? automation
            ? { en: "event: pull_request", bn: "ইভেন্ট: pull_request" }
            : { en: "contains @claude", bn: "@claude আছে" }
          : step === 5 && automation
            ? { en: "no comment by default", bn: "ডিফল্টে মন্তব্য নেই" }
            : null;
  const runNote: Text | null =
    step === 3
      ? { en: "ubuntu-latest", bn: "ubuntu-latest" }
      : step === 4
        ? { en: "analyzes the code", bn: "কোড বিশ্লেষণ করছে" }
        : step === 5
          ? automation
            ? { en: "writes to the run log", bn: "রান লগে লেখে" }
            : { en: "replies in a comment", bn: "কমেন্টে উত্তর দেয়" }
          : step >= 6
            ? { en: "--max-turns 10", bn: "--max-turns 10" }
            : null;
  const laptopNote: Text | null = step >= 2 ? (automation ? { en: "no @claude", bn: "@claude ছাড়া" } : { en: "@claude add tests", bn: "@claude টেস্ট লেখো" }) : null;
  const modeText: Text = automation ? { en: "mode: automation", bn: "মোড: অটোমেশন" } : { en: "mode: interactive", bn: "মোড: ইন্টারঅ্যাকটিভ" };
  const link1: Text = automation ? { en: "PR opened", bn: "PR খোলা" } : { en: "comment", bn: "কমেন্ট" };
  const turnsText: Text = { en: `turns ${used} / ${MAX_TURNS}`, bn: `টার্ন ${used} / ${MAX_TURNS}` };
  const turnsLabel = useBn(turnsText.en, turnsText.bn);

  const p1 = linkPath(L1A, L1B, 0);
  const p2 = linkPath(L2A, L2B, -0.2);
  const p3 = linkPath(L3A, L3B, 0);
  const p4 = linkPath(L4A, L4B, 0.18);
  const p5 = linkPath(L5A, L5B, -0.2);
  const m1 = mid(L1A, L1B, 0);
  const m2 = mid(L2A, L2B, -0.2);
  const m3 = mid(L3A, L3B, 0);
  const m4 = mid(L4A, L4B, 0.18);
  const m5 = mid(L5A, L5B, -0.2);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 2} />
        <Tile x={GH.x} y={GH.y + GH.w * 0.75} w={GH.w * 1.55} active={step < 3} />
        <Tile x={RUN.x} y={RUN.y + RUN.w * 0.75} w={RUN.w * 1.55} active={runner && step < 6} />
        <Tile x={SEC.x} y={SEC.y + SEC.w * 0.75} w={SEC.w * 1.55} active={step === 0 || step === 3} />
        <Tile x={LOG.x} y={LOG.y + LOG.w * 0.75} w={LOG.w * 1.55} active={toLog} />

        <Link id="gha-link-event" from={L1A} to={L1B} state={step >= 2 ? "request" : "idle"} bend={0} />
        <Link id="gha-link-start" from={L2A} to={L2B} state={runner ? "request" : "idle"} bend={-0.2} />
        <Link id="gha-link-secret" from={L3A} to={L3B} state={runner ? "request" : "idle"} bend={0} />
        {result ? <Link id="gha-link-comment" from={L5A} to={L5B} state={toComment ? "response" : "skipped"} bend={-0.2} /> : null}
        {result ? <Link id="gha-link-log" from={L4A} to={L4B} state={toLog ? "response" : "skipped"} bend={0.18} /> : null}
        {!reduced && step === 2 ? <Traveller path={p1} colour="#d0683a" /> : null}
        {!reduced && step === 3 ? <Traveller path={p2} colour="#d0683a" /> : null}
        {!reduced && step === 3 ? <Traveller path={p3} colour="#d0683a" /> : null}
        {!reduced && toComment && step === 5 ? <Traveller path={p5} colour="#4f9a58" /> : null}
        {!reduced && toLog && step === 5 ? <Traveller path={p4} colour="#4f9a58" /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={m1[0]} y={m1[1]} en={link1.en} bn={link1.bn} /> : null}
        {runner ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en="starts" bn="শুরু" /> : null}
        {runner ? <Pill className="dts-hop" x={m3[0]} y={m3[1]} en="secret" bn="সিক্রেট" /> : null}
        {toComment ? <Pill className="dts-hop" x={m5[0]} y={m5[1]} en="PR comment" bn="PR কমেন্ট" tone="green" /> : null}
        {toLog ? <Pill className="dts-hop" x={m4[0]} y={m4[1]} en="output" bn="আউটপুট" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 2} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="tester" bn="টেস্টার" tone="green" />
        {laptopNote ? <Pill className="dts-hop" x={LAPTOP.x} y={125} en={laptopNote.en} bn={laptopNote.bn} /> : null}

        <IsoCube x={GH.x} y={GH.y} w={GH.w} tone="violet" icon="globe" active={step < 3} lines={[<SvgT key="a" en="GitHub" bn="GitHub" />, <SvgT key="b" en="pull request" bn="পুল রিকোয়েস্ট" />]} />
        {ghNote ? <Pill className="dts-hop" x={GH.x} y={NOTE_Y(GH)} en={ghNote.en} bn={ghNote.bn} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={GH.x} y={round(GH.y + GH.w * 1.155 + 22)} en={modeText.en} bn={modeText.bn} tone={automation ? "green" : "paper"} /> : null}

        <IsoCube x={RUN.x} y={RUN.y} w={RUN.w} tone="yellow" icon="server" dim={!runner} active={runner && step < 6} lines={[<SvgT key="a" en="Runner" bn="রানার" />, <SvgT key="b" en="Claude" bn="Claude" />]} />
        {runNote ? <Pill className="dts-hop" x={RUN.x} y={NOTE_Y(RUN)} en={runNote.en} bn={runNote.bn} /> : null}

        <IsoCube x={SEC.x} y={SEC.y} w={SEC.w} tone="blue" icon="db" active={step === 0 || step === 3} lines={[<SvgT key="a" en="Secrets" bn="সিক্রেট" />]} />
        <Pill className="dts-hop" x={SEC.x} y={round(SEC.y + SEC.w * 1.155 + 22)} en={SECRET_NAME} bn={SECRET_NAME} tone={step === 0 ? "green" : "paper"} />

        <IsoCube x={LOG.x} y={LOG.y} w={LOG.w} tone="green" icon="steps" dim={!toLog} active={toLog} lines={[<SvgT key="a" en="Run log" bn="রান লগ" />]} />
        {toLog ? <Pill className="dts-hop" x={LOG.x} y={round(LOG.y + LOG.w * 1.155 + 22)} en="result lands here" bn="ফলাফল এখানে" tone="green" /> : null}

        {step >= 4 ? (
          <g>
            <text x={BAR.x0 - 10} y={BAR.y + 17} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={turnsText.en} bn={turnsText.bn} />
            </text>
            {Array.from({ length: MAX_TURNS }, (_, i) => {
              const capCell = step >= 6 && i === MAX_TURNS - 1;
              return <rect key={i} x={BAR.x0 + i * (BAR.cell + BAR.gap)} y={BAR.y} width={BAR.cell} height={22} rx={5} fill={i < used ? "#4f9a58" : "none"} stroke={capCell ? "#d0683a" : i < used ? "#46413b" : "#c6bbac"} strokeWidth={capCell ? 3 : 1.5} strokeDasharray={i < used || capCell ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />;
            })}
            <title>{turnsLabel}</title>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!automation} aria-label={interLabel} onClick={() => { setAutomation(false); onLive(false); }}>
          <T en="Interactive (@claude)" bn="ইন্টারঅ্যাকটিভ (@claude)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={automation} aria-label={autoLabel} onClick={() => { setAutomation(true); onLive(true); }}>
          <T en="Automation (prompt)" bn="অটোমেশন (prompt)" />
        </button>
      </div>
    </div>
  );
}
