"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  BATCH_MAX_MB,
  BATCH_MAX_REQUESTS,
  FILLS,
  MAX_SOURCES,
  MIN_SOURCES,
  ROWS,
  SEED,
  callsTo,
  cellState,
  clampSources,
  filledRows,
  validRows,
  badRows,
  type CellState,
} from "@/lib/visuals/data-enrichment";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

/** The chain, left to right: Faker rows, provider A, provider B, the model, the validator. */
const FAKER: Place = { x: 100, y: 320, w: 52, tone: "violet", icon: "db", face: [{ en: "Faker", bn: "Faker" }, { en: "rows", bn: "সারি" }] };
const SOURCE_PLACE: readonly Place[] = [
  { x: 255, y: 190, w: 52, tone: "blue", icon: "globe", face: [{ en: "Provider", bn: "প্রোভাইডার" }, { en: "A", bn: "A" }] },
  { x: 415, y: 300, w: 52, tone: "blue", icon: "globe", face: [{ en: "Provider", bn: "প্রোভাইডার" }, { en: "B", bn: "B" }] },
  { x: 575, y: 190, w: 52, tone: "yellow", icon: "server", face: [{ en: "Model", bn: "মডেল" }, { en: "batch", bn: "ব্যাচ" }] },
];
const VALID: Place = { x: 710, y: 330, w: 52, tone: "green", icon: "tick", face: [{ en: "Validator", bn: "ভ্যালিডেটর" }, { en: "schema", bn: "স্কিমা" }] };

/** The row grid: 20 columns by 5 rows, 100 cells. Rows fill in the order of the waterfall. */
const PANEL = { x: 312, y: 416, w: 176, h: 52 };
const CELL = 8;
const COLS = 20;
const GRID_X = 400 - (COLS * CELL - 2) / 2;
const GRID_Y = 423;
const CELL_FILL: Record<CellState, string> = { empty: "#e3d8c8", a: "#9dbde4", b: "#c7b5e6", model: "#f0c460", bad: "#d0683a" };

function centre(p: Place): readonly [number, number] {
  return [p.x, p.y];
}

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(p: Place, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = centre(p);
  const r = p.w + 10;
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

function commas(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

type Note = { en: string; bn: string };

/** The labels over or under the cubes. `null` means no label at this step. */
function sourceNote(k: number, step: number, n: number): Note | null {
  if (step < 2 + k) return null;
  if (k >= n) return { en: "not used", bn: "ব্যবহার হয়নি" };
  if (k === 0) return { en: `fills ${FILLS.a} rows`, bn: `${FILLS.a} সারি ভরে` };
  if (k === 1) return { en: `fills ${FILLS.b} more`, bn: `আরও ${FILLS.b} ভরে` };
  return step >= 5 ? { en: "1 batch · custom_id", bn: "1 ব্যাচ · custom_id" } : { en: `fills the last ${FILLS.model}`, bn: `বাকি ${FILLS.model} ভরে` };
}

function gridLabel(step: number, n: number): Note {
  const filled = filledRows(n, step);
  if (step < 2) return { en: `${ROWS} rows, empty`, bn: `${ROWS} সারি, ফাঁকা` };
  if (step >= 7) return { en: `${validRows(n)} valid, ${badRows(n)} fail`, bn: `${validRows(n)} বৈধ, ${badRows(n)} ব্যর্থ` };
  return { en: `${filled} of ${ROWS} rows filled`, bn: `${ROWS}-এর মধ্যে ${filled} ভরা` };
}

/** One row of the table moves through the waterfall; a slider sets how many sources are asked. */
export function DataEnrichmentStage({ step, reduced, onLive }: StageProps) {
  const [sources, setSources] = useState(MAX_SOURCES);
  const n = clampSources(sources);
  const label = useBn("Data enrichment: base rows, a waterfall of sources, and a schema check", "Data enrichment: মূল সারি, সোর্সের ওয়াটারফল আর schema চেক");
  const groupLabel = useBn("Sources in the waterfall", "ওয়াটারফলের সোর্স");
  const sliderLabel = useBn("Number of sources asked: provider A, provider B, model", "কতগুলো সোর্সকে জিজ্ঞেস করা হবে: প্রোভাইডার A, B, মডেল");
  const active = step <= 1 ? -1 : step <= 5 ? Math.min(step - 2, 2) : 3;
  const validating = step >= 6;
  const kept = gridLabel(step, n);

  const fakerNote: Note = step <= 0 ? { en: `${ROWS} rows`, bn: `${ROWS} সারি` } : { en: `seed ${SEED}: same rows`, bn: `seed ${SEED}: একই সারি` };
  const bad = badRows(n);
  const validTop: Note | null = step === 6 ? { en: "schema check", bn: "schema চেক" } : step >= 7 ? { en: `${validRows(n)} pass schema`, bn: `${validRows(n)} পাস` } : null;
  const validSecond: Note | null = step >= 7 ? (bad > 0 ? { en: `${bad} to review list`, bn: `${bad}টা রিভিউতে` } : { en: "no bad rows", bn: "খারাপ সারি নেই" }) : null;
  const batchLimit: Note = { en: `max ${commas(BATCH_MAX_REQUESTS)} req`, bn: `সর্বোচ্চ ${commas(BATCH_MAX_REQUESTS)} req` };
  const batchMb: Note = { en: `or ${BATCH_MAX_MB} MB`, bn: `বা ${BATCH_MAX_MB} MB` };

  const gridToValid: readonly [readonly [number, number], readonly [number, number]] = [[490, 444], [664, 372]];
  const gridMid: readonly [number, number] = [
    Math.round(((gridToValid[0][0] + gridToValid[1][0]) / 2 + (gridToValid[1][1] - gridToValid[0][1]) * -0.09) * 100) / 100,
    Math.round(((gridToValid[0][1] + gridToValid[1][1]) / 2 + (gridToValid[1][0] - gridToValid[0][0]) * 0.09) * 100) / 100,
  ];
  const gridPath = linkPath(gridToValid[0], gridToValid[1]);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={FAKER.x} y={FAKER.y + FAKER.w * 0.75} w={FAKER.w * 1.55} active={step <= 1} />
        {SOURCE_PLACE.map((p, k) => (
          <Tile key={`tile-${k}`} x={p.x} y={p.y + p.w * 0.75} w={p.w * 1.55} active={active === k} />
        ))}
        <Tile x={VALID.x} y={VALID.y + VALID.w * 0.75} w={VALID.w * 1.55} active={active === 3} />

        {SOURCE_PLACE.map((p, k) => {
          const from = k === 0 ? FAKER : (SOURCE_PLACE[k - 1] as Place);
          const skipped = k >= n;
          const started = step >= 2 + k;
          const live = started && !skipped && (step === 2 + k || (k === 2 && step === 5));
          const state = skipped ? "skipped" : !started ? "idle" : live ? "request" : "response";
          const a = anchor(from, centre(p));
          const b = anchor(p, centre(from));
          const mid: readonly [number, number] = [
            Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100,
            Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100,
          ];
          const calls = callsTo(k, n);
          return (
            <g key={`link-${k}`}>
              <Link id={`data-enrichment-link-${k}`} from={a} to={b} state={state} />
              {!reduced && live ? <Traveller path={linkPath(a, b)} colour="#d0683a" /> : null}
              {started && !skipped ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={`${calls} calls`} bn={`${calls} কল`} /> : null}
            </g>
          );
        })}

        <Link id="data-enrichment-link-validate" from={gridToValid[0]} to={gridToValid[1]} state={validating ? "response" : "idle"} />
        {!reduced && step === 6 ? <Traveller path={gridPath} colour="#4f9a58" /> : null}
        {validating ? <Pill className="dts-hop" x={gridMid[0]} y={gridMid[1]} en={`${filledRows(n, 7)} rows`} bn={`${filledRows(n, 7)} সারি`} /> : null}

        <rect x={PANEL.x + 1.5} y={PANEL.y + 2.5} width={PANEL.w} height={PANEL.h} rx="8" fill="#1d1b18" />
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx="8" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
        {Array.from({ length: ROWS }, (_, i) => {
          const state = cellState(i, n, step);
          const checked = validating && state !== "empty" && state !== "bad";
          return (
            <rect
              key={`cell-${i}`}
              x={GRID_X + (i % COLS) * CELL}
              y={GRID_Y + Math.floor(i / COLS) * CELL}
              width={CELL - 2}
              height={CELL - 2}
              rx="1"
              fill={CELL_FILL[state]}
              stroke={checked ? "#4f9a58" : state === "bad" ? "#46413b" : "none"}
              strokeWidth={checked ? 1 : 0.8}
              style={reduced ? undefined : { transition: "fill 300ms ease" }}
            />
          );
        })}
        <Pill x={400} y={492} en={kept.en} bn={kept.bn} tone={step >= 2 ? "green" : "paper"} />

        <IsoCube x={FAKER.x} y={FAKER.y} w={FAKER.w} tone={FAKER.tone} icon={FAKER.icon} active={step <= 1} lines={FAKER.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        <Pill className="dts-hop" x={FAKER.x} y={FAKER.y + FAKER.w * 1.155 + 22} en={fakerNote.en} bn={fakerNote.bn} />

        {SOURCE_PLACE.map((p, k) => {
          const dim = k >= n || step < 2 + k;
          const note = sourceNote(k, step, n);
          const below = k === 1;
          const noteY = below ? p.y + p.w * 1.155 + 22 : p.y - p.w * 1.155 - 18;
          const batchOn = k === 2 && step >= 5 && k < n;
          return (
            <g key={`cube-${k}`}>
              <IsoCube x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={active === k} dim={dim} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              {note ? <Pill className="dts-hop" x={p.x} y={noteY} en={note.en} bn={note.bn} tone={k >= n ? "paper" : "green"} /> : null}
              {batchOn ? <Pill className="dts-hop" x={p.x} y={noteY - 28} en={`${batchLimit.en} ${batchMb.en}`} bn={`${batchLimit.bn} ${batchMb.bn}`} /> : null}
            </g>
          );
        })}

        <IsoCube x={VALID.x} y={VALID.y} w={VALID.w} tone={VALID.tone} icon={VALID.icon} active={active === 3} dim={!validating} lines={VALID.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        {validTop ? <Pill className="dts-hop" x={VALID.x} y={VALID.y - VALID.w * 1.155 - 18} en={validTop.en} bn={validTop.bn} tone={step >= 7 ? "green" : "paper"} /> : null}
        {validSecond ? <Pill className="dts-hop" x={VALID.x} y={VALID.y - VALID.w * 1.155 - 46} en={validSecond.en} bn={validSecond.bn} tone={bad > 0 ? "paper" : "green"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label>
          <T en="Sources asked" bn="কতগুলো সোর্স" />: <strong>{n}</strong>{" "}
          <input
            type="range"
            min={MIN_SOURCES}
            max={MAX_SOURCES}
            step={1}
            value={n}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampSources(Number(e.target.value));
              setSources(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
