"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MODES, billedSoFar, editBlocked, gate, dbStaysWritten, k, phasesRun, turnsDone, turnsFor, type Mode } from "@/lib/visuals/claude-for-qa";
import type { IconName } from "./icons";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type NodeId = "claude" | "gather" | "act" | "verify";
type Place = { x: number; y: number; tone: Tone; w: number; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const POS: Record<NodeId, Place> = {
  claude: { icon: "server", x: 290, y: 300, tone: "violet", w: 50, face: [{ en: "Claude", bn: "Claude" }, { en: "harness", bn: "হারনেস" }] },
  gather: { icon: "download", x: 330, y: 105, tone: "blue", w: 48, face: [{ en: "Gather", bn: "সংগ্রহ" }, { en: "context", bn: "context" }] },
  act: { icon: "change", x: 540, y: 170, tone: "yellow", w: 48, face: [{ en: "Act", bn: "কাজ" }, { en: "edit file", bn: "ফাইল বদল" }] },
  verify: { icon: "tick", x: 630, y: 350, tone: "green", w: 48, face: [{ en: "Verify", bn: "যাচাই" }, { en: "run tests", bn: "test চালান" }] },
};
const LOOP: readonly NodeId[] = ["claude", "gather", "act", "verify"];
const LAPTOP = { x: 105, y: 390 };
const DB = { x: 735, y: 140 };
const GATE_TEXT = {
  blocked: { en: "blocked", bn: "আটকানো" },
  asks: { en: "asks you", bn: "জিজ্ঞেস" },
  checked: { en: "checked", bn: "যাচাই" },
} as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

function anchor(from: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(from[0] + (dx / len) * r), r2(from[1] + (dy / len) * r)];
}
const centre = (id: NodeId): readonly [number, number] => [POS[id].x, POS[id].y];
const midOf = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [r2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];

/** A can-shaped database, drawn here because iso.tsx has no cylinder. */
function Can({ x, y, active, dim }: { x: number; y: number; active: boolean; dim: boolean }) {
  const rx = 40;
  const ry = 14;
  const hgt = 56;
  return (
    <g opacity={dim ? 0.45 : 1} style={{ transition: "opacity 300ms ease" }}>
      <ellipse cx={x + 2.5} cy={y + hgt / 2 + 4} rx={rx} ry={ry} fill="#1d1b18" opacity="0.18" />
      <path d={`M${x - rx} ${y - hgt / 2}V${y + hgt / 2}A${rx} ${ry} 0 0 0 ${x + rx} ${y + hgt / 2}V${y - hgt / 2}z`} fill="url(#dts-green)" stroke="#46413b" strokeWidth={active ? 3.2 : 2.2} strokeLinejoin="round" />
      <ellipse cx={x} cy={y - hgt / 2} rx={rx} ry={ry} fill="#eaf4d8" stroke="#46413b" strokeWidth={active ? 3.2 : 2.2} />
      <Glyph name="db" x={x} y={y + 6} size={22} />
    </g>
  );
}

/** One run of the agent loop, with a switch for the permission mode. */
export function ClaudeForQaStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("default");
  const label = useBn("The agent loop: gather context, act, verify, with a permission gate", "এজেন্ট লুপ: context সংগ্রহ, কাজ, যাচাই, আর একটা permission gate");
  const group = useBn("Permission mode", "permission mode");
  const modeLabels: Record<Mode, string> = {
    plan: useBn("Plan", "প্ল্যান (plan)"),
    default: useBn("Default", "ডিফল্ট (default)"),
    auto: useBn("Auto", "অটো (auto)"),
  };

  const phases = phasesRun(step, mode);
  const turns = turnsFor(mode);
  const done = turnsDone(step, mode);
  const blocked = editBlocked(mode);
  const g = gate(mode);
  const written = dbStaysWritten(mode);
  const isDb = step >= 6;
  const loopOver = step >= 4;

  const reached: Record<NodeId, boolean> = {
    claude: true,
    gather: phases.includes("gather"),
    act: phases.includes("act") || (blocked && step >= 2),
    verify: phases.includes("verify"),
  };
  const activeNode: NodeId | null = isDb ? "act" : step === 0 || step === 4 ? "claude" : step === 1 ? "gather" : step === 2 ? "act" : step === 3 ? "verify" : null;

  const links: { id: string; from: NodeId; to: NodeId; show: boolean; skipped: boolean; moving: boolean }[] = [
    { id: "g", from: "claude", to: "gather", show: reached.gather, skipped: false, moving: step === 1 },
    { id: "a", from: "gather", to: "act", show: reached.act, skipped: blocked, moving: step === 2 && !blocked },
    { id: "v", from: "act", to: "verify", show: reached.verify, skipped: false, moving: step === 3 },
    { id: "c", from: "verify", to: "claude", show: reached.verify, skipped: false, moving: step === 4 },
  ];

  const claudeNote = ((): { en: string; bn: string } | null => {
    if (step === 0) return null;
    if (step === 5) return { en: "whole window re-sent", bn: "পুরো window আবার" };
    if (step === 4 || (blocked && step >= 2)) return blocked ? { en: "plan, no tool call", bn: "plan, tool call নেই" } : { en: "no tool call: done", bn: "tool call নেই: শেষ" };
    return { en: `turn ${done}`, bn: `টার্ন ${done}` };
  })();
  const actNote = reached.act ? (blocked ? { en: "no edit made", bn: "edit হয়নি" } : { en: "source edited", bn: "source বদলেছে" }) : null;
  const verifyNote = step >= 3 ? (blocked ? { en: "never runs", bn: "চলে না" } : { en: "tests run again", bn: "test আবার চলে" }) : null;

  const barMax = 110;
  const barBase = 230;
  const sentMax = 12000;
  const dbLink: readonly [readonly [number, number], readonly [number, number]] = [anchor(centre("act"), POS.act.w + 10, [DB.x, DB.y]), anchor([DB.x, DB.y], 46, centre("act"))];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* context bars: one per request, each as tall as the context sent */}
        <Pill x={130} y={48} en="sent each turn" bn="প্রতি turn-এ পাঠানো" />
        <line x1={42} y1={barBase} x2={218} y2={barBase} stroke="#46413b" strokeWidth="2" strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => {
          const turn = turns[i];
          if (!turn) return null;
          const hgt = r2((turn.sent / sentMax) * barMax);
          const bx = 50 + i * 34;
          const isDone = i < done;
          return (
            <g key={i}>
              <rect x={bx} y={barBase - hgt} width={24} height={hgt} rx={3} fill={isDone ? (loopOver ? "#a9d08a" : "#e9a583") : "none"} stroke={isDone ? "#46413b" : "#c6bbac"} strokeWidth={isDone ? 2 : 1.5} strokeDasharray={isDone ? undefined : "4 4"} />
              {isDone ? (
                <text x={bx + 12} y={barBase - hgt - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d1b18">
                  <SvgT en={k(turn.sent)} bn={k(turn.sent)} />
                </text>
              ) : null}
              <text x={bx + 12} y={barBase + 15} textAnchor="middle" fontSize="11" fill="#46413b">
                <SvgT en={`${i + 1}`} bn={`${i + 1}`} />
              </text>
            </g>
          );
        })}
        {step >= 5 ? <Pill className="dts-hop" x={130} y={268} en={`billed ${k(billedSoFar(step, mode))}`} bn={`বিল ${k(billedSoFar(step, mode))}`} tone="green" /> : null}

        {/* tiles */}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        {LOOP.map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={activeNode === id} />
        ))}
        <Tile x={DB.x} y={DB.y + 38} w={58} active={isDb} />

        {/* links */}
        <Link id="cfq-link-ask" from={anchor([LAPTOP.x, LAPTOP.y - 20], 62, centre("claude"))} to={anchor(centre("claude"), POS.claude.w + 10, [LAPTOP.x, LAPTOP.y - 20])} state={step === 0 ? "request" : "idle"} />
        {links.map((l) => {
          const a = anchor(centre(l.from), POS[l.from].w + 10, centre(l.to));
          const b = anchor(centre(l.to), POS[l.to].w + 10, centre(l.from));
          const state = !l.show ? "idle" : l.skipped ? "skipped" : loopOver ? "response" : "request";
          const mid = midOf(a, b);
          return (
            <g key={l.id}>
              <Link id={`cfq-link-${l.id}`} from={a} to={b} state={state} />
              {!reduced && l.moving && l.show && !l.skipped ? <Traveller path={linkPath(a, b)} colour="#d0683a" /> : null}
              {l.id === "a" && step >= 2 ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={GATE_TEXT[g].en} bn={GATE_TEXT[g].bn} tone={blocked ? "paper" : "green"} /> : null}
            </g>
          );
        })}
        {isDb ? (
          <g>
            <Link id="cfq-link-db" from={dbLink[0]} to={dbLink[1]} state={written ? "request" : "skipped"} />
            {!reduced && written ? <Traveller path={linkPath(dbLink[0], dbLink[1])} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={midOf(dbLink[0], dbLink[1])[0]} y={midOf(dbLink[0], dbLink[1])[1]} en={GATE_TEXT[g].en} bn={GATE_TEXT[g].bn} tone={blocked ? "paper" : "green"} />
          </g>
        ) : null}

        {/* objects */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x + 40} y={LAPTOP.y - 100} en="fix failing tests" bn="fail test ঠিক করুন" /> : null}

        {LOOP.map((id) => {
          const p = POS[id];
          return <IsoCube key={id} x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={activeNode === id} dim={id === "claude" ? false : !reached[id]} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />;
        })}
        {claudeNote ? <Pill className="dts-hop" x={POS.claude.x} y={POS.claude.y + POS.claude.w * 1.155 + 22} en={claudeNote.en} bn={claudeNote.bn} tone={step === 4 && !blocked ? "green" : "paper"} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={POS.gather.x} y={POS.gather.y - POS.gather.w * 1.155 - 18} en="Bash, Read" bn="Bash, Read" /> : null}
        {actNote ? <Pill className="dts-hop" x={POS.act.x} y={POS.act.y - POS.act.w * 1.155 - 18} en={actNote.en} bn={actNote.bn} /> : null}
        {verifyNote ? <Pill className="dts-hop" x={POS.verify.x} y={POS.verify.y + POS.verify.w * 1.155 + 22} en={verifyNote.en} bn={verifyNote.bn} tone={blocked ? "paper" : "green"} /> : null}

        <Pill x={DB.x} y={DB.y - 62} en="shared DB" bn="শেয়ার্ড DB" />
        <Can x={DB.x} y={DB.y} active={isDb} dim={!isDb} />
        {isDb ? <Pill className="dts-hop" x={DB.x} y={DB.y + 76} en={written ? "stays written" : "not written"} bn={written ? "থেকে যায়" : "লেখা হয়নি"} tone={written ? "paper" : "green"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {MODES.map((m) => (
          <button key={m} type="button" className="btn btn-outline" aria-pressed={mode === m} aria-label={modeLabels[m]} onClick={() => { setMode(m); onLive(m); }}>
            {m === "plan" ? <T en="Plan" bn="প্ল্যান (plan)" /> : m === "default" ? <T en="Default" bn="ডিফল্ট (default)" /> : <T en="Auto" bn="অটো (auto)" />}
          </button>
        ))}
      </div>
    </div>
  );
}
