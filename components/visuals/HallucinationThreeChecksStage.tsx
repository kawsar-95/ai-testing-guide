"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CLAIMS,
  DEFAULT_TEMPERATURE,
  STEP_OF,
  TEMPERATURES,
  failures,
  passes,
  samples,
  agreement,
  AGREE_AT_LEAST,
  type DetectorId,
} from "@/lib/visuals/hallucination-three-checks";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const ANSWER = { x: 62, y: 240, w: 38 };
const CLAIM_X = 225;
const CLAIM_Y = [180, 240, 300] as const;
const CUBE_X = 440;
const CUBE_W = 54;
const LIGHT_X = [690, 725, 760] as const;
const SAMPLE_X0 = 540;
const SAMPLE_GAP = 26;

type Det = { id: DetectorId; y: number; tone: Tone; icon: IconName; at: number; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const DETS: readonly Det[] = [
  { id: "grounding", y: 95, tone: "blue", icon: "steps", at: STEP_OF.grounding, face: [{ en: "Grounding", bn: "গ্রাউন্ডিং" }, { en: "check", bn: "চেক" }] },
  { id: "external", y: 240, tone: "green", icon: "globe", at: STEP_OF.external, face: [{ en: "External", bn: "বাইরের" }, { en: "source", bn: "উৎস" }] },
  { id: "consistency", y: 385, tone: "violet", icon: "level", at: STEP_OF.samples, face: [{ en: "Self-", bn: "সেলফ-" }, { en: "consistency", bn: "কনসিস্টেন্সি" }] },
];

const CLAIM_TEXT = [
  { en: "1 · 30-day returns", bn: "1 · 30 দিনে ফেরত" },
  { en: "2 · refund in 9 days", bn: "2 · 9 দিনে রিফান্ড" },
  { en: "3 · fee 10%", bn: "3 · ফি 10%" },
] as const;

const ROW_NOTE: Record<"grounding" | "external", { en: string; bn: string }> = {
  grounding: { en: "context only", bn: "শুধু context" },
  external: { en: "live table", bn: "লাইভ টেবিল" },
};

function Light({ x, y, ok, ring }: { x: number; y: number; ok: boolean; ring?: boolean }) {
  return (
    <g>
      <circle cx={x + 1.5} cy={y + 2.5} r={13} fill="#1d1b18" />
      <circle cx={x} cy={y} r={13} fill={ok ? "#4f9a58" : "#d0683a"} stroke="#1d1b18" strokeWidth={2} />
      <text x={x} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fffaf2">
        {ok ? "✓" : "✗"}
      </text>
      {ring ? <circle cx={x} cy={y} r={20} fill="none" stroke="#d0683a" strokeWidth={3} strokeDasharray="4 4" /> : null}
    </g>
  );
}

/** One answer, three claims, three detectors, and a temperature switch. */
export function HallucinationThreeChecksStage({ step, reduced, onLive }: StageProps) {
  const [temperature, setTemperature] = useState(DEFAULT_TEMPERATURE);
  const counts = failures(temperature);
  const label = useBn(
    `Three hallucination checks on three claims, temperature ${temperature}`,
    `তিনটা দাবির ওপর hallucination-এর তিনটা চেক, temperature ${temperature}`,
  );
  const group = useBn("Temperature", "টেম্পারেচার");

  const claimsOut: readonly [number, number] = [CLAIM_X + 88, 240];
  const links = DETS.map((d) => {
    const to: readonly [number, number] = [CUBE_X - CUBE_W - 10, d.y];
    return { d, to, path: linkPath(claimsOut, to, 0.1) };
  });

  const verdictShown = (d: Det) => (d.id === "consistency" ? step >= STEP_OF.compare : step >= d.at);
  const showSamples = step >= STEP_OF.samples;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={ANSWER.x} y={ANSWER.y + ANSWER.w * 0.75} w={ANSWER.w * 1.55} active={step === STEP_OF.claims} />
        <Tile x={CLAIM_X} y={243} w={112} active={step === STEP_OF.claims} />
        {DETS.map((d) => (
          <Tile key={d.id} x={CUBE_X} y={d.y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={step === d.at || (d.id === "consistency" && step === STEP_OF.compare)} />
        ))}

        <Link id="hall-link-answer" from={[ANSWER.x + 48, ANSWER.y]} to={[CLAIM_X - 80, ANSWER.y]} state={step === STEP_OF.claims ? "request" : "response"} bend={0} />
        {links.map(({ d, to }) => (
          <Link key={d.id} id={`hall-link-${d.id}`} from={claimsOut} to={to} state={step < d.at ? "idle" : step === d.at ? "request" : "response"} bend={0.1} />
        ))}
        {!reduced
          ? links.map(({ d, path }) =>
              step === d.at || (d.id === "consistency" && step === STEP_OF.compare) ? <Traveller key={d.id} path={path} colour="#d0683a" /> : null,
            )
          : null}

        <IsoCube x={ANSWER.x} y={ANSWER.y} w={ANSWER.w} tone="yellow" active={step === STEP_OF.claims} lines={[<SvgT key="a" en="Answer" bn="উত্তর" />]} />
        {CLAIM_Y.map((y, i) => (
          <Pill key={i} className="dts-hop" x={CLAIM_X} y={y} en={CLAIM_TEXT[i]?.en ?? ""} bn={CLAIM_TEXT[i]?.bn ?? ""} />
        ))}
        {step === STEP_OF.claims ? <Pill className="dts-hop" x={CLAIM_X} y={122} en="3 atomic claims" bn="3টা ছোট দাবি" tone="green" /> : null}

        {DETS.map((d) => (
          <g key={d.id}>
            <IsoCube
              x={CUBE_X}
              y={d.y}
              w={CUBE_W}
              tone={d.tone}
              icon={d.icon}
              active={step === d.at || (d.id === "consistency" && step === STEP_OF.compare)}
              dim={step < d.at}
              lines={d.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)}
            />
            {d.id !== "consistency" && step >= d.at ? <Pill className="dts-hop" x={SAMPLE_X0 + 40} y={d.y} en={ROW_NOTE[d.id].en} bn={ROW_NOTE[d.id].bn} /> : null}
            {verdictShown(d)
              ? CLAIMS.map((c, i) => (
                  <Light key={c.id} x={LIGHT_X[i] ?? 700} y={d.y} ok={passes(d.id, c, temperature)} ring={d.id === "consistency" && step >= STEP_OF.blindSpot && c.id === 2} />
                ))
              : null}
            {step >= STEP_OF.report ? (
              <Pill className="dts-hop" x={725} y={d.y + 40} en={`failed: ${counts[d.id]}`} bn={`ব্যর্থ: ${counts[d.id]}`} tone={counts[d.id] === 0 ? "green" : "paper"} />
            ) : null}
          </g>
        ))}

        {step >= STEP_OF.grounding
          ? CLAIMS.map((c, i) => (
              <text key={c.id} x={LIGHT_X[i] ?? 700} y={58} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1d1b18">
                {c.id}
              </text>
            ))
          : null}

        {showSamples
          ? CLAIMS.map((c, r) => {
              const rowY = (DETS[2] as Det).y + (r - 1) * 33;
              const values = samples(c.id, temperature);
              const agrees = agreement(values) >= AGREE_AT_LEAST;
              const judged = step >= STEP_OF.compare;
              return (
                <g key={c.id} className="dts-hop">
                  <text x={SAMPLE_X0 - 24} y={rowY + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill="#1d1b18">
                    {c.id}
                  </text>
                  {values.map((v, k) => (
                    <g key={k}>
                      <circle cx={SAMPLE_X0 + k * SAMPLE_GAP} cy={rowY} r={12} fill="#fffaf2" stroke={judged ? (agrees ? "#4f9a58" : "#d0683a") : "#1d1b18"} strokeWidth={2} />
                      <text x={SAMPLE_X0 + k * SAMPLE_GAP} y={rowY + 4} textAnchor="middle" fontSize={10} fontWeight={700} fill="#1d1b18">
                        {v}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })
          : null}

        {step >= STEP_OF.blindSpot ? <Pill className="dts-hop" x={565} y={466} en="same wrong answer ×5" bn="প্রতিবার একই ভুল" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {TEMPERATURES.map((t) => (
          <button
            key={t}
            type="button"
            className="btn btn-outline"
            aria-pressed={temperature === t}
            onClick={() => {
              setTemperature(t);
              onLive(t);
            }}
          >
            <T en={`Temperature ${t}`} bn={`টেম্পারেচার ${t}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
