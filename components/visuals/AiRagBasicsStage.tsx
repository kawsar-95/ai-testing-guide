"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CONTEXT_CHUNK, CONTEXT_TOKENS_MAX, CONTEXT_TOKENS_MIN, HANDBOOK_ORDER, HANDBOOK_PAGES, TARGET, TOP_K, ranking, targetFound, targetRank, type ChunkId } from "@/lib/visuals/ai-rag-basics";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const NAME: Record<ChunkId, { en: string; bn: string }> = {
  home: { en: "home", bn: "বাড়ি" },
  remote: { en: "remote", bn: "রিমোট" },
  leave: { en: "20 days", bn: "20 দিন" },
  hours: { en: "hours", bn: "সময়" },
  travel: { en: "travel", bn: "ভ্রমণ" },
  hybrid: { en: "hybrid", bn: "হাইব্রিড" },
  gear: { en: "gear", bn: "সরঞ্জাম" },
  wfh2: { en: "WFH-2", bn: "WFH-2" },
};

const LAPTOP = { x: 105, y: 400 };
const HANDBOOK = { x: 100, y: 150, w: 50 };
const VECTOR = { x: 400, y: 150, w: 62 };
const MODEL = { x: 690, y: 150, w: 52 };
const BM25 = { x: 400, y: 305, w: 40 };
const CELL_W = 62;
const GAP = 4;
const X0 = 230;
const CELL_Y = 376;

/** The handbook, the vector store, the BM25 index and the model of the RAG basics visual. */
export function AiRagBasicsStage({ step, reduced, onLive }: StageProps) {
  const [bm25, setBm25] = useState(false);
  const searched = step >= 2;
  const noAnswer = step >= 7;
  const order = searched ? ranking(bm25) : HANDBOOK_ORDER;
  const found = targetFound(bm25);
  const rank = targetRank(bm25);
  const showBm25 = step >= 4 || (bm25 && step >= 2);
  const toModel = step >= 6;
  const bracketW = TOP_K * CELL_W + (TOP_K - 1) * GAP;

  const label = useBn(
    `RAG: a ${HANDBOOK_PAGES}-page handbook, a vector store, a model; WFH-2 chunk at rank ${rank}`,
    `RAG: ${HANDBOOK_PAGES} পৃষ্ঠার হ্যান্ডবুক, একটা ভেক্টর স্টোর, একটা মডেল; WFH-2 চাঙ্ক ${rank} নম্বরে`,
  );
  const group = useBn("Keyword search", "কিওয়ার্ড সার্চ (keyword search)");
  const offText = useBn("Vector search only", "শুধু ভেক্টর সার্চ");
  const onText = useBn("Add BM25 keyword search", "BM25 কিওয়ার্ড সার্চ যোগ করুন");

  const hbA = [HANDBOOK.x + HANDBOOK.w + 10, HANDBOOK.y] as const;
  const hbB = [VECTOR.x - VECTOR.w - 10, VECTOR.y] as const;
  const vmA = [VECTOR.x + VECTOR.w + 10, VECTOR.y] as const;
  const vmB = [MODEL.x - MODEL.w - 10, MODEL.y] as const;
  const qA = [LAPTOP.x + 62, LAPTOP.y - 66] as const;
  const qB = [VECTOR.x - 50, VECTOR.y + 55] as const;
  const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  const qMid = mid(qA, qB);
  const hbPath = linkPath(hbA, hbB, 0);
  const vmPath = linkPath(vmA, vmB, 0);
  const qPath = linkPath(qA, qB, 0);

  const modelNote = noAnswer
    ? { en: "I don’t know", bn: "I don’t know" }
    : found
      ? { en: "answer: WFH-2 rule", bn: "উত্তর: WFH-2 নিয়ম" }
      : { en: "no WFH-2 chunk", bn: "WFH-2 চাঙ্ক নেই" };
  const ctxIndex = order.indexOf(CONTEXT_CHUNK);
  const ctxX = X0 + ctxIndex * (CELL_W + GAP) + CELL_W / 2;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={HANDBOOK.x} y={HANDBOOK.y + HANDBOOK.w * 0.75} w={HANDBOOK.w * 1.55} active={step === 0} />
        <Tile x={VECTOR.x} y={VECTOR.y + VECTOR.w * 0.75} w={VECTOR.w * 1.55} active={step >= 2 && step <= 4} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={toModel} />
        {showBm25 ? <Tile x={BM25.x} y={BM25.y + BM25.w * 0.75} w={BM25.w * 1.55} active={bm25} /> : null}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 1 || noAnswer} />

        <Link id="rag-link-index" from={hbA} to={hbB} state={step === 0 ? "request" : "idle"} bend={0} />
        <Link id="rag-link-question" from={qA} to={qB} state={step >= 1 ? "request" : "idle"} bend={0} />
        <Link id="rag-link-prompt" from={vmA} to={vmB} state={toModel ? "response" : "idle"} bend={0} />
        {!reduced && step === 0 ? <Traveller path={hbPath} colour="#d0683a" /> : null}
        {!reduced && (step === 1 || step === 2) ? <Traveller path={qPath} colour="#d0683a" /> : null}
        {!reduced && toModel ? <Traveller path={vmPath} colour="#4f9a58" /> : null}
        {step === 0 ? <Pill className="dts-hop" x={mid(hbA, hbB)[0]} y={mid(hbA, hbB)[1]} en="chunks" bn="চাঙ্ক" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={qMid[0]} y={qMid[1]} en="question" bn="প্রশ্ন" /> : null}
        {toModel ? <Pill className="dts-hop" x={mid(vmA, vmB)[0]} y={mid(vmA, vmB)[1]} en={`top ${TOP_K}`} bn={`প্রথম ${TOP_K}`} tone="green" /> : null}
        {showBm25 ? <Link id="rag-link-bm25" from={[BM25.x, BM25.y - BM25.w * 1.155 - 6]} to={[VECTOR.x, VECTOR.y + VECTOR.w * 1.155 + 6]} state={bm25 ? "request" : "skipped"} bend={0} /> : null}

        <IsoCube x={HANDBOOK.x} y={HANDBOOK.y} w={HANDBOOK.w} tone="blue" icon="steps" active={step === 0} lines={[<SvgT key="a" en="Handbook" bn="হ্যান্ডবুক" />]} />
        <Pill className="dts-hop" x={HANDBOOK.x} y={HANDBOOK.y + HANDBOOK.w * 1.155 + 24} en={`${HANDBOOK_PAGES} pages`} bn={`${HANDBOOK_PAGES} পৃষ্ঠা`} />

        <IsoCube x={VECTOR.x} y={VECTOR.y} w={VECTOR.w} tone="yellow" icon="db" active={step >= 2 && step <= 4} dim={step < 1} lines={[<SvgT key="a" en="Vector" bn="ভেক্টর" />, <SvgT key="b" en="database" bn="ডেটাবেস" />]} />
        {step === 0 ? <Pill className="dts-hop" x={VECTOR.x} y={VECTOR.y - VECTOR.w * 1.155 - 18} en="embeddings" bn="এমবেডিং" /> : null}
        {step >= 2 && step <= 4 ? (
          <Pill className="dts-hop" x={VECTOR.x} y={VECTOR.y - VECTOR.w * 1.155 - 18} en={`WFH-2 · rank ${rank}`} bn={`WFH-2 · র‍্যাঙ্ক ${rank}`} tone={found ? "green" : "paper"} />
        ) : null}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="server" active={toModel} dim={!toModel} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        {toModel ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 24} en={modelNote.en} bn={modelNote.bn} tone={noAnswer || found ? "green" : "paper"} /> : null}

        {showBm25 ? (
          <>
            <IsoCube x={BM25.x} y={BM25.y} w={BM25.w} tone="green" icon="tick" dim={!bm25} lines={[<SvgT key="a" en="BM25" bn="BM25" />]} />
            <Pill className="dts-hop" x={BM25.x + 128} y={BM25.y + 4} en={bm25 ? "WFH-2 · exact word" : "off"} bn={bm25 ? "WFH-2 · হুবহু শব্দ" : "বন্ধ"} tone={bm25 ? "green" : "paper"} />
          </>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 1 || noAnswer} />
        {step >= 1 ? (
          <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 84} en={noAnswer ? "pet policy?" : "WFH-2 rule?"} bn={noAnswer ? "পোষা প্রাণী নীতি?" : "WFH-2 নিয়ম?"} />
        ) : null}
        <Pill x={LAPTOP.x} y={LAPTOP.y + 82} en="employee" bn="কর্মী" tone="green" />

        {/* The chunks, one cell each. Before the search they sit in handbook order; after it, in rank order. */}
        {order.map((id, i) => {
          const x = X0 + i * (CELL_W + GAP);
          const kept = searched && i < TOP_K;
          const isTarget = id === TARGET && searched && !noAnswer;
          const isCtx = id === CONTEXT_CHUNK && step === 5;
          const fill = kept ? "#cfe3b2" : "#fffaf2";
          return (
            <g key={id} style={{ transform: `translate(${x}px, 0)`, transition: reduced ? undefined : "transform 400ms ease" }}>
              <rect x={0} y={CELL_Y} width={CELL_W} height={44} rx={6} fill={isCtx ? "#fff1c4" : fill} stroke={isTarget ? "#d0683a" : "#46413b"} strokeWidth={isTarget ? 3 : 1.5} strokeDasharray={searched && !kept ? "4 3" : undefined} opacity={searched && !kept && !isTarget ? 0.6 : 1} />
              {searched ? (
                <text x={CELL_W / 2} y={CELL_Y + 17} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
                  {i + 1}
                </text>
              ) : null}
              <text x={CELL_W / 2} y={CELL_Y + (searched ? 35 : 27)} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
                <SvgT en={NAME[id].en} bn={NAME[id].bn} />
              </text>
            </g>
          );
        })}
        {searched ? (
          <>
            <path d={`M${X0} 430V436H${X0 + bracketW}V430`} fill="none" stroke="#4f9a58" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <Pill className="dts-hop" x={X0 + bracketW / 2} y={458} en={`top ${TOP_K} go to the prompt`} bn={`প্রথম ${TOP_K}টা প্রম্পটে`} tone="green" />
          </>
        ) : (
          <Pill className="dts-hop" x={X0 + (8 * CELL_W + 7 * GAP) / 2} y={444} en="chunks of the handbook" bn="হ্যান্ডবুকের চাঙ্ক" />
        )}
        {step === 5 ? <Pill className="dts-hop" x={Math.min(ctxX, 640)} y={358} en={`+${CONTEXT_TOKENS_MIN}-${CONTEXT_TOKENS_MAX} tokens context`} bn={`+${CONTEXT_TOKENS_MIN}-${CONTEXT_TOKENS_MAX} টোকেন প্রসঙ্গ`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!bm25} aria-label={offText} onClick={() => { setBm25(false); onLive(false); }}>
          <T en="Vector search only" bn="শুধু ভেক্টর সার্চ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={bm25} aria-label={onText} onClick={() => { setBm25(true); onLive(true); }}>
          <T en="Add BM25" bn="BM25 যোগ করুন" />
        </button>
      </div>
    </div>
  );
}
