"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CATCHER, foundAtSeconds, fullRunSeconds, isBroken, orderFor, otherMode, runCountAt, secondsOf, SUITES, type Layer, type Mode, type SuiteId } from "@/lib/visuals/capstone-test-order";
import type { IconName } from "./icons";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const NAME: Record<SuiteId, Text> = {
  eval: { en: "Eval", bn: "ইভ্যাল" },
  deepeval: { en: "DeepEval", bn: "DeepEval" },
  playwright: { en: "Playwright", bn: "Playwright" },
  redteam: { en: "Red team", bn: "রেড টিম" },
  giskard: { en: "Giskard", bn: "Giskard" },
};
const ICON: Record<SuiteId, IconName> = { eval: "tick", deepeval: "level", playwright: "user", redteam: "change", giskard: "globe" };
/** The colour is the layer: correctness green, UI violet, security yellow. */
const TONE: Record<Layer, Tone> = { correctness: "green", ui: "violet", security: "yellow" };
const FILL: Record<Layer, string> = { correctness: "#a9d08a", ui: "#c7b5e6", security: "#f0c460" };
const LAYER_NAME: Record<Layer, Text> = {
  correctness: { en: "correctness", bn: "সঠিকতা" },
  ui: { en: "UI", bn: "UI" },
  security: { en: "security", bn: "নিরাপত্তা" },
};

const W = 46;
const CY = 170;
const slotX = (i: number) => 80 + 160 * i;
const BAR = { x: 60, y: 300, w: 680, h: 24 };
const APP = { x: 90, y: 425, w: 38 };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

/** The five suites on a lane, a time bar under them, the app and the Langfuse slab. */
export function CapstoneTestOrderStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("cost");
  const order = orderFor(mode);
  const broken = isBroken(step);
  const runCount = runCountAt(step, mode);
  const total = fullRunSeconds();
  const found = foundAtSeconds(mode);
  const other = otherMode(mode);
  const scale = BAR.w / total;

  const label = useBn(
    `Five test suites in ${mode === "cost" ? "cost order" : "slow first order"}${broken ? `, the break is found at ${found} s` : ""}`,
    `পাঁচটা টেস্ট সুইট ${mode === "cost" ? "খরচের ক্রমে" : "ধীর আগে ক্রমে"}${broken ? `, ভাঙা ধরা পড়ে ${found} s-এ` : ""}`,
  );
  const group = useBn("Run order", "চালানোর ক্রম");
  const costText = useBn("Cost order", "খরচের ক্রম");
  const slowText = useBn("Slow first", "ধীর আগে");

  // Where each suite starts on the time bar, in the order of the run.
  let acc = 0;
  const segs = order.map((id, i) => {
    const s = secondsOf(id);
    const seg = { id, i, x: round2(BAR.x + acc * scale), w: round2(s * scale), start: acc, end: acc + s };
    acc += s;
    return seg;
  });
  const markX = round2(BAR.x + found * scale);
  const markPill = clamp(markX, 100, 700);
  const otherPill = markPill < 400 ? 600 : 200;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {order.map((_, i) => (
          <Tile key={`tile-${i}`} x={slotX(i)} y={CY + W * 0.75} w={W * 1.55} active={broken && i === runCount - 1} />
        ))}
        <Tile x={APP.x} y={APP.y + APP.w * 0.75} w={APP.w * 1.55} active={broken} />

        {/* The order of the run, from suite to suite. */}
        {order.slice(1).map((id, k) => {
          const a: readonly [number, number] = [slotX(k) + W + 10, CY];
          const b: readonly [number, number] = [slotX(k + 1) - W - 10, CY];
          const ran = k + 1 < runCount;
          const state = step < 1 ? "idle" : !ran ? "skipped" : broken ? "response" : "request";
          const path = linkPath(a, b, 0);
          return (
            <g key={`link-${k}`}>
              <Link id={`cto-link-${k}`} from={a} to={b} state={state} bend={0} />
              {!reduced && step >= 1 && ran ? <Traveller path={path} colour={broken ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}

        {/* Time bar: one segment for each suite, as long as its time. */}
        {step >= 1 ? (
          <g>
            <text x={BAR.x} y={BAR.y - 8} fontSize="11" fontWeight="700" fill="#34302b">
              <SvgT en="0 s" bn="0 s" />
            </text>
            <text x={BAR.x + BAR.w} y={BAR.y - 8} textAnchor="end" fontSize="11" fontWeight="700" fill="#34302b">
              <SvgT en={`${total} s`} bn={`${total} s`} />
            </text>
            {segs.map((s) => {
              const ran = !broken || s.i < runCount;
              const layer = SUITES.find((x) => x.id === s.id)?.layer as Layer;
              return (
                <rect key={s.id} x={s.x} y={BAR.y} width={s.w} height={BAR.h} rx={3} fill={ran ? FILL[layer] : "none"} stroke={ran ? "#46413b" : "#c6bbac"} strokeWidth={s.id === CATCHER && broken ? 2.4 : 1.5} strokeDasharray={ran ? undefined : "4 4"} />
              );
            })}
            {broken ? (
              <g>
                <path d={`M${markX} ${BAR.y + BAR.h}V${BAR.y + BAR.h + 12}`} stroke="#d0683a" strokeWidth="3" strokeLinecap="round" />
                <Pill className="dts-hop" x={markPill} y={346} en={`break found · ${found} s`} bn={`ভাঙা ধরা · ${found} s`} tone={found <= secondsOf(CATCHER) ? "green" : "paper"} />
                {step >= 6 ? <Pill className="dts-hop" x={otherPill} y={346} en={`other order · ${foundAtSeconds(other)} s`} bn={`অন্য ক্রম · ${foundAtSeconds(other)} s`} /> : null}
              </g>
            ) : null}
          </g>
        ) : null}

        {/* The suites. A suite slides to its place when the order changes. */}
        {order.map((id, i) => {
          const suite = SUITES.find((s) => s.id === id);
          if (!suite) return null;
          const ran = !broken || i < runCount;
          const catches = broken && id === CATCHER;
          return (
            <g key={id} style={{ transform: `translate(${slotX(i)}px, 0px)`, transition: reduced ? undefined : "transform 500ms ease" }}>
              <IsoCube x={0} y={CY} w={W} tone={TONE[suite.layer]} icon={ICON[id]} active={catches || (!broken && step >= 1 && i === 0)} dim={!ran} lines={[<SvgT key="n" en={NAME[id].en} bn={NAME[id].bn} />]} />
            </g>
          );
        })}
        {order.map((id, i) => {
          const suite = SUITES.find((s) => s.id === id);
          if (!suite) return null;
          const top = CY - W * 1.155 - 20;
          let note: { text: Text; tone: "paper" | "green" } | null = null;
          if (broken) {
            note = id === CATCHER ? { text: { en: "found the break", bn: "ভাঙা ধরেছে" }, tone: "green" } : i < runCount ? { text: { en: "wasted", bn: "নষ্ট" }, tone: "paper" } : { text: { en: "not run", bn: "চলেনি" }, tone: "paper" };
          } else if (step === 0) note = { text: LAYER_NAME[suite.layer], tone: "paper" };
          else if (step === 2 && suite.fast) note = { text: { en: "fast", bn: "দ্রুত" }, tone: "green" };
          else if (step === 3 && !suite.fast) note = { text: { en: "slow", bn: "ধীর" }, tone: "paper" };
          return (
            <g key={`note-${i}`}>
              {note ? <Pill className="dts-hop" x={slotX(i)} y={top} en={note.text.en} bn={note.text.bn} tone={note.tone} /> : null}
              {step >= 1 ? <Pill x={slotX(i)} y={262} en={`${secondsOf(id)} s`} bn={`${secondsOf(id)} s`} /> : null}
            </g>
          );
        })}

        {/* The app under test. */}
        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone="blue" icon="server" active={broken} lines={[<SvgT key="a" en="App" bn="অ্যাপ" />]} />
        <Pill x={190} y={APP.y} en={broken ? "broken" : "working"} bn={broken ? "ভাঙা" : "ঠিক আছে"} tone={broken ? "paper" : "green"} />

        {/* Langfuse: a slab with one dot for each traced run. */}
        {step >= 4 ? (
          <g>
            <polygon points="270,404 760,404 740,436 250,436" transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
            <polygon points="250,436 740,436 740,445 250,445" fill="#d8cbb9" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
            <polygon points="270,404 760,404 740,436 250,436" fill="#f4ece0" stroke="#46413b" strokeWidth="2.2" strokeLinejoin="round" />
            <Glyph name="steps" x={290} y={420} size={18} />
            <text x={306} y={425} fontSize="13" fontWeight="800" fill="#1d1b18">
              <SvgT en="Langfuse · traces" bn="Langfuse · ট্রেস" />
            </text>
            {Array.from({ length: runCount }, (_, i) => {
              const failed = broken && i === runCount - 1;
              return <circle key={i} cx={510 + i * 42} cy={420} r={8} fill={failed ? "#d0683a" : "#4f9a58"} stroke="#46413b" strokeWidth="1.5" />;
            })}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "cost"} aria-label={costText} onClick={() => { setMode("cost"); onLive("cost"); }}>
          <T en="Cost order" bn="খরচের ক্রম" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "slow"} aria-label={slowText} onClick={() => { setMode("slow"); onLive("slow"); }}>
          <T en="Slow first" bn="ধীর আগে" />
        </button>
      </div>
    </div>
  );
}
