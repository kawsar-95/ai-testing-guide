"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CALLS, DENY_RULE, MODES, STATUS_BAR, counts, decide, denyActive, modeForStep, type Mode, type Outcome } from "@/lib/visuals/permission-modes-ladder";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { IconName } from "./icons";
import type { StageProps } from "./StepVisual";

type Words = { en: string; bn: string };

const MODE_PILL: Record<Mode, Words> = {
  default: { en: "Manual", bn: "ম্যানুয়াল" },
  acceptEdits: { en: "Accept edits", bn: "এডিট গ্রহণ" },
  plan: { en: "Plan", bn: "প্ল্যান" },
  auto: { en: "Auto", bn: "অটো" },
  dontAsk: { en: "Don't ask", bn: "জিজ্ঞেস নয়" },
  bypassPermissions: { en: "Bypass", bn: "বাইপাস" },
};
const MODE_CUBE: Record<Mode, Words> = {
  default: { en: "Manual", bn: "ম্যানুয়াল" },
  acceptEdits: { en: "acceptEdits", bn: "acceptEdits" },
  plan: { en: "plan", bn: "প্ল্যান" },
  auto: { en: "auto", bn: "অটো" },
  dontAsk: { en: "dontAsk", bn: "dontAsk" },
  bypassPermissions: { en: "bypass", bn: "বাইপাস" },
};
const STATUS_BN: Record<Mode, string> = {
  default: "⏸ ম্যানুয়াল মোড চালু",
  acceptEdits: "⏵⏵ এডিট গ্রহণ চালু",
  plan: "⏸ প্ল্যান মোড চালু",
  auto: "⏵⏵ অটো মোড চালু",
  dontAsk: "⏵⏵ জিজ্ঞেস নয় চালু",
  bypassPermissions: "⏵⏵ বাইপাস চালু",
};
const CALL_ROW: Record<(typeof CALLS)[number]["id"], { icon: IconName; en: string; bn: string }> = {
  notes: { icon: "download", en: "Read notes.md", bn: "পড়া notes.md" },
  edit: { icon: "change", en: "Edit login.spec.ts", bn: "এডিট login.spec.ts" },
  test: { icon: "steps", en: "Run npm test", bn: "চালান npm test" },
  env: { icon: "download", en: "Read ./.env", bn: "পড়া ./.env" },
};
const RESULT: Record<Outcome, { en: string; bn: string; fill: string; row: string; glyph: string }> = {
  run: { en: "runs", bn: "চলে", fill: "#4f9a58", row: "#eaf4d8", glyph: "✓" },
  ask: { en: "asks you first", bn: "আগে জিজ্ঞেস করে", fill: "#d9a52c", row: "#fff1c4", glyph: "?" },
  deny: { en: "denied", bn: "বাতিল", fill: "#a8503a", row: "#f5ddd3", glyph: "✗" },
};

const LAPTOP = { x: 95, y: 130 };
const CUBE = { x: 300, y: 150, w: 56 };
const ROW_X = 470;
const ROW_W = 290;
const ROW_H = 50;
const ROW_Y = [80, 155, 230, 305] as const;
const MODE_Y = 408;
const PILL_GAP = 14;

/** Same width rule as Pill, so the six mode pills sit side by side without touching. */
const pillWidth = (w: Words) => Math.max(w.en.length, w.bn.length) * 7.4 + 24;
const MODE_WIDTHS = MODES.map((m) => pillWidth(MODE_PILL[m]));
const MODE_TOTAL = MODE_WIDTHS.reduce((a, b) => a + b, 0) + PILL_GAP * (MODES.length - 1);
const MODE_X = MODES.map((_, i) => {
  const before = MODE_WIDTHS.slice(0, i).reduce((a, b) => a + b, 0) + PILL_GAP * i;
  return 400 - MODE_TOTAL / 2 + before + (MODE_WIDTHS[i] as number) / 2;
});

/** One example set of four calls, sent through the mode of the step, with a deny rule switch. */
export function PermissionModesLadderStage({ step, reduced, onLive }: StageProps) {
  const [deny, setDeny] = useState(false);
  const mode = modeForStep(step);
  const rule = denyActive(step, deny);
  const n = counts(mode, rule);
  const forced = step >= 6;
  const label = useBn(
    `Four example calls in ${MODE_CUBE[mode].en} mode: ${n.run} run, ${n.ask} ask, ${n.deny} denied`,
    `${MODE_CUBE[mode].bn} মোডে চারটা উদাহরণ কল: ${n.run}টি চলে, ${n.ask}টি জিজ্ঞেস করে, ${n.deny}টি বাতিল`,
  );
  const group = useBn("Deny rule", "deny রুল");
  const onText = useBn("Deny rule Read(./.env): on", "deny রুল Read(./.env): চালু");
  const offText = useBn("Deny rule Read(./.env): off", "deny রুল Read(./.env): বন্ধ");

  const laptopA = [LAPTOP.x + 90, LAPTOP.y + 8] as const;
  const laptopB = [CUBE.x - CUBE.w - 10, CUBE.y] as const;
  const cubeA = [CUBE.x + CUBE.w + 10, CUBE.y] as const;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={CUBE.x} y={CUBE.y + CUBE.w * 0.75} w={CUBE.w * 1.55} active />
        <Tile x={625} y={192} w={170} />

        <Link id="pml-link-user" from={laptopA} to={laptopB} state="request" bend={0} />
        {!reduced ? <Traveller path={linkPath(laptopA, laptopB, 0)} colour="#d0683a" /> : null}

        {CALLS.map((call, i) => {
          const o = decide(mode, call, rule);
          const to = [ROW_X - 8, ROW_Y[i] as number] as const;
          const state = o === "run" ? "response" : o === "ask" ? "request" : "skipped";
          return (
            <g key={call.id}>
              <Link id={`pml-link-${call.id}`} from={cubeA} to={to} state={state} bend={0.08} />
              {!reduced && o !== "deny" ? <Traveller path={linkPath(cubeA, to, 0.08)} colour={o === "run" ? "#4f9a58" : "#d9a52c"} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 96} en="you" bn="আপনি" tone="green" />

        <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone={mode === "bypassPermissions" ? "violet" : mode === "dontAsk" ? "blue" : "yellow"} icon="level" active lines={[<SvgT key="a" en="Claude Code" bn="Claude Code" />, <SvgT key="b" en={MODE_CUBE[mode].en} bn={MODE_CUBE[mode].bn} />]} />
        <Pill className="dts-hop" x={CUBE.x} y={CUBE.y + CUBE.w * 1.155 + 30} en={STATUS_BAR[mode]} bn={STATUS_BN[mode]} />
        {step === 7 ? <Pill className="dts-hop" x={CUBE.x} y={CUBE.y - CUBE.w * 1.155 - 22} en="CLAUDE.md: “read .env”" bn="CLAUDE.md: “.env পড়ো”" /> : null}

        {CALLS.map((call, i) => {
          const o = decide(mode, call, rule);
          const r = RESULT[o];
          const y = ROW_Y[i] as number;
          const row = CALL_ROW[call.id];
          const fx = reduced ? undefined : { transition: "fill 300ms ease" };
          return (
            <g key={call.id}>
              <rect x={ROW_X + 2} y={y - ROW_H / 2 + 3} width={ROW_W} height={ROW_H} rx={12} fill="#1d1b18" />
              <rect x={ROW_X} y={y - ROW_H / 2} width={ROW_W} height={ROW_H} rx={12} fill={r.row} stroke="#1d1b18" strokeWidth={2} style={fx} />
              <Glyph name={row.icon} x={ROW_X + 26} y={y} size={20} />
              <text x={ROW_X + 48} y={y - 3} fontSize={13} fontWeight={800} fill="#1d1b18">
                <SvgT en={row.en} bn={row.bn} />
              </text>
              <text x={ROW_X + 48} y={y + 14} fontSize={11} fontWeight={600} fill="#34302b">
                <SvgT en={r.en} bn={r.bn} />
              </text>
              <circle cx={ROW_X + ROW_W - 26} cy={y} r={14} fill={r.fill} stroke="#1d1b18" strokeWidth={2} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              <text x={ROW_X + ROW_W - 26} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fffaf2">
                {r.glyph}
              </text>
            </g>
          );
        })}

        <rect x={52} y={MODE_Y - 30} width={696} height={60} rx={14} fill="#dfeccb" fillOpacity={0.5} stroke="#b2d491" strokeWidth={1.5} />
        <text x={62} y={MODE_Y - 36} fontSize={12} fontWeight={700} fill="#34302b">
          <SvgT en="Permission mode" bn="পারমিশন মোড" />
        </text>
        {MODES.map((m, i) => (
          <Pill key={m} x={MODE_X[i] as number} y={MODE_Y} en={MODE_PILL[m].en} bn={MODE_PILL[m].bn} tone={m === mode ? "green" : "paper"} />
        ))}

        {rule ? (
          <Pill className="dts-hop" x={step === 6 ? 200 : 400} y={462} en={`deny rule: ${DENY_RULE}`} bn={`deny রুল: ${DENY_RULE}`} tone="green" />
        ) : (
          <Pill className="dts-hop" x={400} y={462} en="no deny rule" bn="কোনো deny রুল নেই" />
        )}
        {step === 6 ? <Pill className="dts-hop" x={580} y={462} en="deny → ask → allow → mode" bn="deny → ask → allow → মোড" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={rule}
          aria-label={rule ? onText : offText}
          disabled={forced}
          onClick={() => {
            setDeny(!deny);
            onLive(!deny);
          }}
        >
          {rule ? <T en="Deny rule Read(./.env): on" bn="deny রুল Read(./.env): চালু" /> : <T en="Deny rule Read(./.env): off" bn="deny রুল Read(./.env): বন্ধ" />}
        </button>
      </div>
    </div>
  );
}
