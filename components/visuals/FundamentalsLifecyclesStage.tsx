"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { activeAt, codeExists, dotAt, linkState, refactorStarted, testsWritten, turnsDone, verdictAt, LAST_STEP, type Obj } from "@/lib/visuals/fundamentals-lifecycles";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: { en: string; bn: string } };

const POS: Record<Obj, Place> = {
  test: { x: 170, y: 200, w: 62, tone: "yellow", icon: "tick", face: { en: "Test", bn: "টেস্ট" } },
  code: { x: 630, y: 200, w: 62, tone: "blue", icon: "steps", face: { en: "Code", bn: "কোড" } },
  refactor: { x: 400, y: 375, w: 56, tone: "violet", icon: "change", face: { en: "Refactor", bn: "রিফ্যাক্টর" } },
};

const round = (n: number) => Math.round(n * 100) / 100;

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(id: Obj, toward: readonly [number, number]): readonly [number, number] {
  const p = POS[id];
  const dx = toward[0] - p.x;
  const dy = toward[1] - p.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = p.w + 12;
  return [round(p.x + (dx / len) * r), round(p.y + (dy / len) * r)];
}

const LINKS: readonly { n: 1 | 2 | 3; from: Obj; to: Obj; bend: number }[] = [
  { n: 1, from: "test", to: "code", bend: -0.12 },
  { n: 2, from: "code", to: "refactor", bend: 0.18 },
  { n: 3, from: "refactor", to: "test", bend: 0.18 },
];

function centreOf(id: Obj): readonly [number, number] {
  return [POS[id].x, POS[id].y];
}

/** The middle of a quadratic link, where its time pill sits. */
function midpoint(a: readonly [number, number], b: readonly [number, number], bend: number): readonly [number, number] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return [round((a[0] + b[0]) / 2 - (dy * bend) / 2), round((a[1] + b[1]) / 2 + (dx * bend) / 2)];
}

const LINK_LABEL = (n: 1 | 2 | 3, testFirst: boolean): { en: string; bn: string } => {
  if (n === 1) return testFirst ? { en: "write code", bn: "কোড লিখুন" } : { en: "test checks code", bn: "টেস্ট কোড দেখে" };
  if (n === 2) return { en: "refactor", bn: "refactor করুন" };
  return { en: "next test", bn: "পরের টেস্ট" };
};

/** The note above the test cube: the result of the run. */
function testNote(step: number, testFirst: boolean): { en: string; bn: string; good: boolean } {
  const v = verdictAt(step, testFirst);
  if (v === "none") return { en: "written first", bn: "আগে লেখা", good: false };
  if (!testFirst) return { en: "passes · never failed", bn: "পাস · ব্যর্থ হয়নি", good: false };
  if (v === "fail") return { en: "fails (no code yet)", bn: "ব্যর্থ (কোড নেই)", good: false };
  return step >= LAST_STEP ? { en: `${testsWritten(step)} tests pass`, bn: `${testsWritten(step)}টা টেস্ট পাস`, good: true } : { en: "passes", bn: "পাস করে", good: true };
}

/** The note above the code cube. */
function codeNote(step: number, testFirst: boolean): { en: string; bn: string } | null {
  if (!testFirst) return step === 0 ? { en: "code already there", bn: "কোড আগেই আছে" } : null;
  if (!codeExists(step, testFirst)) return { en: "no code yet", bn: "এখনও কোড নেই" };
  return step === 2 ? { en: "just enough code", bn: "যথেষ্ট কোড" } : null;
}

/** One turn of test-driven development, with a switch between test first and code first. */
export function FundamentalsLifecyclesStage({ step, reduced, onLive }: StageProps) {
  const [testFirst, setTestFirst] = useState(true);
  const active = activeAt(step);
  const hasCode = codeExists(step, testFirst);
  const hasRefactor = refactorStarted(step);
  const dot = dotAt(step, testFirst);
  const tNote = testNote(step, testFirst);
  const cNote = codeNote(step, testFirst);
  const done = turnsDone(step);
  const label = useBn("The TDD loop: test, code, refactor", "TDD লুপ: টেস্ট, কোড, refactor");
  const group = useBn("Order", "ক্রম");
  const testFirstLabel = useBn("Test first", "আগে টেস্ট");
  const codeFirstLabel = useBn("Code first", "আগে কোড");
  const centre = step >= LAST_STEP ? { en: `${done} turns done`, bn: `${done} পালা শেষ` } : { en: `Turn ${testsWritten(step)}`, bn: `পালা ${testsWritten(step)}` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {(Object.keys(POS) as Obj[]).map((id) => {
          const p = POS[id];
          return <Tile key={id} x={p.x} y={p.y + p.w * 0.75} w={p.w * 1.55} active={active === id} />;
        })}
        {LINKS.map((l) => {
          const a = anchor(l.from, centreOf(l.to));
          const b = anchor(l.to, centreOf(l.from));
          const state = linkState(l.n, step, testFirst);
          const path = linkPath(a, b, l.bend);
          const mid = midpoint(a, b, l.bend);
          const label2 = LINK_LABEL(l.n, testFirst);
          return (
            <g key={l.n}>
              <Link id={`fl-link-${l.n}`} from={a} to={b} state={state} bend={l.bend} />
              {!reduced && dot && dot.link === l.n ? <Traveller path={path} reverse={dot.reverse} colour={dot.reverse ? "#4f9a58" : "#d0683a"} /> : null}
              {state !== "idle" ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={label2.en} bn={label2.bn} /> : null}
            </g>
          );
        })}

        <IsoCube x={POS.test.x} y={POS.test.y} w={POS.test.w} tone={POS.test.tone} icon={POS.test.icon} active={active === "test"} lines={[<SvgT key="t" en={POS.test.face.en} bn={POS.test.face.bn} />]} />
        <IsoCube x={POS.code.x} y={POS.code.y} w={POS.code.w} tone={POS.code.tone} icon={POS.code.icon} active={active === "code"} dim={!hasCode} lines={[<SvgT key="c" en={POS.code.face.en} bn={POS.code.face.bn} />]} />
        <IsoCube x={POS.refactor.x} y={POS.refactor.y} w={POS.refactor.w} tone={POS.refactor.tone} icon={POS.refactor.icon} active={active === "refactor"} dim={!hasRefactor} lines={[<SvgT key="r" en={POS.refactor.face.en} bn={POS.refactor.face.bn} />]} />

        <Pill className="dts-hop" x={POS.test.x} y={POS.test.y - POS.test.w * 1.155 - 22} en={tNote.en} bn={tNote.bn} tone={tNote.good ? "green" : "paper"} />
        {cNote ? <Pill className="dts-hop" x={POS.code.x} y={POS.code.y - POS.code.w * 1.155 - 22} en={cNote.en} bn={cNote.bn} /> : null}
        {hasRefactor ? <Pill className="dts-hop" x={POS.refactor.x} y={POS.refactor.y + POS.refactor.w * 1.155 + 44} en="tests stay passing" bn="টেস্ট পাস থাকে" tone="green" /> : null}
        <Pill x={400} y={262} en={centre.en} bn={centre.bn} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={testFirst} aria-label={testFirstLabel} onClick={() => { setTestFirst(true); onLive(true); }}>
          <T en="Test first" bn="আগে টেস্ট" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!testFirst} aria-label={codeFirstLabel} onClick={() => { setTestFirst(false); onLive(false); }}>
          <T en="Code first" bn="আগে কোড" />
        </button>
      </div>
    </div>
  );
}
