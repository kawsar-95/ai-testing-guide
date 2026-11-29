"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  checkedCount,
  COMPARE_A,
  COMPARE_B,
  COMPARE_DIFF,
  countWords,
  firstDuplicate,
  ITEMS,
  LETTER,
  LETTER_LENGTH,
  LETTER_UNITS,
  lowerAt,
  outOfOrder,
  rowsAt,
  sceneOf,
  VISIBLE_LETTERS,
  WORDS,
  type Scene,
  type SortMode,
} from "@/lib/visuals/problem-solving-patterns";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Tx = { en: string; bn: string };
const tx = (en: string, bn: string = en): Tx => ({ en, bn });

type Cube = { x: number; w: number; tone: Tone; icon?: IconName; lines: readonly Tx[]; dim?: boolean; active?: boolean; above?: Tx; aboveGreen?: boolean };
type Tok = { text: string; state: "plain" | "ok" | "bad" | "hot" | "dim" };
type Row = { cx: number; y: number; w: number; gap: number; items: readonly Tok[] };
type Note = { x: number; y: number; t: Tx; green?: boolean };
type LinkSpec = { from: number; to: number; state: "idle" | "request" | "response" | "skipped"; pill?: Tx; dot: boolean };
type Layout = { cubes: readonly [Cube, Cube, Cube]; links: readonly [LinkSpec, LinkSpec]; rows: readonly Row[]; notes: readonly Note[] };

const Y = 190;
const TOKEN_FILL: Record<Tok["state"], string> = { plain: "#fffaf2", ok: "#eaf4d8", bad: "#f6d5c4", hot: "#e8a47f", dim: "#fffaf2" };

/** Out-of-order neighbours are marked "bad", the rest "ok". */
function numberTokens(row: readonly number[]): Tok[] {
  return row.map((n, i) => {
    const bad = (i + 1 < row.length && n > (row[i + 1] ?? 0)) || (i > 0 && (row[i - 1] ?? 0) > n);
    return { text: `${n}`, state: bad ? "bad" : "ok" };
  });
}

function outNote(x: number, row: readonly number[]): Note {
  const n = outOfOrder(row);
  return { x, y: 378, t: tx(`out of order · ${n}`, `ক্রমহীন জোড়া · ${n}`), green: n === 0 };
}

function layoutFor(step: number, mode: SortMode): Layout {
  const scene: Scene = sceneOf(step);
  const modeText = mode === "numeric" ? tx("a - b") : tx("as text", "টেক্সট হিসেবে");

  if (scene === "numbers") {
    const { array, copy } = rowsAt(step, mode);
    const sorter = step >= 1;
    const rows: Row[] = [{ cx: 140, y: 335, w: 48, gap: 6, items: numberTokens(array) }];
    const notes: Note[] = [outNote(140, array)];
    if (copy) {
      rows.push({ cx: 660, y: 335, w: 48, gap: 6, items: numberTokens(copy) });
      notes.push(outNote(660, copy));
    }
    if (step === 0) notes.push({ x: 400, y: 335, t: tx("4 numbers", "4টা সংখ্যা") });
    if (step === 1) {
      notes.push({ x: 400, y: 335, t: mode === "numeric" ? tx("with a - b", "a - b দিয়ে") : tx("compares as text", "টেক্সট হিসেবে তুলনা") });
      notes.push({ x: 400, y: 372, t: mode === "numeric" ? tx("1 < 9 < 10 < 100") : tx("“1” < “10” < “100” < “9”") });
    }
    if (step === 2) {
      notes.push({ x: 400, y: 335, t: tx(`${COMPARE_A} - ${COMPARE_B} = ${COMPARE_DIFF}`) });
      notes.push({ x: 400, y: 372, t: tx(`${COMPARE_B} goes first`, `${COMPARE_B} আগে যায়`), green: true });
      if (mode === "text") notes.push({ x: 400, y: 409, t: tx("now try a - b", "এবার a - b চাপুন") });
    }
    if (step === 3) notes.push({ x: 400, y: 335, t: tx("original kept", "আসল থাকে"), green: true });
    return {
      cubes: [
        { x: 140, w: 54, tone: "yellow", icon: "level", lines: [tx("array", "অ্যারে"), tx("4 numbers", "4টা সংখ্যা")], active: step === 0 || step === 3, above: step === 1 || step === 2 ? tx("changed in place", "নিজেই বদলাল") : step === 3 ? tx("unchanged", "অক্ষত") : undefined, aboveGreen: step === 3 },
        { x: 400, w: 58, tone: "blue", icon: "change", lines: [tx(step === 3 ? "toSorted()" : "sort()"), modeText], dim: !sorter, active: sorter },
        { x: 660, w: 54, tone: "green", icon: "tick", lines: [step === 3 ? tx("new array", "নতুন array") : tx("result", "ফল")], dim: step !== 3, active: step === 3, above: step === 3 ? tx("a copy", "কপি") : step >= 1 ? tx("returns same array", "একই array ফেরত") : undefined, aboveGreen: step === 3 },
      ],
      links: [
        { from: 0, to: 1, state: sorter ? "request" : "idle", dot: sorter, pill: step === 3 ? tx("reads", "পড়ে") : sorter ? tx("in place", "নিজেই") : undefined },
        { from: 1, to: 2, state: step === 3 ? "response" : "skipped", dot: step === 3, pill: step === 3 ? tx("returns copy", "কপি ফেরত") : undefined },
      ],
      rows,
      notes,
    };
  }

  if (scene === "words") {
    const lower = lowerAt(step);
    const entries = countWords(lower);
    const rows: Row[] = [{ cx: 170, y: 335, w: 54, gap: 4, items: WORDS.map((w) => ({ text: w, state: !lower && w.toLowerCase() === "test" ? "bad" : "plain" })) }];
    if (lower) rows.push({ cx: 400, y: 380, w: 54, gap: 4, items: WORDS.map((w) => ({ text: w.toLowerCase(), state: "ok" as const })) });
    const notes: Note[] = entries.map(([k, n], i) => ({ x: 660, y: 305 + i * 32, t: tx(`${k}: ${n}`), green: n > 1 }));
    return {
      cubes: [
        { x: 170, w: 54, tone: "yellow", icon: "steps", lines: [tx("text", "টেক্সট"), tx(`${WORDS.length} words`, `${WORDS.length}টা শব্দ`)], active: !lower },
        { x: 400, w: 60, tone: "blue", icon: "change", lines: [tx("toLowerCase()"), lower ? tx("Test → test") : tx("not applied", "প্রয়োগ হয়নি")], dim: !lower, active: lower },
        { x: 660, w: 54, tone: "green", icon: "db", lines: [tx("Map", "ম্যাপ"), tx(`size ${entries.length}`, `সাইজ ${entries.length}`)], active: true, above: lower ? tx("one key: test", "একটাই key: test") : tx("Test, test, TEST differ", "Test, test, TEST আলাদা"), aboveGreen: lower },
      ],
      links: [
        { from: 0, to: 1, state: lower ? "request" : "skipped", dot: lower, pill: lower ? tx("lowercase", "ছোট হাতের") : undefined },
        { from: 1, to: 2, state: "request", dot: true, pill: tx("count", "গোনা") },
      ],
      rows,
      notes,
    };
  }

  if (scene === "set") {
    const dup = firstDuplicate();
    const at = dup?.index ?? -1;
    const rows: Row[] = [{ cx: 150, y: 335, w: 38, gap: 4, items: ITEMS.map((n, i) => ({ text: `${n}`, state: i === at ? "hot" : i < at ? "ok" : "dim" })) }];
    const seen = (dup?.seen ?? []).join(", ");
    return {
      cubes: [
        { x: 150, w: 54, tone: "yellow", icon: "steps", lines: [tx("items", "আইটেম"), tx(`${ITEMS.length} items`, `${ITEMS.length}টা item`)], active: true },
        { x: 400, w: 64, tone: "blue", icon: "tick", lines: [tx("firstDuplicate"), tx(`item ${at + 1} of ${ITEMS.length}`, `${ITEMS.length}টার ${at + 1}ম`)], active: true, above: tx(`returns ${dup?.value ?? "null"}`, `ফেরত ${dup?.value ?? "null"}`), aboveGreen: true },
        { x: 660, w: 54, tone: "violet", icon: "db", lines: [tx("Set", "সেট"), tx("seen", "দেখা")], active: true },
      ],
      links: [
        { from: 0, to: 1, state: "request", dot: true, pill: tx("one by one", "একটা একটা করে") },
        { from: 1, to: 2, state: "response", dot: true, pill: tx("already seen", "আগেই দেখা") },
      ],
      rows,
      notes: [
        { x: 150, y: 378, t: tx(`checked · ${checkedCount()} of ${ITEMS.length}`, `দেখা · ${ITEMS.length}টার ${checkedCount()}টা`) },
        { x: 660, y: 335, t: tx(`seen: ${seen}`, `দেখা: ${seen}`) },
      ],
    };
  }

  const shown = LETTER_UNITS.map((u, i) => (i === 1 ? `◌${u}` : u));
  const reversedShown = [...shown].reverse();
  return {
    cubes: [
      { x: 400, w: 54, tone: "yellow", icon: "steps", lines: [tx("text", "টেক্সট")], active: true },
      { x: 140, w: 58, tone: "blue", icon: "level", lines: [tx("length"), tx(`= ${LETTER_LENGTH}`)], active: true, above: tx("counts code units", "code unit গোনে") },
      { x: 660, w: 54, tone: "violet", icon: "change", lines: [tx("split(\"\")"), tx(`${LETTER_UNITS.length} parts`, `${LETTER_UNITS.length}টা অংশ`)], active: true, above: tx("cuts by code unit", "code unit ধরে কাটে") },
    ],
    links: [
      { from: 0, to: 1, state: "request", dot: true, pill: tx("count", "গোনা") },
      { from: 0, to: 2, state: "request", dot: true, pill: tx("cut", "কাটা") },
    ],
    rows: [
      { cx: 400, y: 335, w: 64, gap: 6, items: [{ text: LETTER, state: "ok" }] },
      { cx: 660, y: 335, w: 44, gap: 6, items: shown.map((t) => ({ text: t, state: "plain" as const })) },
      { cx: 660, y: 380, w: 44, gap: 6, items: reversedShown.map((t, i) => ({ text: t, state: i === 0 ? ("bad" as const) : ("plain" as const) })) },
    ],
    notes: [
      { x: 400, y: 378, t: tx(`reader sees ${VISIBLE_LETTERS} letter`, `পাঠক দেখেন ${VISIBLE_LETTERS}টা অক্ষর`), green: true },
      { x: 660, y: 425, t: tx("vowel sign first", "কারচিহ্ন আগে") },
    ],
  };
}

function TokenRow({ row, reduced }: { row: Row; reduced: boolean }) {
  const total = row.items.length * row.w + (row.items.length - 1) * row.gap;
  const x0 = row.cx - total / 2;
  return (
    <g>
      {row.items.map((t, i) => {
        const x = x0 + i * (row.w + row.gap);
        return (
          <g key={i} opacity={t.state === "dim" ? 0.45 : 1}>
            <rect x={x + 1.5} y={row.y - 13 + 2.5} width={row.w} height={26} rx={7} fill="#1d1b18" opacity={0.85} />
            <rect x={x} y={row.y - 13} width={row.w} height={26} rx={7} fill={TOKEN_FILL[t.state]} stroke="#1d1b18" strokeWidth={2} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            <text x={x + row.w / 2} y={row.y + 4.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#1d1b18">
              <SvgT en={t.text} bn={t.text} />
            </text>
          </g>
        );
      })}
    </g>
  );
}

const SCENE_NAME: Record<Scene, Tx> = {
  numbers: tx("Sorting the numbers 10, 9, 1, 100", "10, 9, 1, 100 সংখ্যা সাজানো"),
  words: tx("Counting words in a Map", "Map-এ শব্দ গণনা"),
  set: tx("Finding the first duplicate with a Set", "Set দিয়ে প্রথম duplicate খোঁজা"),
  units: tx("length and split count code units", "length আর split code unit গোনে"),
};

/** One stage for the four problems of the page, with a switch for the compare used by sort(). */
export function ProblemSolvingPatternsStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<SortMode>("text");
  const scene = sceneOf(step);
  const layout = layoutFor(step, mode);
  const label = useBn(SCENE_NAME[scene].en, SCENE_NAME[scene].bn);
  const group = useBn("Compare used by sort()", "sort() যে তুলনা করে");
  const textLabel = useBn("Default sort, compares as text", "ডিফল্ট sort, টেক্সট হিসেবে তুলনা");
  const numLabel = useBn("Compare function a - b", "তুলনা function a - b");

  const anchors = layout.links.map((l) => {
    const f = layout.cubes[l.from] as Cube;
    const t = layout.cubes[l.to] as Cube;
    const right = t.x > f.x;
    const a: readonly [number, number] = [right ? f.x + f.w + 10 : f.x - f.w - 10, Y];
    const b: readonly [number, number] = [right ? t.x - t.w - 10 : t.x + t.w + 10, Y];
    return { a, b };
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {layout.cubes.map((c, i) => (
          <Tile key={i} x={c.x} y={Y + c.w * 0.75} w={c.w * 1.55} active={!!c.active} />
        ))}
        {layout.links.map((l, i) => {
          const { a, b } = anchors[i] as { a: readonly [number, number]; b: readonly [number, number] };
          const path = linkPath(a, b, 0);
          return (
            <g key={i}>
              <Link id={`ps-link-${i}`} from={a} to={b} state={l.state} bend={0} />
              {!reduced && l.dot ? <Traveller path={path} colour={l.state === "response" ? "#4f9a58" : "#d0683a"} /> : null}
              {l.pill ? <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={Y - 22} en={l.pill.en} bn={l.pill.bn} /> : null}
            </g>
          );
        })}
        {layout.cubes.map((c, i) => (
          <g key={i}>
            <IsoCube x={c.x} y={Y} w={c.w} tone={c.tone} icon={c.icon} active={!!c.active} dim={!!c.dim} lines={c.lines.map((l, k) => <SvgT key={k} en={l.en} bn={l.bn} />)} />
            {c.above ? <Pill className="dts-hop" x={c.x} y={Y - c.w * 1.155 - 18} en={c.above.en} bn={c.above.bn} tone={c.aboveGreen ? "green" : "paper"} /> : null}
          </g>
        ))}
        {layout.rows.map((r, i) => (
          <TokenRow key={i} row={r} reduced={reduced} />
        ))}
        {layout.notes.map((n, i) => (
          <Pill key={i} className="dts-hop" x={n.x} y={n.y} en={n.t.en} bn={n.t.bn} tone={n.green ? "green" : "paper"} />
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "text"} aria-label={textLabel} onClick={() => { setMode("text"); onLive("text"); }}>
          <T en="Default: text" bn="ডিফল্ট: টেক্সট" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "numeric"} aria-label={numLabel} onClick={() => { setMode("numeric"); onLive("numeric"); }}>
          <T en="a - b" bn="a - b দিয়ে" />
        </button>
      </div>
    </div>
  );
}
