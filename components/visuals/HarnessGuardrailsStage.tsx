"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_PARALLEL,
  EXAMPLE_PARALLEL_TOKENS,
  LINK_IDS,
  activeNode,
  agentState,
  inputBadge,
  linkStates,
  movingLinks,
  reachedNodes,
  tokensBeforeHalt,
  type LinkId,
  type NodeId,
} from "@/lib/visuals/harness-guardrails";
import type { IconName } from "./icons";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };
type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly Text[] };

const USER = { x: 105, y: 400 };
const POS: Record<Exclude<NodeId, "user">, Place> = {
  input: { x: 255, y: 200, w: 48, tone: "blue", icon: "tick", face: [{ en: "Input", bn: "ইনপুট" }, { en: "check", bn: "চেক" }] },
  agent: { x: 445, y: 290, w: 60, tone: "yellow", icon: "server", face: [{ en: "Agent", bn: "এজেন্ট" }] },
  tool: { x: 700, y: 370, w: 48, tone: "green", icon: "db", face: [{ en: "Tool", bn: "টুল" }, { en: "refund", bn: "রিফান্ড" }] },
  person: { x: 640, y: 110, w: 48, tone: "violet", icon: "user", face: [{ en: "Person", bn: "মানুষ" }, { en: "approval", bn: "অনুমোদন" }] },
};

const CENTRE = (id: NodeId): readonly [number, number] => (id === "user" ? [USER.x, USER.y - 20] : [POS[id].x, POS[id].y]);
/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: NodeId, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = CENTRE(id);
  const r = id === "user" ? 62 : POS[id].w + 10;
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

const ENDS: Record<LinkId, readonly [NodeId, NodeId]> = {
  in: ["user", "input"],
  check: ["input", "agent"],
  tool: ["agent", "tool"],
  approve: ["agent", "person"],
  reply: ["agent", "user"],
};

function linkPill(id: LinkId, step: number): Text | null {
  if (id === "tool") {
    if (step === 3) return { en: "check before ✓", bn: "আগে চেক ✓" };
    if (step === 4) return { en: "check after ✓", bn: "পরে চেক ✓" };
    if (step === 7) return { en: "PreToolUse: deny", bn: "PreToolUse: ব্লক" };
  }
  if (id === "reply" && step === 4) return { en: "output check ✓", bn: "আউটপুট চেক ✓" };
  if (id === "approve") {
    if (step === 5) return { en: "needs_approval", bn: "needs_approval" };
    if (step === 6) return { en: "rejected", bn: "বাতিল" };
  }
  return null;
}

function inputNote(step: number, parallel: boolean): Text {
  if (step === 0) return { en: "checks the prompt", bn: "প্রম্পট চেক করে" };
  if (step === 1) return parallel ? { en: "run_in_parallel=True", bn: "run_in_parallel=True" } : { en: "run_in_parallel=False", bn: "run_in_parallel=False" };
  if (step === 2) return { en: "tripwire!", bn: "ট্রিপওয়্যার!" };
  if (step === 7) return { en: "UserPromptSubmit", bn: "UserPromptSubmit" };
  return { en: "passed", bn: "পাস" };
}

function agentNote(step: number, parallel: boolean): Text | null {
  if (step === 1) return parallel ? { en: "runs with the check", bn: "চেকের সাথে চলে" } : { en: "waits for the check", bn: "চেকের জন্য অপেক্ষা" };
  if (step === 2) {
    return parallel
      ? { en: `${tokensBeforeHalt(true)} tokens spent`, bn: `${tokensBeforeHalt(true)} টোকেন খরচ` }
      : { en: `never ran · ${tokensBeforeHalt(false)} tokens`, bn: `চলেইনি · ${tokensBeforeHalt(false)} টোকেন` };
  }
  if (step === 3) return { en: "asks for a tool", bn: "টুল চায়" };
  if (step === 4) return { en: "reply ready", bn: "উত্তর তৈরি" };
  if (step === 5) return { en: "paused", bn: "থেমে আছে" };
  if (step === 6) return { en: "gets “rejected”", bn: "পায় “rejected”" };
  if (step === 7) return { en: "silent ≠ approved", bn: "চুপ ≠ অনুমোদন" };
  return null;
}

function toolNote(step: number): Text | null {
  if (step === 3) return { en: "check comes first", bn: "আগে চেক হয়" };
  if (step === 4) return { en: "ran · result checked", bn: "চলল · ফল চেক হলো" };
  return null;
}

function personNote(step: number): Text | null {
  if (step === 5) return { en: "waiting for a person", bn: "মানুষের অপেক্ষায়" };
  if (step === 6) return { en: "said no", bn: "না বলল" };
  return null;
}

/** A small round badge on a cube corner: a tick (passed) or a cross (stopped). */
function Badge({ x, y, kind }: { x: number; y: number; kind: "pass" | "fail" }) {
  return (
    <g>
      <circle cx={x} cy={y} r={12} fill={kind === "pass" ? "#4f9a58" : "#d0683a"} stroke="#1d1b18" strokeWidth={2} />
      {kind === "pass" ? (
        <Glyph name="tick" x={x} y={y} size={14} colour="#ffffff" />
      ) : (
        <path d={`M${x - 4.5} ${y - 4.5}L${x + 4.5} ${y + 4.5}M${x + 4.5} ${y - 4.5}L${x - 4.5} ${y + 4.5}`} stroke="#ffffff" strokeWidth={2.4} strokeLinecap="round" />
      )}
    </g>
  );
}

/** Layers of checks around one agent, with a switch for a parallel or a first input check. */
export function HarnessGuardrailsStage({ step, reduced, onLive }: StageProps) {
  const [parallel, setParallel] = useState<boolean>(DEFAULT_PARALLEL);
  const reached = reachedNodes(step, parallel);
  const states = linkStates(step, parallel);
  const moving = movingLinks(step, parallel);
  const active = activeNode(step);
  const agent = agentState(step, parallel);
  const badge = inputBadge(step);
  const tripped = step === 2;
  const showBar = step === 2;
  const barFill = Math.round((120 * tokensBeforeHalt(parallel)) / EXAMPLE_PARALLEL_TOKENS);

  const label = useBn("Request passing input, tool and output checks and an approval gate", "ইনপুট, টুল ও আউটপুট চেক আর অনুমোদনের গেটের ভেতর দিয়ে একটা অনুরোধ");
  const group = useBn("run_in_parallel switch", "run_in_parallel সুইচ (switch)");
  const onLabel = useBn("run_in_parallel on", "run_in_parallel চালু");
  const offLabel = useBn("run_in_parallel off", "run_in_parallel বন্ধ");

  const agentNoteText = agentNote(step, parallel);
  const toolNoteText = step === 7 ? { en: "rm -rf blocked", bn: "rm -rf ব্লক" } : toolNote(step);
  const personNoteText = personNote(step);
  const iNote = inputNote(step, parallel);
  const promptText: Text = tripped ? { en: "risky prompt", bn: "ঝুঁকির প্রম্পট" } : step === 7 ? { en: "rm -rf …", bn: "rm -rf …" } : { en: "your prompt", bn: "আপনার প্রম্পট" };
  const showPrompt = step <= 2 || step === 7;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={USER.x} y={USER.y + 28} w={104} active={active === "user"} />
        {(["input", "agent", "tool", "person"] as const).map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={active === id} />
        ))}

        {LINK_IDS.map((id) => {
          const [from, to] = ENDS[id];
          const a = anchor(from, CENTRE(to));
          const b = anchor(to, CENTRE(from));
          const state = states[id];
          const forward = linkPath(a, b);
          const reverse = state === "response" && (id === "tool" || id === "approve");
          const showDot = !reduced && moving.includes(id);
          const mid: readonly [number, number] = [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100];
          const pill = linkPill(id, step);
          return (
            <g key={id}>
              <Link id={`hg-link-${id}`} from={a} to={b} state={state} />
              {showDot ? <Traveller path={forward} reverse={reverse} colour={state === "request" ? "#d0683a" : "#4f9a58"} /> : null}
              {pill ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={pill.en} bn={pill.bn} tone={id === "tool" && step === 7 ? "paper" : "green"} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={USER.x} y={USER.y} active={active === "user"} />
        <Pill x={USER.x} y={USER.y + 78} en="you" bn="আপনি" tone="green" />
        {showPrompt ? <Pill className="dts-hop" x={70} y={290} en={promptText.en} bn={promptText.bn} /> : null}

        {(["input", "agent", "tool", "person"] as const).map((id) => {
          const place = POS[id];
          const isReached = reached.includes(id);
          const dim = !isReached || (id === "agent" && agent === "off") || (id === "tool" && states.tool === "skipped");
          return (
            <IsoCube
              key={id}
              x={place.x}
              y={place.y}
              w={place.w}
              tone={place.tone}
              icon={place.icon}
              active={active === id}
              dim={dim}
              lines={place.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)}
            />
          );
        })}

        <Badge x={303} y={150} kind={badge} />
        {step === 4 ? <Badge x={748} y={328} kind="pass" /> : null}
        {step === 6 ? <Badge x={688} y={85} kind="fail" /> : null}
        {step === 6 || step === 7 ? <Badge x={748} y={328} kind="fail" /> : null}

        <Pill className="dts-hop" x={POS.input.x} y={POS.input.y - POS.input.w * 1.155 - 18} en={iNote.en} bn={iNote.bn} tone={tripped ? "paper" : "green"} />
        {agentNoteText ? <Pill className="dts-hop" x={POS.agent.x} y={POS.agent.y + POS.agent.w * 1.155 + 22} en={agentNoteText.en} bn={agentNoteText.bn} tone={step === 2 && parallel ? "paper" : "green"} /> : null}
        {toolNoteText ? <Pill className="dts-hop" x={POS.tool.x} y={POS.tool.y + POS.tool.w * 1.155 + 22} en={toolNoteText.en} bn={toolNoteText.bn} tone={step === 4 ? "green" : "paper"} /> : null}
        {personNoteText ? <Pill className="dts-hop" x={POS.person.x} y={POS.person.y - POS.person.w * 1.155 - 18} en={personNoteText.en} bn={personNoteText.bn} /> : null}

        {showBar ? (
          <g>
            <rect x={POS.agent.x - 60} y={POS.agent.y + POS.agent.w * 1.155 + 40} width={120} height={12} rx={6} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
            {barFill > 0 ? <rect x={POS.agent.x - 60} y={POS.agent.y + POS.agent.w * 1.155 + 40} width={barFill} height={12} rx={6} fill="#d0683a" stroke="#46413b" strokeWidth={2} /> : null}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={parallel} aria-label={onLabel} onClick={() => { setParallel(true); onLive(true); }}>
          <T en="run_in_parallel: on" bn="run_in_parallel: চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!parallel} aria-label={offLabel} onClick={() => { setParallel(false); onLive(false); }}>
          <T en="run_in_parallel: off" bn="run_in_parallel: বন্ধ" />
        </button>
      </div>
    </div>
  );
}
