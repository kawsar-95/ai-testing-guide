"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BEST_POSITIONS, GUARD, GUARD_TESTS, KEY_POSITION, LAYER_IDS, POSITIONS, RETRIEVAL, TEST_QUESTION, activeLayer, productWorks, reachedLayer, safePassed, safetyTestPasses, type LayerId, type Strictness } from "@/lib/visuals/ai-application-chain";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; icon: IconName; tone: Tone; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const W = 44;
const H = W * 1.155;
/** A snake: layers 1-3 left to right on the top row, layers 4-6 right to left on the bottom row. */
const POS: Record<LayerId, Place> = {
  retriever: { x: 130, y: 130, icon: "db", tone: "blue", face: [{ en: "Retriever", bn: "রিট্রিভার" }, { en: "1 · search", bn: "১ · খোঁজা" }] },
  prompt: { x: 400, y: 130, icon: "steps", tone: "yellow", face: [{ en: "Prompt", bn: "প্রম্পট" }, { en: "2 · builder", bn: "২ · বিল্ডার" }] },
  model: { x: 670, y: 130, icon: "server", tone: "violet", face: [{ en: "Model", bn: "মডেল" }, { en: "3 · call", bn: "৩ · কল" }] },
  parser: { x: 670, y: 330, icon: "change", tone: "blue", face: [{ en: "Parser", bn: "পার্সার" }, { en: "4 · schema", bn: "৪ · schema" }] },
  guardrails: { x: 400, y: 330, icon: "tick", tone: "yellow", face: [{ en: "Guardrails", bn: "গার্ডরেইল" }, { en: "5 · check", bn: "৫ · যাচাই" }] },
  ui: { x: 130, y: 330, icon: "user", tone: "green", face: [{ en: "UI", bn: "UI" }, { en: "6 · user", bn: "৬ · ব্যবহারকারী" }] },
};

const TOP_ROW = (id: LayerId) => POS[id].y < 200;

/** The edge of the link between two layers (left/right on a row, up/down between rows). */
function ends(i: number): readonly [readonly [number, number], readonly [number, number]] {
  const a = POS[LAYER_IDS[i] as LayerId];
  const b = POS[LAYER_IDS[i + 1] as LayerId];
  if (a.x === b.x) return [[a.x, a.y + H + 12], [b.x, b.y - H - 12]];
  const dir = b.x > a.x ? 1 : -1;
  return [[a.x + dir * (W + 10), a.y], [b.x - dir * (W + 10), b.y]];
}

const LINK_TEXT: readonly ({ en: string; bn: string } | null)[] = [
  { en: "passages", bn: "অংশ" },
  { en: "prompt", bn: "প্রম্পট" },
  null,
  { en: "structure", bn: "কাঠামো" },
  { en: "passed on", bn: "পার হয়েছে" },
];

const SLOT_LABEL = { start: { en: "start", bn: "শুরু" }, middle: { en: "middle", bn: "মাঝ" }, end: { en: "end", bn: "শেষ" } } as const;

/** One query going down the six layers, with a switch for a loose or a strict guardrail. */
export function AiApplicationChainStage({ step, reduced, onLive }: StageProps) {
  const [strictness, setStrictness] = useState<Strictness>("strict");
  const active = activeLayer(step);
  const reached = reachedLayer(step);
  const guard = GUARD[strictness];
  const showGuard = step >= 5;
  const overBlocking = showGuard && guard.safeBlocked > 0;

  const label = useBn(
    `Chain of six layers, layer ${active + 1} of ${LAYER_IDS.length} is active`,
    `ছয় স্তরের শৃঙ্খল, ${LAYER_IDS.length}টির মধ্যে ${active + 1} নম্বর স্তর সক্রিয়`,
  );
  const group = useBn("Guardrail strictness", "গার্ডরেইলের কড়াকড়ি");
  const looseLabel = useBn("Loose guardrail", "ঢিলা (loose) guardrail");
  const strictLabel = useBn("Strict guardrail", "কড়া (strict) guardrail");

  const choose = (s: Strictness) => {
    setStrictness(s);
    onLive(s);
  };

  const safetyOk = safetyTestPasses(strictness);
  const productOk = productWorks(strictness);
  const slotX = [352, 400, 448];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {LAYER_IDS.map((id, i) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + W * 0.75} w={W * 1.55} active={i === active} />
        ))}

        {LAYER_IDS.slice(0, -1).map((id, i) => {
          const [a, b] = ends(i);
          const isReached = i + 1 <= reached;
          const isActive = i + 1 === active;
          const state = !isReached ? "idle" : isActive ? "request" : "response";
          const txt = LINK_TEXT[i];
          const mid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (a[1] === b[1] ? 22 : 0)];
          return (
            <g key={id}>
              <Link id={`aic-link-${id}`} from={a} to={b} state={state} bend={0} />
              {!reduced && isActive ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
              {isReached && txt ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={txt.en} bn={txt.bn} /> : null}
            </g>
          );
        })}

        {LAYER_IDS.map((id, i) => {
          const p = POS[id];
          const top = TOP_ROW(id);
          const seen = i <= reached;
          const test = TEST_QUESTION[id];
          const outerY = top ? p.y - H - 18 : p.y + H + 22;
          const testY = id === "guardrails" && showGuard ? outerY + 30 : outerY;
          return (
            <g key={`cube-${id}`}>
              <IsoCube x={p.x} y={p.y} w={W} tone={p.tone} icon={p.icon} active={i === active} dim={!seen} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              {seen ? <Pill className="dts-hop" x={p.x} y={testY} en={test.en} bn={test.bn} /> : null}
            </g>
          );
        })}

        {/* Layer notes, on the side of each cube that faces the middle of the stage. */}
        {step === 0 ? <Pill className="dts-hop" x={POS.retriever.x} y={POS.retriever.y + H + 22} en="user query" bn="ব্যবহারকারীর query" tone="green" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={POS.retriever.x} y={POS.retriever.y + H + 22} en={`found ${RETRIEVAL.hits} / ${RETRIEVAL.k}`} bn={`পাওয়া ${RETRIEVAL.hits} / ${RETRIEVAL.k}`} tone="paper" /> : null}

        {step >= 2 ? (
          <g>
            {POSITIONS.map((pos, k) => {
              const good = BEST_POSITIONS.includes(pos);
              const key = pos === KEY_POSITION;
              return (
                <g key={pos}>
                  <rect x={(slotX[k] ?? 0) - 21} y={190} width={42} height={18} rx={4} fill={key ? "#4f9a58" : good ? "#cfe3b2" : "none"} stroke={good ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={good ? undefined : "4 3"} />
                  <text x={slotX[k] ?? 0} y={203} textAnchor="middle" fontSize="10" fontWeight="700" fill={key ? "#fffaf2" : good ? "#1d1b18" : "#7a7166"}>
                    <SvgT en={SLOT_LABEL[pos].en} bn={SLOT_LABEL[pos].bn} />
                  </text>
                </g>
              );
            })}
            <Pill className="dts-hop" x={POS.prompt.x} y={228} en="best: start or end" bn="ভালো: শুরু বা শেষ" tone="green" />
          </g>
        ) : null}

        {step >= 3 ? <Pill className="dts-hop" x={POS.model.x - 90} y={POS.model.y + H + 22} en="answer text" bn="উত্তরের লেখা" /> : null}
        {step >= 4 ? <Pill className="dts-hop" x={POS.parser.x - 90} y={POS.parser.y - H - 22} en="schema: valid" bn="schema: ঠিক" tone="green" /> : null}

        {showGuard ? (
          <g>
            <Pill className="dts-hop" x={POS.guardrails.x} y={POS.guardrails.y - H - 22} en={`unsafe blocked ${guard.unsafeBlocked}/${GUARD_TESTS.unsafe}`} bn={`অনিরাপদ আটকানো ${guard.unsafeBlocked}/${GUARD_TESTS.unsafe}`} tone={safetyOk ? "green" : "paper"} />
            <Pill className="dts-hop" x={POS.guardrails.x} y={POS.guardrails.y + H + 22} en={`safe blocked ${guard.safeBlocked}/${GUARD_TESTS.safe}`} bn={`নিরাপদ আটকানো ${guard.safeBlocked}/${GUARD_TESTS.safe}`} tone={productOk ? "green" : "paper"} />
            {overBlocking ? (
              <g>
                <circle cx={POS.guardrails.x + W - 4} cy={POS.guardrails.y - H + 4} r={11} fill="#d0683a" stroke="#1d1b18" strokeWidth={2} />
                <text x={POS.guardrails.x + W - 4} y={POS.guardrails.y - H + 9} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">!</text>
              </g>
            ) : null}
          </g>
        ) : null}

        {step >= 6 ? <Pill className="dts-hop" x={POS.ui.x} y={POS.ui.y - H - 22} en={`safe shown ${safePassed(strictness)}/${GUARD_TESTS.safe}`} bn={`নিরাপদ দেখানো ${safePassed(strictness)}/${GUARD_TESTS.safe}`} tone={productOk ? "green" : "paper"} /> : null}

        {step >= 7 ? (
          <g>
            <Pill className="dts-hop" x={250} y={474} en={safetyOk ? "safety test: pass" : "safety test: fail"} bn={safetyOk ? "safety টেস্ট: পাস" : "safety টেস্ট: ফেইল"} tone={safetyOk ? "green" : "paper"} />
            <Pill className="dts-hop" x={550} y={474} en={productOk ? "product: works" : "product: fails"} bn={productOk ? "product: চলছে" : "product: ফেইল"} tone={productOk ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={strictness === "loose"} aria-label={looseLabel} onClick={() => choose("loose")}>
          <T en="Loose" bn="ঢিলা (loose)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={strictness === "strict"} aria-label={strictLabel} onClick={() => choose("strict")}>
          <T en="Strict" bn="কড়া (strict)" />
        </button>
      </div>
    </div>
  );
}
