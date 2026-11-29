"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ASKED_ORDER, failedAt, guaranteed, outcome, passedSoFar, replyText, sceneFor, type Mode, type ReplyKind } from "@/lib/visuals/structured-outputs";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const GY = 230;
const GW = 46;
const REPLY = { x: 110, y: GY, w: 50 };
const GATES: readonly { x: number; icon: IconName; layer: { en: string; bn: string }; name: { en: string; bn: string } }[] = [
  { x: 300, icon: "steps", layer: { en: "Layer 1", bn: "স্তর 1" }, name: { en: "parse", bn: "parse" } },
  { x: 480, icon: "db", layer: { en: "Layer 2", bn: "স্তর 2" }, name: { en: "schema", bn: "schema" } },
  { x: 660, icon: "tick", layer: { en: "Layer 3", bn: "স্তর 3" }, name: { en: "meaning", bn: "অর্থ" } },
];

const PASS: readonly { en: string; bn: string }[] = [
  { en: "✓ valid JSON", bn: "✓ JSON বৈধ" },
  { en: "✓ schema ok", bn: "✓ schema ঠিক" },
  { en: "✓ values ok", bn: "✓ মান ঠিক" },
];

/** What a failed gate says, for each sample reply. */
function failText(kind: ReplyKind, gate: number): { en: string; bn: string } {
  if (gate === 0) return { en: "✗ cut off", bn: "✗ কেটে গেছে" };
  if (gate === 1) return { en: "✗ extra field", bn: "✗ বাড়তি field" };
  return kind === "wrong-account" ? { en: "✗ wrong order", bn: "✗ ভুল অর্ডার" } : { en: "✗ unknown id", bn: "✗ অজানা id" };
}

function hexPoints(x: number, y: number, w: number): string {
  const h = w * 1.155;
  return `${x},${y - h} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h} ${x - w},${y + h / 2} ${x - w},${y - h / 2}`;
}

/** A reply going through the three gates, with a switch for JSON mode or a schema. */
export function StructuredOutputsStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("json");
  const scene = sceneFor(step);
  const out = outcome(scene.kind, mode);
  const passed = passedSoFar(step, mode);
  const failed = failedAt(step, mode);
  const ensured = guaranteed(mode);
  const truncated = scene.kind === "truncated";
  const toolCall = scene.kind === "wrong-account";

  const label = useBn(
    `A model reply going through three checks, ${passed} of 3 gates passed`,
    `তিনটা চেকের ভেতর দিয়ে মডেলের উত্তর, ৩টির মধ্যে ${passed}টি গেট পার`,
  );
  const group = useBn("Output mode", "আউটপুট মোড");
  const jsonText = useBn("JSON mode", "JSON মোড");
  const schemaText = useBn("Schema mode", "schema মোড");

  const reached = (i: number) => scene.reveal > i && (out.failsAt === null || i <= out.failsAt);
  const dotLink = scene.reveal >= 1 ? Math.min(scene.reveal - 1, out.failsAt ?? 2) : -1;
  const edge = (i: number): readonly [readonly [number, number], readonly [number, number]] => {
    const fromX = i === 0 ? REPLY.x + REPLY.w + 10 : GATES[i - 1].x + GW + 10;
    return [[fromX, GY], [GATES[i].x - GW - 10, GY]];
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={REPLY.x} y={GY + REPLY.w * 0.75} w={REPLY.w * 1.55} active={scene.reveal === 0} />
        {GATES.map((g, i) => (
          <Tile key={g.x} x={g.x} y={GY + GW * 0.75} w={GW * 1.55} active={scene.reveal === i + 1 && failed === null} />
        ))}

        {GATES.map((g, i) => {
          const [a, b] = edge(i);
          const state = !reached(i) ? (scene.reveal > i ? "skipped" : "idle") : "request";
          const showDot = !reduced && dotLink === i && reached(i);
          return (
            <g key={g.x}>
              <Link id={`so-link-${i}`} from={a} to={b} state={state} bend={0} />
              {showDot ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
            </g>
          );
        })}

        <IsoCube
          x={REPLY.x}
          y={REPLY.y}
          w={REPLY.w}
          tone="yellow"
          icon="download"
          active={scene.reveal === 0}
          lines={[<SvgT key="a" en={toolCall ? "Tool call" : "Reply"} bn={toolCall ? "টুল কল" : "উত্তর"} />, <SvgT key="b" en={truncated ? "cut off" : "JSON"} bn={truncated ? "কাটা" : "JSON"} />]}
        />
        {scene.stopChecked && !toolCall ? (
          <Pill className="dts-hop" x={REPLY.x} y={GY - REPLY.w * 1.155 - 18} en={`stop_reason: ${scene.stopReason}`} bn={`থামার কারণ: ${scene.stopReason}`} tone={truncated ? "paper" : "green"} />
        ) : null}
        {toolCall ? <Pill className="dts-hop" x={REPLY.x} y={GY - REPLY.w * 1.155 - 18} en="tool: cancel_order" bn="টুল: cancel_order" tone="green" /> : null}

        {GATES.map((g, i) => {
          const isPass = i < passed;
          const isFail = failed === i;
          const dim = !isPass && !isFail;
          const tone: Tone = isPass ? "green" : isFail ? "yellow" : "blue";
          const verdict = isPass ? PASS[i] : isFail ? failText(scene.kind, i) : null;
          const showEnsure = scene.reveal >= 1 && !truncated && i < ensured;
          return (
            <g key={g.x}>
              <IsoCube x={g.x} y={GY} w={GW} tone={tone} icon={g.icon} dim={dim} active={scene.reveal === i + 1} lines={[<SvgT key="a" en={g.layer.en} bn={g.layer.bn} />, <SvgT key="b" en={g.name.en} bn={g.name.bn} />]} />
              {isFail ? <polygon points={hexPoints(g.x, GY, GW)} fill="none" stroke="#d0683a" strokeWidth={4} strokeLinejoin="round" /> : null}
              {showEnsure ? <Pill className="dts-hop" x={g.x} y={GY - GW * 1.155 - 18} en="service ensures" bn="সার্ভিস নিশ্চিত করে" tone="green" /> : null}
              {verdict ? <Pill className="dts-hop" x={g.x} y={GY + GW * 1.155 + 24} en={verdict.en} bn={verdict.bn} tone={isPass ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        <text x={400} y={352} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="the reply text" bn="উত্তরের লেখা" />
        </text>
        <Pill x={400} y={378} en={replyText(scene.kind)} bn={replyText(scene.kind)} />
        {toolCall ? <Pill className="dts-hop" x={400} y={418} en={`user asked for order ${ASKED_ORDER}`} bn={`ব্যবহারকারী চেয়েছে অর্ডার ${ASKED_ORDER}`} /> : null}
        {scene.kind === "extra-field" ? <Pill className="dts-hop" x={400} y={418} en="eta: not in the schema" bn="eta: schema-তে নেই" /> : null}
        {failed !== null ? <Pill className="dts-hop" x={400} y={462} en={`caught at layer ${failed + 1}`} bn={`স্তর ${failed + 1}-এ ধরা পড়ল`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "json"} aria-label={jsonText} onClick={() => { setMode("json"); onLive("json"); }}>
          <T en="JSON mode" bn="JSON মোড" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "schema"} aria-label={schemaText} onClick={() => { setMode("schema"); onLive("schema"); }}>
          <T en="Schema mode" bn="schema মোড" />
        </button>
      </div>
    </div>
  );
}
