"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ITEMS,
  checkActive,
  checkStatus,
  doneVerified,
  givenItems,
  guesses,
  promptKey,
  reviewerShown,
  verdict,
  type ItemId,
  type PromptKey,
  type Verdict,
} from "@/lib/visuals/foundations-prompting";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Text2 = { en: string; bn: string };

const LAPTOP = { x: 95, y: 360 };
const CLAUDE = { x: 350, y: 290, w: 58 };
const CHECK = { x: 620, y: 290, w: 52 };
const REVIEW = { x: 350, y: 90, w: 50 };

const ITEM_NAME: Record<ItemId, Text2> = {
  context: { en: "Context", bn: "কনটেক্সট" },
  scope: { en: "Scope", bn: "স্কোপ" },
  constraints: { en: "Constraints", bn: "সীমাবদ্ধতা" },
  verification: { en: "Check to run", bn: "চালানোর চেক" },
};

const PROMPT: Record<PromptKey, Text2> = {
  vague: { en: "fix the login bug", bn: "fix the login bug" },
  specific: { en: "@src/auth/ · avoid mocks", bn: "@src/auth/ · avoid mocks" },
  "with-check": { en: "… run the auth tests", bn: "… auth test চালাও" },
  "no-hardcode": { en: "no hard-coded values", bn: "hard-code নয়" },
};

const VERDICT: Record<Exclude<Verdict, "none">, Text2> = {
  unchecked: { en: "looks done · unchecked", bn: "দেখতে শেষ · যাচাই নেই" },
  "keep-going": { en: "check red · keep going", bn: "চেক লাল · আবার চেষ্টা" },
  verified: { en: "check green · done", bn: "চেক সবুজ · শেষ" },
};

/** What Claude says under its cube at this step. */
function claudeNote(step: number, gate: boolean): Text2 | null {
  if (step === 0) return null;
  if (step === 1) return { en: "guesses · says “done”", bn: "অনুমান · বলে “done”" };
  if (step === 2) return { en: `${guesses(step, gate)} to guess`, bn: `অনুমান: ${guesses(step, gate)}` };
  if (step === 5) return { en: "no hard-coding", bn: "hard-code নয়" };
  if (step >= 6) return { en: "diff to review", bn: "রিভিউয়ের ডিফ" };
  if (!gate) return { en: "says “done”", bn: "বলে “done”" };
  return step === 3 ? { en: "runs the check", bn: "চেক চালায়" } : { en: "fixes until green", bn: "সবুজ না হওয়া পর্যন্ত" };
}

/** A prompt checklist, a prompt going to Claude, and a check that gates the end. */
export function FoundationsPromptingStage({ step, reduced, onLive }: StageProps) {
  const [gate, setGate] = useState(false);
  const given = givenItems(step, gate);
  const active = checkActive(step, gate);
  const status = checkStatus(step, gate);
  const verified = doneVerified(step, gate);
  const outcome = verdict(step, gate);
  const showReviewer = reviewerShown(step);
  const note = claudeNote(step, gate);
  const prompt = PROMPT[promptKey(step, gate)];
  const promptSent = step === 0 || step === 2 || step === 5;
  const returning = step >= 4;

  const label = useBn("A prompt, Claude, and a check that gates the end of the task", "একটি প্রম্পট, Claude এবং কাজের শেষ আটকানো একটি চেক");
  const group = useBn("Check", "চেক");
  const noCheck = useBn("No check", "চেক নেই");
  const withCheck = useBn("With check", "চেক আছে");

  const a1: readonly [number, number] = [176, 350];
  const b1: readonly [number, number] = [CLAUDE.x - CLAUDE.w - 8, 300];
  const a2: readonly [number, number] = [CLAUDE.x + CLAUDE.w + 10, CLAUDE.y];
  const b2: readonly [number, number] = [CHECK.x - CHECK.w - 10, CHECK.y];
  const a3: readonly [number, number] = [CLAUDE.x, 214];
  const b3: readonly [number, number] = [REVIEW.x, REVIEW.y + REVIEW.w * 1.155 + 10];
  const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];
  const m1 = mid(a1, b1);
  const m2 = mid(a2, b2);
  const m3 = mid(a3, b3);
  const l2State = !active ? (step >= 3 ? "skipped" : "idle") : returning ? "response" : "request";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={promptSent} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 0.75} w={CLAUDE.w * 1.55} active={step === 1 || step === 3} />
        <Tile x={CHECK.x} y={CHECK.y + CHECK.w * 0.75} w={CHECK.w * 1.55} active={active && step <= 4} />
        {showReviewer ? <Tile x={REVIEW.x} y={REVIEW.y + REVIEW.w * 0.75} w={REVIEW.w * 1.55} active /> : null}

        {/* the checklist card */}
        <g>
          <rect x="22.5" y="22.5" width="200" height="152" rx="12" fill="#1d1b18" />
          <rect x="20" y="20" width="200" height="152" rx="12" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
          <text x="34" y="42" fontSize="13" fontWeight="800" fill="#1d1b18">
            <SvgT en="Prompt checklist" bn="প্রম্পট চেকলিস্ট" />
          </text>
          {ITEMS.map((id, i) => {
            const y = 72 + i * 28;
            const has = given.includes(id);
            return (
              <g key={id}>
                <circle cx="42" cy={y - 4} r="10" fill={has ? "#cfe3b2" : "#fffaf2"} stroke={has ? "#4f9a58" : "#c6bbac"} strokeWidth="2" strokeDasharray={has ? undefined : "3 3"} />
                {has ? <Glyph name="tick" x={42} y={y - 4} size={12} colour="#2f6b38" /> : null}
                <text x="62" y={y} fontSize="13" fontWeight={has ? 700 : 500} fill={has ? "#1d1b18" : "#9b9183"}>
                  <SvgT en={ITEM_NAME[id].en} bn={ITEM_NAME[id].bn} />
                </text>
              </g>
            );
          })}
        </g>

        {/* links */}
        <Link id="fp-link-prompt" from={a1} to={b1} state="request" />
        {!reduced && promptSent ? <Traveller path={linkPath(a1, b1)} /> : null}
        <Pill className="dts-hop" x={m1[0]} y={m1[1]} en="Prompt" bn="প্রম্পট" />

        <Link id="fp-link-check" from={a2} to={b2} state={l2State} />
        {!reduced && active && step <= 5 ? <Traveller path={linkPath(a2, b2)} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        {active ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en="run check" bn="চেক চালানো" /> : null}

        {showReviewer ? (
          <g>
            <Link id="fp-link-review" from={a3} to={b3} state="request" />
            {!reduced ? <Traveller path={linkPath(a3, b3)} /> : null}
            <Pill className="dts-hop" x={m3[0]} y={m3[1]} en="diff" bn="ডিফ" />
          </g>
        ) : null}

        {/* objects */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={promptSent} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you" bn="আপনি" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x + 15} y={238} en={prompt.en} bn={prompt.bn} />

        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone="yellow" icon="server" active={step === 1 || step === 3} lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en="session 1" bn="সেশন 1" />]} />
        {note ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 1.155 + 22} en={note.en} bn={note.bn} tone={verified ? "green" : "paper"} /> : null}

        <IsoCube x={CHECK.x} y={CHECK.y} w={CHECK.w} tone="green" icon="tick" active={active && step <= 4} dim={!active} lines={[<SvgT key="a" en="Check" bn="চেক" />, <SvgT key="b" en="tests" bn="টেস্ট" />]} />
        {status !== "none" ? <Pill className="dts-hop" x={CHECK.x} y={CHECK.y - CHECK.w * 1.155 - 18} en={status === "red" ? "red · failing" : "green · passing"} bn={status === "red" ? "লাল · ব্যর্থ" : "সবুজ · সফল"} tone={status === "green" ? "green" : "paper"} /> : null}

        {showReviewer ? (
          <g>
            <IsoCube x={REVIEW.x} y={REVIEW.y} w={REVIEW.w} tone="violet" icon="user" active lines={[<SvgT key="a" en="Reviewer" bn="রিভিউয়ার" />, <SvgT key="b" en="session 2" bn="সেশন 2" />]} />
            <Pill className="dts-hop" x={REVIEW.x + 150} y={REVIEW.y} en="fresh context" bn="নতুন কনটেক্সট" />
          </g>
        ) : null}

        {outcome !== "none" ? <Pill className="dts-hop" x={440} y={468} en={VERDICT[outcome].en} bn={VERDICT[outcome].bn} tone={outcome === "verified" ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!gate} aria-label={noCheck} onClick={() => { setGate(false); onLive(false); }}>
          <T en="No check" bn="চেক নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={gate} aria-label={withCheck} onClick={() => { setGate(true); onLive(true); }}>
          <T en="With check" bn="চেক আছে" />
        </button>
      </div>
    </div>
  );
}
