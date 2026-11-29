"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  AC_COUNT,
  BUG_CANDIDATES,
  CASES,
  CHARTERS,
  CHARTERS_RUN,
  CHARTER_HOURS,
  DEFAULT_FIXED,
  FAILED,
  FAILED_IDS,
  ISSUES,
  MAX_FIXED,
  NOT_EXECUTED,
  PASS,
  RETEST_REPORTS,
  STEP_CASES,
  STEP_CHARTERS,
  STEP_GATE,
  STEP_PR9,
  STEP_RETEST,
  STEP_RUN,
  STEP_WAIT,
  cellsFor,
  clampFixed,
  fixesLabel,
  type CellState,
} from "@/lib/visuals/case-test-retest";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const CUBE_Y = 165;
const CUBE_W = 46;
const PLACES: readonly Place[] = [
  { x: 90, tone: "blue", icon: "change", face: [{ en: "PR #8", bn: "PR #8" }, { en: "fix", bn: "ফিক্স" }] },
  { x: 295, tone: "yellow", icon: "steps", face: [{ en: "Cases", bn: "কেস" }, { en: "23 + Basic", bn: "23 + Basic" }] },
  { x: 500, tone: "violet", icon: "server", face: [{ en: "Executor", bn: "রানার" }, { en: "subagent", bn: "সাবএজেন্ট" }] },
  { x: 710, tone: "green", icon: "plus", face: [{ en: "PR #9", bn: "PR #9" }, { en: "fix", bn: "ফিক্স" }] },
];

const CELL_W = 27;
const GAP = 4;
const X0 = 30;
const RESULT_Y = 300;
const ROW_B_Y = 392;

const CELL: Record<Exclude<CellState, "empty">, { fill: string; glyph: string; glyphColour: string; dash?: string; stroke: string }> = {
  pass: { fill: "#4f9a58", glyph: "✓", glyphColour: "#fffaf2", stroke: "#46413b" },
  failed: { fill: "#d0683a", glyph: "✗", glyphColour: "#fffaf2", stroke: "#46413b" },
  skipped: { fill: "#c6bbac", glyph: "–", glyphColour: "#1d1b18", stroke: "#46413b" },
  fixed: { fill: "#cfe3b2", glyph: "✓", glyphColour: "#2f6a38", dash: "3 3", stroke: "#4f9a58" },
};

const cellX = (i: number) => X0 + i * (CELL_W + GAP);
const edge = (i: number, side: "out" | "in") => (side === "out" ? PLACES[i]!.x + CUBE_W + 12 : PLACES[i]!.x - CUBE_W - 12);

/** The path of one fix PR: charters, cases, a review gate, a run, a second PR, and a retest that is not recorded. */
export function CaseTestRetestStage({ step, reduced, onLive }: StageProps) {
  const [fixed, setFixed] = useState(DEFAULT_FIXED);
  const k = clampFixed(fixed);
  const cells = cellsFor(step, k);
  const reached = [true, step >= STEP_CASES, step >= STEP_RUN, step >= STEP_PR9];
  const activeIdx = step === 0 ? 0 : step <= STEP_GATE ? 1 : step === STEP_RUN ? 2 : 3;
  const tc14Open = step >= STEP_WAIT && !FAILED_IDS.slice(0, k).includes("TC-014");

  const label = useBn(
    `Test loop for PR #8: ${PASS} pass, ${FAILED} failed, ${NOT_EXECUTED} not executed; PR #9 fixes ${k} of ${FAILED}; retest reports ${RETEST_REPORTS}`,
    `PR #8-এর টেস্ট চক্র: ${PASS} পাস, ${FAILED} ব্যর্থ, ${NOT_EXECUTED} চালানো হয়নি; PR #9 ${FAILED}-এর ${k}টি ঠিক করে; রিটেস্ট রিপোর্ট ${RETEST_REPORTS}`,
  );
  const group = useBn("PR #9 fixes (example)", "PR #9-এর ফিক্স (উদাহরণ)");
  const sliderLabel = useBn("Failures that PR #9 fixes, from 0 to 5 (example)", "PR #9 কয়টি ব্যর্থতা ঠিক করে, 0 থেকে 5 (উদাহরণ)");
  const sliderText = useBn(`${k} of ${FAILED}`, `${FAILED}-এর ${k}টি`);

  const links = [0, 1, 2].map((i) => {
    const a = [edge(i, "out"), CUBE_Y] as const;
    const b = [edge(i + 1, "in"), CUBE_Y] as const;
    const on = reached[i + 1]!;
    const blocked = i === 1 && step === STEP_GATE;
    const live = (i === 0 && step === STEP_CASES) || (i === 1 && step === STEP_RUN) || (i === 2 && step === STEP_PR9);
    const state = on && !blocked ? (live ? "request" : "response") : "idle";
    return { i, a, b, state: state as "idle" | "request" | "response", path: linkPath(a, b, 0), mid: (a[0] + b[0]) / 2, blocked, moving: !reduced && live };
  });

  const execPill = { en: `${PASS} pass · ${FAILED} failed · ${NOT_EXECUTED} not run`, bn: `${PASS} পাস · ${FAILED} ব্যর্থ · ${NOT_EXECUTED} চলেনি` };
  const pr9Text = fixesLabel(k);
  const pr9Bn = k === 0 ? "কোনো ফিক্স নেই" : k === 1 ? `ঠিক করে ${FAILED_IDS[0]}` : `ঠিক করে ${FAILED_IDS[0]}…${FAILED_IDS[k - 1]}`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {PLACES.map((p, i) => (
          <Tile key={p.x} x={p.x} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={i === activeIdx && reached[i]!} />
        ))}

        {links.map((l) => (
          <g key={l.i}>
            <Link id={`ctr-link-${l.i}`} from={l.a} to={l.b} state={l.state} bend={0} />
            {l.moving ? <Traveller path={l.path} colour={l.state === "response" ? "#4f9a58" : "#d0683a"} /> : null}
          </g>
        ))}
        {step >= STEP_CASES ? <Pill className="dts-hop" x={links[0]!.mid} y={CUBE_Y - 30} en="trace" bn="ট্রেস" /> : null}
        {step === STEP_GATE ? <Pill className="dts-hop" x={links[1]!.mid} y={CUBE_Y - 30} en="BLOCKED" bn="BLOCKED" /> : null}
        {step >= STEP_RUN ? <Pill className="dts-hop" x={links[1]!.mid} y={CUBE_Y - 30} en="run" bn="চালানো" tone="green" /> : null}
        {step >= STEP_PR9 ? <Pill className="dts-hop" x={links[2]!.mid} y={CUBE_Y - 30} en={`fixed ${k}`} bn={`ঠিক ${k}টি`} tone={k > 0 ? "green" : "paper"} /> : null}

        {PLACES.map((p, i) => (
          <IsoCube key={p.x} x={p.x} y={CUBE_Y} w={CUBE_W} tone={p.tone} icon={p.icon} active={i === activeIdx} dim={!reached[i]} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        ))}

        {/* Notes above and below the cubes. */}
        {step <= 1 ? <Pill className="dts-hop" x={PLACES[0]!.x} y={CUBE_Y - CUBE_W * 1.155 - 18} en={`fixes #1–#${ISSUES}`} bn={`ঠিক করে #1–#${ISSUES}`} /> : null}
        {step >= STEP_CASES ? <Pill className="dts-hop" x={PLACES[1]!.x} y={CUBE_Y - CUBE_W * 1.155 - 18} en={`${AC_COUNT} AC → ${CASES + 1} cases`} bn={`${AC_COUNT} AC → ${CASES + 1}টি কেস`} /> : null}
        {step >= STEP_GATE ? <Pill className="dts-hop" x={PLACES[1]!.x} y={CUBE_Y + CUBE_W * 1.155 + 22} en={`BC-1…BC-${BUG_CANDIDATES} · Open`} bn={`BC-1…BC-${BUG_CANDIDATES} · খোলা`} /> : null}
        {step >= STEP_RUN ? <Pill className="dts-hop" x={PLACES[2]!.x} y={CUBE_Y - CUBE_W * 1.155 - 18} en={execPill.en} bn={execPill.bn} /> : null}
        {step >= STEP_RUN ? <Pill className="dts-hop" x={PLACES[2]!.x} y={CUBE_Y + CUBE_W * 1.155 + 22} en="agent-browser · curl" bn="agent-browser · curl" /> : null}
        {step >= STEP_PR9 ? <Pill className="dts-hop" x={PLACES[3]!.x} y={CUBE_Y - CUBE_W * 1.155 - 18} en={pr9Text} bn={pr9Bn} tone={k > 0 ? "green" : "paper"} /> : null}
        {step >= STEP_WAIT && tc14Open ? <Pill className="dts-hop" x={PLACES[3]!.x} y={CUBE_Y + CUBE_W * 1.155 + 22} en="business decision" bn="বিজনেস সিদ্ধান্ত" /> : null}

        {/* Row A: the 24 results, one cell each. */}
        {step >= STEP_CASES ? (
          <g>
            <text x={X0} y={RESULT_Y - 12} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`results · ${cells.length} (Basic Test + ${CASES} cases)`} bn={`ফলাফল · ${cells.length}টি (Basic Test + ${CASES}টি কেস)`} />
            </text>
            {cells.map((c, i) => {
              const style = c.state === "empty" ? null : CELL[c.state];
              const x = cellX(i);
              const named = step >= STEP_RUN && (c.state === "failed" || c.state === "skipped" || c.state === "fixed");
              return (
                <g key={c.id}>
                  <rect x={x} y={RESULT_Y} width={CELL_W} height={34} rx={5} fill={style ? style.fill : "none"} stroke={style ? style.stroke : "#c6bbac"} strokeWidth={1.5} strokeDasharray={style ? style.dash : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
                  {style ? (
                    <text x={x + CELL_W / 2} y={RESULT_Y + 22} textAnchor="middle" fontSize="14" fontWeight="800" fill={style.glyphColour}>
                      {style.glyph}
                    </text>
                  ) : null}
                  {named ? (
                    <text x={x + CELL_W / 2} y={RESULT_Y + 49} textAnchor="middle" fontSize="9" fontWeight="700" fill="#34302b">
                      {c.id.slice(3)}
                    </text>
                  ) : null}
                  {c.id === "TC-014" && tc14Open ? <rect x={x - 3} y={RESULT_Y - 3} width={CELL_W + 6} height={40} rx={7} fill="none" stroke="#1d1b18" strokeWidth={2.5} /> : null}
                </g>
              );
            })}
          </g>
        ) : null}

        {/* Row B left: the six charters, none run. */}
        {step >= STEP_CHARTERS ? (
          <g>
            <text x={X0} y={ROW_B_Y - 12} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`charters · ${CHARTERS_RUN} of ${CHARTERS} run`} bn={`চার্টার · ${CHARTERS}-এর ${CHARTERS_RUN}টি চলেছে`} />
            </text>
            {Array.from({ length: CHARTERS }, (_, i) => (
              <g key={i}>
                <rect x={cellX(i)} y={ROW_B_Y} width={CELL_W} height={30} rx={5} fill="#f4ece0" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />
                <text x={cellX(i) + CELL_W / 2} y={ROW_B_Y + 20} textAnchor="middle" fontSize="12" fontWeight="700" fill="#6b6459">
                  {i + 1}
                </text>
              </g>
            ))}
            <Pill className="dts-hop" x={X0 + (CHARTERS * (CELL_W + GAP) - GAP) / 2} y={ROW_B_Y + 56} en={`${CHARTER_HOURS} h · not run`} bn={`${CHARTER_HOURS} h · চলেনি`} />
          </g>
        ) : null}

        {/* Row B right: the retest that has no report. */}
        {step >= STEP_PR9 ? (
          <g>
            <text x={560} y={ROW_B_Y - 12} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`retest · ${RETEST_REPORTS} reports`} bn={`রিটেস্ট · ${RETEST_REPORTS}টি রিপোর্ট`} />
            </text>
            {Array.from({ length: MAX_FIXED }, (_, i) => (
              <g key={i} opacity={i < k ? 1 : 0.35}>
                <rect x={560 + i * (CELL_W + GAP)} y={ROW_B_Y} width={CELL_W} height={30} rx={5} fill="none" stroke={step >= STEP_RETEST && i < k ? "#d0683a" : "#c6bbac"} strokeWidth={step >= STEP_RETEST && i < k ? 2.5 : 1.5} strokeDasharray="4 4" />
                <text x={560 + i * (CELL_W + GAP) + CELL_W / 2} y={ROW_B_Y + 20} textAnchor="middle" fontSize="12" fontWeight="700" fill="#6b6459">
                  ?
                </text>
              </g>
            ))}
            {step >= STEP_RETEST ? <Pill className="dts-hop" x={560 + (MAX_FIXED * (CELL_W + GAP) - GAP) / 2} y={ROW_B_Y + 56} en="no retest report" bn="রিটেস্ট রিপোর্ট নেই" /> : null}
          </g>
        ) : null}

        {step >= STEP_RUN ? (
          <text x={400} y={484} textAnchor="middle" fontSize="12" fill="#34302b">
            <SvgT en="✓ pass   ✗ failed   – not executed   ✓ dashed: fixed, not retested" bn="✓ পাস   ✗ ব্যর্থ   – চালানো হয়নি   ✓ ড্যাশ: ঠিক, রিটেস্ট হয়নি" />
          </text>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="PR #9 fixes (example)" bn="PR #9 ঠিক করে (উদাহরণ)" />{" "}
          <input
            type="range"
            min={0}
            max={MAX_FIXED}
            step={1}
            value={k}
            aria-label={sliderLabel}
            aria-valuetext={sliderText}
            onChange={(e) => {
              const v = clampFixed(Number(e.target.value));
              setFixed(v);
              onLive(v);
            }}
          />{" "}
          <output>
            {k} / {MAX_FIXED}
          </output>
        </label>
      </div>
    </div>
  );
}
