"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { COVERS, LAYERS, SUITES, activeSuites, stateBugCaught, type LayerId, type SuiteId } from "@/lib/visuals/capstone-test-suite-layers";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const SUITE_NAME: Record<SuiteId, Text> = {
  ragas: { en: "Ragas", bn: "Ragas ইভ্যাল" },
  decision: { en: "Decision tests", bn: "ডিসিশন টেস্ট" },
  multiturn: { en: "Multi-turn", bn: "মাল্টি-টার্ন" },
  dspy: { en: "DSPy", bn: "DSPy ডেটা" },
  giskard: { en: "Giskard", bn: "Giskard স্ক্যান" },
};

const LAYER_FACE: Record<LayerId, { icon: IconName; tone: Tone; lines: readonly [Text, Text] }> = {
  search_docs: { icon: "db", tone: "blue", lines: [{ en: "search_docs", bn: "search_docs" }, { en: "branch", bn: "শাখা" }] },
  route: { icon: "hops", tone: "violet", lines: [{ en: "route()", bn: "route()" }, { en: "tool args", bn: "টুল আর্গ" }] },
  graph: { icon: "steps", tone: "yellow", lines: [{ en: "whole", bn: "পুরো" }, { en: "graph", bn: "graph" }] },
  breadth: { icon: "level", tone: "green", lines: [{ en: "coverage", bn: "কভারেজ" }, { en: "breadth", bn: "পরিধি" }] },
  branches: { icon: "globe", tone: "blue", lines: [{ en: "every", bn: "প্রতিটা" }, { en: "branch", bn: "শাখা" }] },
};

const XS = [85, 235, 385, 535, 685] as const;
const PILL_Y = 62;
const CUBE_Y = 255;
const CUBE_W = 52;

/** Five suites over five layers of the agent; the reader switches each suite on or off. */
export function CapstoneTestSuiteLayersStage({ step, reduced, onLive }: StageProps) {
  const [flipped, setFlipped] = useState<readonly SuiteId[]>([]);
  const on = activeSuites(step, flipped);
  const caught = stateBugCaught(step, flipped);
  const showBug = step >= 3 || on.includes("multiturn");
  const label = useBn("Five test suites and the agent layers each one covers", "পাঁচটা টেস্ট সুট আর প্রতিটার কভার করা এজেন্ট লেয়ার");
  const groupLabel = useBn("Test suites", "টেস্ট সুট");

  const toggle = (id: SuiteId) => {
    const next = flipped.includes(id) ? flipped.filter((x) => x !== id) : [...flipped, id];
    setFlipped(next);
    onLive(next);
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {LAYERS.map((layer, i) => (
          <Tile key={layer} x={XS[i]} y={CUBE_Y + CUBE_W * 0.75 + 4} w={CUBE_W * 1.55} active={on.includes(SUITES[i])} />
        ))}
        {SUITES.map((id, i) => {
          const isOn = on.includes(id);
          const a: readonly [number, number] = [XS[i], PILL_Y + 16];
          const b: readonly [number, number] = [XS[i], CUBE_Y - CUBE_W * 1.155 - 6];
          return (
            <g key={id}>
              <Link id={`suite-link-${id}`} from={a} to={b} state={isOn ? "request" : "skipped"} bend={0} />
              {isOn && !reduced ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
              <Pill x={XS[i]} y={PILL_Y} en={SUITE_NAME[id].en} bn={SUITE_NAME[id].bn} tone={isOn ? "green" : "paper"} />
            </g>
          );
        })}
        {LAYERS.map((layer, i) => {
          const covered = on.includes(SUITES[i]) && COVERS[SUITES[i]] === layer;
          const face = LAYER_FACE[layer];
          return (
            <g key={layer}>
              <IsoCube x={XS[i]} y={CUBE_Y} w={CUBE_W} tone={face.tone} icon={face.icon} active={covered} dim={!covered} lines={face.lines.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              <Pill x={XS[i]} y={CUBE_Y + CUBE_W * 1.155 + 30} en={covered ? "covered" : "no test"} bn={covered ? "কভার হয়েছে" : "টেস্ট নেই"} tone={covered ? "green" : "paper"} />
            </g>
          );
        })}
        {showBug ? (
          <g>
            <Pill x={XS[2]} y={400} en="order id bug" bn="order id বাগ" />
            <Pill x={XS[2]} y={440} en={caught ? "caught" : "no test!"} bn={caught ? "ধরা পড়ে" : "ধরার টেস্ট নেই"} tone={caught ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        {SUITES.map((id) => (
          <button key={id} type="button" className="btn btn-outline" aria-pressed={on.includes(id)} onClick={() => toggle(id)}>
            <T en={SUITE_NAME[id].en} bn={SUITE_NAME[id].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
