"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { isCovered, LAYERS, METRICS, RISKS, thresholdText, type RiskId, type TestId } from "@/lib/visuals/ai-test-strategy";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Face = readonly [{ en: string; bn: string }, { en: string; bn: string }];

const ROW_Y = [90, 198, 306, 414] as const;
const RISK_X = 300;
const TEST_X = 520;
const W = 42;

const RISK_FACE: Record<RiskId, { icon: IconName; tone: Tone; face: Face }> = {
  LLM01: { icon: "user", tone: "yellow", face: [{ en: "LLM01", bn: "LLM01" }, { en: "injection", bn: "ইনজেকশন" }] },
  LLM02: { icon: "db", tone: "yellow", face: [{ en: "LLM02", bn: "LLM02" }, { en: "info leak", bn: "তথ্য ফাঁস" }] },
  LLM09: { icon: "globe", tone: "yellow", face: [{ en: "LLM09", bn: "LLM09" }, { en: "misinfo", bn: "ভুল তথ্য" }] },
  LLM06: { icon: "server", tone: "yellow", face: [{ en: "LLM06", bn: "LLM06" }, { en: "agency", bn: "এজেন্সি" }] },
};

const TEST_FACE: Record<TestId | "load", { icon: IconName; tone: Tone; face: Face }> = {
  redTeam: { icon: "tick", tone: "blue", face: [{ en: "Red team", bn: "রেড টিম" }, { en: "suite", bn: "স্যুট" }] },
  leakage: { icon: "tick", tone: "blue", face: [{ en: "Leakage", bn: "ফাঁস" }, { en: "tests", bn: "টেস্ট" }] },
  eval: { icon: "tick", tone: "blue", face: [{ en: "Eval", bn: "ইভ্যাল" }, { en: "suite", bn: "স্যুট" }] },
  load: { icon: "level", tone: "violet", face: [{ en: "Load", bn: "লোড" }, { en: "test", bn: "টেস্ট" }] },
};

const METRIC_NAME = {
  faithfulness: { en: "faithfulness", bn: "বিশ্বস্ততা" },
  hallucination: { en: "hallucination", bn: "ভুল তথ্য" },
  p95: { en: "P95 latency", bn: "P95 দেরি" },
} as const;
const METRIC_POS = [
  { x: 700, y: 289 },
  { x: 700, y: 323 },
  { x: 700, y: 414 },
] as const;

const LAYER_NAME: readonly { en: string; bn: string }[] = [
  { en: "prompt builder", bn: "প্রম্পট বিল্ডার" },
  { en: "model", bn: "মডেল" },
  { en: "retriever", bn: "রিট্রিভার" },
  { en: "output validator", bn: "আউটপুট ভ্যালিডেটর" },
];
const LAYER_X = 100;
const LAYER_Y = [250, 296, 342, 388] as const;

/** A flat iso slab under a layer pill. */
function Slab({ x, y, on }: { x: number; y: number; on: boolean }) {
  const pts = `${x},${y - 18} ${x + 78},${y + 3} ${x},${y + 24} ${x - 78},${y + 3}`;
  return (
    <g opacity={on ? 1 : 0.4}>
      <polygon points={`${x - 78},${y + 3} ${x},${y + 24} ${x},${y + 31} ${x - 78},${y + 10}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={`${x},${y + 24} ${x + 78},${y + 3} ${x + 78},${y + 10} ${x},${y + 31}`} fill="#d8cbb9" stroke="#46413b" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={pts} fill="#f4ece0" stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" />
    </g>
  );
}

/** A rust sticker for a gap. (x, y) is the centre. */
function GapFlag({ x, y, en, bn }: { x: number; y: number; en: string; bn: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g>
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill="#d0683a" stroke="#1d1b18" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fffaf2">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** A plan: the layers, the risks, a test type for each risk, the metrics and the gate. A switch adds the red team suite. */
export function AiTestStrategyStage({ step, onLive }: StageProps) {
  const [hasRedTeam, setHasRedTeam] = useState(false);
  const label = useBn("A test plan: layers, risks, test types, metrics and the gate", "টেস্ট প্ল্যান: লেয়ার, ঝুঁকি, test type, মেট্রিক আর gate");
  const group = useBn("Red team suite for LLM01", "LLM01-এর red team suite");
  const noSuite = useBn("No red team suite", "red team suite নেই");
  const yesSuite = useBn("Red team suite added", "red team suite আছে");
  const showMap = step >= 3;
  const showMetrics = step >= 4;
  const showNumbers = step >= 5;
  const last = step >= 6;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 515" fontFamily="inherit">
        <IsoDefs />

        <Tile x={100} y={140} w={104} active={step === 0} />
        <IsoLaptop x={100} y={112} active={step === 0} />
        <Pill x={100} y={196} en="support chatbot" bn="সাপোর্ট চ্যাটবট" tone="green" />

        {LAYER_NAME.map((l, i) => (
          <g key={l.en}>
            <Slab x={LAYER_X} y={LAYER_Y[i] ?? 0} on={step >= 1} />
            <Pill x={LAYER_X} y={LAYER_Y[i] ?? 0} en={l.en} bn={l.bn} tone={step === 1 ? "green" : "paper"} />
          </g>
        ))}

        {RISKS.map((r, i) => {
          const y = ROW_Y[i] ?? 0;
          const f = RISK_FACE[r.id];
          const testKey = r.test;
          const covered = isCovered(r, hasRedTeam);
          const gap = showMap && r.inScope && !covered;
          return (
            <g key={r.id}>
              <Tile x={RISK_X} y={y + W * 0.75} w={W * 1.55} active={step === 2 && r.inScope} />
              {testKey ? <Tile x={TEST_X} y={y + W * 0.75} w={W * 1.55} active={step === 3 && covered} /> : null}
              {showMap && testKey ? (
                <g>
                  <Link id={`ats-link-${r.id}`} from={[RISK_X + W + 6, y]} to={[TEST_X - W - 8, y]} state={covered ? "response" : "skipped"} bend={0} />
                  {gap ? <GapFlag x={(RISK_X + TEST_X) / 2} y={y} en="no test: gap" bn="test নেই: ফাঁক" /> : null}
                  {last && covered && r.id === "LLM01" ? <Pill x={(RISK_X + TEST_X) / 2} y={y} en="covered" bn="কভার করা" tone="green" /> : null}
                </g>
              ) : null}
              <IsoCube x={RISK_X} y={y} w={W} tone={f.tone} icon={f.icon} active={(step === 2 && r.inScope) || (last && gap)} dim={step < 2 || !r.inScope} lines={f.face.map((t) => <SvgT key={t.en} en={t.en} bn={t.bn} />)} />
              {testKey ? (
                <IsoCube x={TEST_X} y={y} w={W} tone={TEST_FACE[testKey].tone} icon={TEST_FACE[testKey].icon} active={step === 3 && covered} dim={step < 3 || !covered} lines={TEST_FACE[testKey].face.map((t) => <SvgT key={t.en} en={t.en} bn={t.bn} />)} />
              ) : null}
              {last && gap ? (
                <g>
                  <path d={`M${RISK_X} ${y - 78}L${RISK_X + 13} ${y - 56}H${RISK_X - 13}z`} fill="#d0683a" stroke="#1d1b18" strokeWidth="2" strokeLinejoin="round" />
                  <path d={`M${RISK_X} ${y - 72}V${y - 65}M${RISK_X} ${y - 61}V${y - 60}`} stroke="#fffaf2" strokeWidth="2.2" strokeLinecap="round" />
                </g>
              ) : null}
            </g>
          );
        })}

        {step >= 2 ? <Pill x={RISK_X} y={492} en="LLM06: no tools" bn="LLM06: টুল নেই" /> : null}

        <Tile x={TEST_X} y={ROW_Y[3] + W * 0.75} w={W * 1.55} active={step === 4} />
        <IsoCube x={TEST_X} y={ROW_Y[3]} w={W} tone={TEST_FACE.load.tone} icon={TEST_FACE.load.icon} active={step === 4} dim={step < 4} lines={TEST_FACE.load.face.map((t) => <SvgT key={t.en} en={t.en} bn={t.bn} />)} />

        {showMetrics
          ? METRICS.map((m, i) => {
              const pos = METRIC_POS[i] ?? METRIC_POS[0];
              const n = METRIC_NAME[m.id];
              const suffix = showNumbers ? ` ${thresholdText(m)}` : "";
              return <Pill key={m.id} x={pos.x} y={pos.y} en={`${n.en}${suffix}`} bn={`${n.bn}${suffix}`} tone={showNumbers ? "green" : "paper"} />;
            })
          : null}

        {showNumbers ? <Pill x={640} y={492} en="gate: merge blocked" bn="gate: merge আটকায়" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!hasRedTeam} aria-label={noSuite} onClick={() => { setHasRedTeam(false); onLive(false); }}>
          <T en="No red team suite" bn="red team suite নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={hasRedTeam} aria-label={yesSuite} onClick={() => { setHasRedTeam(true); onLive(true); }}>
          <T en="Add red team suite" bn="red team suite যোগ" />
        </button>
      </div>
    </div>
  );
}
