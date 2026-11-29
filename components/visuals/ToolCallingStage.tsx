"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BAD_PER_10, CALL_ID, ISSUE_KEY, LIMIT, RETRY_ID, STEP, TOOL_NAME, WRONG_KEY, idMatch, retriesUsed, schemaValid } from "@/lib/visuals/tool-calling";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 170 };
const CODE = { x: 390, y: 190, w: 58 };
const MODEL = { x: 690, y: 190, w: 52 };
const BEND = -0.15;

type Line = { en: string; bn?: string; code?: boolean };
type Spec = { title: { en: string; bn: string }; lines: readonly Line[]; tone: "plain" | "good" | "bad"; dim?: boolean; mark?: "ok" | "bad" };

const code = (s: string): Line => ({ en: s, code: true });
const prose = (en: string, bn: string): Line => ({ en, bn });

const FROM_MODEL = (name: string) => ({ en: `from the model · ${name}`, bn: `মডেল থেকে · ${name}` });
const FROM_CODE = (name: string) => ({ en: `from your code · ${name}`, bn: `আপনার কোড থেকে · ${name}` });

function toolUse(id: string, input: string, first: Line, tone: Spec["tone"], mark?: Spec["mark"], dim?: boolean): Spec {
  return { title: FROM_MODEL("tool_use"), lines: [first, code(`id: "${id}"`), code(`name: "${TOOL_NAME}"`), code(`input: {"key": ${input}}`)], tone, mark, dim };
}

const REQUEST = (dim: boolean): Spec => ({
  title: FROM_CODE("request"),
  lines: [code(`tools: ["${TOOL_NAME}"]`), code(`user: "What is the status of ${ISSUE_KEY}?"`)],
  tone: "plain",
  dim,
});
const RESULT = (dim: boolean): Spec => ({
  title: FROM_CODE("tool_result"),
  lines: [code(`tool_use_id: "${CALL_ID}"`), code(`content: "<status, summary, assignee>"`)],
  tone: "good",
  dim,
});

/** The two blocks shown at a step: what the model sent (left) and what your code sent or does (right). */
function cards(step: number, strict: boolean): { left: Spec | null; right: Spec | null } {
  const good = toolUse(CALL_ID, `"${ISSUE_KEY}"`, code(`stop_reason: "tool_use"`), "plain");
  switch (step) {
    case STEP.request:
      return { left: null, right: REQUEST(false) };
    case STEP.toolUse:
      return { left: good, right: REQUEST(true) };
    case STEP.run:
      return { left: good, right: { title: { en: "your code runs", bn: "আপনার কোড চালায়" }, lines: [code(`get_issue("${ISSUE_KEY}")`), prose("the model waits", "মডেল অপেক্ষা করে")], tone: "plain" } };
    case STEP.result:
      return { left: { ...good, dim: true }, right: RESULT(false) };
    case STEP.answer:
      return { left: { title: FROM_MODEL("end_turn"), lines: [code(`stop_reason: "end_turn"`), prose("the final answer text", "চূড়ান্ত উত্তরের টেক্সট")], tone: "good" }, right: RESULT(true) };
    case STEP.breakIt:
      if (strict) return { left: toolUse(CALL_ID, `"${ISSUE_KEY}"`, code(`stop_reason: "tool_use"`), "good", "ok"), right: { title: { en: "your code runs", bn: "আপনার কোড চালায়" }, lines: [code(`get_issue("${ISSUE_KEY}")`), prose("the shape matches", "আকার মেলে")], tone: "good", mark: "ok" } };
      return { left: toolUse(CALL_ID, WRONG_KEY, code(`stop_reason: "tool_use"`), "bad", "bad"), right: { title: { en: "your code breaks", bn: "আপনার কোড ভাঙে" }, lines: [code(`get_issue(${WRONG_KEY})`), prose("wrong type: it fails", "ভুল টাইপ: ব্যর্থ হয়")], tone: "bad", mark: "bad" } };
    case STEP.strict:
      if (strict) return { left: toolUse(CALL_ID, `"${ISSUE_KEY}"`, code("strict: true"), "good", "ok"), right: { title: { en: "shape ✓ · meaning: you", bn: "আকার ✓ · অর্থ: আপনি" }, lines: [prose("the shape always matches", "আকার সবসময় মেলে"), prose(`access to ${ISSUE_KEY}?`, `${ISSUE_KEY}-এ অ্যাক্সেস আছে?`), prose("your code checks it", "আপনার কোড যাচাই করে")], tone: "good", mark: "ok" } };
      return { left: toolUse(CALL_ID, WRONG_KEY, code("strict: false"), "bad", "bad"), right: { title: { en: "strict is off", bn: "strict বন্ধ" }, lines: [prose("a wrong type can come", "ভুল টাইপ আসতে পারে"), prose(`${BAD_PER_10.off} call in 10 (example)`, `১০টায় ${BAD_PER_10.off}টা কল (উদাহরণ)`)], tone: "bad", mark: "bad" } };
    default:
      return {
        left: { title: { en: "then the model retries", bn: "তারপর মডেল আবার চেষ্টা করে" }, lines: [code(`id: "${RETRY_ID}"`), code(`input: {"key": "${ISSUE_KEY}"}`), prose("a corrected call", "সংশোধিত কল"), prose(`limit: ${LIMIT} retries (example)`, `সীমা: ${LIMIT}টা চেষ্টা (উদাহরণ)`)], tone: "plain" },
        right: { title: FROM_CODE("is_error"), lines: [code(`tool_use_id: "${CALL_ID}"`), code("is_error: true"), code(`"Issue not found. Check the key`), code(`and try again."`)], tone: "bad", mark: "bad" },
      };
  }
}

const CARD_Y = 322;
const CARD_W = 340;
const CARD_H = 112;

function Card({ x, spec, empty }: { x: number; spec: Spec | null; empty?: { en: string; bn: string } }) {
  if (!spec) {
    return (
      <g>
        <rect x={x} y={CARD_Y} width={CARD_W} height={CARD_H} rx={10} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="5 6" />
        <text x={x + CARD_W / 2} y={CARD_Y + CARD_H / 2 + 4} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={empty?.en ?? ""} bn={empty?.bn ?? ""} />
        </text>
      </g>
    );
  }
  const stroke = spec.tone === "bad" ? "#d0683a" : spec.tone === "good" ? "#4f9a58" : "#46413b";
  const fill = spec.tone === "bad" ? "#fbe9df" : spec.tone === "good" ? "#eef5e1" : "#fffaf2";
  return (
    <g opacity={spec.dim ? 0.45 : 1}>
      <rect x={x + 2} y={CARD_Y + 3.5} width={CARD_W} height={CARD_H} rx={10} fill="#1d1b18" opacity="0.18" />
      <rect x={x} y={CARD_Y} width={CARD_W} height={CARD_H} rx={10} fill={fill} stroke={stroke} strokeWidth={2} />
      <text x={x + 14} y={CARD_Y + 22} fontSize="12" fontWeight="800" fill="#1d1b18">
        <SvgT en={spec.title.en} bn={spec.title.bn} />
      </text>
      {spec.mark === "ok" ? <Glyph name="tick" x={x + CARD_W - 20} y={CARD_Y + 18} size={18} colour="#4f9a58" /> : null}
      {spec.mark === "bad" ? <path d={`M${x + CARD_W - 28} ${CARD_Y + 10}l16 16M${x + CARD_W - 12} ${CARD_Y + 10}l-16 16`} stroke="#d0683a" strokeWidth={2.6} strokeLinecap="round" /> : null}
      {spec.lines.map((line, i) => (
        <text key={i} x={x + 14} y={CARD_Y + 46 + i * 17} fontSize="12" fill="#34302b" fontFamily={line.code ? "ui-monospace, Menlo, Consolas, monospace" : undefined}>
          <SvgT en={line.en} bn={line.bn ?? line.en} />
        </text>
      ))}
    </g>
  );
}

type Note = { en: string; bn: string };

function codeNote(step: number, strict: boolean): Note {
  switch (step) {
    case STEP.request: return { en: "builds the request", bn: "অনুরোধ বানায়" };
    case STEP.toolUse: return { en: "reads tool_use", bn: "tool_use পড়ে" };
    case STEP.run: return { en: "runs get_issue", bn: "get_issue চালায়" };
    case STEP.result: return { en: "sends tool_result", bn: "tool_result পাঠায়" };
    case STEP.answer: return { en: "returns the answer", bn: "উত্তর ফেরত দেয়" };
    case STEP.breakIt: return strict ? { en: "runs get_issue", bn: "get_issue চালায়" } : { en: "breaks: wrong type", bn: "ভাঙে: ভুল টাইপ" };
    case STEP.strict: return strict ? { en: "checks access", bn: "অ্যাক্সেস যাচাই করে" } : { en: "no shape check", bn: "আকার যাচাই নেই" };
    default: return { en: "sends is_error", bn: "is_error পাঠায়" };
  }
}

function modelNote(step: number, strict: boolean): Note {
  switch (step) {
    case STEP.request: return { en: "reads the tools", bn: "টুলগুলো পড়ে" };
    case STEP.toolUse: return { en: "stop_reason: tool_use", bn: "stop_reason: tool_use" };
    case STEP.run: return { en: "waits", bn: "অপেক্ষা করে" };
    case STEP.result: return { en: "reads the result", bn: "ফলাফল পড়ে" };
    case STEP.answer: return { en: "stop_reason: end_turn", bn: "stop_reason: end_turn" };
    case STEP.breakIt: return strict ? { en: "input fits schema", bn: "ইনপুট স্কিমায় মেলে" } : { en: `sends key: ${WRONG_KEY}`, bn: `key পাঠায়: ${WRONG_KEY}` };
    case STEP.strict: return strict ? { en: "shape always fits", bn: "আকার সবসময় মেলে" } : { en: "wrong type possible", bn: "ভুল টাইপ হতে পারে" };
    default: return { en: "calls again", bn: "আবার কল করে" };
  }
}

/** The round trip of one tool call, with a switch for strict mode. */
export function ToolCallingStage({ step, reduced, onLive }: StageProps) {
  const [strict, setStrict] = useState(false);
  const { left, right } = cards(step, strict);
  const valid = schemaValid(step, strict);
  const retries = retriesUsed(step, strict);
  const sameId = idMatch(step) === true && step <= STEP.answer;
  const showRetries = step >= STEP.breakIt;
  const cNote = codeNote(step, strict);
  const mNote = modelNote(step, strict);
  const broken = valid === false;

  const label = useBn(
    `Tool-calling round trip, step ${step + 1}, strict mode ${strict ? "on" : "off"}`,
    `টুল কলিংয়ের আসা-যাওয়া, ধাপ ${step + 1}, strict মোড ${strict ? "চালু" : "বন্ধ"}`,
  );
  const group = useBn("Strict mode", "স্ট্রিক্ট মোড (strict mode)");
  const offText = useBn("Strict off", "strict বন্ধ");
  const onText = useBn("Strict on", "strict চালু");

  // Which links carry something at this step.
  const l1: "request" | "response" | "idle" = step === STEP.request ? "request" : step === STEP.answer ? "response" : "idle";
  const up: "request" | "idle" = step === STEP.request || step === STEP.result || step === STEP.retry ? "request" : "idle";
  const down: "response" | "idle" = step === STEP.toolUse || step >= STEP.answer ? "response" : "idle";
  const upPill = step === STEP.request ? { en: "tools + question", bn: "টুল + প্রশ্ন" } : step === STEP.result ? { en: "tool_result", bn: "tool_result" } : { en: "is_error: true", bn: "is_error: true" };
  const downPill = step === STEP.answer ? { en: "end_turn", bn: "end_turn" } : { en: "tool_use", bn: "tool_use" };

  const L1_FWD = { a: [197, 196] as const, b: [322, 190] as const };
  const U = { a: [CODE.x + CODE.w + 10, CODE.y] as const, b: [MODEL.x - MODEL.w - 10, MODEL.y] as const };
  const upPath = linkPath(U.a, U.b, BEND);
  const downPath = linkPath(U.b, U.a, BEND);
  const l1From = l1 === "response" ? L1_FWD.b : L1_FWD.a;
  const l1To = l1 === "response" ? L1_FWD.a : L1_FWD.b;
  const l1Path = linkPath(l1From, l1To, 0);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 490" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={l1 !== "idle"} />
        <Tile x={CODE.x} y={CODE.y + CODE.w * 0.75} w={CODE.w * 1.55} active={step === STEP.run || step === STEP.result || step === STEP.request} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={down === "response"} />

        <Link id="tc-link-user" from={l1From} to={l1To} state={l1} bend={0} />
        <Link id="tc-link-up" from={U.a} to={U.b} state={up} bend={BEND} />
        <Link id="tc-link-down" from={U.b} to={U.a} state={down} bend={BEND} />
        {!reduced && l1 !== "idle" ? <Traveller path={l1Path} colour={l1 === "request" ? "#d0683a" : "#4f9a58"} /> : null}
        {!reduced && up !== "idle" ? <Traveller path={upPath} colour="#d0683a" /> : null}
        {!reduced && down !== "idle" ? <Traveller path={downPath} colour={broken ? "#d0683a" : "#4f9a58"} /> : null}
        {l1 !== "idle" ? <Pill className="dts-hop" x={260} y={162} en={l1 === "request" ? "question" : "answer"} bn={l1 === "request" ? "প্রশ্ন" : "উত্তর"} tone={l1 === "response" ? "green" : "paper"} /> : null}
        {up !== "idle" ? <Pill className="dts-hop" x={543} y={154} en={upPill.en} bn={upPill.bn} /> : null}
        {down !== "idle" ? <Pill className="dts-hop" x={543} y={226} en={downPill.en} bn={downPill.bn} tone={broken ? "paper" : "green"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={l1 !== "idle"} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · tester" bn="আপনি · টেস্টার" tone="green" />
        {step === STEP.answer ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 82} en="final answer" bn="চূড়ান্ত উত্তর" tone="green" /> : null}

        <IsoCube x={CODE.x} y={CODE.y} w={CODE.w} tone="yellow" icon="steps" active={step === STEP.run || step === STEP.result || step === STEP.request} lines={[<SvgT key="a" en="Your code" bn="আপনার কোড" />, <SvgT key="b" en="get_issue" bn="get_issue" />]} />
        <Pill className="dts-hop" x={CODE.x} y={CODE.y - CODE.w * 1.155 - 18} en={cNote.en} bn={cNote.bn} />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="server" active={step === STEP.toolUse || step === STEP.answer || step === STEP.breakIt || step === STEP.retry} dim={step === STEP.run} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 22} en={mNote.en} bn={mNote.bn} tone={valid === false ? "paper" : "green"} />
        {showRetries ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={`strict: ${strict ? "true" : "false"}`} bn={`strict: ${strict ? "true" : "false"}`} tone={strict ? "green" : "paper"} /> : null}

        <Card x={40} spec={left} empty={{ en: "no call from the model yet", bn: "মডেল থেকে এখনো কল আসেনি" }} />
        <Card x={420} spec={right} />

        {sameId ? <Pill className="dts-hop" x={400} y={458} en={`same id · ${CALL_ID}`} bn={`একই id · ${CALL_ID}`} tone="green" /> : null}
        {showRetries ? (
          <g>
            <Pill className="dts-hop" x={235} y={458} en={`retries used · ${retries} / ${LIMIT}`} bn={`আবার চেষ্টা · ${retries} / ${LIMIT}`} tone={retries > 0 ? "paper" : "green"} />
            {Array.from({ length: LIMIT }, (_, i) => (
              <circle key={i} cx={365 + i * 30} cy={458} r={10} fill={i < retries ? "#d0683a" : "none"} stroke={i < retries ? "#46413b" : "#c6bbac"} strokeWidth={2} strokeDasharray={i < retries ? undefined : "4 4"} />
            ))}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!strict} aria-label={offText} onClick={() => { setStrict(false); onLive(false); }}>
          <T en="Strict off" bn="strict বন্ধ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={strict} aria-label={onText} onClick={() => { setStrict(true); onLive(true); }}>
          <T en="Strict on" bn="strict চালু" />
        </button>
      </div>
    </div>
  );
}
