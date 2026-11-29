"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { cells, failing, passing, skipped, STEP, totalAt, BUG_INDEX, LOCATOR_INDEX, TOTAL_TESTS, type CellState } from "@/lib/visuals/playwright-claude-loop";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const BROWSER = { x: 130, y: 210, w: 52 };
const CLAUDE = { x: 400, y: 230, w: 62 };
const PLAN = { x: 640, y: 120, w: 46 };
const TESTS = { x: 700, y: 340, w: 46 };

const CELL_W = 30;
const GAP = 4;
const CELL_Y = 392;
const CELL_X0 = 232;

const CELL: Record<Exclude<CellState, "empty">, { fill: string; glyph: string }> = {
  pending: { fill: "#e3d8c8", glyph: "" },
  pass: { fill: "#4f9a58", glyph: "✓" },
  fail: { fill: "#d0683a", glyph: "✗" },
  patched: { fill: "#e0b040", glyph: "~" },
  skipped: { fill: "#b9ada0", glyph: "–" },
};

const round2 = (n: number) => Math.round(n * 100) / 100;

type Pt = readonly [number, number];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(from: { x: number; y: number; w: number }, toward: { x: number; y: number }, extra: number): Pt {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + extra;
  return [round2(from.x + (dx / len) * r), round2(from.y + (dy / len) * r)];
}

const B_IN = anchor(BROWSER, CLAUDE, 10);
const C_OUT_B = anchor(CLAUDE, BROWSER, 10);
const C_OUT_P = anchor(CLAUDE, PLAN, 10);
const P_IN = anchor(PLAN, CLAUDE, 10);
const C_OUT_T = anchor(CLAUDE, TESTS, 10);
const T_IN = anchor(TESTS, CLAUDE, 10);

const mid = (a: Pt, b: Pt): Pt => [round2((a[0] + b[0]) / 2), round2((a[1] + b[1]) / 2 - 20)];

/** What Claude says at each step. */
const CLAUDE_NOTE: readonly { en: string; bn: string }[] = [
  { en: "MCP: explore", bn: "MCP দিয়ে খোঁজা" },
  { en: "planner", bn: "প্ল্যানার" },
  { en: "generator", bn: "জেনারেটর" },
  { en: "run the tests", bn: "টেস্ট চালান" },
  { en: "healer", bn: "হিলার" },
  { en: "you review the diff", bn: "আপনি diff দেখুন" },
  { en: "healed · rerun", bn: "সারানো · আবার চালানো" },
];

/** The loop of a Playwright test run, with a switch for a real product bug. */
export function PlaywrightClaudeLoopStage({ step, reduced, onLive }: StageProps) {
  const [bug, setBug] = useState(false);
  const states = cells(step, bug);
  const pass = passing(step, bug);
  const skip = skipped(step, bug);
  const total = totalAt(step);
  const green = step >= STEP.rerun && failing(step, bug) === 0;
  const note = CLAUDE_NOTE[Math.max(0, Math.min(step, CLAUDE_NOTE.length - 1))];
  const showResult = step >= STEP.run;
  const x0 = CELL_X0;

  const label = useBn(
    `Playwright loop, step ${step + 1}, ${pass} of ${total} tests passing`,
    `Playwright লুপ, ধাপ ${step + 1}, ${total}টির মধ্যে ${pass}টি টেস্ট পাস`,
  );
  const group = useBn("Product bug", "প্রোডাক্ট বাগ");
  const noBugLabel = useBn("No product bug", "প্রোডাক্ট বাগ নেই");
  const bugLabel = useBn("Product bug present", "প্রোডাক্ট বাগ আছে");

  const pathBrowser = linkPath(B_IN, C_OUT_B, 0);
  const pathPlan = linkPath(C_OUT_P, P_IN, 0);
  const pathTests = linkPath(C_OUT_T, T_IN, 0);

  const planState = step === STEP.plan ? "request" : step > STEP.plan ? "response" : "idle";
  const testsState = step === STEP.generate || step === STEP.heal ? "request" : step === STEP.rerun ? "response" : "idle";
  const browserState = step === STEP.explore ? "request" : "idle";

  const mBrowser = mid(B_IN, C_OUT_B);
  const mPlan = mid(C_OUT_P, P_IN);
  const mTests = mid(C_OUT_T, T_IN);

  const testsNoteEn = `${pass} / ${total} pass${skip > 0 ? ` · ${skip} skipped` : ""}`;
  const testsNoteBn = `${pass} / ${total} পাস${skip > 0 ? ` · ${skip} স্কিপ` : ""}`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={BROWSER.x} y={BROWSER.y + BROWSER.w * 0.75} w={BROWSER.w * 1.55} active={step === STEP.explore} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 0.75} w={CLAUDE.w * 1.55} active />
        <Tile x={PLAN.x} y={PLAN.y + PLAN.w * 0.75} w={PLAN.w * 1.55} active={step === STEP.plan} />
        <Tile x={TESTS.x} y={TESTS.y + TESTS.w * 0.75} w={TESTS.w * 1.55} active={step === STEP.generate || step === STEP.run || step === STEP.rerun} />

        <Link id="pcl-link-browser" from={B_IN} to={C_OUT_B} state={browserState} bend={0} />
        <Link id="pcl-link-plan" from={C_OUT_P} to={P_IN} state={planState} bend={0} />
        <Link id="pcl-link-tests" from={C_OUT_T} to={T_IN} state={testsState} bend={0} />
        {!reduced && step === STEP.explore ? <Traveller path={pathBrowser} colour="#d0683a" /> : null}
        {!reduced && step === STEP.plan ? <Traveller path={pathPlan} colour="#d0683a" /> : null}
        {!reduced && (step === STEP.generate || step === STEP.heal) ? <Traveller path={pathTests} colour="#d0683a" /> : null}
        {!reduced && step === STEP.rerun ? <Traveller path={pathTests} colour="#4f9a58" reverse /> : null}

        {step === STEP.explore ? <Pill className="dts-hop" x={mBrowser[0]} y={mBrowser[1]} en="snapshot" bn="স্ন্যাপশট" /> : null}
        {step === STEP.plan ? <Pill className="dts-hop" x={mPlan[0]} y={mPlan[1]} en="writes plan" bn="প্ল্যান লেখে" /> : null}
        {step === STEP.generate ? <Pill className="dts-hop" x={mTests[0]} y={mTests[1]} en="writes tests" bn="টেস্ট লেখে" /> : null}
        {step === STEP.heal ? <Pill className="dts-hop" x={mTests[0]} y={mTests[1]} en="patches locator" bn="লোকেটর ঠিক করে" /> : null}
        {step === STEP.rerun ? <Pill className="dts-hop" x={mTests[0]} y={mTests[1]} en="reruns tests" bn="আবার চালায়" tone="green" /> : null}

        <IsoCube x={BROWSER.x} y={BROWSER.y} w={BROWSER.w} tone="blue" icon="globe" active={step === STEP.explore} lines={[<SvgT key="a" en="Browser" bn="ব্রাউজার" />, <SvgT key="b" en="MCP" bn="MCP" />]} />
        {step === STEP.explore ? <Pill className="dts-hop" x={BROWSER.x} y={BROWSER.y + 82} en="accessibility tree" bn="অ্যাক্সেসিবিলিটি ট্রি" /> : null}

        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone="yellow" icon="steps" active lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en="Code" bn="কোড" />]} />
        <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 1.155 + 30} en={note.en} bn={note.bn} tone={step === STEP.rerun ? "green" : "paper"} />

        <IsoCube x={PLAN.x} y={PLAN.y} w={PLAN.w} tone="violet" icon="steps" active={step === STEP.plan} dim={step < STEP.plan} lines={[<SvgT key="a" en="Plan" bn="প্ল্যান" />, <SvgT key="b" en="specs/" bn="specs/" />]} />
        {step >= STEP.plan ? <Pill className="dts-hop" x={PLAN.x} y={PLAN.y + PLAN.w * 1.155 + 22} en="specs/plan.md" bn="ফাইল plan.md" /> : null}

        <IsoCube x={TESTS.x} y={TESTS.y} w={TESTS.w} tone={green ? "green" : "blue"} icon="tick" active={step === STEP.generate || step === STEP.run || step === STEP.rerun} dim={step < STEP.generate} lines={[<SvgT key="a" en="Tests" bn="টেস্ট" />, <SvgT key="b" en="tests/" bn="tests/" />]} />
        {showResult ? <Pill className="dts-hop" x={TESTS.x} y={TESTS.y + TESTS.w * 1.155 + 22} en={testsNoteEn} bn={testsNoteBn} tone={green ? "green" : "paper"} /> : null}
        {step === STEP.generate ? <Pill className="dts-hop" x={TESTS.x} y={TESTS.y + TESTS.w * 1.155 + 22} en={`${TOTAL_TESTS} tests`} bn={`${TOTAL_TESTS}টি টেস্ট`} /> : null}

        {/* One cell for each test. */}
        {Array.from({ length: TOTAL_TESTS }, (_, i) => {
          const state = states[i] ?? "empty";
          const cell = state === "empty" ? undefined : CELL[state];
          const x = x0 + i * (CELL_W + GAP);
          return (
            <g key={i}>
              <rect x={x} y={CELL_Y} width={CELL_W} height={34} rx={5} fill={cell ? cell.fill : "none"} stroke={cell ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={cell ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              {cell && cell.glyph ? (
                <text x={x + CELL_W / 2} y={CELL_Y + 22} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                  {cell.glyph}
                </text>
              ) : null}
            </g>
          );
        })}
        {step >= STEP.run ? (
          <text x={x0 + LOCATOR_INDEX * (CELL_W + GAP) + CELL_W / 2} y={CELL_Y + 52} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34302b">
            <SvgT en="locator" bn="লোকেটর" />
          </text>
        ) : null}
        {step >= STEP.run && bug ? (
          <text x={x0 + BUG_INDEX * (CELL_W + GAP) + CELL_W / 2} y={CELL_Y + 52} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34302b">
            <SvgT en="product bug" bn="প্রোডাক্ট বাগ" />
          </text>
        ) : null}
        {step === STEP.rerun && bug ? <Pill className="dts-hop" x={x0 + BUG_INDEX * (CELL_W + GAP) + CELL_W / 2} y={CELL_Y - 20} en="file a bug" bn="বাগ ফাইল করুন" /> : null}
        <text x={400} y={480} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="✓ passed   ✗ failed   ~ patched   – skipped" bn="✓ পাস   ✗ ব্যর্থ   ~ ঠিক করা   – স্কিপ" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!bug} aria-label={noBugLabel} onClick={() => { setBug(false); onLive(false); }}>
          <T en="No product bug" bn="প্রোডাক্ট বাগ নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={bug} aria-label={bugLabel} onClick={() => { setBug(true); onLive(true); }}>
          <T en="Product bug present" bn="প্রোডাক্ট বাগ আছে" />
        </button>
      </div>
    </div>
  );
}
