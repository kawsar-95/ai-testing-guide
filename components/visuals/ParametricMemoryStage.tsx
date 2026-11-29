"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CUTOFF, DAYS_SINCE_CUTOFF, RELEASE, TODAY, apiFor, checkable, hasAnswer, isoDate } from "@/lib/visuals/parametric-memory";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LINE_Y = 60;
const X_TRAIN = 140;
const X_CUT = 330;
const X_REL = 520;
const X_TODAY = 690;
const LAPTOP = { x: 110, y: 380 };
const MODEL = { x: 400, y: 330, w: 62 };
const DOCS = { x: 690, y: 330, w: 46 };

/** The time line, the frozen weights and the docs switch of the parametric-memory visual. */
export function ParametricMemoryStage({ step, reduced, onLive }: StageProps) {
  const [docs, setDocs] = useState(false);
  const answered = hasAnswer(step);
  const old = apiFor(docs) === "v1";
  const canCheck = checkable(docs);
  const asking = step === 3;

  const label = useBn(
    `Time line with the knowledge cutoff, the model weights and the tester, step ${step + 1}, docs ${docs ? "on" : "off"}`,
    `নলেজ কাটঅফ, মডেলের weights ও টেস্টারসহ সময়রেখা, ধাপ ${step + 1}, docs ${docs ? "চালু" : "বন্ধ"}`,
  );
  const group = useBn("Docs for the model", "মডেলের জন্য docs");
  const offText = useBn("No docs", "docs নেই");
  const onText = useBn("Docs given", "docs দেওয়া");

  const fillTo = step === 0 ? 220 : X_CUT;
  const trainFrom = [X_TRAIN + 10, LINE_Y + 18] as const;
  const trainTo = [372, 262] as const;
  const relFrom = [X_REL, 102] as const;
  const relTo = [430, 262] as const;
  const askFrom = [LAPTOP.x + 86, LAPTOP.y - 8] as const;
  const askTo = [MODEL.x - MODEL.w - 12, MODEL.y + 8] as const;
  const docsFrom = [DOCS.x - DOCS.w - 10, DOCS.y] as const;
  const docsTo = [MODEL.x + MODEL.w + 10, MODEL.y] as const;
  const askPath = linkPath(askFrom, askTo, 0.08);
  const docsPath = linkPath(docsFrom, docsTo, 0);
  const askState = step < 3 ? "idle" : answered ? "response" : "request";
  const docsState = docs ? "response" : "skipped";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* time line */}
        <line x1="40" y1={LINE_Y} x2="760" y2={LINE_Y} stroke="#c6bbac" strokeWidth="6" strokeLinecap="round" />
        <line x1="40" y1={LINE_Y} x2={fillTo} y2={LINE_Y} stroke="#4f9a58" strokeWidth="6" strokeLinecap="round" />
        {step >= 1 ? <circle cx={X_CUT} cy={LINE_Y} r="9" fill="#d0683a" stroke="#1d1b18" strokeWidth="2" /> : null}
        {step >= 2 ? <circle cx={X_REL} cy={LINE_Y} r="8" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" /> : null}
        {step >= 2 ? <circle cx={X_TODAY} cy={LINE_Y} r="8" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" /> : null}

        <Pill x={X_TRAIN} y={LINE_Y} en="Training data" bn="ট্রেনিং ডেটা" tone="green" />
        {step >= 1 ? <Pill x={X_CUT} y={LINE_Y} en="Knowledge cutoff" bn="নলেজ কাটঅফ" /> : null}
        {step >= 2 ? <Pill x={X_REL} y={LINE_Y} en="Library release" bn="লাইব্রেরি রিলিজ" /> : null}
        {step >= 2 ? <Pill x={X_TODAY} y={LINE_Y} en="Today" bn="আজ" /> : null}
        {step >= 1 ? <text x={X_CUT} y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#46413b">{isoDate(CUTOFF)}</text> : null}
        {step >= 2 ? <text x={X_REL} y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#46413b">{isoDate(RELEASE)}</text> : null}
        {step >= 2 ? <text x={X_TODAY} y="92" textAnchor="middle" fontSize="11" fontWeight="700" fill="#46413b">{isoDate(TODAY)}</text> : null}
        {step >= 2 ? <Pill x={X_TODAY} y={126} en={`${DAYS_SINCE_CUTOFF} days after cutoff`} bn={`কাটঅফের পর ${DAYS_SINCE_CUTOFF} দিন`} /> : null}

        {/* floor tiles */}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={asking || (answered && step === 4)} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={step === 0 || asking} />
        {step >= 3 ? <Tile x={DOCS.x} y={DOCS.y + DOCS.w * 0.75} w={DOCS.w * 1.55} active={docs} /> : null}

        {/* training flows in, then stops; the release never reaches the weights */}
        <Link id="pm-link-train" from={trainFrom} to={trainTo} state={step === 0 ? "request" : "skipped"} bend={0} />
        {step === 0 && !reduced ? <Traveller path={linkPath(trainFrom, trainTo, 0)} colour="#4f9a58" /> : null}
        {step === 0 ? <Pill className="dts-hop" x={252} y={172} en="learning" bn="শেখা" tone="green" /> : null}
        {step >= 2 ? <Link id="pm-link-release" from={relFrom} to={relTo} state="skipped" bend={0} /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={476} y={182} en="not in weights" bn="weights-এ নেই" /> : null}

        {/* the question and the answer */}
        <Link id="pm-link-ask" from={askFrom} to={askTo} state={askState} bend={0.08} />
        {asking && !reduced ? <Traveller path={askPath} colour="#d0683a" /> : null}
        {answered && !reduced ? <Traveller path={askPath} reverse colour={old ? "#d0683a" : "#4f9a58"} /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={262} y={364} en={answered ? "answer" : "question"} bn={answered ? "উত্তর" : "প্রশ্ন"} /> : null}

        {/* docs */}
        {step >= 3 ? <Link id="pm-link-docs" from={docsFrom} to={docsTo} state={docsState} bend={0} /> : null}
        {step >= 3 && docs && !reduced ? <Traveller path={docsPath} colour="#4f9a58" /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={552} y={330} en={docs ? "in the prompt" : "no docs"} bn={docs ? "prompt-এ" : "docs নেই"} tone={docs ? "green" : "paper"} /> : null}

        {/* objects */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={asking} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />
        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone={step >= 1 ? "blue" : "yellow"} icon="db" active={step === 0 || asking} lines={[<SvgT key="a" en="Model" bn="মডেল" />, <SvgT key="b" en="weights" bn="weights" />]} />
        {step >= 3 ? <IsoCube x={DOCS.x} y={DOCS.y} w={DOCS.w} tone="green" icon="download" active={docs} dim={!docs} lines={[<SvgT key="a" en="Docs" bn="ডক্স" />]} /> : null}
        {step >= 6 && !docs ? <Pill className="dts-hop" x={DOCS.x} y={250} en="switch docs on" bn="docs চালু করুন" /> : null}
        {step >= 4 && docs ? <Pill className="dts-hop" x={DOCS.x} y={405} en="working memory" bn="working memory" tone="green" /> : null}

        {/* what the model says */}
        {step >= 1 && !answered ? <Pill className="dts-hop" x={MODEL.x} y={424} en="frozen weights" bn="জমে থাকা weights" /> : null}
        {answered ? <Pill className="dts-hop" x={MODEL.x} y={424} en={old ? "old API (removed)" : "new API, from docs"} bn={old ? "পুরোনো API (বাদ)" : "নতুন API, docs থেকে"} tone={old ? "paper" : "green"} /> : null}
        {step >= 5 ? <Pill className="dts-hop" x={MODEL.x} y={458} en={canCheck ? "source you can check" : "sure, no source"} bn={canCheck ? "যাচাইযোগ্য উৎস" : "নিশ্চিত, উৎস নেই"} tone={canCheck ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!docs} aria-label={offText} onClick={() => { setDocs(false); onLive(false); }}>
          <T en="No docs" bn="docs নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={docs} aria-label={onText} onClick={() => { setDocs(true); onLive(true); }}>
          <T en="Docs given" bn="docs দেওয়া" />
        </button>
      </div>
    </div>
  );
}
