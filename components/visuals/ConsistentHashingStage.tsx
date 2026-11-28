"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { KEYS, KEY_COUNT, SERVERS_4, loads, sceneFor } from "@/lib/visuals/ring";
import { IsoCube, IsoDefs, Pill, SvgT, Tile, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const CX = 400;
const CY = 250;
/** The keys sit on the inner ellipse, the servers on the outer one, so they never cover each other. */
const KEY_RX = 280;
const KEY_RY = 140;
const SRV_RX = 330;
const SRV_RY = 172;
const NAMES = ["A", "B", "C", "D"] as const;
const TONE: Record<string, Tone> = { A: "yellow", B: "blue", C: "violet", D: "green" };
const DOT: Record<string, string> = { A: "#e0a92f", B: "#4f86c6", C: "#8f69c9", D: "#5aa04a" };

/** A point on an ellipse. 0 degrees is the top; the angle grows clockwise. */
function on(angle: number, rx: number, ry: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  // Rounded: Node and the browser differ in the last digits of sin and cos, which breaks hydration.
  return { x: Math.round((CX + rx * Math.sin(rad)) * 100) / 100, y: Math.round((CY - ry * Math.cos(rad)) * 100) / 100 };
}

/** The ring, the keys, and the servers of the consistent-hashing visual. */
export function ConsistentHashingStage({ step, reduced, onLive }: StageProps) {
  const [rule, setRule] = useState<"ring" | "modulo">("ring");
  const choose = (next: "ring" | "modulo") => {
    setRule(next);
    onLive(next);
  };
  const scene = sceneFor(step, step === 4 ? rule : "ring");
  const transition = reduced ? undefined : "fill 340ms cubic-bezier(.2,.7,.2,1), stroke 340ms cubic-bezier(.2,.7,.2,1)";
  const counts = loads(scene.owners, scene.servers);
  const comparing = step === 4;
  const label = useBn(`Ring of ${KEY_COUNT} keys and ${scene.servers.length} servers`, `${KEY_COUNT}টি কী ও ${scene.servers.length}টি সার্ভারের রিং`);
  const ruleGroup = useBn("Rule", "নিয়ম");
  const ringName = useBn("Ring", "রিং");
  const moduloName = useBn("Hash mod N", "হ্যাশ মডুলো N");
  const centre = comparing && rule === "modulo" ? { en: "hash mod N", bn: "হ্যাশ মডুলো N" } : step >= 2 ? { en: "clockwise", bn: "ঘড়ির কাঁটার দিকে" } : { en: "hash ring", bn: "হ্যাশ রিং" };
  const virtual = step >= 6;
  const w = virtual ? 19 : 27;
  const ghostB = step === 5 ? SERVERS_4.find((s) => s.name === "B") : undefined;
  const summary = NAMES.filter((n) => counts[n] !== undefined)
    .map((n) => `${n}:${counts[n]}`)
    .join("   ");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {/* The floor and the ring. */}
        <ellipse cx={CX} cy={CY + 8} rx="372" ry="208" fill="#dfeccb" fillOpacity="0.5" stroke="#b2d491" strokeWidth="1.5" />
        <ellipse cx={CX} cy={CY} rx={KEY_RX} ry={KEY_RY} fill="none" stroke="#46413b" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" opacity="0.7" />

        {/* A tile under every server place. */}
        {ghostB ? <Tile x={on(ghostB.angles[0], SRV_RX, SRV_RY).x} y={on(ghostB.angles[0], SRV_RX, SRV_RY).y + w * 0.9} w={w * 1.5} /> : null}
        {scene.servers.flatMap((server) =>
          server.angles.map((angle, j) => {
            const p = on(angle, SRV_RX, SRV_RY);
            return <Tile key={`t-${server.name}-${j}`} x={p.x} y={p.y + w * 0.9} w={w * 1.5} active={(step === 1 && j === 0) || (step >= 3 && step <= 4 && server.name === "D")} />;
          }),
        )}

        {/* The keys. A key that moved in this step gets a ring around it. */}
        {KEYS.map((key, i) => {
          const p = on(key.angle, KEY_RX, KEY_RY);
          const owner = scene.owners[i];
          const fill = owner ? DOT[owner] : "#fffaf2";
          return (
            <g key={i}>
              {scene.moved[i] ? <circle cx={p.x} cy={p.y} r="11" fill="none" stroke="#d0683a" strokeWidth="2.5" /> : null}
              <circle cx={p.x} cy={p.y} r="6.5" fill={fill} stroke="#1d1b18" strokeWidth="2" style={{ transition }} />
            </g>
          );
        })}

        {/* A server that left: shown dim where it stood. */}
        {ghostB ? (
          <g>
            <IsoCube x={on(ghostB.angles[0], SRV_RX, SRV_RY).x} y={on(ghostB.angles[0], SRV_RX, SRV_RY).y} w={w} tone="blue" dim lines={[<SvgT key="B" en="B" bn="B" />]} />
            <Pill x={on(ghostB.angles[0], SRV_RX, SRV_RY).x} y={on(ghostB.angles[0], SRV_RX, SRV_RY).y + w * 1.155 + 36} en="removed" bn="সরানো হয়েছে" />
          </g>
        ) : null}

        {/* The servers: one cube for each place on the ring. */}
        {scene.servers.flatMap((server) =>
          server.angles.map((angle, j) => {
            const p = on(angle, SRV_RX, SRV_RY);
            return (
              <IsoCube
                key={`${server.name}-${j}`}
                x={p.x}
                y={p.y}
                w={w}
                tone={TONE[server.name]}
                active={(step === 1 && j === 0) || (step >= 3 && step <= 4 && server.name === "D")}
                lines={[<SvgT key="n" en={j === 0 ? server.name : `${server.name}′`} bn={j === 0 ? server.name : `${server.name}′`} />]}
              />
            );
          }),
        )}
        {step === 3 || step === 4 ? <Pill className="dts-hop" x={on(80, SRV_RX, SRV_RY).x} y={on(80, SRV_RX, SRV_RY).y - w * 1.155 - 22} en="new server" bn="নতুন সার্ভার" tone="green" /> : null}

        {/* The centre: the rule that picks the owner, and the key count of each server. */}
        <Pill x={CX} y={CY - 10} en={centre.en} bn={centre.bn} tone={comparing && rule === "modulo" ? "green" : "paper"} />
        {step >= 2 ? (
          <text x={CX} y={CY + 30} textAnchor="middle" fontSize="12" fontWeight="600" fill="#34302b">
            {summary}
          </text>
        ) : (
          <text x={CX} y={CY + 30} textAnchor="middle" fontSize="12" fontWeight="600" fill="#34302b">
            <SvgT en={`${KEY_COUNT} keys`} bn={`${KEY_COUNT}টি কী`} />
          </text>
        )}
      </svg>
      {comparing ? (
        <div className="dts-controls" role="group" aria-label={ruleGroup}>
          <button type="button" className="btn btn-outline" aria-pressed={rule === "ring"} aria-label={ringName} onClick={() => choose("ring")}>
            <T en="Ring" bn="রিং" />
          </button>
          <button type="button" className="btn btn-outline" aria-pressed={rule === "modulo"} aria-label={moduloName} onClick={() => choose("modulo")}>
            <T en="Hash mod N" bn="হ্যাশ মডুলো N" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
