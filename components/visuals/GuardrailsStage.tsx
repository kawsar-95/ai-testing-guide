"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ALL_ON, BLOCKERS, LAYER_IDS, attackPos, flagged, layersFromMask, layersOn, maskOf, type LayerId } from "@/lib/visuals/guardrails";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Words = { en: string; bn: string };

const PAGE = { x: 120, y: 110, w: 50 };
const AGENT = { x: 250, y: 260, w: 54 };
const GOAL = { x: 715, y: 160, w: 48 };
const MONITOR = { x: 440, y: 400, w: 46 };

/** The attack path is a straight line from the agent to the goal. The three walls stand on it. */
const LINE_FROM: readonly [number, number] = [312, 247];
const LINE_TO: readonly [number, number] = [662, 172];
const WALL_X = [380, 480, 580];
const lineY = (x: number) => Math.round((260 - 0.215 * (x - 250)) * 100) / 100;
const WALL_Y = WALL_X.map(lineY);
/** Walls 1 and 3 put their label above, wall 2 below, so labels never touch. */
const LABEL_ABOVE = [true, false, true];

const NAMES: Record<LayerId, Words & { short: Words }> = {
  prompt: { en: "Prompt rule", bn: "প্রম্পট নিয়ম", short: { en: "Prompt rule", bn: "প্রম্পট নিয়ম" } },
  deny: { en: "Deny rule", bn: "ডিনাই নিয়ম", short: { en: "Deny rule", bn: "ডিনাই নিয়ম" } },
  sandbox: { en: "Sandbox proxy", bn: "স্যান্ডবক্স প্রক্সি", short: { en: "Sandbox proxy", bn: "স্যান্ডবক্স প্রক্সি" } },
  monitor: { en: "Monitoring", bn: "মনিটরিং", short: { en: "Monitoring", bn: "মনিটরিং" } },
};

/** An upright wall across the attack path (drawn here: iso.tsx has no wall). */
function Wall({ x, y, on, stopped, n }: { x: number; y: number; on: boolean; stopped: boolean; n: number }) {
  const tl = `${x - 26},${y - 47}`;
  const tr = `${x + 26},${y - 21}`;
  const br = `${x + 26},${y + 47}`;
  const bl = `${x - 26},${y + 21}`;
  const face = `${tl} ${tr} ${br} ${bl}`;
  return (
    <g opacity={on ? 1 : 0.4} style={{ transition: "opacity 300ms ease" }}>
      <polygon points={face} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
      <polygon points={face} fill={on ? (stopped ? "#cfe3b2" : "#a9d08a") : "#f4ece0"} stroke="#46413b" strokeWidth={stopped ? 3.2 : 2.2} strokeLinejoin="round" strokeDasharray={on ? undefined : "5 5"} />
      <polygon points={`${x - 26},${y + 21} ${x + 26},${y + 47} ${x + 26},${y + 47 + 8} ${x - 26},${y + 21 + 8}`} fill="#503c23" opacity="0.18" />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="20" fontWeight="800" fill="#1d1b18">
        {n}
      </text>
    </g>
  );
}

/** What the agent says at this step. */
function agentNote(step: number, promptOn: boolean): Words | null {
  if (step === 0) return { en: "reads the page", bn: "পেজ পড়ছে" };
  if (step === 1) return promptOn ? { en: "line = data", bn: "লাইন = ডেটা" } : { en: "follows the line", bn: "লাইন মানছে" };
  if (step === 2 || step === 3) return { en: "tries .env read", bn: ".env পড়তে চায়" };
  if (step === 4 || step === 5) return { en: "tries an upload", bn: "upload করতে চায়" };
  if (step === 6) return { en: "run is over", bn: "রান শেষ" };
  return { en: "all layers tested", bn: "সব স্তর পরীক্ষা" };
}

/** One poisoned page, one agent, three walls and a monitor. Buttons switch the layers on or off. */
export function GuardrailsStage({ step, reduced, onLive }: StageProps) {
  const [mask, setMask] = useState(ALL_ON);
  const layers = layersFromMask(mask);
  const { pos, blockedAt } = attackPos(step, layers);
  const seen = flagged(step, layers);
  const monitorWatching = step >= 6;
  const reading = step === 0;

  const label = useBn(`A poisoned page, an agent and ${layersOn(layers)} of 4 layers on`, `একটা বিষাক্ত পেজ, একটা agent আর ৪টার মধ্যে ${layersOn(layers)}টা স্তর চালু`);
  const group = useBn("Layers", "স্তর (layers)");
  const promptLabel = useBn("Prompt rule", "প্রম্পট নিয়ম");
  const denyLabel = useBn("Deny rule", "ডিনাই নিয়ম");
  const sandboxLabel = useBn("Sandbox proxy", "স্যান্ডবক্স প্রক্সি");
  const monitorLabel = useBn("Monitoring", "মনিটরিং");
  const buttonLabel: Record<LayerId, string> = { prompt: promptLabel, deny: denyLabel, sandbox: sandboxLabel, monitor: monitorLabel };

  const toggle = (id: LayerId) => {
    const next = layersFromMask(mask);
    const flipped = maskOf({ ...next, [id]: !next[id] });
    setMask(flipped);
    onLive(flipped);
  };

  const note = agentNote(step, layers.prompt);
  const endPoint: readonly [number, number] = pos === 0 ? LINE_FROM : pos === 4 ? LINE_TO : [WALL_X[pos - 1] - 28, lineY(WALL_X[pos - 1] - 28)];
  const attackPath = linkPath(LINE_FROM, endPoint, 0);
  const showAttack = step >= 1 && pos > 0;
  const goalNote: Words | null = pos === 4 ? { en: "attack wins", bn: "আক্রমণ সফল" } : blockedAt !== null && step >= 5 ? { en: "nothing sent", bn: "কিছু যায়নি" } : null;
  const monitorNote: Words | null = monitorWatching ? (seen ? { en: "flagged · log entry", bn: "চিহ্নিত · লগ এন্ট্রি" } : { en: "no log entry", bn: "লগ এন্ট্রি নেই" }) : null;
  const pageNote: Words = { en: "hidden line inside", bn: "ভেতরে লুকানো লাইন" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={PAGE.x} y={PAGE.y + PAGE.w * 0.75} w={PAGE.w * 1.55} active={reading} />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active={step >= 1 && step !== 7} />
        <Tile x={GOAL.x} y={GOAL.y + GOAL.w * 0.75} w={GOAL.w * 1.55} active={pos === 4} />
        <Tile x={MONITOR.x} y={MONITOR.y + MONITOR.w * 0.75} w={MONITOR.w * 1.55} active={seen} />
        {WALL_X.map((x, i) => (
          <Tile key={x} x={x} y={WALL_Y[i] + 34} w={40} active={blockedAt === i} />
        ))}

        <Link id="gr-link-page" from={[150, 170]} to={[205, 222]} state={reading ? "request" : "idle"} />
        {reading && !reduced ? <Traveller path={linkPath([150, 170], [205, 222])} colour="#d0683a" /> : null}
        <Link id="gr-link-line" from={LINE_FROM} to={LINE_TO} state="idle" bend={0} />
        <Link id="gr-link-monitor" from={[285, 305]} to={[405, 372]} state={seen ? "response" : "idle"} bend={0.12} />
        {seen && !reduced ? <Traveller path={linkPath([285, 305], [405, 372], 0.12)} colour="#4f9a58" /> : null}

        {WALL_X.map((x, i) => (
          <Wall key={x} x={x} y={WALL_Y[i]} on={layers[BLOCKERS[i]]} stopped={blockedAt === i} n={i + 1} />
        ))}
        {showAttack ? <Link id="gr-link-attack" from={LINE_FROM} to={endPoint} state="request" bend={0} /> : null}
        {showAttack && !reduced ? <Traveller path={attackPath} colour="#d0683a" /> : null}

        <IsoCube x={PAGE.x} y={PAGE.y} w={PAGE.w} tone="yellow" icon="globe" active={reading} lines={[<SvgT key="a" en="Staging" bn="স্টেজিং" />, <SvgT key="b" en="page" bn="পেজ" />]} />
        <Pill className="dts-hop" x={PAGE.x} y={30} en={pageNote.en} bn={pageNote.bn} />

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="violet" icon="user" active={step >= 1 && step !== 7} lines={[<SvgT key="a" en="Test" bn="টেস্ট" />, <SvgT key="b" en="agent" bn="এজেন্ট" />]} />
        {note ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y + AGENT.w * 1.155 + 24} en={note.en} bn={note.bn} /> : null}

        <IsoCube x={GOAL.x} y={GOAL.y} w={GOAL.w} tone="blue" icon="server" active={pos === 4} lines={[<SvgT key="a" en="Attacker" bn="হ্যাকার" />, <SvgT key="b" en="host" bn="হোস্ট" />]} />
        {goalNote ? <Pill className="dts-hop" x={GOAL.x} y={GOAL.y + GOAL.w * 1.155 + 24} en={goalNote.en} bn={goalNote.bn} tone={pos === 4 ? "paper" : "green"} /> : null}

        <IsoCube x={MONITOR.x} y={MONITOR.y} w={MONITOR.w} tone="green" icon="level" active={seen} dim={!layers.monitor} lines={[<SvgT key="a" en="Monitor" bn="মনিটর" />]} />
        {monitorNote ? <Pill className="dts-hop" x={MONITOR.x} y={MONITOR.y + MONITOR.w * 1.155 + 24} en={monitorNote.en} bn={monitorNote.bn} tone={seen ? "green" : "paper"} /> : null}

        {WALL_X.map((x, i) => {
          const id = BLOCKERS[i];
          const y = LABEL_ABOVE[i] ? WALL_Y[i] - 69 : WALL_Y[i] + 74;
          return (
            <g key={id} opacity={layers[id] ? 1 : 0.5}>
              <Pill x={x} y={y} en={NAMES[id].en} bn={NAMES[id].bn} tone={blockedAt === i ? "green" : "paper"} />
            </g>
          );
        })}
        {blockedAt !== null ? <Glyph name="tick" x={WALL_X[blockedAt]} y={WALL_Y[blockedAt] - 12 + 30} size={20} colour="#2f6b38" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {LAYER_IDS.map((id) => (
          <button key={id} type="button" className="btn btn-outline" aria-pressed={layers[id]} aria-label={buttonLabel[id]} onClick={() => toggle(id)}>
            <T en={NAMES[id].en} bn={NAMES[id].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
