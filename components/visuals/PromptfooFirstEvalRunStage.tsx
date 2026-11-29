"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  MATRIX_PROVIDERS,
  answerText,
  assertionName,
  grid,
  modelCalls,
  passed,
  promptUnchanged,
  ruleValue,
  totalCells,
  type Cell,
  type Kind,
} from "@/lib/visuals/promptfoo-first-eval-run";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CARD = { x: 12, y: 48, w: 176, h: 198 };
const PF = { x: 290, y: 200, w: 50 };
const P1 = { x: 460, y: 150, w: 50 };
const P2 = { x: 460, y: 350, w: 50 };
const TABLE = { x: 565, y: 110, w: 222 };
const CELL_FILL: Record<Cell, string> = { empty: "#efe4d4", pass: "#4f9a58", fail: "#d0683a" };
const CELL_GLYPH: Record<Cell, string> = { empty: "…", pass: "✓", fail: "✗" };

type Line = { y: number; text: string; on: boolean };

/** The YAML card, the Promptfoo cube, one or two providers and the result table of one run. */
export function PromptfooFirstEvalRunStage({ step, reduced, onLive }: StageProps) {
  const [kind, setKind] = useState<Kind>("rule");
  const cells = grid(step, kind);
  const second = step >= 6;
  const answer = answerText(step);
  const assertLine = kind === "rule" ? `assert: contains “${ruleValue(step)}”` : "assert: llm-rubric";
  const checkName = kind === "rule" ? `contains “${ruleValue(step)}”` : assertionName(kind);
  const lastCell = cells[0]?.[0] ?? "empty";
  const calls = modelCalls(step, kind);

  const lines: Line[] = [
    { y: 82, text: "prompts:", on: step === 0 },
    { y: 102, text: "- {{policy}} {{question}}", on: step <= 1 },
    { y: 124, text: "providers:", on: step === 0 },
    { y: 144, text: "- sonnet", on: step === 0 || step === 2 },
    ...(second ? [{ y: 164, text: "- model-b", on: step === 6 }] : []),
    { y: 188, text: "tests:", on: step === 0 },
    { y: 208, text: "- vars: policy, question", on: step === 1 },
    { y: 228, text: assertLine, on: step === 0 || step === 3 || step === 5 || step === 7 },
  ];

  const label = useBn(
    `One Promptfoo run: ${passed(step, kind)} of ${totalCells(step)} cases passed, ${calls} model calls`,
    `একটা Promptfoo run: ${totalCells(step)}টির ${passed(step, kind)}টি কেস পাস, ${calls}টি মডেল কল`,
  );
  const group = useBn("Assertion type", "অ্যাসার্শনের ধরন");
  const ruleLabel = useBn("Rule check", "রুল চেক");
  const modelLabel = useBn("Model check (llm-rubric)", "মডেল চেক (llm-rubric)");

  const pfNote =
    step === 1
      ? { en: "render prompt", bn: "প্রম্পট রেন্ডার" }
      : step === 2
        ? { en: "call provider", bn: "provider-কে কল" }
        : step >= 3 && step < 7
          ? { en: "assert + record", bn: "যাচাই + রেকর্ড" }
          : step === 7
            ? { en: "prompt unchanged", bn: "prompt অপরিবর্তিত" }
            : null;

  const l1 = step === 0 ? "idle" : step === 1 ? "request" : "response";
  const l2 = step < 2 ? "idle" : step === 2 ? "request" : "response";
  const l3 = step < 3 ? "idle" : step === 3 ? "request" : "response";
  const a1 = [192, 172] as const;
  const b1 = [238, 196] as const;
  const a2 = [346, 186] as const;
  const b2 = [406, 156] as const;
  const a3 = [516, 150] as const;
  const b3 = [560, 150] as const;
  const a4 = [346, 216] as const;
  const b4 = [408, 340] as const;
  const a5 = [516, 346] as const;
  const b5 = [584, 288] as const;
  const rows = cells.length;
  const panelH = 30 + rows * 44 + 8;
  const col0 = TABLE.x + 80;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={100} y={288} w={84} active={step <= 1} />
        <Tile x={PF.x} y={PF.y + PF.w * 0.75} w={PF.w * 1.55} active={step >= 1 && step !== 2} />
        <Tile x={P1.x} y={P1.y + P1.w * 0.75} w={P1.w * 1.55} active={step === 2} />
        {second ? <Tile x={P2.x} y={P2.y + P2.w * 0.75} w={P2.w * 1.55} active={step === 6} /> : null}
        <Tile x={TABLE.x + TABLE.w / 2} y={TABLE.y + panelH + 24} w={112} active={step >= 3} />

        <Link id="pfr-link-1" from={a1} to={b1} state={l1} bend={0} />
        <Link id="pfr-link-2" from={a2} to={b2} state={l2} bend={0} />
        <Link id="pfr-link-3" from={a3} to={b3} state={l3} bend={0} />
        {second ? <Link id="pfr-link-4" from={a4} to={b4} state={l2} bend={0} /> : null}
        {second ? <Link id="pfr-link-5" from={a5} to={b5} state={l3} bend={0} /> : null}
        {!reduced && l1 === "request" ? <Traveller path={linkPath(a1, b1, 0)} /> : null}
        {!reduced && l2 === "request" ? <Traveller path={linkPath(a2, b2, 0)} /> : null}
        {!reduced && l3 === "request" ? <Traveller path={linkPath(a3, b3, 0)} /> : null}

        <rect x={CARD.x + 3} y={CARD.y + 4} width={CARD.w} height={CARD.h} rx="10" fill="#1d1b18" opacity="0.18" />
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx="10" fill="#fffaf2" stroke="#46413b" strokeWidth="2.2" />
        {lines.map((l) => (
          <g key={l.y}>
            {l.on ? <rect x={CARD.x + 6} y={l.y - 13} width={CARD.w - 12} height="18" rx="5" fill="#fbe3c8" /> : null}
            <text x={CARD.x + 12} y={l.y} fontSize="10.5" fontFamily="monospace" fontWeight={l.text.endsWith(":") && !l.text.startsWith("assert") ? 800 : 500} fill="#1d1b18">
              <SvgT en={l.text} bn={l.text} />
            </text>
          </g>
        ))}
        <Pill x={100} y={30} en="promptfooconfig.yaml" bn="promptfooconfig.yaml" tone="green" />
        {step >= 3 ? <Pill className="dts-hop" x={100} y={338} en={checkName} bn={checkName} tone={lastCell === "pass" ? "green" : "paper"} /> : null}

        <IsoCube x={PF.x} y={PF.y} w={PF.w} tone="yellow" icon="steps" active={step >= 1 && step !== 2} lines={[<SvgT key="a" en="Promptfoo" bn="Promptfoo" />, <SvgT key="b" en="eval" bn="ইভ্যাল" />]} />
        {pfNote ? <Pill className="dts-hop" x={PF.x} y={PF.y - PF.w * 1.155 - 18} en={pfNote.en} bn={pfNote.bn} /> : null}
        {kind === "model" && step >= 3 ? <Pill className="dts-hop" x={PF.x} y={PF.y + PF.w * 1.155 + 22} en="+1 judge call" bn="+১ জাজ কল" /> : null}

        <IsoCube x={P1.x} y={P1.y} w={P1.w} tone="violet" icon="server" active={step === 2} dim={step < 2} lines={[<SvgT key="a" en="Provider" bn="প্রোভাইডার" />, <SvgT key="b" en="sonnet" bn="sonnet" />]} />
        {answer ? <Pill className="dts-hop" x={P1.x} y={P1.y + P1.w * 1.155 + 22} en={`“${answer}”`} bn={`“${answer}”`} /> : null}
        {second ? <IsoCube x={P2.x} y={P2.y} w={P2.w} tone="blue" icon="server" active={step === 6} lines={[<SvgT key="a" en="Provider" bn="প্রোভাইডার" />, <SvgT key="b" en="model-b" bn="model-b" />]} /> : null}
        {second ? <Pill className="dts-hop" x={P2.x} y={P2.y + P2.w * 1.155 + 22} en="2nd provider" bn="২য় provider" /> : null}

        <rect x={TABLE.x + 3} y={TABLE.y + 4} width={TABLE.w} height={panelH} rx="10" fill="#1d1b18" opacity="0.18" />
        <rect x={TABLE.x} y={TABLE.y} width={TABLE.w} height={panelH} rx="10" fill="#fffaf2" stroke="#46413b" strokeWidth="2.2" />
        <text x={TABLE.x + 10} y={TABLE.y + 20} fontSize="12" fontWeight="800" fill="#1d1b18">
          <SvgT en="case" bn="কেস" />
        </text>
        <text x={col0 + 32} y={TABLE.y + 20} fontSize="12" fontWeight="800" textAnchor="middle" fill="#1d1b18">
          <SvgT en="sonnet" bn="sonnet" />
        </text>
        {second ? (
          <text x={col0 + 102} y={TABLE.y + 20} fontSize="12" fontWeight="800" textAnchor="middle" fill="#1d1b18">
            <SvgT en="model-b" bn="model-b" />
          </text>
        ) : null}
        {cells.map((row, ri) => (
          <g key={ri}>
            <text x={TABLE.x + 10} y={TABLE.y + 30 + ri * 44 + 26} fontSize="12" fontWeight="600" fill="#1d1b18">
              <SvgT en={`case ${ri + 1}`} bn={`কেস ${ri + 1}`} />
            </text>
            {row.slice(0, MATRIX_PROVIDERS).map((c, ci) => (
              <g key={ci}>
                <rect x={col0 + ci * 70} y={TABLE.y + 30 + ri * 44 + 4} width="64" height="34" rx="8" fill={CELL_FILL[c]} stroke="#46413b" strokeWidth="1.6" />
                <text x={col0 + ci * 70 + 32} y={TABLE.y + 30 + ri * 44 + 28} fontSize="18" fontWeight="800" textAnchor="middle" fill={c === "empty" ? "#46413b" : "#fffaf2"}>
                  {CELL_GLYPH[c]}
                </text>
              </g>
            ))}
          </g>
        ))}
        <Pill className="dts-hop" x={TABLE.x + TABLE.w / 2} y={TABLE.y - 26} en={`passed ${passed(step, kind)} / ${totalCells(step)}`} bn={`পাস ${passed(step, kind)} / ${totalCells(step)}`} tone={step >= 3 ? "green" : "paper"} />
        {step >= 2 ? <Pill className="dts-hop" x={TABLE.x + TABLE.w / 2} y={TABLE.y + panelH + 24} en={`model calls · ${calls}`} bn={`মডেল কল · ${calls}`} /> : null}
        {promptUnchanged(step) ? <Pill className="dts-hop" x={400} y={470} en="same prompt, tighter check" bn="একই prompt, শক্ত চেক" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={kind === "rule"} aria-label={ruleLabel} onClick={() => { setKind("rule"); onLive("rule"); }}>
          <T en="Rule check" bn="রুল চেক" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={kind === "model"} aria-label={modelLabel} onClick={() => { setKind("model"); onLive("model"); }}>
          <T en="Model check (llm-rubric)" bn="মডেল চেক (llm-rubric)" />
        </button>
      </div>
    </div>
  );
}
