"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { START_FAILING, failingAt, linkPlan, loopsBack, phaseAt, phaseIndex, toolAt, turnAt, type LinkName } from "@/lib/visuals/how-claude-code-works";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const YOU = { x: 110, y: 400 };
const CLAUDE = { x: 330, y: 270, w: 62 };
const TOOLS = { x: 560, y: 350, w: 52 };
const CODE = { x: 560, y: 160, w: 52 };
const TESTS = { x: 700, y: 175 };

type Pt = readonly [number, number];
const YOU_C: Pt = [YOU.x, YOU.y - 20];
const CLAUDE_C: Pt = [CLAUDE.x, CLAUDE.y];
const TOOLS_C: Pt = [TOOLS.x, TOOLS.y];
const CODE_C: Pt = [CODE.x, CODE.y];

/** A point on the edge of a shape, on the line toward another point. */
function edge(from: Pt, toward: Pt, r: number): Pt {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

const ENDS: Record<LinkName, { a: Pt; b: Pt }> = {
  ask: { a: edge(YOU_C, CLAUDE_C, 62), b: edge(CLAUDE_C, YOU_C, CLAUDE.w + 10) },
  call: { a: edge(CLAUDE_C, TOOLS_C, CLAUDE.w + 10), b: edge(TOOLS_C, CLAUDE_C, TOOLS.w + 10) },
  touch: { a: edge(TOOLS_C, CODE_C, TOOLS.w + 10), b: edge(CODE_C, TOOLS_C, CODE.w + 10) },
};

const PHASES = [
  { en: "Gather", bn: "সংগ্রহ", x: 250 },
  { en: "Act", bn: "কাজ", x: 400 },
  { en: "Verify", bn: "যাচাই", x: 550 },
] as const;
const PHASE_Y = 62;
const LOOP_PATH = `M${PHASES[2].x} ${PHASE_Y - 13}Q${PHASES[1].x} -8 ${PHASES[0].x} ${PHASE_Y - 13}`;

type Say = { en: string; bn: string };

function claudeNote(step: number, works: boolean): Say | null {
  if (step === 1) return { en: "decides: run the tests", bn: "ঠিক করে: টেস্ট চালাও" };
  if (step === 2) return { en: "reads the errors", bn: "এরর পড়ে" };
  if (step === 3) return { en: "decides: edit the code", bn: "ঠিক করে: কোড বদলাও" };
  if (step === 4) return { en: "reads the result", bn: "ফল পড়ে" };
  if (step === 5) return works ? { en: "all green: loop ends", bn: "সব সবুজ: লুপ শেষ" } : { en: "still red: gather again", bn: "এখনও লাল: আবার সংগ্রহ" };
  if (step === 6) return { en: "stopped by you", bn: "আপনি থামালেন" };
  return null;
}

function toolNote(step: number, works: boolean): Say | null {
  const tool = toolAt(step, works);
  if (tool === "bash") return { en: "Bash · run tests", bn: "Bash · টেস্ট চালানো" };
  if (tool === "read") return { en: "Read · search", bn: "Read · সার্চ" };
  if (tool === "edit") return { en: "Edit · asks you", bn: "Edit · অনুমতি চায়" };
  if (tool === "cancelled") return { en: "tool call cancelled", bn: "টুল কল বাতিল" };
  return null;
}

function Dot({ x, y, pass }: { x: number; y: number; pass: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r="13" fill="#fffaf2" stroke={pass ? "#4f9a58" : "#d0683a"} strokeWidth="3" />
      {pass ? (
        <Glyph name="tick" x={x} y={y} size={16} colour="#4f9a58" />
      ) : (
        <path d={`M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`} stroke="#d0683a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      )}
    </g>
  );
}

/** The loop gather, act, verify around a failing test suite, with a switch for the first fix. */
export function HowClaudeCodeWorksStage({ step, reduced, onLive }: StageProps) {
  const [works, setWorks] = useState(true);
  const label = useBn("The agentic loop: gather, act, verify, on a failing test suite", "ফেইলিং টেস্ট স্যুটে এজেন্টিক লুপ: সংগ্রহ, কাজ, যাচাই");
  const group = useBn("First fix", "প্রথম ফিক্স");
  const worksLabel = useBn("First fix works", "প্রথম ফিক্স কাজ করে");
  const failsLabel = useBn("First fix fails", "প্রথম ফিক্স ব্যর্থ");

  const phase = phaseAt(step, works);
  const active = phaseIndex(phase);
  const turn = turnAt(step, works);
  const failing = failingAt(step, works);
  const plan = linkPlan(step, works);
  const looping = loopsBack(step, works);
  const cNote = claudeNote(step, works);
  const tNote = toolNote(step, works);
  const youActive = step === 0 || step === 6;
  const claudeActive = step === 5;
  const toolsActive = step === 1 || step === 2 || step === 4 || (step === 5 && !works);
  const codeActive = step === 3;
  const toolsDim = step === 0 || step === 6 || (step === 5 && works);
  const dotPath = plan.dot ? linkPath(ENDS[plan.dot.link].a, ENDS[plan.dot.link].b) : "";
  const names: readonly LinkName[] = ["ask", "call", "touch"];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />

        {/* phase row: gather, act, verify, and the arrow back */}
        <path d={`M${PHASES[0].x + 40} ${PHASE_Y}H${PHASES[1].x - 30}`} stroke="#c6bbac" strokeWidth="2" fill="none" markerEnd="url(#dts-arrow-faint)" />
        <path d={`M${PHASES[1].x + 30} ${PHASE_Y}H${PHASES[2].x - 40}`} stroke="#c6bbac" strokeWidth="2" fill="none" markerEnd="url(#dts-arrow-faint)" />
        <path id="hcc-loop-back" d={LOOP_PATH} fill="none" stroke={looping ? "#d0683a" : "#c6bbac"} strokeWidth={looping ? 3 : 2} strokeDasharray={looping ? undefined : "5 6"} strokeLinecap="round" markerEnd={`url(#dts-arrow-${looping ? "rust" : "faint"})`} />
        {looping && !reduced ? <Traveller path={LOOP_PATH} /> : null}
        {PHASES.map((p, i) => (
          <Pill key={p.en} x={p.x} y={PHASE_Y} en={p.en} bn={p.bn} tone={i === active ? "green" : "paper"} />
        ))}
        {turn > 0 ? <Pill x={700} y={PHASE_Y} en={`Turn ${turn}`} bn={`দফা ${turn}`} tone={turn >= 2 ? "green" : "paper"} /> : null}

        {/* tiles */}
        <Tile x={YOU.x} y={YOU.y + 28} w={104} active={youActive} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 0.75} w={CLAUDE.w * 1.55} active={claudeActive} />
        <Tile x={TOOLS.x} y={TOOLS.y + TOOLS.w * 0.75} w={TOOLS.w * 1.55} active={toolsActive} />
        <Tile x={CODE.x} y={CODE.y + CODE.w * 0.75} w={CODE.w * 1.55} active={codeActive} />
        <Tile x={TESTS.x} y={TESTS.y} w={58} active={step === 4} />

        {/* links and travellers */}
        {names.map((n) => (
          <Link key={n} id={`hcc-link-${n}`} from={ENDS[n].a} to={ENDS[n].b} state={plan[n]} />
        ))}
        {plan.dot && !reduced ? <Traveller path={dotPath} reverse={plan.dot.reverse} colour={plan.dot.reverse ? "#4f9a58" : "#d0683a"} /> : null}

        {/* you */}
        <IsoLaptop x={YOU.x} y={YOU.y} active={youActive} />
        <Pill x={YOU.x} y={YOU.y + 78} en="you" bn="আপনি" tone="green" />
        {step === 0 ? <Pill x={120} y={300} en="fix the failing tests" bn="failing tests ঠিক করো" /> : null}
        {step === 6 ? <Pill x={120} y={300} en="you press Esc" bn="আপনি Esc চাপেন" tone="green" /> : null}

        {/* Claude, tools, your code */}
        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone="yellow" icon="change" active={claudeActive} lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en="model" bn="মডেল" />]} />
        {cNote ? <Pill x={CLAUDE.x} y={CLAUDE.y - CLAUDE.w * 1.155 - 18} en={cNote.en} bn={cNote.bn} tone={step === 5 && works ? "green" : "paper"} /> : null}

        <IsoCube x={TOOLS.x} y={TOOLS.y} w={TOOLS.w} tone="blue" icon="steps" active={toolsActive} dim={toolsDim} lines={[<SvgT key="a" en="Tools" bn="টুল" />]} />
        {tNote ? <Pill x={TOOLS.x} y={TOOLS.y + TOOLS.w * 1.155 + 22} en={tNote.en} bn={tNote.bn} /> : null}

        <IsoCube x={CODE.x} y={CODE.y} w={CODE.w} tone="green" icon="db" active={codeActive} lines={[<SvgT key="a" en="Your" bn="আপনার" />, <SvgT key="b" en="code" bn="কোড" />]} />

        {/* the test results */}
        {Array.from({ length: START_FAILING }, (_, i) => (
          <Dot key={i} x={TESTS.x - 32 + i * 32} y={TESTS.y} pass={i >= failing} />
        ))}
        <Pill x={TESTS.x} y={TESTS.y + 50} en={failing === 0 ? "all tests pass" : `${failing} of ${START_FAILING} fail`} bn={failing === 0 ? "সব টেস্ট পাস" : `${failing}/${START_FAILING} ব্যর্থ`} tone={failing === 0 ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={works} aria-label={worksLabel} onClick={() => { setWorks(true); onLive(true); }}>
          <T en="First fix works" bn="প্রথম ফিক্স কাজ করে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!works} aria-label={failsLabel} onClick={() => { setWorks(false); onLive(false); }}>
          <T en="First fix fails" bn="প্রথম ফিক্স ব্যর্থ" />
        </button>
      </div>
    </div>
  );
}
