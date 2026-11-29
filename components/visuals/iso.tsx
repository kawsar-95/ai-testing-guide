"use client";

import { createContext, useCallback, useContext, useId, useLayoutEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { cubeShape, cylinderShape, laptopShape, snapPath, type Shape } from "@/lib/visuals/iso-snap";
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

/**
 * Links are placed by hand in each stage, so their ends float or sit inside a cube. Cubes and
 * laptops tell the surrounding <IsoNodes> where they are; Link and Traveller then move each end
 * onto the outline of the node it is near (lib/visuals/iso-snap.ts). A stage needs no change.
 */
type Setter = (id: string, shape: Shape | null) => void;
const SetShape = createContext<Setter | null>(null);
const Shapes = createContext<readonly Shape[]>([]);

export function IsoNodes({ children }: { children: ReactNode }) {
  const [map, setMap] = useState<ReadonlyMap<string, Shape>>(() => new Map());
  const set = useCallback<Setter>((id, shape) => {
    setMap((prev) => {
      if (!shape && !prev.has(id)) return prev;
      const next = new Map(prev);
      if (shape) next.set(id, shape);
      else next.delete(id);
      return next;
    });
  }, []);
  const shapes = useMemo(() => [...map.values()], [map]);
  return (
    <SetShape.Provider value={set}>
      <Shapes.Provider value={shapes}>{children}</Shapes.Provider>
    </SetShape.Provider>
  );
}

/** Tell the surrounding <IsoNodes> where a node is. `key` changes only when the node moves. */
function useNodeShape(key: string, make: () => Shape) {
  const id = useId();
  const set = useContext(SetShape);
  useLayoutEffect(() => {
    set?.(id, make());
    return () => set?.(id, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, set, key]);
}

function useSnapped(d: string): string {
  return snapPath(d, useContext(Shapes));
}

export type Tone = "yellow" | "blue" | "violet" | "green";

const TONES: Record<Tone, { top: string; bottom: string }> = {
  yellow: { top: "#fff1c4", bottom: "#f0c460" },
  blue: { top: "#e8f1fb", bottom: "#9dbde4" },
  violet: { top: "#f2ebfa", bottom: "#c7b5e6" },
  green: { top: "#eaf4d8", bottom: "#a9d08a" },
};

/** Light face and darker side of each tone, taken from the reference look (designed-to-scale). */
const FACES: Record<Tone, { top: [string, string]; side: [string, string] }> = {
  yellow: { top: ["#fff3d6", "#fee7b8"], side: ["#fcdb9c", "#f6cd82"] },
  blue: { top: ["#dfebf9", "#cde0f5"], side: ["#bcd3ef", "#a9c5e8"] },
  violet: { top: ["#f2eaf9", "#e6dbf4"], side: ["#d9cbef", "#cbbae6"] },
  green: { top: ["#e2f2d7", "#d1e9c2"], side: ["#c3e1b2", "#b3d79f"] },
};

export const INK = "#211e1b";

/**
 * Gradients, blur filters, arrow heads and the isometric floor grid. Put it once in the <svg>,
 * before the nodes: it draws the grid (a diamond lattice that fades out toward the edges).
 */
export function IsoDefs() {
  return (
    <>
      <defs>
        {(Object.keys(TONES) as Tone[]).map((tone) => (
          <linearGradient key={tone} id={`dts-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={TONES[tone].top} />
            <stop offset="1" stopColor={TONES[tone].bottom} />
          </linearGradient>
        ))}
        {(Object.keys(FACES) as Tone[]).map((tone) => (
          <linearGradient key={`top-${tone}`} id={`dts-top-${tone}`} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={FACES[tone].top[0]} />
            <stop offset="1" stopColor={FACES[tone].top[1]} />
          </linearGradient>
        ))}
        {(Object.keys(FACES) as Tone[]).map((tone) => (
          <linearGradient key={`side-${tone}`} id={`dts-side-${tone}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={FACES[tone].side[0]} />
            <stop offset="1" stopColor={FACES[tone].side[1]} />
          </linearGradient>
        ))}
        <linearGradient id="dts-slab-top" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#f7f0e7" />
          <stop offset="1" stopColor="#f0e7dc" />
        </linearGradient>
        <linearGradient id="dts-slab-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ece2d5" />
          <stop offset="1" stopColor="#e3d7c8" />
        </linearGradient>
        <linearGradient id="dts-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e3d6f3" />
          <stop offset="1" stopColor="#c9b5e6" />
        </linearGradient>
        <linearGradient id="dts-sheen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#4b2f6b" stopOpacity="0.08" />
        </linearGradient>
        <filter id="dts-blur-sm" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <filter id="dts-blur-md" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="dts-blur-lg" x="-30%" y="-40%" width="160%" height="180%">
          <feGaussianBlur stdDeviation="6.5" />
        </filter>
        {(["ink", "rust", "green", "faint"] as const).map((name) => {
          const fill = name === "ink" ? INK : name === "rust" ? "#d0683a" : name === "green" ? "#4f9a58" : "#a59c90";
          return (
            <marker key={name} id={`dts-arrow-${name}`} viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" markerUnits="strokeWidth" orient="auto-start-reverse">
              <path d="M1 1.2L9 5L1 8.8z" fill={fill} stroke={fill} strokeWidth="1" strokeLinejoin="round" />
            </marker>
          );
        })}
        <pattern id="dts-iso-grid" patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14">
          <path d="M0 7L14 0L28 7L14 14z" fill="none" stroke="#a8916f" strokeOpacity="0.3" strokeWidth="0.8" />
        </pattern>
        <radialGradient id="dts-grid-fade" gradientUnits="userSpaceOnUse" cx="400" cy="250" r="520" gradientTransform="translate(400 250) scale(1 0.62) translate(-400 -250)">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0.92" />
          <stop offset="0.78" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="dts-grid-mask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1200" height="1000">
          <rect x="-200" y="-200" width="1200" height="1000" fill="url(#dts-grid-fade)" />
        </mask>
      </defs>
      <rect x="-200" y="-200" width="1200" height="1000" fill="url(#dts-iso-grid)" mask="url(#dts-grid-mask)" pointerEvents="none" />
    </>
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

/** Round the corners of a convex polygon with quadratic curves. `r` is the cut length on each edge. */
function roundedPath(pts: readonly (readonly [number, number])[], r: number): string {
  const f = (v: number) => Math.round(v * 100) / 100;
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const [px, py] = pts[(i + n - 1) % n];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[(i + 1) % n];
    const lp = Math.hypot(px - cx, py - cy);
    const ln = Math.hypot(nx - cx, ny - cy);
    const kp = Math.min(r, lp / 2) / lp;
    const kn = Math.min(r, ln / 2) / ln;
    const ax = cx + (px - cx) * kp;
    const ay = cy + (py - cy) * kp;
    const bx = cx + (nx - cx) * kn;
    const by = cy + (ny - cy) * kn;
    d += `${i === 0 ? "M" : "L"}${f(ax)} ${f(ay)}Q${f(cx)} ${f(cy)} ${f(bx)} ${f(by)}`;
  }
  return `${d}z`;
}

/** The soft shadow a thing floats over. (x, y) is the middle of the diamond; `active` darkens it. */
export function Tile({ x, y, w = 90, active = false }: { x: number; y: number; w?: number; active?: boolean }) {
  const h = w / 2;
  const diamond = `${x},${y - h} ${x + w},${y} ${x},${y + h} ${x - w},${y}`;
  return (
    <g style={{ transition: "opacity 300ms ease" }} pointerEvents="none">
      <polygon points={diamond} fill="#6b5236" opacity={active ? 0.22 : 0.13} filter="url(#dts-blur-lg)" style={{ transition: "opacity 300ms ease" }} />
      {active ? <polygon points={diamond} fill="#7fc278" opacity="0.2" filter="url(#dts-blur-md)" /> : null}
    </g>
  );
}

/** A glossy isometric cube whose outline is a rounded hexagon centred on (x, y). `w` is the half width. A `db` icon makes it a cylinder. */
export function IsoCube({ x, y, w = 58, tone, lines, icon, active = false, dim = false }: { x: number; y: number; w?: number; tone: Tone; lines: readonly ReactNode[]; icon?: IconName; active?: boolean; dim?: boolean }) {
  const h = w * 1.155;
  const cylinder = icon === "db";
  const clip = useId().replace(/[^a-zA-Z0-9]/g, "");
  useNodeShape(`${x},${y},${w},${cylinder}`, () => (cylinder ? cylinderShape(x, y, w) : cubeShape(x, y, w)));
  const stroke = active ? 2.8 : 1.9;
  const hex: [number, number][] = [
    [x, y - h],
    [x + w, y - h / 2],
    [x + w, y + h / 2],
    [x, y + h],
    [x - w, y + h / 2],
    [x - w, y - h / 2],
  ];
  const outline = roundedPath(hex, 9);
  const top = `${x},${y - h} ${x + w},${y - h / 2} ${x},${y} ${x - w},${y - h / 2}`;
  const right = `${x},${y} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h}`;
  const gloss = `${x},${y - h + 7} ${x + w - 9},${y - h / 2} ${x},${y - 8} ${x - w + 9},${y - h / 2}`;
  const edge = `M${x - w} ${y - h / 2}L${x} ${y}L${x + w} ${y - h / 2}`;
  const rx = w * 1.0;
  const ry = rx / 2;
  const cTop = y - h * 0.62;
  const cBot = y + h * 0.55;
  const body = `M${x - rx} ${cTop}V${cBot}A${rx} ${ry} 0 0 0 ${x + rx} ${cBot}V${cTop}`;
  const textBase = cylinder ? y + 24 : y + (icon ? 14 : 6);
  const step = cylinder ? 15 : 17;
  return (
    <g opacity={dim ? 0.45 : 1} style={{ transition: "opacity 300ms ease" }}>
      {cylinder ? (
        <>
          <ellipse cx={x + 2} cy={cBot + 6} rx={rx} ry={ry} fill="#6b5236" opacity="0.18" filter="url(#dts-blur-md)" />
          <path d={`${body}z`} fill={`url(#dts-side-${tone})`} />
          <path d={`${body}z`} fill="url(#dts-sheen)" />
          <ellipse cx={x} cy={cTop} rx={rx} ry={ry} fill={`url(#dts-top-${tone})`} />
          <path d={`M${x - rx + 4} ${cTop + 2.5}A${rx - 4} ${ry - 3} 0 0 0 ${x + rx - 4} ${cTop + 2.5}`} fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" />
          <path d={body} fill="none" stroke={INK} strokeWidth={stroke} strokeLinejoin="round" />
          <ellipse cx={x} cy={cTop} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={stroke} />
          {icon ? <Glyph name={icon} x={x} y={y - 2} size={w * 0.4} colour={INK} /> : null}
        </>
      ) : (
        <>
          <path d={outline} transform="translate(2 5)" fill="#6b5236" opacity="0.2" filter="url(#dts-blur-md)" />
          <clipPath id={clip}>
            <path d={outline} />
          </clipPath>
          <path d={outline} fill={`url(#dts-side-${tone})`} />
          <g clipPath={`url(#${clip})`}>
            <polygon points={right} fill="#3a2a14" opacity="0.05" />
            <polygon points={top} fill={`url(#dts-top-${tone})`} />
            <polygon points={gloss} fill="#fff" opacity="0.22" filter="url(#dts-blur-sm)" />
            <path d={edge} transform="translate(0 3.4)" fill="none" stroke="#5a4123" strokeOpacity="0.07" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d={edge} transform="translate(0 1.4)" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d={outline} fill="none" stroke={INK} strokeWidth={stroke} strokeLinejoin="round" />
          {icon ? <Glyph name={icon} x={x} y={y - 18} size={w * 0.42} colour={INK} /> : null}
        </>
      )}
      {lines.map((line, i) => (
        <text key={i} x={x} y={textBase + (i - (lines.length - 1) / 2) * step} textAnchor="middle" fontSize={i === 0 ? (cylinder ? 12 : 13.5) : 11} fontWeight={i === 0 ? 800 : 600} fill={INK}>
          {line}
        </text>
      ))}
    </g>
  );
}

/** A flat slab with a small open laptop on it. */
export function IsoLaptop({ x, y, active = false }: { x: number; y: number; active?: boolean }) {
  const slab = `${x},${y - 32} ${x + 74},${y + 4} ${x},${y + 40} ${x - 74},${y + 4}`;
  const stroke = active ? 2.8 : 1.9;
  useNodeShape(`${x},${y}`, () => laptopShape(x, y));
  return (
    <g>
      <polygon points={slab} transform="translate(2 6)" fill="#6b5236" opacity="0.18" filter="url(#dts-blur-md)" />
      <polygon points={`${x - 74},${y + 4} ${x},${y + 40} ${x},${y + 52} ${x - 74},${y + 16}`} fill="url(#dts-slab-side)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={`${x},${y + 40} ${x + 74},${y + 4} ${x + 74},${y + 16} ${x},${y + 52}`} fill="url(#dts-slab-side)" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={`${x},${y + 40} ${x + 74},${y + 4} ${x + 74},${y + 16} ${x},${y + 52}`} fill="#3a2a14" opacity="0.05" />
      <polygon points={slab} fill="url(#dts-slab-top)" stroke={INK} strokeWidth={stroke} strokeLinejoin="round" />
      <polygon points={`${x},${y - 24} ${x + 62},${y + 4} ${x},${y + 32} ${x - 62},${y + 4}`} fill="#fff" opacity="0.22" filter="url(#dts-blur-sm)" />
      <polygon points={`${x - 34},${y + 10} ${x + 12},${y - 12} ${x + 38},${y + 2} ${x - 8},${y + 24}`} fill="#efeae4" stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points={`${x - 34},${y + 10} ${x + 12},${y - 12} ${x + 12},${y - 66} ${x - 34},${y - 44}`} fill="#3b3732" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points={`${x - 29},${y + 4} ${x + 8},${y - 14} ${x + 8},${y - 59} ${x - 29},${y - 41}`} fill="url(#dts-screen)" />
      <polygon points={`${x - 24},${y - 6} ${x + 3},${y - 19} ${x + 3},${y - 30} ${x - 24},${y - 17}`} fill="#fff" opacity="0.3" />
    </g>
  );
}

/** A label with a hard shadow, like a sticker. (x, y) is the centre. */
export function Pill({ x, y, en, bn, tone = "paper", className }: { x: number; y: number; en: string; bn: string; tone?: "paper" | "green"; className?: string }) {
  const width = Math.max(en.length, bn.length) * 7 + 22;
  return (
    <g className={className}>
      <rect x={x - width / 2} y={y - 10.5 + 2} width={width} height="21" rx="10.5" fill="#1c1a17" />
      <rect x={x - width / 2} y={y - 10.5} width={width} height="21" rx="10.5" fill={tone === "green" ? "#e2f2d7" : "#fbf6ef"} stroke={INK} strokeWidth="1.3" />
      <text x={x} y={y + 3.8} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={INK}>
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** A link from one point to another. A live one is solid ink with a dark head; an idle one is a muted dashed line. */
export function Link({ id, from, to, state, bend = 0.18 }: { id: string; from: readonly [number, number]; to: readonly [number, number]; state: "idle" | "request" | "response" | "skipped"; bend?: number }) {
  const path = useSnapped(linkPath(from, to, bend));
  const live = state === "request" || state === "response";
  return <path id={id} d={path} fill="none" stroke={live ? INK : "#b0a698"} strokeWidth={live ? 1.9 : 1.6} strokeDasharray={live ? undefined : "4 5"} strokeLinecap="round" strokeLinejoin="round" markerEnd={`url(#dts-arrow-${live ? "ink" : "faint"})`} style={{ transition: "stroke 500ms ease" }} />;
}

export function linkPath(from: readonly [number, number], to: readonly [number, number], bend = 0.18): string {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const cy = (y1 + y2) / 2 + (x2 - x1) * bend;
  return `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
}

const PACKET: Record<string, string> = { "#d0683a": "#f3b47f", "#4f9a58": "#9fd28f" };

/** A dot that travels along a path again and again. Skipped with reduced motion by the caller. */
export function Traveller({ path: drawn, reverse = false, colour = "#d0683a" }: { path: string; reverse?: boolean; colour?: string }) {
  const path = useSnapped(drawn);
  return (
    <circle r="5.5" fill={PACKET[colour] ?? colour} stroke={INK} strokeWidth="1.5">
      <animateMotion dur="1.8s" repeatCount="indefinite" path={path} keyPoints={reverse ? "1;0" : "0;1"} keyTimes="0;1" calcMode="linear" />
    </circle>
  );
}
