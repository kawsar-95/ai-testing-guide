"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BOUNDARIES,
  EP_TESTS,
  bugCaught,
  bvaCoverage,
  bvaValues,
  codeSaysYes,
  isValid,
  lineValues,
  partitionOf,
  runValues,
  specSaysYes,
  type Mode,
} from "@/lib/visuals/fundamentals-black-box";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CUBE_Y = 170;
const CUBE_W = 58;
const TOKEN_Y = 360;
const PART_X = [125, 400, 675] as const;
const LINE_X = [90, 160, 230, 300, 500, 570, 640, 710] as const;
const BUG_X = [230, 400, 570] as const;
const BOUNDARY_LINE_X = [195, 605] as const;

type Say = { en: string; bn: string };

function topNote(step: number, mode: Mode): Say {
  if (step === 0) return { en: "field accepts 18 to 100", bn: "ফিল্ড নেয় 18 থেকে 100" };
  if (step === 1) return { en: "3 partitions, no overlap", bn: "3টা পার্টিশন, ওভারল্যাপ নেই" };
  if (step === 2) return { en: "one test for each partition", bn: "প্রতিটা পার্টিশনে একটা টেস্ট" };
  if (step === 3) return { en: "boundary values: 17, 18, 100, 101", bn: "বাউন্ডারি মান: 17, 18, 100, 101" };
  if (step === 4) {
    return mode === "three"
      ? { en: "3-value: boundary + 2 neighbours", bn: "3-value: বাউন্ডারি + ২ প্রতিবেশী" }
      : { en: "2-value: boundary + 1 neighbour", bn: "2-value: বাউন্ডারি + ১ প্রতিবেশী" };
  }
  if (step === 5) return { en: "3-value is more rigorous", bn: "3-value বেশি কঠোর" };
  return { en: "spec says x ≤ 10", bn: "স্পেক বলে x ≤ 10" };
}

function bottomNote(step: number, mode: Mode): { say: Say; good: boolean } | null {
  if (step === 2) return { say: { en: "coverage 3 / 3 = 100%", bn: "কভারেজ 3 / 3 = 100%" }, good: true };
  if (step === 3) return { say: { en: "4 boundary values", bn: "4টা বাউন্ডারি মান" }, good: false };
  if (step === 4) {
    const n = bvaValues(mode).length;
    return { say: { en: `${n} tests`, bn: `${n}টা টেস্ট` }, good: false };
  }
  if (step === 5) {
    const c = bvaCoverage(mode);
    const text = `${c.hit} / ${c.total} = ${c.percent}%`;
    return { say: { en: `3-value coverage ${text}`, bn: `3-value কভারেজ ${text}` }, good: c.hit === c.total };
  }
  if (step >= 6) {
    return bugCaught(mode)
      ? { say: { en: "bug caught by x = 9", bn: "x = 9 বাগ ধরেছে" }, good: true }
      : { say: { en: "bug missed by 10 and 11", bn: "10 ও 11 বাগ মিস করেছে" }, good: false };
  }
  return null;
}

/** A value on the number line, standing on a small tile. */
function Token({ x, v, step, run, boundary, valid }: { x: number; v: number; step: number; run: boolean; boundary: boolean; valid: boolean }) {
  const testing = step >= 4;
  const missing = testing && !run;
  const ring = (step === 3 && boundary) || (testing && run);
  const dim = step === 2 || (step === 3 && !boundary) || missing;
  const fill = ring && testing ? "#f6d9c8" : valid ? "#dfeccb" : "#e6dcf3";
  return (
    <g>
      <Tile x={x} y={TOKEN_Y + 26} w={26} active={ring} />
      <g opacity={dim ? 0.45 : 1}>
        <circle cx={x} cy={TOKEN_Y} r={20} fill="#1d1b18" opacity={0.18} transform="translate(2 3)" />
        <circle cx={x} cy={TOKEN_Y} r={20} fill={fill} stroke={ring ? "#d0683a" : "#46413b"} strokeWidth={ring ? 3.5 : 2} strokeDasharray={step >= 5 && missing ? "4 4" : undefined} />
        <text x={x} y={TOKEN_Y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1d1b18">
          {v}
        </text>
      </g>
    </g>
  );
}

/** A black-box field: partitions, boundary tests with a 2-value or 3-value switch, and a hidden bug. */
export function FundamentalsBlackBoxStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("two");
  const label = useBn("Black-box testing of a field that accepts 18 to 100", "18 থেকে 100 নেওয়া একটা ফিল্ডের ব্ল্যাক-বক্স টেস্ট");
  const groupLabel = useBn("BVA version", "BVA-এর ধরন");
  const twoLabel = useBn("2-value BVA", "2-value BVA");
  const threeLabel = useBn("3-value BVA", "3-value BVA");

  const bug = step >= 6;
  const values = lineValues(step);
  const run = runValues(step, mode);
  const xs = bug ? BUG_X : LINE_X;
  const top = topNote(step, mode);
  const bottom = bottomNote(step, mode);
  const caught = bugCaught(mode);

  const cubes: { x: number; tone: "yellow" | "blue" | "violet" | "green"; lines: Say[]; icon: "globe" | "server" | "db" | "tick"; id: number }[] =
    step === 0
      ? [{ x: 400, tone: "yellow", icon: "db", id: 1, lines: [{ en: "Age field", bn: "বয়সের ফিল্ড" }, { en: "18 to 100", bn: "18 থেকে 100" }] }]
      : bug
        ? [{ x: 400, tone: "blue", icon: "server", id: 1, lines: [{ en: "Code", bn: "কোড" }, { en: "if (x = 10)", bn: "if (x = 10)" }] }]
        : [
            { x: PART_X[0], tone: "violet", icon: "globe", id: 0, lines: [{ en: "Invalid", bn: "অবৈধ" }, { en: "≤ 17", bn: "≤ 17" }] },
            { x: PART_X[1], tone: "green", icon: "tick", id: 1, lines: [{ en: "Valid", bn: "বৈধ" }, { en: "18–100", bn: "18–100" }] },
            { x: PART_X[2], tone: "violet", icon: "globe", id: 2, lines: [{ en: "Invalid", bn: "অবৈধ" }, { en: "≥ 101", bn: "≥ 101" }] },
          ];

  const cubeCentre = (v: number): number => (bug ? 400 : PART_X[partitionOf(v)]);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Pill x={400} y={50} en={top.en} bn={top.bn} />

        {cubes.map((c) => (
          <Tile key={`t${c.x}`} x={c.x} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={run.some((v) => (bug ? true : partitionOf(v) === c.id))} />
        ))}

        {run.map((v) => {
          const i = values.indexOf(v);
          const x = xs[i] ?? 400;
          const cx = cubeCentre(v);
          const a: readonly [number, number] = [x, TOKEN_Y - 22];
          const b: readonly [number, number] = [cx + (x - cx) * 0.3, CUBE_Y + CUBE_W * 0.75 + 46];
          return (
            <g key={`l${v}`}>
              <Link id={`fbb-link-${v}`} from={a} to={b} state="request" bend={0.08} />
              {!reduced && (step === 4 || bug) ? <Traveller path={linkPath(a, b, 0.08)} colour="#d0683a" /> : null}
            </g>
          );
        })}

        {step >= 3 && !bug
          ? BOUNDARY_LINE_X.map((x) => <line key={`b${x}`} x1={x} y1={300} x2={x} y2={400} stroke="#d0683a" strokeWidth={2.5} strokeDasharray="6 6" />)
          : null}
        {step >= 3 && !bug
          ? BOUNDARY_LINE_X.map((x) => <Pill key={`bp${x}`} x={x} y={430} en="boundary" bn="বাউন্ডারি" />)
          : null}

        {cubes.map((c) => (
          <IsoCube
            key={`c${c.x}`}
            x={c.x}
            y={CUBE_Y}
            w={CUBE_W}
            tone={c.tone}
            icon={c.icon}
            active={run.some((v) => (bug ? true : partitionOf(v) === c.id))}
            lines={c.lines.map((l) => <SvgT key={l.en} en={l.en} bn={l.bn} />)}
          />
        ))}

        {step === 2
          ? EP_TESTS.map((v, k) => <Pill key={`ep${v}`} x={PART_X[k]} y={292} en={`test ${v}`} bn={`টেস্ট ${v}`} tone="green" />)
          : null}

        {values.map((v, i) => (
          <Token
            key={`v${v}`}
            x={xs[i] ?? 400}
            v={v}
            step={step}
            run={run.includes(v)}
            boundary={BOUNDARIES.includes(v)}
            valid={bug ? specSaysYes(v) : isValid(v)}
          />
        ))}
        {!bug ? (
          <text x={400} y={TOKEN_Y + 6} textAnchor="middle" fontSize={22} fontWeight={800} fill="#46413b">
            <SvgT en="…" bn="…" />
          </text>
        ) : null}

        {bug
          ? values.map((v, i) => {
              const ran = run.includes(v);
              const failed = ran && specSaysYes(v) !== codeSaysYes(v);
              const en = !ran ? "not run" : failed ? "fail" : "pass";
              const bn = !ran ? "চালানো হয়নি" : failed ? "ব্যর্থ" : "পাস";
              return <Pill key={`r${v}`} x={xs[i] ?? 400} y={420} en={en} bn={bn} tone={ran && !failed ? "green" : "paper"} />;
            })
          : null}

        {bottom ? <Pill x={400} y={470} en={bottom.say.en} bn={bottom.say.bn} tone={bottom.good ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "two"} aria-label={twoLabel} onClick={() => { setMode("two"); onLive("two"); }}>
          <T en="2-value" bn="2-value (টু-ভ্যালু)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "three"} aria-label={threeLabel} onClick={() => { setMode("three"); onLive("three"); }}>
          <T en="3-value" bn="3-value (থ্রি-ভ্যালু)" />
        </button>
      </div>
    </div>
  );
}
