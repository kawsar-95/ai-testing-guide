"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CALLS, GATES, rulesOf, sceneFor, type GateId, type Outcome } from "@/lib/visuals/qa-workspace-permissions";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 95, y: 390 };
const GATE_Y = 210;
const GATE_W = 44;
const GATE_X: Record<GateId, number> = { deny: 235, ask: 415, allow: 610 };
const TOOL = { x: 730, y: 390, w: 40 };
const GATE_TONE: Record<GateId, Tone> = { deny: "violet", ask: "yellow", allow: "green" };
const GATE_NAME: Record<GateId, { en: string; bn: string }> = {
  deny: { en: "Deny", bn: "ডিনাই" },
  ask: { en: "Ask", bn: "অ্যাস্ক" },
  allow: { en: "Allow", bn: "অ্যালাউ" },
};
const MATCH_NOTE: Record<Outcome, { en: string; bn: string }> = {
  block: { en: "match: block", bn: "মিলেছে: ব্লক" },
  ask: { en: "match: ask", bn: "মিলেছে: প্রশ্ন" },
  run: { en: "match: run", bn: "মিলেছে: চলে" },
};
const OUTCOME_PILL: Record<Outcome, { en: string; bn: string }> = {
  block: { en: "blocked, no prompt", bn: "আটকানো, প্রশ্ন নেই" },
  ask: { en: "you are asked first", bn: "আগে আপনাকে জিজ্ঞেস" },
  run: { en: "runs, no approval", bn: "চলে, অনুমোদন ছাড়া" },
};

const CENTRE = (i: number): readonly [number, number] => (i < 0 ? [LAPTOP.x, LAPTOP.y - 20] : i < 3 ? [GATE_X[GATES[i] as GateId], GATE_Y] : [TOOL.x, TOOL.y]);
const RADIUS = (i: number): number => (i < 0 ? 62 : i < 3 ? GATE_W + 10 : TOOL.w + 10);
/** Where a link starts or ends: on the edge of the shape. */
function anchor(i: number, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = CENTRE(i);
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  const r = RADIUS(i);
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

/** Three rule gates in a row; a tool call goes through them and the first match decides. */
export function QaWorkspacePermissionsStage({ step, reduced, onLive }: StageProps) {
  const [allowEnv, setAllowEnv] = useState(false);
  const scene = sceneFor(step, allowEnv);
  const call = CALLS[scene.call] ?? CALLS[0];
  const deciding = scene.phase === "decide";
  const runs = scene.outcome === "run";
  const label = useBn("Three rule gates, deny, ask and allow, and a tool call going through them", "তিনটা রুল গেট, deny, ask ও allow, আর তার ভেতর দিয়ে যাওয়া একটা টুল কল");
  const group = useBn("Allow rule", "allow রুল");
  const switchText = useBn("Also allow Read(./.env)", "Read(./.env)-ও allow করুন");
  const callName = call ? call.short : "";

  // Links 0..3: laptop to deny, deny to ask, ask to allow, allow to tool.
  const links = [0, 1, 2, 3].map((k) => {
    const from = k - 1;
    const a = anchor(from, CENTRE(k));
    const b = anchor(k, CENTRE(from));
    return { k, a, b, path: linkPath(a, b, 0) };
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={scene.phase === "arrive"} />
        {GATES.map((g, i) => (
          <Tile key={g} x={GATE_X[g]} y={GATE_Y + GATE_W * 0.75} w={GATE_W * 1.55} active={i === scene.current} />
        ))}
        <Tile x={TOOL.x} y={TOOL.y + TOOL.w * 0.75} w={TOOL.w * 1.55} active={runs} />

        {links.map(({ k, a, b, path }) => {
          const walked = k <= scene.current && (k < 3 || runs);
          const state = k === 3 && runs ? "response" : walked ? "request" : "idle";
          const dot = !reduced && ((!deciding && k === scene.current) || (k === 3 && runs));
          return (
            <g key={k}>
              <Link id={`qwp-link-${k}`} from={a} to={b} state={state} bend={0} />
              {dot ? <Traveller path={path} colour={k === 3 ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={scene.phase === "arrive"} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="Claude" bn="ক্লড" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 98} en={callName} bn={callName} />

        {GATES.map((g, i) => {
          const x = GATE_X[g];
          const examined = i < scene.checked;
          const isMatch = deciding && scene.verdict?.index === i;
          const rules = rulesOf(g, allowEnv);
          const top = GATE_Y - GATE_W * 1.155 - 18;
          const note = isMatch && scene.outcome ? MATCH_NOTE[scene.outcome] : { en: "no match", bn: "মেলেনি" };
          return (
            <g key={g}>
              <IsoCube x={x} y={GATE_Y} w={GATE_W} tone={GATE_TONE[g]} icon="level" active={i === scene.current} dim={i > scene.current} lines={[<SvgT key="a" en={GATE_NAME[g].en} bn={GATE_NAME[g].bn} />, <SvgT key="b" en={`check ${i + 1}`} bn={`ধাপ ${i + 1}`} />]} />
              {rules.map((rule, r) => (
                <Pill key={rule} className="dts-hop" x={x} y={top - r * 30} en={rule} bn={rule} tone={isMatch && scene.verdict?.rule === rule ? "green" : "paper"} />
              ))}
              {examined ? <Pill className="dts-hop" x={x} y={GATE_Y + GATE_W * 1.155 + 20} en={note.en} bn={note.bn} tone={isMatch ? "green" : "paper"} /> : null}
            </g>
          );
        })}
        {allowEnv && deciding && scene.call === 0 ? <Pill className="dts-hop" x={GATE_X.allow} y={GATE_Y - GATE_W * 1.155 - 18 - 60} en="never reached" bn="কখনও পৌঁছায় না" /> : null}

        <IsoCube x={TOOL.x} y={TOOL.y} w={TOOL.w} tone="blue" icon="server" dim={!runs} lines={[<SvgT key="a" en="Tool" bn="টুল" />]} />
        {deciding ? <Pill className="dts-hop" x={TOOL.x} y={TOOL.y + TOOL.w * 1.155 + 24} en={runs ? "runs" : "not reached"} bn={runs ? "চলে" : "পৌঁছায়নি"} tone={runs ? "green" : "paper"} /> : null}

        {scene.outcome ? <Pill className="dts-hop" x={400} y={410} en={OUTCOME_PILL[scene.outcome].en} bn={OUTCOME_PILL[scene.outcome].bn} tone={runs ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={allowEnv}
          aria-label={switchText}
          onClick={() => {
            setAllowEnv(!allowEnv);
            onLive(!allowEnv);
          }}
        >
          <T en="Also allow Read(./.env)" bn="Read(./.env)-ও allow করুন" />
        </button>
      </div>
    </div>
  );
}
