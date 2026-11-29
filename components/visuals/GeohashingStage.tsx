"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CAFES, EDGE_U, MAX_LEVEL, NEAREST_ID, USER, minLevel, parentKey, sceneFor, searchAt, tiles, type Search } from "@/lib/visuals/geohashing";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

/** The toy map: a unit square drawn as an isometric diamond. u runs down-right, v runs down-left. */
const MAP = { cx: 250, cy: 230, w: 230, h: 115 };
const SLAB = 10;
const LAPTOP = { x: 100, y: 430 };
const ROOT = { x: 665, y: 100, w: 40 };
const CHILD = { y: 235, w: 26, xs: [565, 631, 697, 763] as const };

const r2 = (n: number) => Math.round(n * 100) / 100;
const proj = (u: number, v: number): readonly [number, number] => [r2(MAP.cx + (u - v) * MAP.w), r2(MAP.cy - MAP.h + (u + v) * MAP.h)];

function cellPoints(i: number, j: number, n: number): string {
  return [proj(i / n, j / n), proj((i + 1) / n, j / n), proj((i + 1) / n, (j + 1) / n), proj(i / n, (j + 1) / n)].map((p) => `${p[0]},${p[1]}`).join(" ");
}

function gridPath(n: number): string {
  let d = "";
  for (let k = 1; k < n; k++) {
    const a = proj(k / n, 0);
    const b = proj(k / n, 1);
    const c = proj(0, k / n);
    const e = proj(1, k / n);
    d += `M${a[0]} ${a[1]}L${b[0]} ${b[1]}M${c[0]} ${c[1]}L${e[0]} ${e[1]}`;
  }
  return d;
}

/** A point `gap` before the end of a straight link, so the arrow stops at the edge of a pin. */
function shorten(from: readonly [number, number], to: readonly [number, number], gap: number): readonly [number, number] {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  return [r2(to[0] - ((to[0] - from[0]) / len) * gap), r2(to[1] - ((to[1] - from[1]) / len) * gap)];
}

/** A map cut into cells: slider for the code length, switch for own cell or 1+8 cells. */
export function GeohashingStage({ step, reduced, onLive }: StageProps) {
  const [level, setLevel] = useState<number | null>(null);
  const [search, setSearch] = useState<Search | null>(null);
  const scene = sceneFor(step, level, search);
  const L = scene.level;
  const n = 2 ** L;
  const mode = searchAt(step, search);
  const showRing = step >= 5;
  const nineOn = showRing && mode === "nine";
  const lo = minLevel(step);

  const userPin = proj(USER.u, USER.v);
  const nearest = CAFES.find((c) => c.id === NEAREST_ID) ?? CAFES[0];
  const nearestPin = proj(nearest.u, nearest.v);
  const edgeTop = proj(EDGE_U, 0);
  const edgeBottom = proj(EDGE_U, 1);

  const keyDigit = scene.key.length > 0 ? Number(scene.key[0]) : -1;
  const listed = showRing ? scene.checked : scene.inOwn;
  const letters = listed.join(" ");
  const missedCell = showRing && !scene.found;

  const label = useBn(
    `Map cut into ${scene.tiles} tiles, ${scene.cells.length} searched, nearest cafe ${scene.found ? "found" : "missed"}`,
    `ম্যাপ ${scene.tiles}টি টাইলে কাটা, ${scene.cells.length}টি খোঁজা, কাছের ক্যাফে ${scene.found ? "পাওয়া গেছে" : "বাদ পড়েছে"}`,
  );
  const group = useBn("Precision and search", "প্রিসিশন ও খোঁজা");
  const sliderLabel = useBn("Code length (level)", "কোডের দৈর্ঘ্য (লেভেল)");
  const ownLabel = useBn("Own cell only", "শুধু নিজের সেল");
  const nineLabel = useBn("Own cell and 8 neighbours", "নিজের সেল ও 8 প্রতিবেশী");

  const locFrom: readonly [number, number] = [122, 352];
  const locTo = shorten(locFrom, userPin, 15);
  const locPath = linkPath(locFrom, locTo, 0);
  const locPill: readonly [number, number] = [r2(locFrom[0] + (locTo[0] - locFrom[0]) * 0.35), r2(locFrom[1] + (locTo[1] - locFrom[1]) * 0.35)];
  const keyFrom: readonly [number, number] = [488, 226];
  const keyTo: readonly [number, number] = [618, 112];
  const keyPath = linkPath(keyFrom, keyTo, 0);
  const keyMid: readonly [number, number] = [r2((keyFrom[0] + keyTo[0]) / 2), r2((keyFrom[1] + keyTo[1]) / 2)];

  const gridWidth = L <= 3 ? 1.1 : L === 4 ? 0.9 : L === 5 ? 0.7 : 0.5;
  const showDigits = step >= 3 && L >= 1 && L <= 2;
  const cellKeys: { k: string; x: number; y: number }[] = [];
  if (showDigits) {
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const at = proj((i + 0.2) / n, (j + 0.2) / n);
        let key = "";
        for (let bit = L - 1; bit >= 0; bit--) key += String(((j >> bit) & 1) * 2 + ((i >> bit) & 1));
        cellKeys.push({ k: key, x: at[0], y: at[1] + 4 });
      }
    }
  }

  const tilePill = L === 0 ? { en: "whole map · 1 cell", bn: "পুরো ম্যাপ · 1 সেল" } : { en: `level ${L} · 4^${L} = ${tiles(L)} tiles`, bn: `লেভেল ${L} · 4^${L} = ${tiles(L)} টাইল` };
  const listEn = `${showRing ? "checked" : "in your cell"}: ${letters || "none"}`;
  const listBn = `${showRing ? "যাচাই" : "আপনার সেলে"}: ${letters || "নেই"}`;
  const cellsN = scene.cells.length;
  const modeEn = mode === "nine" ? `1+8 areas · ${cellsN} cells` : "own cell · 1 cell";
  const modeBn = mode === "nine" ? `1+8 এলাকা · ${cellsN}টি সেল` : "নিজের সেল · 1টি সেল";

  const barW = 28;
  const barGap = 12;
  const barX0 = 551;
  const barBase = 478;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 520" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 26} w={96} active={step >= 1} />
        <Tile x={ROOT.x} y={ROOT.y + ROOT.w * 0.75} w={ROOT.w * 1.55} active={step >= 3} />
        {step >= 3
          ? CHILD.xs.map((x, k) => <Tile key={k} x={x} y={CHILD.y + CHILD.w * 0.75} w={CHILD.w * 1.55} active={step >= 4 && k === keyDigit} />)
          : null}

        {/* The map: a slab, the cells, the grid and the cell edge. */}
        <polygon points={`${MAP.cx - MAP.w},${MAP.cy} ${MAP.cx},${MAP.cy + MAP.h} ${MAP.cx},${MAP.cy + MAP.h + SLAB} ${MAP.cx - MAP.w},${MAP.cy + SLAB}`} fill="#e3d8c8" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
        <polygon points={`${MAP.cx},${MAP.cy + MAP.h} ${MAP.cx + MAP.w},${MAP.cy} ${MAP.cx + MAP.w},${MAP.cy + SLAB} ${MAP.cx},${MAP.cy + MAP.h + SLAB}`} fill="#d8cbb9" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
        <polygon points={cellPoints(0, 0, 1)} fill={L === 0 ? "#cfe3b2" : "#dfeccb"} stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
        {nineOn
          ? scene.cells.map((c) => <polygon key={`${c.x}-${c.y}`} points={cellPoints(c.x, c.y, n)} fill="#f6d9c5" fillOpacity="0.9" stroke="#d0683a" strokeWidth="1.5" strokeLinejoin="round" />)
          : null}
        {missedCell ? <polygon points={cellPoints(scene.nearestCell.x, scene.nearestCell.y, n)} fill="none" stroke="#d0683a" strokeWidth="2.5" strokeDasharray="4 3" strokeLinejoin="round" /> : null}
        {step >= 2 && L >= 1 ? <polygon points={cellPoints(scene.own.x, scene.own.y, n)} fill="#b9dd96" fillOpacity="0.95" stroke="#4f9a58" strokeWidth="2.5" strokeLinejoin="round" /> : null}
        {L >= 1 ? <path d={gridPath(n)} fill="none" stroke="#7f9f63" strokeWidth={gridWidth} /> : null}
        {showRing && L >= 1 ? <path d={`M${edgeTop[0]} ${edgeTop[1]}L${edgeBottom[0]} ${edgeBottom[1]}`} fill="none" stroke="#d0683a" strokeWidth="3" strokeDasharray="7 5" strokeLinecap="round" /> : null}
        {cellKeys.map((c) => (
          <text key={c.k} x={c.x} y={c.y} textAnchor="middle" fontSize="13" fontWeight="800" fill="#46413b" opacity="0.8">
            {c.k}
          </text>
        ))}
        <polygon points={cellPoints(0, 0, 1)} fill="none" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />

        {/* The laptop sends your place to the map. */}
        <Link id="geo-link-loc" from={locFrom} to={locTo} state={step >= 1 ? "request" : "idle"} bend={0} />
        {!reduced && step >= 1 ? <Traveller path={locPath} colour="#d0683a" /> : null}

        {/* The cell becomes a key in the quadtree. */}
        <Link id="geo-link-key" from={keyFrom} to={keyTo} state={step >= 2 ? "request" : "idle"} bend={0} />
        {!reduced && step >= 2 ? <Traveller path={keyPath} colour="#d0683a" /> : null}

        {CAFES.map((c) => {
          const p = proj(c.u, c.v);
          const isListed = listed.includes(c.id);
          const isNearest = c.id === NEAREST_ID;
          return (
            <g key={c.id}>
              {showRing && isNearest ? <circle cx={p[0]} cy={p[1]} r="13" fill="none" stroke={scene.found ? "#4f9a58" : "#d0683a"} strokeWidth="3" strokeDasharray={scene.found ? undefined : "4 3"} /> : null}
              <circle cx={p[0]} cy={p[1]} r="8" fill={isListed ? "#f0c460" : "#fffaf2"} stroke="#1d1b18" strokeWidth="1.8" />
              <text x={p[0]} y={p[1] + 3.5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#1d1b18">
                <SvgT en={c.id} bn={c.id} />
              </text>
            </g>
          );
        })}
        <circle cx={userPin[0]} cy={userPin[1]} r="11" fill="#d7c4ec" stroke="#1d1b18" strokeWidth="2.2" />
        <Glyph name="user" x={userPin[0]} y={userPin[1]} size={14} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 66} en="you · app" bn="আপনি · অ্যাপ" tone="green" />

        {/* The quadtree. */}
        <IsoCube x={ROOT.x} y={ROOT.y} w={ROOT.w} tone="blue" icon="globe" active={step >= 3} lines={[<SvgT key="m" en="Map" bn="ম্যাপ" />]} />
        <Pill x={ROOT.x} y={36} en="quadtree" bn="কোয়াডট্রি" />
        {step >= 3
          ? CHILD.xs.map((x, k) => (
              <g key={k}>
                <Link id={`geo-link-c${k}`} from={[ROOT.x, ROOT.y + 48]} to={[x, CHILD.y - 34]} state={step >= 4 && k === keyDigit ? "request" : "idle"} bend={0} />
                <IsoCube x={x} y={CHILD.y} w={CHILD.w} tone={step >= 4 && k === keyDigit ? "green" : "yellow"} active={step >= 4 && k === keyDigit} dim={step >= 4 && keyDigit >= 0 && k !== keyDigit} lines={[<SvgT key="d" en={`${k}`} bn={`${k}`} />]} />
              </g>
            ))
          : null}
        {step >= 3 ? <Pill className="dts-hop" x={ROOT.x} y={296} en="each tile → 4" bn="প্রতি টাইল → 4" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={ROOT.x} y={345} en={L === 0 ? "key (empty)" : `key ${scene.key}`} bn={L === 0 ? "কী (খালি)" : `কী ${scene.key}`} tone="green" /> : null}
        {step >= 4 && L >= 1 ? <Pill className="dts-hop" x={ROOT.x} y={385} en={L === 1 ? "parent: whole map" : `parent ${parentKey(scene.key)}`} bn={L === 1 ? "প্যারেন্ট: পুরো ম্যাপ" : `প্যারেন্ট ${parentKey(scene.key)}`} /> : null}

        {/* Step 7: tiles per level grow by 4 each time. */}
        {step >= 7 ? (
          <g>
            <text x={barX0} y={412} fontSize="11" fontWeight="700" fill="#34302b">
              <SvgT en="tiles per level" bn="প্রতি লেভেলে টাইল" />
            </text>
            {Array.from({ length: MAX_LEVEL }, (_, i) => {
              const lv = i + 1;
              const hgt = Math.max(3, r2((tiles(lv) / tiles(MAX_LEVEL)) * 60));
              const x = barX0 + i * (barW + barGap);
              return (
                <g key={lv}>
                  <rect x={x} y={barBase - hgt} width={barW} height={hgt} rx="3" fill={lv === L ? "#d0683a" : "#a9d08a"} stroke="#46413b" strokeWidth="1.5" />
                  <text x={x + barW / 2} y={barBase + 14} textAnchor="middle" fontSize="10" fill="#34302b">
                    {lv}
                  </text>
                </g>
              );
            })}
            <text x={barX0 + (L - 1) * (barW + barGap) + barW / 2} y={barBase - Math.max(3, r2((tiles(L) / tiles(MAX_LEVEL)) * 60)) - 6} textAnchor="middle" fontSize="11" fontWeight="800" fill="#1d1b18">
              {tiles(L)}
            </text>
          </g>
        ) : null}

        {/* Notes. */}
        {step === 1 ? <Pill className="dts-hop" x={120} y={100} en="precision: 1 to 12" bn="প্রিসিশন: 1 থেকে 12" /> : null}
        {step >= 7 ? <Pill className="dts-hop" x={120} y={100} en="length 12: under 1 m²" bn="দৈর্ঘ্য 12: 1 m²-এর কম" /> : null}
        {showRing && L >= 1 ? (
          <g className="dts-hop">
            <path d="M392 160L368 172" fill="none" stroke="#1d1b18" strokeWidth="1.5" />
            <Pill x={405} y={146} en="cell edge" bn="সেলের কিনারা" />
          </g>
        ) : null}
        {step >= 1 ? <Pill className="dts-hop" x={locPill[0]} y={locPill[1]} en="your place" bn="আপনার জায়গা" /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={keyMid[0]} y={keyMid[1]} en="cell → key" bn="সেল → কী" /> : null}
        <Pill x={250} y={376} en={tilePill.en} bn={tilePill.bn} />
        <Pill className="dts-hop" x={330} y={412} en={listEn} bn={listBn} />
        {showRing ? <Pill className="dts-hop" x={330} y={446} en={modeEn} bn={modeBn} /> : null}
        {showRing ? <Pill className="dts-hop" x={330} y={480} en={scene.found ? `nearest ${NEAREST_ID}: found ✓` : `nearest ${NEAREST_ID}: missed ✗`} bn={scene.found ? `কাছের ${NEAREST_ID}: পাওয়া গেছে ✓` : `কাছের ${NEAREST_ID}: বাদ পড়েছে ✗`} tone={scene.found ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600 }}>
          <T en="Code length" bn="কোডের দৈর্ঘ্য" />
          <input
            type="range"
            min={lo}
            max={step === 0 ? 0 : MAX_LEVEL}
            step={1}
            value={L}
            disabled={step === 0}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setLevel(v);
              onLive({ level: v, search });
            }}
          />
          <strong>{L}</strong>
        </label>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={mode === "own"}
          aria-label={ownLabel}
          onClick={() => {
            setSearch("own");
            onLive({ level, search: "own" });
          }}
        >
          <T en="Own cell only" bn="শুধু নিজের সেল" />
        </button>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={mode === "nine"}
          aria-label={nineLabel}
          onClick={() => {
            setSearch("nine");
            onLive({ level, search: "nine" });
          }}
        >
          <T en="Own + 8 neighbours" bn="নিজের + 8 প্রতিবেশী" />
        </button>
      </div>
    </div>
  );
}
