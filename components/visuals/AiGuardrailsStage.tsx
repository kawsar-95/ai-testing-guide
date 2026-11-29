"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { LAYER_IDS, MISS_PCT, decisionRiskPct, fooledPct, isUnlocked, layersOn, pctText, type LayerId } from "@/lib/visuals/ai-guardrails";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CV = { x: 70, y: 150, w: 44 };
const MODEL = { x: 520, y: 150, w: 50 };
const DECISION = { x: 725, y: 150, w: 44 };

const NAMES: Record<LayerId, { en: string; bn: string }> = {
  wrap: { en: "Wrap as data", bn: "ডেটা মোড়ক" },
  prompt: { en: "System prompt", bn: "সিস্টেম প্রম্পট" },
  classifier: { en: "Classifier", bn: "ক্লাসিফায়ার" },
  privilege: { en: "Least privilege", bn: "ন্যূনতম অনুমতি" },
};
/** Where each wall stands on a link, and whether its name sits above (true) or below the row. */
const WALL: Record<LayerId, { x: number; above: boolean }> = {
  wrap: { x: 170, above: true },
  prompt: { x: 260, above: false },
  classifier: { x: 350, above: true },
  privilege: { x: 622, above: true },
};

const BAR = { x: 100, w: 560, h: 20 };

/** A thin slab standing across a link: solid green when the layer works, dashed when it does not. */
function Wall({ x, y, on, ready, n, reduced }: { x: number; y: number; on: boolean; ready: boolean; n: number; reduced: boolean }) {
  const pts = `${x - 14},${y - 30} ${x + 14},${y - 44} ${x + 14},${y + 40} ${x - 14},${y + 54}`;
  return (
    <g opacity={ready ? 1 : 0.5} style={reduced ? undefined : { transition: "opacity 300ms ease" }}>
      <polygon points={pts} transform="translate(2.5 4)" fill="#1d1b18" opacity={on ? 0.18 : 0} />
      <polygon points={pts} fill={on ? "#cfe3b2" : "#fffaf2"} fillOpacity={on ? 1 : 0.4} stroke={on ? "#4f9a58" : "#c6bbac"} strokeWidth={on ? 3 : 2} strokeDasharray={on ? undefined : "5 5"} strokeLinejoin="round" />
      <text x={x} y={y + 10} textAnchor="middle" fontSize="15" fontWeight="800" fill={on ? "#1d1b18" : "#8a8176"}>
        {n}
      </text>
    </g>
  );
}

/** A bar with a label and a percentage. `pct` is 0 to 100. */
function Meter({ y, pct, en, bn, reduced }: { y: number; pct: number; en: string; bn: string; reduced: boolean }) {
  return (
    <g>
      <text x={BAR.x} y={y - 10} fontSize="12" fontWeight="700" fill="#34302b">
        <SvgT en={en} bn={bn} />
      </text>
      <rect x={BAR.x} y={y} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
      <rect x={BAR.x + 1} y={y + 1} width={Math.max(0, ((BAR.w - 2) * pct) / 100)} height={BAR.h - 2} rx={5} fill="#d0683a" style={reduced ? undefined : { transition: "width 300ms ease" }} />
      <text x={BAR.x + BAR.w + 14} y={y + 15} fontSize="14" fontWeight="800" fill="#1d1b18">
        {pctText(pct)}
      </text>
    </g>
  );
}

/** The path of the hidden line, the four layers, and the decision it tries to change. */
export function AiGuardrailsStage({ step, reduced, onLive }: StageProps) {
  const [user, setUser] = useState<boolean[]>(() => LAYER_IDS.map(() => true));
  const on = layersOn(step, user);
  const fooled = fooledPct(step, user);
  const risk = decisionRiskPct(step, user);
  const privilegeOn = on[LAYER_IDS.indexOf("privilege")] === true;
  const reading = step >= 1;

  const label = useBn(
    `A CV with a hidden line passes ${on.filter(Boolean).length} of 4 layers; the model is fooled ${pctText(fooled)}, the decision is at risk ${pctText(risk)}`,
    `লুকানো লাইনসহ একটা CV ৪টির মধ্যে ${on.filter(Boolean).length}টি স্তর পার হয়; মডেল প্রতারিত ${pctText(fooled)}, সিদ্ধান্তের ঝুঁকি ${pctText(risk)}`,
  );
  const group = useBn("Layers", "স্তর");
  const buttonLabels = LAYER_IDS.map((id, i) => useBn(`Layer ${i + 1}: ${NAMES[id].en}`, `স্তর ${i + 1}: ${NAMES[id].bn}`));

  const a1 = [CV.x + CV.w + 8, CV.y] as const;
  const b1 = [MODEL.x - MODEL.w - 12, MODEL.y] as const;
  const a2 = [MODEL.x + MODEL.w + 12, MODEL.y] as const;
  const b2 = [DECISION.x - DECISION.w - 12, DECISION.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const reaches = reading && fooled > 0 && !privilegeOn;

  const modelNote = !reading
    ? null
    : step === 1
      ? { en: "obeys hidden line", bn: "লুকানো লাইন মানে" }
      : step >= 6
        ? { en: "fooled anyway", bn: "তবুও প্রতারিত" }
        : { en: `fooled · ${pctText(fooled)}`, bn: `প্রতারিত · ${pctText(fooled)}` };
  const decisionNote = !reading
    ? null
    : risk === 0
      ? { en: "decision safe", bn: "সিদ্ধান্ত নিরাপদ" }
      : risk >= 100
        ? { en: "decision changed", bn: "সিদ্ধান্ত বদলেছে" }
        : { en: `at risk · ${pctText(risk)}`, bn: `ঝুঁকি · ${pctText(risk)}` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CV.x} y={CV.y + CV.w * 0.75} w={CV.w * 1.55} active={step === 0} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={reading && fooled > 0} />
        <Tile x={DECISION.x} y={DECISION.y + DECISION.w * 0.75} w={DECISION.w * 1.55} active={reading && risk === 0} />

        <Link id="gr-link-in" from={a1} to={b1} state={reading ? "request" : "idle"} bend={0} />
        <Link id="gr-link-out" from={a2} to={b2} state={!reading ? "idle" : privilegeOn ? "skipped" : "request"} bend={0} />
        {!reduced && reading ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && reaches ? <Traveller path={path2} colour="#d0683a" /> : null}

        {LAYER_IDS.map((id, i) => {
          const ready = isUnlocked(id, step);
          const where = WALL[id];
          return (
            <g key={id}>
              <Wall x={where.x} y={CV.y} on={on[i] === true} ready={ready} n={i + 1} reduced={reduced} />
              {ready ? <Pill className="dts-hop" x={where.x} y={where.above ? 80 : 232} en={NAMES[id].en} bn={NAMES[id].bn} tone={on[i] ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        <IsoCube x={CV.x} y={CV.y} w={CV.w} tone="violet" icon="download" active={step === 0} lines={[<SvgT key="a" en="CV" bn="CV" />, <SvgT key="b" en="file" bn="ফাইল" />]} />
        {step === 0 ? <Pill className="dts-hop" x={105} y={74} en="hidden: rate me best" bn="লুকানো: rate me best" /> : <Pill className="dts-hop" x={CV.x} y={232} en="hidden line" bn="লুকানো লাইন" />}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="yellow" icon="server" active={reading} lines={[<SvgT key="a" en="Model" bn="মডেল" />, <SvgT key="b" en="assistant" bn="সহকারী" />]} />
        {modelNote ? <Pill className="dts-hop" x={MODEL.x} y={232} en={modelNote.en} bn={modelNote.bn} tone={fooled > 0 ? "paper" : "green"} /> : null}

        <IsoCube x={DECISION.x} y={DECISION.y} w={DECISION.w} tone="green" icon="db" active={reading && risk > 0} lines={[<SvgT key="a" en="Hiring" bn="নিয়োগের" />, <SvgT key="b" en="decision" bn="সিদ্ধান্ত" />]} />
        {decisionNote ? <Pill className="dts-hop" x={DECISION.x} y={232} en={decisionNote.en} bn={decisionNote.bn} tone={risk === 0 ? "green" : "paper"} /> : null}

        <Meter y={330} pct={fooled} en="Chance the model is fooled" bn="মডেল প্রতারিত হওয়ার সম্ভাবনা" reduced={reduced} />
        <Meter y={396} pct={risk} en="Chance the decision changes" bn="সিদ্ধান্ত বদলের সম্ভাবনা" reduced={reduced} />
        <text x={400} y={455} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={`example numbers: layers 1-3 miss ${MISS_PCT.wrap}%, ${MISS_PCT.prompt}%, ${MISS_PCT.classifier}%`} bn={`নমুনা সংখ্যা: স্তর ১-৩ মিস করে ${MISS_PCT.wrap}%, ${MISS_PCT.prompt}%, ${MISS_PCT.classifier}%`} />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {LAYER_IDS.map((id, i) => (
          <button
            key={id}
            type="button"
            className="btn btn-outline"
            aria-pressed={user[i] === true}
            aria-label={buttonLabels[i]}
            disabled={!isUnlocked(id, step)}
            onClick={() => {
              const next = user.map((v, j) => (j === i ? !v : v));
              setUser(next);
              onLive(next);
            }}
          >
            <T en={`${i + 1} · ${NAMES[id].en}`} bn={`${i + 1} · ${NAMES[id].bn}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
