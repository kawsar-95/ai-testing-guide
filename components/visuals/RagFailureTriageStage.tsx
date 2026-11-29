"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CHUNK_TOKENS, K, MODES, TOKEN_LIMIT, fmt, parseMode, revealed, sceneFor, verdictAt, type Answer, type Mode } from "@/lib/visuals/rag-failure-triage";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const MODE_NAME: Record<Mode, Text> = {
  retrieval: { en: "Retrieval failure", bn: "রিট্রিভাল ব্যর্থতা" },
  mismatch: { en: "Context mismatch", bn: "কনটেক্সট গরমিল" },
  generation: { en: "Generation failure", bn: "জেনারেশন ব্যর্থতা" },
  gap: { en: "Retrieval gap", bn: "রিট্রিভাল ফাঁক" },
};
const MODE_FIX: Record<Mode, Text> = {
  retrieval: { en: "fix: the retriever", bn: "ঠিক করুন: রিট্রিভার" },
  mismatch: { en: "fix: prompt builder", bn: "ঠিক করুন: প্রম্পট" },
  generation: { en: "fix: prompt, model", bn: "ঠিক করুন: প্রম্পট" },
  gap: { en: "fix: knowledge base", bn: "ঠিক করুন: নলেজ বেস" },
};
const QUESTION: readonly Text[] = [
  { en: "Q1 · found?", bn: "Q1 · পাওয়া গেছে?" },
  { en: "Q2 · in prompt?", bn: "Q2 · প্রম্পটে আছে?" },
  { en: "Q3 · answer matches?", bn: "Q3 · উত্তর মেলে?" },
  { en: "Q4 · any passage?", bn: "Q4 · কোনো অংশে আছে?" },
];
const ANSWER_TEXT: Record<Answer, Text> = {
  yes: { en: "yes", bn: "হ্যাঁ" },
  no: { en: "no", bn: "না" },
  skip: { en: "—", bn: "—" },
};
const ANSWER_WRONG: Record<Mode, Text> = {
  retrieval: { en: "wrong answer", bn: "ভুল উত্তর" },
  mismatch: { en: "wrong answer", bn: "ভুল উত্তর" },
  generation: { en: "ignores passage", bn: "অংশ উপেক্ষা" },
  gap: { en: "invented answer", bn: "বানানো উত্তর" },
};

const LAPTOP = { x: 75, y: 125 };
const RETRIEVER = { x: 265, y: 125, w: 46 };
const PROMPT = { x: 455, y: 125, w: 46 };
const MODEL = { x: 645, y: 125, w: 46 };
const CHUNK = { x0: 240, y: 208, w: 40, h: 30, gap: 8 };
const CARD = { y: 286, w: 160, h: 46, xs: [130, 310, 490, 670] as const };
const LINK_Y = 125;

/** The chain from question to answer, with four triage questions below it and a switch for the failure. */
export function RagFailureTriageStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("retrieval");
  const scene = sceneFor(mode);
  const shown = revealed(step);
  const verdict = verdictAt(step, mode);
  const scored = step >= 1;
  const showTokens = step >= 7;
  const flowing = step >= 1;
  const activeQ = step >= 2 && step <= 5 ? step - 2 : -1;

  const label = useBn(
    `RAG pipeline with ${MODE_NAME[mode].en}, precision ${fmt(scene.precision)}, recall ${fmt(scene.recall)}`,
    `RAG পাইপলাইন, ${MODE_NAME[mode].bn}, precision ${fmt(scene.precision)}, recall ${fmt(scene.recall)}`,
  );
  const group = useBn("Injected failure", "ঢোকানো ব্যর্থতা");

  const a0 = [LAPTOP.x + 80, LINK_Y + 4] as const;
  const b0 = [RETRIEVER.x - RETRIEVER.w - 10, LINK_Y] as const;
  const a1 = [RETRIEVER.x + RETRIEVER.w + 8, LINK_Y] as const;
  const b1 = [PROMPT.x - PROMPT.w - 10, LINK_Y] as const;
  const a2 = [PROMPT.x + PROMPT.w + 8, LINK_Y] as const;
  const b2 = [MODEL.x - MODEL.w - 10, LINK_Y] as const;
  const p0 = linkPath(a0, b0, 0);
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);

  const answerText = mode === "gap" && step < 6 ? ANSWER_WRONG.retrieval : ANSWER_WRONG[mode];
  const promptNote: Text = showTokens
    ? { en: `${scene.tokens} / ${TOKEN_LIMIT} tokens`, bn: `${scene.tokens} / ${TOKEN_LIMIT} টোকেন` }
    : { en: `${scene.promptChunks} chunks in`, bn: `${scene.promptChunks}টি chunk ঢুকেছে` };
  const modelNote: Text | null = step === 6 ? { en: "none? must say so", bn: "না থাকলে বলুক" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={96} active={step === 0} />
        <Tile x={RETRIEVER.x} y={RETRIEVER.y + RETRIEVER.w * 0.75} w={RETRIEVER.w * 1.55} active={step <= 1} />
        <Tile x={PROMPT.x} y={PROMPT.y + PROMPT.w * 0.75} w={PROMPT.w * 1.55} active={flowing && (step === 3 || showTokens)} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={step === 4 || step === 6} />

        <Link id="rft-link-0" from={a0} to={b0} state="request" bend={0} />
        <Link id="rft-link-1" from={a1} to={b1} state={flowing ? "request" : "idle"} bend={0} />
        <Link id="rft-link-2" from={a2} to={b2} state={flowing ? "request" : "idle"} bend={0} />
        {!reduced && step === 0 ? <Traveller path={p0} colour="#d0683a" /> : null}
        {!reduced && flowing ? <Traveller path={p1} colour="#d0683a" /> : null}
        {!reduced && flowing ? <Traveller path={p2} colour="#d0683a" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="your question" bn="আপনার প্রশ্ন" tone="green" />

        <IsoCube x={RETRIEVER.x} y={RETRIEVER.y} w={RETRIEVER.w} tone="blue" icon="db" active={step <= 1} lines={[<SvgT key="a" en="Retriever" bn="রিট্রিভার" />]} />
        <Pill className="dts-hop" x={RETRIEVER.x} y={RETRIEVER.y - RETRIEVER.w * 1.155 - 18} en={`k = ${K}`} bn={`k = ${K}`} />

        <IsoCube x={PROMPT.x} y={PROMPT.y} w={PROMPT.w} tone="yellow" icon="steps" dim={!flowing} active={step === 3 || showTokens} lines={[<SvgT key="a" en="Prompt" bn="প্রম্পট" />]} />
        {flowing ? <Pill className="dts-hop" x={PROMPT.x} y={PROMPT.y - PROMPT.w * 1.155 - 18} en={promptNote.en} bn={promptNote.bn} tone={showTokens && scene.tokens < TOKEN_LIMIT ? "green" : "paper"} /> : null}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="server" dim={!flowing} active={step === 4 || step === 6} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        {modelNote ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={modelNote.en} bn={modelNote.bn} /> : null}
        {flowing ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 86} en={answerText.en} bn={answerText.bn} /> : null}
        {mode === "gap" && step >= 6 ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + 120} en="say “I don't know”" bn="“জানি না” বলা উচিত" tone="green" /> : null}

        {/* The k chunks the retriever returned. */}
        {scene.chunks.map((chunk, i) => {
          const x = CHUNK.x0 + i * (CHUNK.w + CHUNK.gap);
          const fill = !scored ? "#fffaf2" : chunk.relevant ? "#4f9a58" : "#e3d8c8";
          const ink = scored && chunk.relevant ? "#fffaf2" : "#1d1b18";
          return (
            <g key={i} opacity={scored && !chunk.inPrompt ? 0.55 : 1}>
              <rect x={x} y={CHUNK.y} width={CHUNK.w} height={CHUNK.h} rx={6} fill={fill} stroke="#46413b" strokeWidth={1.8} strokeDasharray={scored && !chunk.inPrompt ? "4 3" : undefined} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              <text x={x + CHUNK.w / 2} y={CHUNK.y + 20} textAnchor="middle" fontSize={showTokens ? 11 : 14} fontWeight="800" fill={ink}>
                {showTokens ? `${CHUNK_TOKENS}` : scored ? (chunk.relevant ? "✓" : "–") : `c${i + 1}`}
              </text>
            </g>
          );
        })}
        <text x={CHUNK.x0 + (K * CHUNK.w + (K - 1) * CHUNK.gap) / 2} y={CHUNK.y + CHUNK.h + 20} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`retrieved chunks · ${scene.found} relevant of ${K}`} bn={`পাওয়া chunk · ${K}টির ${scene.found}টি প্রাসঙ্গিক`} />
        </text>

        {/* The four questions of the triage. */}
        <text x={50} y={274} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="Triage: the first “no” says where to look" bn="triage: প্রথম “না” বলে কোথায় দেখবেন" />
        </text>
        {CARD.xs.map((cx, i) => {
          const isShown = i < shown;
          const answer: Answer = isShown ? scene.answers[i] : "skip";
          const isNo = isShown && answer === "no";
          const isYes = isShown && answer === "yes";
          const x = cx - CARD.w / 2;
          return (
            <g key={i}>
              {i < 3 ? <path d={`M${x + CARD.w + 2} ${CARD.y + CARD.h / 2}H${x + CARD.w + 17}`} stroke={isYes ? "#4f9a58" : "#c6bbac"} strokeWidth={2} fill="none" markerEnd={`url(#dts-arrow-${isYes ? "green" : "faint"})`} /> : null}
              <rect x={x + 1.5} y={CARD.y + 2.5} width={CARD.w} height={CARD.h} rx={10} fill="#1d1b18" />
              <rect x={x} y={CARD.y} width={CARD.w} height={CARD.h} rx={10} fill={isNo ? "#f3d3c2" : isYes ? "#cfe3b2" : "#fffaf2"} stroke={isNo ? "#d0683a" : "#1d1b18"} strokeWidth={i === activeQ ? 3.2 : 2} strokeDasharray={isShown ? undefined : "5 4"} opacity={isShown ? 1 : 0.6} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              <text x={cx} y={CARD.y + 19} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
                <SvgT en={QUESTION[i].en} bn={QUESTION[i].bn} />
              </text>
              <text x={cx} y={CARD.y + 37} textAnchor="middle" fontSize="12" fontWeight="700" fill={isNo ? "#a8503a" : "#34302b"}>
                {isShown ? <SvgT en={ANSWER_TEXT[answer].en} bn={ANSWER_TEXT[answer].bn} /> : <SvgT en="?" bn="?" />}
              </text>
            </g>
          );
        })}
        {verdict !== null ? (
          <g>
            <path d={`M${CARD.xs[verdict]} ${CARD.y + CARD.h + 3}V${CARD.y + CARD.h + 28}`} stroke="#d0683a" strokeWidth={3} fill="none" strokeLinecap="round" markerEnd="url(#dts-arrow-rust)" />
            <Pill className="dts-hop" x={CARD.xs[verdict]} y={CARD.y + CARD.h + 48} en={MODE_NAME[mode].en} bn={MODE_NAME[mode].bn} />
            <Pill className="dts-hop" x={CARD.xs[verdict]} y={CARD.y + CARD.h + 84} en={MODE_FIX[mode].en} bn={MODE_FIX[mode].bn} tone="green" />
          </g>
        ) : null}
        <text x={400} y={482} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="✓ relevant   – not relevant   dashed = not in the prompt" bn="✓ প্রাসঙ্গিক   – অপ্রাসঙ্গিক   ড্যাশ = প্রম্পটে নেই" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            className="btn btn-outline"
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              onLive(parseMode(m));
            }}
          >
            <T en={MODE_NAME[m].en} bn={MODE_NAME[m].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
