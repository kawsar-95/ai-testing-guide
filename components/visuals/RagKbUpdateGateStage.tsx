"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { HAND_WRITTEN, SPLIT, TAGS, cellTags, failedCells, sceneFor, type Mode, type Tag } from "@/lib/visuals/rag-kb-update-gate";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName };

const KB: Place = { x: 100, y: 250, w: 46, tone: "yellow", icon: "db" };
const SCAN: Place = { x: 285, y: 160, w: 52, tone: "violet", icon: "steps" };
const APP: Place = { x: 490, y: 250, w: 52, tone: "blue", icon: "server" };
const JUDGE: Place = { x: 690, y: 160, w: 52, tone: "green", icon: "tick" };
const GATE: Place = { x: 690, y: 330, w: 44, tone: "blue", icon: "level" };
const PLACES = [KB, SCAN, APP, JUDGE, GATE] as const;

const CELL_W = 30;
const CELL_H = 26;
const GAP = 4;
const CELL_Y = 440;
const TAG_FILL: Record<Tag, string> = { llm: "#c7b5e6", retrieval: "#9dbde4", history: "#a9d08a" };
const HAND_FILL = "#e3d8c8";

/** The link that carries the work at each step (-1: none). */
const ACTIVE_LINK = [-1, 0, 1, 2, 2, 3, 3];

function anchor(from: Place, to: Place): readonly [number, number] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 10;
  return [Math.round(from.x + (dx / len) * r), Math.round(from.y + (dy / len) * r)];
}

/** One knowledge base update going through scan, app, judge and the deploy gate. */
export function RagKbUpdateGateStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("generated");
  const scene = sceneFor(step, mode);
  const tags = cellTags(mode);
  const fails = failedCells(step, mode);
  const hand = mode === "handwritten";
  const active = ACTIVE_LINK[Math.max(0, Math.min(step, 6))] ?? -1;
  const x0 = (800 - (HAND_WRITTEN * CELL_W + (HAND_WRITTEN - 1) * GAP)) / 2;
  const cellX = (i: number) => x0 + i * (CELL_W + GAP);

  const label = useBn(
    `Knowledge base update, ${scene.total} scenarios, gate ${scene.gate}`,
    `knowledge base আপডেট, ${scene.total}টি সিনারিও, গেট ${scene.gate}`,
  );
  const group = useBn("Test set", "টেস্ট সেট");
  const handText = useBn("Hand-written set", "হাতে-লেখা সেট");
  const genText = useBn("Generated from new KB", "নতুন KB থেকে তৈরি");

  const gateWord = scene.gate === "waiting" ? { en: "waiting", bn: "অপেক্ষা" } : scene.gate === "block" ? { en: "block", bn: "block" } : { en: "deploy", bn: "deploy" };
  const gateTone: Tone = scene.gate === "deploy" ? "green" : scene.gate === "block" ? "yellow" : "blue";
  const gateNote = scene.gate === "block" ? { en: "any fail blocks", bn: "একটা ফেলেই আটকায়" } : { en: "none failed", bn: "কোনোটা ফেল নয়" };

  let kbNote: { en: string; bn: string } = { en: "1 document changed", bn: "1টি ডকুমেন্ট বদলেছে" };
  if (hand && step >= 1) kbNote = { en: "change not tested", bn: "পরিবর্তন টেস্ট হয়নি" };
  else if (scene.fixed) kbNote = { en: "document fixed", bn: "ডকুমেন্ট ঠিক হলো" };

  /** Group pills under the cells: one per tag, or one for the hand-written set. */
  const groups = TAGS.map((tag, k) => {
    const before = TAGS.slice(0, k).reduce((sum, t) => sum + SPLIT[t], 0);
    const first = cellX(before);
    const last = cellX(before + SPLIT[tag] - 1) + CELL_W;
    const n = scene.failedByTag[tag];
    return { tag, cx: (first + last) / 2, n };
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {PLACES.map((p, i) => (
          <Tile key={i} x={p.x} y={p.y + p.w * 0.75} w={p.w * 1.55} active={i === active + 1 || (i === 4 && scene.gate !== "waiting")} />
        ))}

        {PLACES.slice(0, 4).map((p, i) => {
          const next = PLACES[i + 1] as Place;
          const a = anchor(p, next);
          const b = anchor(next, p);
          const skipped = hand && i === 0;
          const done = i < active || step >= 6;
          const state = skipped ? "skipped" : i === active ? "request" : done ? "response" : "idle";
          const showDot = !reduced && !skipped && (i === active || (step >= 6 && i === 3));
          const colour = step >= 6 ? "#4f9a58" : "#d0683a";
          return (
            <g key={i}>
              <Link id={`kbg-link-${i}`} from={a} to={b} state={state} bend={0.1} />
              {showDot ? <Traveller path={linkPath(a, b, 0.1)} colour={colour} /> : null}
            </g>
          );
        })}

        <IsoCube x={KB.x} y={KB.y} w={KB.w} tone={KB.tone} icon={KB.icon} active={step === 0} lines={[<SvgT key="a" en="Knowledge" bn="নলেজ" />, <SvgT key="b" en="base" bn="বেস" />]} />
        <Pill className="dts-hop" x={KB.x} y={KB.y - KB.w * 1.155 - 18} en={kbNote.en} bn={kbNote.bn} tone={hand && step >= 1 ? "paper" : scene.fixed ? "green" : "paper"} />

        <IsoCube
          x={SCAN.x}
          y={SCAN.y}
          w={SCAN.w}
          tone={SCAN.tone}
          icon={SCAN.icon}
          active={step === 1}
          dim={step === 0}
          lines={hand ? [<SvgT key="a" en="Fixed" bn="স্থির" />, <SvgT key="b" en="list" bn="তালিকা" />] : [<SvgT key="a" en="Quality" bn="কোয়ালিটি" />, <SvgT key="b" en="scan" bn="স্ক্যান" />]}
        />
        {step >= 1 ? (
          <Pill className="dts-hop" x={SCAN.x} y={SCAN.y - SCAN.w * 1.155 - 18} en={hand ? `${scene.total} old questions` : `${scene.total} scenarios`} bn={hand ? `${scene.total}টি পুরনো প্রশ্ন` : `${scene.total}টি সিনারিও`} />
        ) : null}

        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone={APP.tone} icon={APP.icon} active={step === 2} dim={step < 2} lines={[<SvgT key="a" en="RAG" bn="RAG" />, <SvgT key="b" en="app" bn="অ্যাপ" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={APP.x} y={APP.y + APP.w * 1.155 + 22} en={`answered ${scene.answered}`} bn={`উত্তর দিল ${scene.answered}`} /> : null}

        <IsoCube x={JUDGE.x} y={JUDGE.y} w={JUDGE.w} tone={JUDGE.tone} icon={JUDGE.icon} active={step === 3} dim={step < 3} lines={[<SvgT key="a" en="LLM" bn="LLM" />, <SvgT key="b" en="judge" bn="জাজ" />]} />
        {scene.judged ? (
          <Pill className="dts-hop" x={JUDGE.x} y={JUDGE.y - JUDGE.w * 1.155 - 18} en={`pass ${scene.passed} · fail ${scene.failed}`} bn={`পাস ${scene.passed} · ফেল ${scene.failed}`} tone={scene.failed === 0 ? "green" : "paper"} />
        ) : null}

        <IsoCube x={GATE.x} y={GATE.y} w={GATE.w} tone={gateTone} icon={GATE.icon} active={step >= 5} dim={step < 5} lines={[<SvgT key="a" en="Gate" bn="গেট" />, <SvgT key="b" en={gateWord.en} bn={gateWord.bn} />]} />
        {step >= 5 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + GATE.w * 1.155 + 22} en={gateNote.en} bn={gateNote.bn} tone={scene.gate === "deploy" ? "green" : "paper"} /> : null}

        {tags.map((tag, i) => {
          const shown = step >= 1;
          const fill = !shown ? "none" : scene.judged ? (fails[i] ? "#d0683a" : "#cfe3b2") : tag ? TAG_FILL[tag] : HAND_FILL;
          const dimmed = scene.grouped && !scene.fixed && !hand && tag !== "retrieval";
          return (
            <g key={i} opacity={dimmed ? 0.4 : 1}>
              <rect x={cellX(i)} y={CELL_Y - CELL_H / 2} width={CELL_W} height={CELL_H} rx={5} fill={fill} stroke="#46413b" strokeWidth={scene.answered > 0 ? 2 : 1.2} strokeDasharray={shown ? undefined : "4 4"} />
              {scene.judged ? (
                <text x={cellX(i) + CELL_W / 2} y={CELL_Y + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={fails[i] ? "#fffaf2" : "#2f6f3a"}>
                  {fails[i] ? "✗" : "✓"}
                </text>
              ) : null}
            </g>
          );
        })}

        {step >= 1 && !hand
          ? groups.map((g) => (
              <Pill
                key={g.tag}
                className="dts-hop"
                x={g.cx}
                y={CELL_Y + 40}
                en={scene.grouped ? `${g.tag} · ${g.n} failed` : g.tag}
                bn={scene.grouped ? `${g.tag} · ${g.n} ফেল` : g.tag}
                tone={scene.grouped && g.n === 0 ? "green" : "paper"}
              />
            ))
          : null}
        {step >= 1 && hand ? <Pill className="dts-hop" x={400} y={CELL_Y + 40} en={`hand-written · ${HAND_WRITTEN}`} bn={`হাতে-লেখা · ${HAND_WRITTEN}`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={hand}
          aria-label={handText}
          onClick={() => {
            setMode("handwritten");
            onLive("handwritten");
          }}
        >
          <T en="Hand-written set" bn="হাতে-লেখা সেট" />
        </button>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={!hand}
          aria-label={genText}
          onClick={() => {
            setMode("generated");
            onLive("generated");
          }}
        >
          <T en="Generated from new KB" bn="নতুন KB থেকে তৈরি" />
        </button>
      </div>
    </div>
  );
}
