"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DAY_BY_STEP, claudeMdLoaded, memoryFiles, ruleInWindow, windowFill, type Day, type RuleHome } from "@/lib/visuals/ai-agents-memory";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 330 };
const WINDOW = { x: 400, y: 250, w: 62 };
const MEMORY = { x: 690, y: 130, w: 52 };
const CLAUDE = { x: 690, y: 390, w: 52 };

type Pt = readonly [number, number];
const LAPTOP_C: Pt = [LAPTOP.x, LAPTOP.y - 20];
const WINDOW_C: Pt = [WINDOW.x, WINDOW.y];
const MEMORY_C: Pt = [MEMORY.x, MEMORY.y];
const CLAUDE_C: Pt = [CLAUDE.x, CLAUDE.y];

/** A point on the edge of a shape, on the line toward another point. */
function edge(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

const DAY_NAME: Record<Day, { en: string; bn: string }> = {
  monday: { en: "Monday", bn: "সোমবার" },
  tuesday: { en: "Tuesday", bn: "মঙ্গলবার" },
  friday: { en: "Friday", bn: "শুক্রবার" },
};

type Say = { en: string; bn: string };

/** What the window says above it at this step. */
function windowNote(step: number, home: RuleHome): Say {
  if (step <= 1) return { en: "CSV preference", bn: "CSV পছন্দ" };
  if (step === 2) return { en: "new, almost empty", bn: "নতুন, প্রায় খালি" };
  if (step === 3) return { en: "reads prefs.md", bn: "prefs.md পড়া হলো" };
  if (step === 4) return { en: "CSV preference", bn: "CSV পছন্দ" };
  if (step === 5) return { en: "never touch payments", bn: "payments ছোঁবে না" };
  if (step === 6) return { en: "summary only", bn: "শুধু সারাংশ" };
  return home === "claude-md" ? { en: "payments rule is back", bn: "payments নিয়ম ফিরল" } : { en: "payments rule lost", bn: "payments নিয়ম নেই" };
}

type LinkState = { from: Pt; to: Pt; kind: "request" | "response" } | null;

/** The timeline Monday to Friday: the window, the /memories folder and CLAUDE.md. */
export function AiAgentsMemoryStage({ step, reduced, onLive }: StageProps) {
  const [home, setHome] = useState<RuleHome>("prompt");
  const day = DAY_BY_STEP[Math.max(0, Math.min(step, DAY_BY_STEP.length - 1))] ?? "monday";
  const fill = windowFill(step, home);
  const inWindow = ruleInWindow(step, home);
  const files = memoryFiles(step);
  const loaded = claudeMdLoaded(step, home);
  const lost = step === 7 && home === "prompt";
  const kept = step === 7 && home === "claude-md";
  const note = windowNote(step, home);

  const label = useBn("Timeline of an agent's memory from Monday to Friday", "সোমবার থেকে শুক্রবার পর্যন্ত agent-এর মেমরির সময়রেখা");
  const group = useBn("Where the payments rule lives", "payments নিয়ম কোথায় থাকে");
  const inPrompt = useBn("First message", "প্রথম message");
  const inClaude = useBn("CLAUDE.md", "CLAUDE.md ফাইলে");

  const wl = edge(WINDOW_C, 72, LAPTOP_C);
  const lw = edge(LAPTOP_C, 62, WINDOW_C);
  const wm = edge(WINDOW_C, 74, MEMORY_C);
  const mw = edge(MEMORY_C, 64, WINDOW_C);
  const cw = edge(CLAUDE_C, 64, WINDOW_C);
  const wc = edge(WINDOW_C, 74, CLAUDE_C);

  // The one active link of each step (null = no link moves).
  let active: LinkState = null;
  let linkText: Say | null = null;
  if (step === 0) { active = { from: lw, to: wl, kind: "request" }; linkText = { en: "says", bn: "বলে" }; }
  else if (step === 1) { active = { from: wm, to: mw, kind: "request" }; linkText = { en: "create", bn: "লেখা · create" }; }
  else if (step === 2) { active = { from: cw, to: wc, kind: "response" }; linkText = { en: "load", bn: "লোড" }; }
  else if (step === 3) { active = { from: mw, to: wm, kind: "response" }; linkText = { en: "view", bn: "পড়া · view" }; }
  else if (step === 4) { active = { from: wl, to: lw, kind: "response" }; linkText = { en: "CSV", bn: "CSV" }; }
  else if (step === 5) { active = { from: lw, to: wl, kind: "request" }; linkText = { en: "says", bn: "বলে" }; }
  else if (step === 7 && home === "claude-md") { active = { from: cw, to: wc, kind: "response" }; linkText = { en: "read again", bn: "আবার পড়া" }; }

  const links: { id: string; a: Pt; b: Pt }[] = [
    { id: "user", a: lw, b: wl },
    { id: "memory", a: wm, b: mw },
    { id: "claude", a: cw, b: wc },
  ];
  const activePath = active ? linkPath(active.from, active.to) : "";
  const mid: Pt | null = active
    ? [Math.round(((active.from[0] + active.to[0]) / 2 + (active.to[1] - active.from[1]) * -0.09) * 100) / 100, Math.round(((active.from[1] + active.to[1]) / 2 + (active.to[0] - active.from[0]) * 0.09) * 100) / 100]
    : null;

  const memoryNote: Say = { en: "prefs.md · 1 file", bn: "prefs.md · 1 ফাইল" };
  const claudeNote: Say = step >= 5 && home === "claude-md" ? { en: "payments rule saved", bn: "payments নিয়ম রাখা" } : { en: "loads each session", bn: "প্রতি session-এ লোড" };
  const laptopNote: Say | null = step === 0 ? { en: "reports as CSV", bn: "report CSV-তে" } : step === 4 ? { en: "gets a CSV", bn: "CSV পেল" } : step === 5 ? { en: "no payments", bn: "payments নয়" } : null;
  const barColour = fill > 80 ? "#d0683a" : "#4f9a58";
  const barW = Math.round(fill * 1.2 * 100) / 100;
  const barStyle = reduced ? undefined : { transition: "width 300ms ease, fill 300ms ease" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0 || step === 4 || step === 5} />
        <Tile x={WINDOW.x} y={WINDOW.y + 46} w={96} active />
        <Tile x={MEMORY.x} y={MEMORY.y + 39} w={80} active={step === 1 || step === 3} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + 39} w={80} active={loaded} />

        {links.map((l) => (
          <Link key={l.id} id={`aim-link-${l.id}`} from={l.a} to={l.b} state="idle" />
        ))}
        {active ? <Link id="aim-link-active" from={active.from} to={active.to} state={active.kind} /> : null}
        {active && !reduced ? <Traveller path={activePath} colour={active.kind === "request" ? "#d0683a" : "#4f9a58"} /> : null}
        {mid && linkText ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={linkText.en} bn={linkText.bn} /> : null}

        <Pill x={110} y={40} en={DAY_NAME[day].en} bn={DAY_NAME[day].bn} tone="green" />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 4 || step === 5} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · user" bn="আপনি · ব্যবহারকারী" tone="green" />
        {laptopNote ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 108} en={laptopNote.en} bn={laptopNote.bn} tone={step === 4 ? "green" : "paper"} /> : null}

        <IsoCube x={WINDOW.x} y={WINDOW.y} w={WINDOW.w} tone="yellow" icon="server" active lines={[<SvgT key="a" en="Context" bn="কনটেক্সট" />, <SvgT key="b" en="window" bn="window" />]} />
        <Pill className="dts-hop" x={WINDOW.x} y={WINDOW.y - 100} en={note.en} bn={note.bn} tone={kept || step === 4 || step === 3 ? "green" : "paper"} />
        <rect x={WINDOW.x - 60} y={WINDOW.y + 102} width={120} height={12} rx={6} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        {fill > 0 ? <rect x={WINDOW.x - 60} y={WINDOW.y + 102} width={barW} height={12} rx={6} fill={barColour} stroke="#1d1b18" strokeWidth={2} style={barStyle} /> : null}
        <Pill x={WINDOW.x} y={WINDOW.y + 142} en={`≈ ${fill} % full`} bn={`≈ ${fill} % ভরা`} />
        {lost ? (
          <g>
            <circle cx={318} cy={WINDOW.y - 56} r={15} fill="#d0683a" stroke="#1d1b18" strokeWidth={2} />
            <text x={318} y={WINDOW.y - 50} textAnchor="middle" fontSize={17} fontWeight={800} fill="#fffaf2">✗</text>
          </g>
        ) : null}
        {kept || (inWindow && step === 5) ? (
          <g>
            <circle cx={318} cy={WINDOW.y - 56} r={15} fill="#4f9a58" stroke="#1d1b18" strokeWidth={2} />
            <text x={318} y={WINDOW.y - 50} textAnchor="middle" fontSize={17} fontWeight={800} fill="#fffaf2">✓</text>
          </g>
        ) : null}

        <IsoCube x={MEMORY.x} y={MEMORY.y} w={MEMORY.w} tone="blue" icon="db" dim={files === 0} lines={[<SvgT key="a" en="/memories" bn="/memories" />, <SvgT key="b" en="folder" bn="ফোল্ডার" />]} />
        {files > 0 ? <Pill className="dts-hop" x={MEMORY.x} y={MEMORY.y + MEMORY.w * 1.155 + 22} en={memoryNote.en} bn={memoryNote.bn} tone="green" /> : null}

        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone="violet" icon="steps" active={loaded} dim={step < 2} lines={[<SvgT key="a" en="CLAUDE.md" bn="CLAUDE.md" />, <SvgT key="b" en="file" bn="ফাইল" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 1.155 + 22} en={claudeNote.en} bn={claudeNote.bn} tone={step >= 5 && home === "claude-md" ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={home === "prompt"} aria-label={inPrompt} onClick={() => { setHome("prompt"); onLive("prompt"); }}>
          <T en="First message" bn="প্রথম message" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={home === "claude-md"} aria-label={inClaude} onClick={() => { setHome("claude-md"); onLive("claude-md"); }}>
          <T en="CLAUDE.md" bn="CLAUDE.md ফাইলে" />
        </button>
      </div>
    </div>
  );
}
