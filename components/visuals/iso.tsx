import type { ReactNode } from "react";
import { PATHS, type IconName } from "./icons";

/**
 * Shared parts for the isometric stages: a cube, a laptop on a slab, a label pill, an arrow
 * and a travelling dot. They draw in SVG user units and use the --dts-* tokens of the
 * animated-lesson card (app/globals.css), so a stage only places them.
 */

/** Text in both languages inside an SVG <text>. CSS shows one of the two spans (see T). */
export function SvgT({ en, bn }: { en: string; bn: string }) {
  return (
    <>
      <tspan className="i18n-en">{en}</tspan>
      <tspan className="i18n-bn" lang="bn">
        {bn}
      </tspan>
    </>
  );
}

export type Tone = "yellow" | "blue" | "violet" | "green";

const TONES: Record<Tone, { top: string; bottom: string }> = {
  yellow: { top: "#fff1c4", bottom: "#f0c460" },
  blue: { top: "#e8f1fb", bottom: "#9dbde4" },
  violet: { top: "#f2ebfa", bottom: "#c7b5e6" },
  green: { top: "#eaf4d8", bottom: "#a9d08a" },
};

/** Gradients, arrow heads and a soft shadow. Put it once in the <svg>. */
export function IsoDefs() {
  return (
    <defs>
      {(Object.keys(TONES) as Tone[]).map((tone) => (
        <linearGradient key={tone} id={`dts-${tone}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={TONES[tone].top} />
          <stop offset="1" stopColor={TONES[tone].bottom} />
        </linearGradient>
      ))}
      {(["rust", "green", "faint"] as const).map((name) => (
        <marker key={name} id={`dts-arrow-${name}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M1 1.5L9 5L1 8.5z" fill={name === "rust" ? "#d0683a" : name === "green" ? "#4f9a58" : "#c6bbac"} />
        </marker>
      ))}
    </defs>
  );
}

/** A line icon drawn inside the SVG, centred on (x, y). */
export function Glyph({ name, x, y, size = 22, colour = "#1d1b18" }: { name: IconName; x: number; y: number; size?: number; colour?: string }) {
  const k = size / 16;
  return (
    <g transform={`translate(${x - size / 2} ${y - size / 2}) scale(${k})`} fill="none" stroke={colour} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name]}
    </g>
  );
}

/** The green diamond a thing stands on. (x, y) is the middle of the diamond. */
export function Tile({ x, y, w = 90, active = false }: { x: number; y: number; w?: number; active?: boolean }) {
  const h = w / 2;
  return <polygon points={`${x},${y - h} ${x + w},${y} ${x},${y + h} ${x - w},${y}`} fill={active ? "#cfe3b2" : "#dfeccb"} fillOpacity={active ? 0.75 : 0.5} stroke={active ? "#7fc278" : "#b2d491"} strokeWidth={active ? 2 : 1.5} strokeLinejoin="round" style={{ transition: "fill 300ms ease, stroke 300ms ease" }} />;
}

/** An isometric cube whose outline is a hexagon centred on (x, y). `w` is the half width. */
export function IsoCube({ x, y, w = 58, tone, lines, icon, active = false, dim = false }: { x: number; y: number; w?: number; tone: Tone; lines: readonly ReactNode[]; icon?: IconName; active?: boolean; dim?: boolean }) {
  const h = w * 1.155;
  const hex = `${x},${y - h} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h} ${x - w},${y + h / 2} ${x - w},${y - h / 2}`;
  const top = `${x},${y - h} ${x + w},${y - h / 2} ${x},${y} ${x - w},${y - h / 2}`;
  const right = `${x},${y} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h}`;
  return (
    <g opacity={dim ? 0.45 : 1} style={{ transition: "opacity 300ms ease" }}>
      <polygon points={hex} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
      <polygon points={hex} fill={`url(#dts-${tone})`} />
      <polygon points={top} fill="#ffffff" opacity="0.42" />
      <polygon points={right} fill="#503c23" opacity="0.1" />
      <polygon points={hex} fill="none" stroke="#46413b" strokeWidth={active ? 3.2 : 2.2} strokeLinejoin="round" />
      <path d={`M${x - w} ${y - h / 2}L${x} ${y}L${x + w} ${y - h / 2}M${x} ${y}V${y + h}`} fill="none" stroke="#46413b" strokeWidth="1" opacity="0.35" strokeLinejoin="round" />
      {icon ? <Glyph name={icon} x={x} y={y - 18} size={w * 0.42} /> : null}
      {lines.map((line, i) => (
        <text key={i} x={x} y={y + (icon ? 14 : 6) + (i - (lines.length - 1) / 2) * 17} textAnchor="middle" fontSize={i === 0 ? 14 : 12} fontWeight={i === 0 ? 800 : 500} fill="#1d1b18">
          {line}
        </text>
      ))}
    </g>
  );
}

/** A flat slab with a small open laptop on it. */
export function IsoLaptop({ x, y, active = false }: { x: number; y: number; active?: boolean }) {
  const slab = `${x},${y - 32} ${x + 74},${y + 4} ${x},${y + 40} ${x - 74},${y + 4}`;
  return (
    <g>
      <polygon points={slab} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
      <polygon points={`${x - 74},${y + 4} ${x},${y + 40} ${x},${y + 52} ${x - 74},${y + 16}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={`${x},${y + 40} ${x + 74},${y + 4} ${x + 74},${y + 16} ${x},${y + 52}`} fill="#d8cbb9" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={slab} fill="#f4ece0" stroke="#46413b" strokeWidth={active ? 3.2 : 2.2} strokeLinejoin="round" />
      <polygon points={`${x - 34},${y + 10} ${x + 12},${y - 12} ${x + 38},${y + 2} ${x - 8},${y + 24}`} fill="#ece2d4" stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points={`${x - 34},${y + 10} ${x + 12},${y - 12} ${x + 12},${y - 66} ${x - 34},${y - 44}`} fill="#3b3732" stroke="#46413b" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points={`${x - 29},${y + 4} ${x + 8},${y - 14} ${x + 8},${y - 59} ${x - 29},${y - 41}`} fill="#efe4f7" />
      <polygon points={`${x - 24},${y - 6} ${x + 3},${y - 19} ${x + 3},${y - 30} ${x - 24},${y - 17}`} fill="#d7c4ec" />
    </g>
  );
}

/** A label with a hard shadow, like a sticker. (x, y) is the centre. */
export function Pill({ x, y, en, bn, tone = "paper", className }: { x: number; y: number; en: string; bn: string; tone?: "paper" | "green"; className?: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className={className}>
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill={tone === "green" ? "#cfe3b2" : "#fffaf2"} stroke="#1d1b18" strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** A curved link from one point to another. `back` draws the reply instead of the request. */
export function Link({ id, from, to, state, bend = 0.18 }: { id: string; from: readonly [number, number]; to: readonly [number, number]; state: "idle" | "request" | "response" | "skipped"; bend?: number }) {
  const path = linkPath(from, to, bend);
  const colour = state === "request" ? "#d0683a" : state === "response" ? "#4f9a58" : "#c6bbac";
  const marker = state === "request" ? "rust" : state === "response" ? "green" : "faint";
  return <path id={id} d={path} fill="none" stroke={colour} strokeWidth={state === "idle" || state === "skipped" ? 2 : 3} strokeDasharray={state === "idle" || state === "skipped" ? "5 6" : undefined} strokeLinecap="round" markerEnd={`url(#dts-arrow-${marker})`} style={{ transition: "stroke 300ms ease" }} />;
}

export function linkPath(from: readonly [number, number], to: readonly [number, number], bend = 0.18): string {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const cy = (y1 + y2) / 2 + (x2 - x1) * bend;
  return `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
}

/** A dot that travels along a path again and again. Skipped with reduced motion by the caller. */
export function Traveller({ path, reverse = false, colour = "#d0683a" }: { path: string; reverse?: boolean; colour?: string }) {
  return (
    <circle r="6" fill="#fffaf2" stroke={colour} strokeWidth="3">
      <animateMotion dur="1.8s" repeatCount="indefinite" path={path} keyPoints={reverse ? "1;0" : "0;1"} keyTimes="0;1" calcMode="linear" />
    </circle>
  );
}
