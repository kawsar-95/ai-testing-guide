"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  JS_SHARE_PERCENT,
  LANGUAGES,
  LANGUAGE_NAME,
  TOOLS,
  TOTAL_TOOLS,
  activeGate,
  droppedByGate,
  FINAL_TOOL,
  gatesDone,
  gatlingUnchecked,
  highlighted,
  leftAfterGate,
  leftCount,
  survivors,
  type Language,
} from "@/lib/visuals/k6-choose-by-elimination";
import { IsoCube, IsoDefs, Link, Pill, Tile, Traveller, SvgT, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

/** Where each tool pill sits: three rows (4 + 4 + 3) on one big tile. Row 1 is the non-free row. */
const ROW_Y = [62, 108, 154] as const;
const COLS_4 = [190, 330, 470, 610] as const;
const COLS_3 = [260, 400, 540] as const;
function spot(index: number): readonly [number, number] {
  if (index < 4) return [COLS_4[index] ?? 0, ROW_Y[0]];
  if (index < 8) return [COLS_4[index - 4] ?? 0, ROW_Y[1]];
  return [COLS_3[index - 8] ?? 0, ROW_Y[2]];
}
const pillWidth = (name: string) => name.length * 7.4 + 24;

const GATE_Y = 330;
const GATE_W = 52;
const GATES = [140, 400, 660] as const;

const tr = (reduced: boolean) => (reduced ? undefined : { transition: "opacity 300ms ease" });

/** A pool of eleven tools above three rule gates. A switch changes the team language. */
export function K6ChooseByEliminationStage({ step, reduced, onLive }: StageProps) {
  const [lang, setLang] = useState<Language>("javascript");
  const done = gatesDone(step);
  const focus = activeGate(step);
  const left = survivors(step, lang);
  const lit = highlighted(step, lang);
  const unchecked = gatlingUnchecked(step, lang);
  const finalTool = TOOLS.find((t) => t.id === FINAL_TOOL[lang]);
  const finalName = finalTool ? finalTool.name : "";
  const langName = LANGUAGE_NAME[lang];
  const leftNow = leftCount(step, lang);

  const label = useBn(
    `Choosing a tool by elimination, ${leftNow} of ${TOTAL_TOOLS} tools left`,
    `বাদ দিয়ে টুল বাছাই, ${TOTAL_TOOLS}টির মধ্যে ${leftNow}টি টুল বাকি`,
  );
  const group = useBn("Team language", "টিমের ভাষা");
  const jsLabel = useBn("JavaScript team", "JavaScript টিম");
  const pyLabel = useBn("Python team", "Python টিম");

  const gateLines = [
    [<SvgT key="a" en="Free?" bn="ফ্রি?" />, <SvgT key="b" en="open source" bn="ওপেন সোর্স" />],
    [<SvgT key="a" en="Language" bn="ভাষা" />, <SvgT key="b" en={langName} bn={langName} />],
    [<SvgT key="a" en="Compare" bn="তুলনা" />, <SvgT key="b" en="simple?" bn="সহজ?" />],
  ] as const;

  const link0a = [GATES[0] + GATE_W + 10, GATE_Y] as const;
  const link0b = [GATES[1] - GATE_W - 10, GATE_Y] as const;
  const link1a = [GATES[1] + GATE_W + 10, GATE_Y] as const;
  const link1b = [GATES[2] - GATE_W - 10, GATE_Y] as const;
  const linkPoints = [
    [link0a, link0b],
    [link1a, link1b],
  ] as const;
  const dotLink = Math.min(done - 1, 1);

  function note(gate: number): { en: string; bn: string } | null {
    const dropped = droppedByGate(gate, step, lang);
    if (dropped !== null) return { en: `dropped ${dropped}`, bn: `বাদ ${dropped}` };
    if (gate === 1 && step === 2) {
      return lang === "javascript"
        ? { en: `JavaScript · ${JS_SHARE_PERCENT} %`, bn: `JavaScript · ${JS_SHARE_PERCENT} %` }
        : { en: "Python team", bn: "Python টিম" };
    }
    if (gate === 2 && step === 4) {
      return lang === "javascript" ? { en: "Artillery: YAML", bn: "Artillery: YAML" } : { en: "only one tool", bn: "মাত্র একটা টুল" };
    }
    return null;
  }

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={400} y={108} w={340} active={step > 0 && step < 6} />
        {GATES.map((x, i) => (
          <Tile key={i} x={x} y={GATE_Y + GATE_W * 0.75} w={GATE_W * 1.55} active={focus === i} />
        ))}

        {TOOLS.map((tool, i) => {
          const [x, y] = spot(i);
          const alive = left.includes(tool.id);
          const w = pillWidth(tool.name);
          const isGatling = tool.id === "gatling";
          return (
            <g key={tool.id} opacity={alive ? 1 : 0.35} style={tr(reduced)}>
              <Pill x={x} y={y} en={tool.name} bn={tool.name} tone={lit.includes(tool.id) ? "green" : "paper"} />
              {!alive ? <line x1={x - w / 2 + 8} y1={y + 1} x2={x + w / 2 - 8} y2={y + 1} stroke="#1d1b18" strokeWidth={2} strokeLinecap="round" /> : null}
              {isGatling && unchecked ? <circle cx={x + w / 2 - 2} cy={y - 12} r={5} fill="#e0b040" stroke="#1d1b18" strokeWidth={1.5} /> : null}
            </g>
          );
        })}

        {linkPoints.map(([a, b], i) => {
          const open = done > i;
          return (
            <g key={i}>
              <Link id={`k6-elim-link-${i}`} from={a} to={b} state={open ? "request" : "idle"} bend={0} />
              {!reduced && open && dotLink === i ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
              {open ? <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={a[1] - 22} en={`${leftAfterGate(i + 1, lang)} left`} bn={`${leftAfterGate(i + 1, lang)} বাকি`} /> : null}
            </g>
          );
        })}

        {GATES.map((x, i) => {
          const n = note(i);
          return (
            <g key={i}>
              <IsoCube x={x} y={GATE_Y} w={GATE_W} tone={i === 0 ? "yellow" : i === 1 ? "blue" : "violet"} icon="level" active={focus === i} dim={step < 6 && focus < i} lines={gateLines[i] ?? []} />
              {n ? <Pill className="dts-hop" x={x} y={GATE_Y - GATE_W * 1.155 - 18} en={n.en} bn={n.bn} /> : null}
            </g>
          );
        })}

        {done >= 3 ? <Pill className="dts-hop" x={GATES[2]} y={430} en={`${finalName} remains`} bn={`${finalName} বাকি`} tone="green" /> : null}
        {unchecked ? <Pill className="dts-hop" x={GATES[2]} y={464} en="Gatling: check docs" bn="Gatling: docs দেখুন" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={400} y={470} en="JavaScript → k6 · Python → Locust" bn="JavaScript → k6 · Python → Locust" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {LANGUAGES.map((l) => (
          <button
            key={l}
            type="button"
            className="btn btn-outline"
            aria-pressed={lang === l}
            aria-label={l === "javascript" ? jsLabel : pyLabel}
            onClick={() => {
              setLang(l);
              onLive(l);
            }}
          >
            {l === "javascript" ? <T en="JavaScript team" bn="JavaScript টিম" /> : <T en="Python team" bn="Python টিম" />}
          </button>
        ))}
      </div>
    </div>
  );
}
