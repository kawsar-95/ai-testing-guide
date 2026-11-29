"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { EMAIL_PROMPTS, GATE_STEP, STATE_PARTS, TOOL_IDS, VAGUE_PROMPTS, emailsSent, gateActive, isWorldChanging, notCalledTestPasses, type ToolId } from "@/lib/visuals/agent-architecture-tools";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Txt = { en: string; bn: string };

const AGENT = { x: 400, y: 100, w: 56 };
const GATE = { x: 493, y: 224, w: 32 };
const TOOL_Y = 345;
const TOOL_W = 44;
const TOOL_X: Record<ToolId, number> = { search_web: 90, query_database: 245, calculate: 400, send_email: 555, cancel_order: 710 };
const TOOL_TONE: Record<ToolId, Tone> = { search_web: "blue", query_database: "violet", calculate: "green", send_email: "yellow", cancel_order: "yellow" };
const TOOL_ICON: Record<ToolId, IconName> = { search_web: "globe", query_database: "db", calculate: "level", send_email: "next", cancel_order: "change" };
const FROM: Record<ToolId, readonly [number, number]> = { search_web: [352, 140], query_database: [378, 158], calculate: [400, 172], send_email: [430, 158], cancel_order: [462, 112] };
const END_Y = TOOL_Y - TOOL_W * 1.155 - 8;
const STATE_TXT: Record<string, Txt> = { goal: { en: "goal", bn: "লক্ষ্য" }, messages: { en: "messages", bn: "বার্তা" }, facts: { en: "facts", bn: "তথ্য" } };

/** The small note under a tool at this step, or null. Every note stays within 15 characters. */
function note(id: ToolId, step: number, approval: boolean): { text: Txt; green: boolean } | null {
  if (id === "send_email" && step >= GATE_STEP) {
    if (step >= 6) return notCalledTestPasses(step, approval) ? { text: { en: "test passes ✓", bn: "টেস্ট পাস ✓" }, green: true } : { text: { en: "test FAILS ✗", bn: "টেস্ট ব্যর্থ ✗" }, green: false };
    return gateActive(step, approval) ? { text: { en: "waits for human", bn: "মানুষের অপেক্ষা" }, green: true } : { text: { en: "sent, no gate", bn: "পাঠানো, gate নেই" }, green: false };
  }
  if (id === "search_web" && step === 3) return { text: { en: "desc = prompt", bn: "বর্ণনা = prompt" }, green: false };
  if (id === "search_web" && step === 4) return { text: { en: "branch test 1", bn: "branch টেস্ট ১" }, green: false };
  if (id === "query_database" && step === 4) return { text: { en: "branch test 2", bn: "branch টেস্ট ২" }, green: false };
  if (step >= 2 && isWorldChanging(id)) return { text: { en: "changes world", bn: "পৃথিবী বদলায়" }, green: false };
  if (step >= 1 && !isWorldChanging(id)) {
    if (id === "search_web") return { text: { en: "returns text", bn: "টেক্সট ফেরত" }, green: false };
    if (id === "query_database") return { text: { en: "returns rows", bn: "সারি ফেরত" }, green: false };
    return { text: { en: "returns number", bn: "সংখ্যা ফেরত" }, green: false };
  }
  return null;
}

/** An outline in the rust colour round a cube, to mark a tool that changes the world. */
function RedRing({ x, y, w }: { x: number; y: number; w: number }) {
  const h = w * 1.155;
  return <polygon points={`${x},${y - h} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h} ${x - w},${y + h / 2} ${x - w},${y - h / 2}`} fill="none" stroke="#d0683a" strokeWidth={4} strokeLinejoin="round" />;
}

/** The agent, five tools, and a human approval gate in front of send_email. */
export function AgentArchitectureToolsStage({ step, reduced, onLive }: StageProps) {
  const [approval, setApproval] = useState(true);
  const gate = gateActive(step, approval);
  const sent = emailsSent(step, approval);
  const label = useBn(
    `Agent with five tools, approval ${approval ? "on" : "off"}, ${sent} emails sent`,
    `পাঁচটা tool-সহ agent, approval ${approval ? "চালু" : "বন্ধ"}, ${sent}টা ইমেইল পাঠানো`,
  );
  const group = useBn("Approval for send_email", "send_email-এর approval");
  const onLabel = useBn("Approval on", "approval চালু");
  const offLabel = useBn("Approval off", "approval বন্ধ");
  const passes = notCalledTestPasses(step, approval);

  const lit = (id: ToolId) => (isWorldChanging(id) ? step >= 2 : step >= 1);
  const end = (id: ToolId): readonly [number, number] => [TOOL_X[id], END_Y];
  const toGate = linkPath(FROM.send_email, [474, 196], 0);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.55} active={step === 0 || step === 4} />
        {step >= GATE_STEP ? <Tile x={GATE.x} y={GATE.y + GATE.w * 0.75} w={GATE.w * 1.55} active={gate} /> : null}
        {TOOL_IDS.map((id) => (
          <Tile key={id} x={TOOL_X[id]} y={TOOL_Y + TOOL_W * 0.75} w={TOOL_W * 1.55} active={lit(id)} />
        ))}

        {TOOL_IDS.map((id) => {
          if (id === "send_email" && step >= GATE_STEP && gate) return null;
          const on = lit(id);
          const world = isWorldChanging(id);
          const state = !on ? "idle" : world ? "request" : "response";
          const path = linkPath(FROM[id], end(id), 0);
          return (
            <g key={id}>
              <Link id={`aat-link-${id}`} from={FROM[id]} to={end(id)} state={state} bend={0} />
              {!reduced && on && (!world || id === "send_email") ? <Traveller path={path} colour={world ? "#d0683a" : "#4f9a58"} reverse={!world} /> : null}
            </g>
          );
        })}
        {step >= GATE_STEP && gate ? (
          <g>
            <Link id="aat-link-gate-in" from={FROM.send_email} to={[474, 196]} state="request" bend={0} />
            <Link id="aat-link-gate-out" from={[510, 254]} to={[552, 284]} state="skipped" bend={0} />
            {!reduced ? <Traveller path={toGate} colour="#d0683a" /> : null}
          </g>
        ) : null}

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="yellow" icon="steps" active={step === 0 || step === 4} lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />]} />
        {STATE_PARTS.map((part, i) => (
          <Pill key={part} className="dts-hop" x={235} y={64 + i * 36} en={STATE_TXT[part]?.en ?? part} bn={STATE_TXT[part]?.bn ?? part} tone={step === 0 ? "green" : "paper"} />
        ))}
        {step === 4 ? <Pill className="dts-hop" x={605} y={78} en="decision point" bn="সিদ্ধান্তের জায়গা" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={605} y={114} en="+ neither fits" bn="+ কোনোটাই নয়" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={605} y={78} en="assert not called" bn="assert: কল হয়নি" tone={passes ? "green" : "paper"} /> : null}
        {step >= 2 && sent > 0 ? <Pill className="dts-hop" x={605} y={40} en={`emails sent · ${sent}`} bn={`ইমেইল পাঠানো · ${sent}`} /> : null}

        {step >= GATE_STEP ? (
          <g opacity={gate ? 1 : 0.45}>
            <IsoCube x={GATE.x} y={GATE.y} w={GATE.w} tone="green" active={gate} lines={[<SvgT key="a" en="Human" bn="মানুষ" />]} />
          </g>
        ) : null}

        {TOOL_IDS.map((id) => {
          const n = note(id, step, approval);
          const x = TOOL_X[id];
          return (
            <g key={id}>
              <IsoCube x={x} y={TOOL_Y} w={TOOL_W} tone={TOOL_TONE[id]} icon={TOOL_ICON[id]} active={lit(id)} dim={!lit(id)} lines={[]} />
              {isWorldChanging(id) && step >= 2 ? <RedRing x={x} y={TOOL_Y} w={TOOL_W} /> : null}
              <Pill x={x} y={TOOL_Y + TOOL_W * 1.155 + 24} en={id} bn={id} tone={isWorldChanging(id) ? "paper" : "green"} />
              {n ? <Pill className="dts-hop" x={x} y={TOOL_Y + TOOL_W * 1.155 + 58} en={n.text.en} bn={n.text.bn} tone={n.green ? "green" : "paper"} /> : null}
            </g>
          );
        })}
        <text x={400} y={488} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={`example numbers: ${EMAIL_PROMPTS} of ${VAGUE_PROMPTS} vague prompts call send_email`} bn={`নমুনা সংখ্যা: ${VAGUE_PROMPTS}টা অস্পষ্ট prompt-এর ${EMAIL_PROMPTS}টা send_email ডাকে`} />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={approval} aria-label={onLabel} onClick={() => { setApproval(true); onLive(true); }}>
          <T en="Approval on" bn="approval চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!approval} aria-label={offLabel} onClick={() => { setApproval(false); onLive(false); }}>
          <T en="Approval off" bn="approval বন্ধ" />
        </button>
      </div>
    </div>
  );
}
