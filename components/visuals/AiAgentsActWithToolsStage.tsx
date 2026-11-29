"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CALL_IDS, EXAMPLE_MS, TOOL_IDS, TOOL_KIND, callsAt, flowAt, missingAt, resultsNeeded, resultsSent, runMs, slotsAt, statusAt, type SlotState, type Status, type ToolId, type ToolLink } from "@/lib/visuals/ai-agents-act-with-tools";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const MODEL = { x: 100, y: 225, w: 52 };
const HARNESS = { x: 350, y: 225, w: 58 };
const TOOL_X = 660;
const TOOL_W = 50;
const TOOL_Y: Record<ToolId, number> = { get_ci_log: 95, query_bugs: 235, web_search: 375 };
const TOOL_TONE: Record<ToolId, Tone> = { get_ci_log: "blue", query_bugs: "green", web_search: "violet" };
const TOOL_ICON: Record<ToolId, IconName> = { get_ci_log: "server", query_bugs: "db", web_search: "globe" };
const KIND: Record<"client" | "mcp" | "server", Text> = {
  client: { en: "client tool", bn: "ক্লায়েন্ট টুল" },
  mcp: { en: "MCP tool", bn: "MCP টুল" },
  server: { en: "server tool", bn: "সার্ভার টুল" },
};
const STATUS: Record<Status, Text | null> = {
  idle: null,
  asked: { en: "asked for", bn: "চাওয়া হয়েছে" },
  running: { en: "running", bn: "চলছে" },
  waiting: { en: "waits its turn", bn: "পালার অপেক্ষা" },
  done: { en: "done", bn: "শেষ" },
  failed: { en: "HTTP 500", bn: "HTTP 500" },
  unsent: { en: "result not sent", bn: "ফলাফল যায়নি" },
};

const SLOT_X = [150, 270];
const SLOT_W = 110;

function slotFill(state: SlotState): string {
  return state === "ok" ? "#4f9a58" : state === "error" ? "#d0683a" : "none";
}

function modelNote(step: number): Text | null {
  if (step === 0) return { en: "reads 3 tools", bn: "৩টা টুল পড়ে" };
  if (step === 1) return { en: "stop_reason: tool_use", bn: "stop_reason: tool_use" };
  if (step === 3) return { en: "reads the result", bn: "ফলাফল পড়ে" };
  if (step === 4) return { en: "asks for 2 tools", bn: "২টা টুল চায়" };
  if (step === 6) return { en: "reads is_error: true", bn: "is_error: true পড়ে" };
  if (step === 7) return { en: `needs ${resultsNeeded(step)}, got ${resultsSent(step)}`, bn: `লাগে ${resultsNeeded(step)}, পেয়েছে ${resultsSent(step)}` };
  return null;
}

function harnessNote(step: number, parallel: boolean): Text | null {
  if (step === 2) return { en: "runs the tool", bn: "টুল চালায়" };
  if (step === 5) return parallel ? { en: `together · ${runMs(true)} ms`, bn: `একসঙ্গে · ${runMs(true)} ms` } : { en: `one by one · ${runMs(false)} ms`, bn: `একটা একটা করে · ${runMs(false)} ms` };
  if (step === 6) return { en: "no crash", bn: "crash নেই" };
  if (step === 7) return { en: `sends ${resultsSent(step)} of ${resultsNeeded(step)}`, bn: `পাঠায় ${resultsNeeded(step)}টার ${resultsSent(step)}টা` };
  return null;
}

function toolPill(link: ToolLink, tool: ToolId, step: number): Text | null {
  if (link === "idle") return null;
  if (link === "fail") return { en: "HTTP 500", bn: "HTTP 500" };
  if (link === "wait") return { en: `after ${EXAMPLE_MS.get_ci_log} ms`, bn: `${EXAMPLE_MS.get_ci_log} ms পরে` };
  if (step === 2) return { en: "run tool", bn: "টুল চালাও" };
  if (step === 3) return { en: "tool_result", bn: "tool_result" };
  return { en: `${EXAMPLE_MS[tool]} ms`, bn: `${EXAMPLE_MS[tool]} ms` };
}

/** The loop: the model asks for tools, the harness runs them and sends one tool_result for each tool_use. */
export function AiAgentsActWithToolsStage({ step, reduced, onLive }: StageProps) {
  const [parallel, setParallel] = useState(true);
  const calls = callsAt(step);
  const slots = slotsAt(step);
  const flow = flowAt(step, parallel);
  const mNote = modelNote(step);
  const hNote = harnessNote(step, parallel);
  const missing = missingAt(step);
  const sent = resultsSent(step);

  const label = useBn(
    `Tool calls: the model asks, the harness runs the tools, ${calls.length} tool_use and ${sent} tool_result`,
    `টুল কল: মডেল চায়, হার্নেস টুল চালায়, ${calls.length}টা tool_use আর ${sent}টা tool_result`,
  );
  const group = useBn("Run mode", "চালানোর ধরন");
  const readOnly = useBn("Read-only tools", "শুধু পড়ে এমন টুল");
  const changing = useBn("Tools that change things", "যে টুল কিছু বদলায়");

  const mA = [MODEL.x + MODEL.w + 10, 210] as const;
  const hA = [HARNESS.x - HARNESS.w - 10, 210] as const;
  const hB = [HARNESS.x - HARNESS.w - 10, 245] as const;
  const mB = [MODEL.x + MODEL.w + 10, 245] as const;
  const pathUse = linkPath(mA, hA, 0);
  const pathBack = linkPath(hB, mB, 0);
  const tipTools = flow.harnessToModel === "tools";
  const backState = flow.harnessToModel === "none" ? "idle" : tipTools ? "request" : "response";
  const backText: Text | null = tipTools
    ? { en: "3 tools", bn: "৩টা টুল" }
    : flow.harnessToModel === "results"
      ? { en: `tool_result × ${sent}`, bn: `tool_result × ${sent}` }
      : null;
  const useText: Text = calls.length > 1 ? { en: "tool_use × 2", bn: "tool_use × 2" } : { en: "tool_use", bn: "tool_use" };
  const anyTool = TOOL_IDS.some((t) => flow.tools[t] !== "idle");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 480" fontFamily="inherit">
        <IsoDefs />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={flow.modelToHarness || flow.harnessToModel !== "none"} />
        <Tile x={HARNESS.x} y={HARNESS.y + HARNESS.w * 0.75} w={HARNESS.w * 1.55} active={anyTool || flow.modelToHarness || flow.harnessToModel !== "none"} />
        {TOOL_IDS.map((id) => (
          <Tile key={id} x={TOOL_X} y={TOOL_Y[id] + TOOL_W * 0.75} w={TOOL_W * 1.55} active={flow.tools[id] !== "idle"} />
        ))}

        <Link id="tools-link-use" from={mA} to={hA} state={flow.modelToHarness ? "request" : "idle"} bend={0} />
        <Link id="tools-link-back" from={hB} to={mB} state={backState} bend={0} />
        {!reduced && flow.modelToHarness ? <Traveller path={pathUse} colour="#d0683a" /> : null}
        {!reduced && flow.harnessToModel !== "none" ? <Traveller path={pathBack} colour={tipTools ? "#d0683a" : "#4f9a58"} /> : null}
        {flow.modelToHarness ? <Pill className="dts-hop" x={(mA[0] + hA[0]) / 2} y={mA[1] - 22} en={useText.en} bn={useText.bn} /> : null}
        {backText ? <Pill className="dts-hop" x={(hB[0] + mB[0]) / 2} y={hB[1] + 22} en={backText.en} bn={backText.bn} tone={tipTools ? "paper" : "green"} /> : null}

        {TOOL_IDS.map((id) => {
          const a = [HARNESS.x + HARNESS.w + 8, HARNESS.y] as const;
          const b = [TOOL_X - TOOL_W - 10, TOOL_Y[id]] as const;
          const link = flow.tools[id];
          const state = link === "ok" ? "response" : link === "run" || link === "fail" ? "request" : "idle";
          const pill = toolPill(link, id, step);
          const path = linkPath(a, b, 0);
          return (
            <g key={id}>
              <Link id={`tools-link-${id}`} from={a} to={b} state={state} bend={0} />
              {!reduced && (link === "run" || link === "ok") ? <Traveller path={path} reverse={link === "ok"} colour={link === "ok" ? "#4f9a58" : "#d0683a"} /> : null}
              {pill ? <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} en={pill.en} bn={pill.bn} tone={link === "ok" ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="user" active={flow.modelToHarness || flow.harnessToModel !== "none"} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        {mNote ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 20} en={mNote.en} bn={mNote.bn} tone={step === 7 ? "paper" : "green"} /> : null}

        <IsoCube x={HARNESS.x} y={HARNESS.y} w={HARNESS.w} tone="yellow" icon="steps" active={anyTool || flow.modelToHarness} lines={[<SvgT key="a" en="Harness" bn="হার্নেস" />]} />
        {hNote ? <Pill className="dts-hop" x={HARNESS.x} y={HARNESS.y + HARNESS.w * 1.155 + 20} en={hNote.en} bn={hNote.bn} /> : null}

        {TOOL_IDS.map((id) => {
          const status = statusAt(id, step, parallel);
          const text = STATUS[status];
          const kind = KIND[TOOL_KIND[id]];
          return (
            <g key={id}>
              <IsoCube x={TOOL_X} y={TOOL_Y[id]} w={TOOL_W} tone={TOOL_TONE[id]} icon={TOOL_ICON[id]} active={status === "running" || status === "asked"} dim={calls.length > 0 && !calls.includes(id)} lines={[<SvgT key="a" en={id} bn={id} />, <SvgT key="b" en={kind.en} bn={kind.bn} />]} />
              {text ? <Pill className="dts-hop" x={TOOL_X} y={TOOL_Y[id] + TOOL_W * 1.155 + 20} en={text.en} bn={text.bn} tone={status === "done" ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        {/* The ledger: each tool_use needs one tool_result. */}
        <text x={30} y={352} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="Each tool_use needs one tool_result" bn="প্রতিটা tool_use-এর একটা tool_result লাগে" />
        </text>
        <text x={30} y={391} fontSize="12" fontWeight="700" fill="#1d1b18">
          <SvgT en="tool_use" bn="tool_use" />
        </text>
        <text x={30} y={431} fontSize="12" fontWeight="700" fill="#1d1b18">
          <SvgT en="tool_result" bn="tool_result" />
        </text>
        {calls.length === 0 ? (
          <text x={SLOT_X[0]} y={391} fontSize="12" fill="#6b6459">
            <SvgT en="no calls yet" bn="এখনো কোনো কল নেই" />
          </text>
        ) : null}
        {calls.map((_, i) => {
          const state = slots[i] ?? "pending";
          const x = SLOT_X[i] ?? 150;
          const lost = state === "missing";
          return (
            <g key={i}>
              <rect x={x} y={374} width={SLOT_W} height={26} rx={6} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
              <text x={x + SLOT_W / 2} y={391} textAnchor="middle" fontSize="12" fontWeight="700" fill="#fffaf2">
                {CALL_IDS[i]}
              </text>
              <rect x={x} y={414} width={SLOT_W} height={26} rx={6} fill={slotFill(state)} stroke={lost ? "#d0683a" : state === "pending" ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={state === "ok" || state === "error" ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              <text x={x + SLOT_W / 2} y={431} textAnchor="middle" fontSize="12" fontWeight="700" fill={state === "ok" || state === "error" ? "#fffaf2" : lost ? "#a8503a" : "#6b6459"}>
                {state === "ok" ? `${CALL_IDS[i]} ✓` : state === "error" ? `${CALL_IDS[i]} ✗` : <SvgT en={lost ? "missing" : "waiting"} bn={lost ? "নেই" : "অপেক্ষা"} />}
              </text>
            </g>
          );
        })}
        {missing > 0 ? (
          <text x={30} y={466} fontSize="12" fontWeight="700" fill="#a8503a">
            <SvgT en="✗ tool_use without a tool_result" bn="✗ tool_result ছাড়া tool_use" />
          </text>
        ) : null}
        {step === 6 ? (
          <text x={30} y={466} fontSize="12" fontWeight="700" fill="#34302b">
            <SvgT en="✗ is_error: true, still a result" bn="✗ is_error: true, তবু একটা ফলাফল" />
          </text>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={parallel} aria-label={readOnly} onClick={() => { setParallel(true); onLive(true); }}>
          <T en="Read-only tools" bn="শুধু পড়ে এমন টুল" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!parallel} aria-label={changing} onClick={() => { setParallel(false); onLive(false); }}>
          <T en="Tools that change things" bn="যে টুল কিছু বদলায়" />
        </button>
      </div>
    </div>
  );
}
