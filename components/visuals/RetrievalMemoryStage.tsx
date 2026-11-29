"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_K, KEY_RANK, MAX_K, MIN_K, STORE_SIZE, answerShown, clampK, contextShown, isEdge, keyStatus, resultsShown } from "@/lib/visuals/retrieval-memory";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 385 };
const RETRIEVER = { x: 290, y: 290, w: 50 };
const STORE = { x: 430, y: 150, w: 50 };
const MODEL = { x: 680, y: 270, w: 48 };

const L1: readonly [readonly [number, number], readonly [number, number]] = [[160, 350], [246, 312]];
const L2: readonly [readonly [number, number], readonly [number, number]] = [[330, 244], [392, 200]];
const L3: readonly [readonly [number, number], readonly [number, number]] = [[290, 354], [322, 408]];
const L4: readonly [readonly [number, number], readonly [number, number]] = [[700, 408], [684, 334]];

const DOC = { x0: 540, pitch: 54, rows: [80, 118], w: 46, h: 28 };
const SLOT = { x0: 372, pitch: 46, w: 42, y: 430, h: 38 };
const QSLOT_X = 328;

function docCentre(rank: number): readonly [number, number] {
  const i = rank - 1;
  return [DOC.x0 + (i % 4) * DOC.pitch, DOC.rows[Math.floor(i / 4)] ?? DOC.rows[0]];
}

/** The note beside the model: what the answer does with the key document. */
function answerNote(step: number, k: number): { en: string; bn: string; good: boolean } | null {
  if (!answerShown(step)) return null;
  if (status === "used") {
    return step >= 5 ? { en: "uses new text", bn: "নতুন লেখা ব্যবহার", good: true } : { en: `cites doc ${KEY_RANK}`, bn: `ডক ${KEY_RANK}-এর উল্লেখ`, good: true };
  }
  if (status === "risky") return { en: `may miss doc ${KEY_RANK}`, bn: `ডক ${KEY_RANK} বাদ পড়তে পারে`, good: false };
  return { en: `doc ${KEY_RANK} not found`, bn: `ডক ${KEY_RANK} পাওয়া যায়নি`, good: false };
}

/** A question, a search of a store of 8 documents, top k results in the context, and a model. */
export function RetrievalMemoryStage({ step, reduced, onLive }: StageProps) {
  const [k, setK] = useState(DEFAULT_K);
  const shown = resultsShown(step);
  const inContext = contextShown(step);
  const answering = answerShown(step);
  const note = answerNote(step, k);
  const keyLabelEn = step >= 5 ? "key doc · edited" : "key doc";
  const keyLabelBn = step >= 5 ? "মূল ডক · সম্পাদিত" : "মূল ডক";
  const label = useBn("A question goes to a retriever and a store, the top results fill the context, and the model answers", "একটা প্রশ্ন রিট্রিভার আর স্টোরে যায়, শীর্ষ রেজাল্ট কনটেক্সট ভরে, আর মডেল উত্তর দেয়");
  const groupLabel = useBn("Number of top results", "শীর্ষ রেজাল্টের সংখ্যা");
  const sliderLabel = useBn("Top k results", "শীর্ষ k রেজাল্ট");
  const valueText = useBn(`${k} of ${STORE_SIZE} results`, `${STORE_SIZE}টার মধ্যে ${k}টা রেজাল্ট`);
  const l2State = step === 1 ? "request" : step >= 2 ? "response" : "idle";
  const showDotL1 = !reduced && step === 0;
  const showDotL2 = !reduced && (step === 1 || step === 2);
  const showDotL3 = !reduced && step === 3;
  const showDotL4 = !reduced && step >= 4;
  const slots = Array.from({ length: k }, (_, i) => i + 1);
  const docs = Array.from({ length: STORE_SIZE }, (_, i) => i + 1);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 30} w={96} active={step === 0} />
        <Tile x={RETRIEVER.x} y={RETRIEVER.y + 40} w={80} active={step === 1 || step === 2} />
        <Tile x={STORE.x} y={STORE.y + 40} w={80} active={step === 1 || step === 2} />
        <Tile x={621} y={110} w={120} active={step === 5} />
        <Tile x={MODEL.x} y={MODEL.y + 40} w={76} active={step >= 4} />
        <Tile x={530} y={432} w={240} active={step === 3} />

        <Link id="rm-link-ask" from={L1[0]} to={L1[1]} state={step >= 0 ? "request" : "idle"} />
        {showDotL1 ? <Traveller path={linkPath(L1[0], L1[1])} /> : null}
        <Link id="rm-link-search" from={L2[0]} to={L2[1]} state={l2State} />
        {showDotL2 ? <Traveller path={linkPath(L2[0], L2[1])} reverse={step === 2} colour={step === 2 ? "#4f9a58" : "#d0683a"} /> : null}
        <Link id="rm-link-context" from={L3[0]} to={L3[1]} state={inContext ? "request" : "idle"} />
        {showDotL3 ? <Traveller path={linkPath(L3[0], L3[1])} /> : null}
        <Link id="rm-link-model" from={L4[0]} to={L4[1]} state={answering ? "request" : "idle"} />
        {showDotL4 ? <Traveller path={linkPath(L4[0], L4[1])} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={466} en="user" bn="ব্যবহারকারী" tone="green" />
        <Pill className="dts-hop" x={110} y={280} en="export as CSV?" bn="CSV export কীভাবে?" />

        <IsoCube x={RETRIEVER.x} y={RETRIEVER.y} w={RETRIEVER.w} tone="violet" icon="server" active={step === 1 || step === 2} dim={step < 1} lines={[<SvgT key="r" en="Retriever" bn="রিট্রিভার" />]} />
        <IsoCube x={STORE.x} y={STORE.y} w={STORE.w} tone="blue" icon="db" active={step === 1 || step === 2} dim={step < 1} lines={[<SvgT key="s" en="Store" bn="স্টোর" />]} />
        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="yellow" icon="steps" active={step >= 4} dim={!answering} lines={[<SvgT key="m" en="Model" bn="মডেল" />]} />

        {docs.map((rank) => {
          const [cx, cy] = docCentre(rank);
          const isKey = rank === KEY_RANK;
          const kept = shown && rank <= k;
          const scanning = step === 1;
          const fill = isKey ? "#f6d3bd" : kept ? "#cfe3b2" : scanning ? "#fff1c4" : "#fffaf2";
          const stroke = isKey ? "#d0683a" : kept ? "#4f9a58" : "#46413b";
          return (
            <g key={rank} opacity={shown && !kept && !isKey ? 0.45 : 1}>
              <rect x={cx - DOC.w / 2 + 1.5} y={cy - DOC.h / 2 + 2.5} width={DOC.w} height={DOC.h} rx={5} fill="#1d1b18" opacity={0.22} />
              <rect x={cx - DOC.w / 2} y={cy - DOC.h / 2} width={DOC.w} height={DOC.h} rx={5} fill={fill} stroke={stroke} strokeWidth={isKey ? 3 : 1.8} strokeDasharray={isKey && shown && !kept ? "4 3" : undefined} />
              {shown ? (
                <text x={cx} y={cy + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill="#1d1b18">
                  {rank}
                </text>
              ) : (
                <path d={`M${cx - 12} ${cy - 5}H${cx + 12}M${cx - 12} ${cy + 1}H${cx + 12}M${cx - 12} ${cy + 7}H${cx + 4}`} stroke="#46413b" strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
              )}
            </g>
          );
        })}
        {step >= 1 ? <Pill className="dts-hop" x={docCentre(KEY_RANK)[0]} y={46} en={keyLabelEn} bn={keyLabelBn} tone={step >= 5 ? "green" : "paper"} /> : null}

        <Pill x={400} y={385} en="context" bn="কনটেক্সট" />
        <g>
          <rect x={QSLOT_X - 28 + 1.5} y={SLOT.y - SLOT.h / 2 + 2.5} width={56} height={SLOT.h} rx={6} fill="#1d1b18" opacity={0.22} />
          <rect x={QSLOT_X - 28} y={SLOT.y - SLOT.h / 2} width={56} height={SLOT.h} rx={6} fill="#fff1c4" stroke="#46413b" strokeWidth={2} />
          <text x={QSLOT_X} y={SLOT.y + 6} textAnchor="middle" fontSize={18} fontWeight={800} fill="#1d1b18">
            ?
          </text>
        </g>
        {slots.map((p) => {
          const cx = SLOT.x0 + (p - 1) * SLOT.pitch + SLOT.w / 2;
          const isKey = p === KEY_RANK;
          const edge = isEdge(p, k);
          const weak = inContext && answering && !edge;
          const fill = !inContext ? "none" : isKey ? "#f6d3bd" : edge ? "#cfe3b2" : weak ? "#f3d5cf" : "#fffaf2";
          const stroke = !inContext ? "#c6bbac" : isKey ? "#d0683a" : edge ? "#4f9a58" : "#46413b";
          return (
            <g key={p}>
              {inContext ? <rect x={cx - SLOT.w / 2 + 1.5} y={SLOT.y - SLOT.h / 2 + 2.5} width={SLOT.w} height={SLOT.h} rx={6} fill="#1d1b18" opacity={0.22} /> : null}
              <rect x={cx - SLOT.w / 2} y={SLOT.y - SLOT.h / 2} width={SLOT.w} height={SLOT.h} rx={6} fill={fill} stroke={stroke} strokeWidth={isKey && inContext ? 3 : 2} strokeDasharray={inContext ? undefined : "5 5"} />
              {inContext ? (
                <text x={cx} y={SLOT.y + 6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#1d1b18">
                  {p}
                </text>
              ) : null}
            </g>
          );
        })}
        {step >= 6 && k >= 3 ? <Pill className="dts-hop" x={600} y={385} en="weak middle" bn="দুর্বল মাঝখান" /> : null}

        {note ? <Pill className="dts-hop" x={MODEL.x} y={185} en={note.en} bn={note.bn} tone={note.good ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label htmlFor="retrieval-memory-k" style={{ fontWeight: 700, fontSize: 13 }}>
          <T en="Top k results" bn="শীর্ষ k রেজাল্ট" />: <strong>{k}</strong>
        </label>
        <input
          id="retrieval-memory-k"
          type="range"
          min={MIN_K}
          max={MAX_K}
          step={1}
          value={k}
          aria-label={sliderLabel}
          aria-valuetext={valueText}
          onChange={(e) => {
            const next = clampK(Number(e.target.value));
            setK(next);
            onLive(next);
          }}
          style={{ accentColor: "#d0683a", flex: "1 1 160px", minWidth: 120 }}
        />
      </div>
    </div>
  );
}
