"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BM25_LIST, CANDIDATES, K, KEEP, TARGET, TEST_SET, VECTOR_LIST, VERSION, fusedRank, funnelLevel } from "@/lib/visuals/ai-retrieval-engineering";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const INK = "#1d1b18";
const EDGE = "#46413b";
const RUST = "#d0683a";

const VEC_X = 110;
const VEC_Y0 = 70;
const BM_Y0 = 315;
const ROW = 22;
const RRF = { x: 320, y: 250, w: 52 };
const RERANK = { x: 500, y: 250, w: 52 };
const FUNNEL_X = 700;

/** One row of a result list: the rank on the left, the document on the right. */
function Row({ x, y, rank, id, dim }: { x: number; y: number; rank: string; id: string; dim: boolean }) {
  const hit = id === TARGET;
  return (
    <g opacity={dim ? 0.4 : 1}>
      <rect x={x - 54} y={y - 10} width={108} height={20} rx={6} fill={hit ? "#f6d2bd" : "#fffaf2"} stroke={hit ? RUST : EDGE} strokeWidth={hit ? 2.5 : 1.5} />
      <text x={x - 46} y={y + 4} fontSize={11} fontWeight={700} fill={INK}>
        <SvgT en={rank} bn={rank} />
      </text>
      <text x={x + 48} y={y + 4} textAnchor="end" fontSize={12} fontWeight={hit ? 800 : 500} fill={INK}>
        <SvgT en={id} bn={id} />
      </text>
    </g>
  );
}

function mid(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];
}

type Tier = { y: number; h: number; top: number; bottom: number };
const TIERS: readonly Tier[] = [
  { y: 120, h: 52, top: 72, bottom: 58 },
  { y: 180, h: 52, top: 58, bottom: 40 },
  { y: 240, h: 42, top: 40, bottom: 40 },
];

/** Two ranked lists are fused with RRF, reranked, filtered and (last step) there is no test set. */
export function AiRetrievalEngineeringStage({ step, reduced, onLive }: StageProps) {
  const [bm25, setBm25] = useState(true);
  const rank = fusedRank(bm25);
  const level = funnelLevel(step);
  const vecRank = VECTOR_LIST.find((r) => r.id === TARGET)?.rank ?? 0;
  const bmRank = BM25_LIST.find((r) => r.id === TARGET)?.rank ?? 0;
  const label = useBn("Two result lists fused by RRF, reranked and filtered", "RRF দিয়ে জোড়া দুটো ফলাফলের তালিকা, রির‍্যাঙ্ক ও ফিল্টার করা");
  const group = useBn("Search lists", "সার্চ তালিকা");
  const vectorOnly = useBn("Vector only", "শুধু ভেক্টর");
  const hybrid = useBn("Vector + BM25", "ভেক্টর + BM25");

  const bmShown = step >= 1;
  const bmDim = !bmShown || (step >= 2 && !bm25);
  const fusing = step >= 2;
  const vecLink: readonly [number, number] = [172, 202];
  const bmLink: readonly [number, number] = [172, 315];
  const rrfIn1: readonly [number, number] = [260, 232];
  const rrfIn2: readonly [number, number] = [260, 266];
  const rrfOut: readonly [number, number] = [380, 250];
  const rerankIn: readonly [number, number] = [440, 250];
  const rerankOut: readonly [number, number] = [560, 240];
  const funnelIn: readonly [number, number] = [642, 206];
  const vecMid = mid(vecLink, rrfIn1);
  const bmMid = mid(bmLink, rrfIn2);
  const state = (on: number): "idle" | "request" | "response" => (step < on ? "idle" : step === on ? "request" : "response");
  const dot = (path: string, show: boolean) => (!reduced && show ? <Traveller path={path} colour={RUST} /> : null);
  const cells = Array.from({ length: KEEP }, (_, i) => 332 + i * 30);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={VEC_X} y={200} w={80} active={step === 0} />
        <Tile x={VEC_X} y={412} w={80} active={step === 1} />
        <Tile x={RRF.x} y={RRF.y + RRF.w * 0.75} w={RRF.w * 1.55} active={step === 2} />
        <Tile x={RERANK.x} y={RERANK.y + RERANK.w * 0.75} w={RERANK.w * 1.55} active={step === 4} />
        <Tile x={FUNNEL_X} y={300} w={80} active={step === 3 || step === 5} />

        <Link id="rr-link-vec" from={vecLink} to={rrfIn1} state={fusing ? "request" : "idle"} />
        <Link id="rr-link-bm" from={bmLink} to={rrfIn2} state={fusing && bm25 ? "request" : fusing ? "skipped" : "idle"} />
        <Link id="rr-link-rerank" from={rrfOut} to={rerankIn} state={state(3)} />
        <Link id="rr-link-funnel" from={rerankOut} to={funnelIn} state={state(4)} />
        {dot(linkPath(vecLink, rrfIn1), step === 2)}
        {dot(linkPath(bmLink, rrfIn2), step === 2 && bm25)}
        {dot(linkPath(rrfOut, rerankIn), step === 3)}
        {dot(linkPath(rerankOut, funnelIn), step === 4)}
        {fusing ? <Pill className="dts-hop" x={vecMid[0]} y={vecMid[1]} en={`1/${K + vecRank}`} bn={`1/${K + vecRank}`} /> : null}
        {fusing && bm25 ? <Pill className="dts-hop" x={bmMid[0]} y={bmMid[1]} en={`1/${K + bmRank}`} bn={`1/${K + bmRank}`} /> : null}

        <Pill x={VEC_X} y={40} en="Vector search" bn="ভেক্টর সার্চ" tone="green" />
        {VECTOR_LIST.map((r, i) => {
          const y = VEC_Y0 + (i < 5 ? i : i + 1) * ROW;
          return (
            <g key={r.id}>
              {i === 5 ? (
                <text x={VEC_X} y={VEC_Y0 + 5 * ROW + 4} textAnchor="middle" fontSize={12} fill={EDGE}>
                  <SvgT en="6 – 8" bn="6 – 8" />
                </text>
              ) : null}
              <Row x={VEC_X} y={y} rank={`${r.rank}`} id={r.id} dim={false} />
            </g>
          );
        })}
        {step <= 1 ? (
          <g>
            <line x1={46} y1={VEC_Y0 + 4 * ROW + 11} x2={172} y2={VEC_Y0 + 4 * ROW + 11} stroke={RUST} strokeWidth={2} strokeDasharray="5 4" />
            <text x={176} y={VEC_Y0 + 4 * ROW + 15} fontSize={11} fontWeight={700} fill={RUST}>
              <SvgT en="top 5" bn="সেরা 5" />
            </text>
          </g>
        ) : null}
        {step === 0 ? <Pill className="dts-hop" x={VEC_X} y={238} en={`rank ${vecRank} · missed`} bn={`র‍্যাঙ্ক ${vecRank} · মিস`} /> : <Pill className="dts-hop" x={VEC_X} y={238} en={`rank ${vecRank}`} bn={`র‍্যাঙ্ক ${vecRank}`} />}

        <g opacity={bmShown ? 1 : 0.18}>
          <Pill x={VEC_X} y={285} en="BM25 · keyword" bn="BM25 · কিওয়ার্ড" tone="green" />
          {BM25_LIST.map((r, i) => (
            <Row key={r.id} x={VEC_X} y={BM_Y0 + i * ROW} rank={`${r.rank}`} id={r.id} dim={bmDim && bmShown} />
          ))}
        </g>
        {bmShown ? <Pill className="dts-hop" x={VEC_X} y={435} en={`rank ${bmRank} · exact match`} bn={`র‍্যাঙ্ক ${bmRank} · হুবহু মিল`} tone="green" /> : null}

        <IsoCube x={RRF.x} y={RRF.y} w={RRF.w} tone="yellow" icon="change" active={step === 2} dim={!fusing} lines={[<SvgT key="r" en="RRF" bn="RRF" />]} />
        {fusing ? <Pill className="dts-hop" x={RRF.x} y={168} en={`k = ${K}`} bn={`k = ${K}`} /> : null}
        {fusing ? <Pill className="dts-hop" x={RRF.x} y={335} en={`${TARGET} · rank ${rank}`} bn={`${TARGET} · র‍্যাঙ্ক ${rank}`} tone={bm25 ? "green" : "paper"} /> : null}

        <IsoCube x={RERANK.x} y={RERANK.y} w={RERANK.w} tone="violet" icon="level" active={step === 4} dim={step < 3} lines={[<SvgT key="r" en="Reranker" bn="রির‍্যাঙ্কার" />]} />
        {step >= 4 ? <Pill className="dts-hop" x={RERANK.x} y={335} en={`keep top ${KEEP}`} bn={`সেরা ${KEEP} রাখুন`} /> : null}

        {TIERS.map((t, i) => {
          const lit = level > i;
          const points = i < 2
            ? `${FUNNEL_X - t.top},${t.y} ${FUNNEL_X + t.top},${t.y} ${FUNNEL_X + t.bottom},${t.y + t.h} ${FUNNEL_X - t.bottom},${t.y + t.h}`
            : `${FUNNEL_X - t.top},${t.y} ${FUNNEL_X + t.top},${t.y} ${FUNNEL_X + t.top},${t.y + t.h} ${FUNNEL_X - t.top},${t.y + t.h}`;
          const words = [
            { en: `${CANDIDATES} chunks`, bn: `${CANDIDATES} চাংক` },
            { en: `top ${KEEP}`, bn: `সেরা ${KEEP}` },
            { en: `version ${VERSION}`, bn: `ভার্সন ${VERSION}` },
          ][i];
          return (
            <g key={i} opacity={lit ? 1 : 0.35}>
              <polygon points={points} transform="translate(2.5 4)" fill={INK} opacity={0.18} />
              <polygon points={points} fill={lit ? (i === 2 ? "#cfe3b2" : "#f6e3a8") : "#efe4d2"} stroke={lit && i === level - 1 ? INK : EDGE} strokeWidth={lit && i === level - 1 ? 3 : 2} strokeDasharray={lit ? undefined : "5 4"} strokeLinejoin="round" />
              {lit ? (
                <text x={FUNNEL_X} y={t.y + t.h / 2 + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill={INK}>
                  <SvgT en={words.en} bn={words.bn} />
                </text>
              ) : null}
            </g>
          );
        })}
        {step === 5 ? <Pill className="dts-hop" x={FUNNEL_X} y={340} en="filter on metadata" bn="মেটাডেটা ফিল্টার" tone="green" /> : null}

        {step >= 6 ? (
          <g>
            <Pill className="dts-hop" x={480} y={396} en={`golden set · ${TEST_SET} questions`} bn={`গোল্ডেন সেট · ${TEST_SET} প্রশ্ন`} />
            {cells.map((cx) => (
              <g key={cx}>
                <rect x={cx} y={418} width={26} height={26} rx={5} fill="#fffaf2" stroke={EDGE} strokeWidth={1.8} strokeDasharray="4 3" />
                <text x={cx + 13} y={436} textAnchor="middle" fontSize={15} fontWeight={800} fill={RUST}>
                  <SvgT en="?" bn="?" />
                </text>
              </g>
            ))}
            <Pill className="dts-hop" x={480} y={478} en="tuned by feel: no test set" bn="আন্দাজে টিউন: টেস্ট সেট নেই" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!bm25} aria-label={vectorOnly} onClick={() => { setBm25(false); onLive(false); }}>
          <T en="Vector only" bn="শুধু ভেক্টর" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={bm25} aria-label={hybrid} onClick={() => { setBm25(true); onLive(true); }}>
          <T en="Vector + BM25" bn="ভেক্টর + BM25" />
        </button>
      </div>
    </div>
  );
}
