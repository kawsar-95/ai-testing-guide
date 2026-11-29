"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_SERVERS,
  MAX_OUTPUT_TOKENS,
  MAX_SERVERS,
  RESULT_TOKENS,
  SERVER_IDS,
  TOKENS_PER_TOOL,
  TOOLS,
  WARN_TOKENS,
  WINDOW_TOKENS,
  allDefinitionTokens,
  connectedCount,
  connectedIds,
  contextTokens,
  fmt,
  loadedTokens,
  needsSignIn,
  percentOfWindow,
  resultTokens,
  type ServerId,
} from "@/lib/visuals/extend-mcp-servers";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };
type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [Text, Text] };

const SERVER_W = 50;
const POS: Record<ServerId, Place> = {
  jira: { x: 130, y: 120, w: SERVER_W, tone: "blue", icon: "steps", face: [{ en: "Jira", bn: "Jira" }, { en: "server", bn: "সার্ভার" }] },
  db: { x: 130, y: 310, w: SERVER_W, tone: "green", icon: "db", face: [{ en: "Test DB", bn: "টেস্ট DB" }, { en: "DBHub", bn: "DBHub" }] },
  playwright: { x: 670, y: 120, w: SERVER_W, tone: "violet", icon: "globe", face: [{ en: "Playwright", bn: "Playwright" }, { en: "server", bn: "সার্ভার" }] },
  github: { x: 670, y: 310, w: SERVER_W, tone: "blue", icon: "server", face: [{ en: "GitHub", bn: "GitHub" }, { en: "server", bn: "সার্ভার" }] },
};
const CLAUDE = { x: 400, y: 200, w: 58 };

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(from: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

const BAR = { x: 80, y: 440, w: 640, h: 22 };
const barWidth = (tokens: number): number => Math.round(((tokens / WINDOW_TOKENS) * BAR.w) * 100) / 100;

/** What each server says above its cube. */
function status(step: number, id: ServerId): Text {
  if (id === "jira" && needsSignIn(step)) return { en: "! Needs authentication", bn: "! সাইন-ইন দরকার" };
  return { en: "✔ Connected", bn: "✔ সংযুক্ত" };
}

/** What each server says below its cube: the tool count, then (last step) the access it should have. */
function below(step: number, id: ServerId): Text | null {
  if (step >= 7) {
    if (id === "jira") return { en: "least privilege", bn: "সবচেয়ে কম অ্যাক্সেস" };
    if (id === "db") return { en: "read-only user", bn: "read-only ইউজার" };
    if (id === "github") return { en: "fine-grained token", bn: "fine-grained টোকেন" };
    return { en: "no security boundary", bn: "সুরক্ষা সীমা নয়" };
  }
  if (id === "jira" && needsSignIn(step)) return null;
  return { en: `${TOOLS[id]} tools`, bn: `${TOOLS[id]}টি টুল` };
}

/** One Claude Code cube, up to four MCP servers, and the context bar. A slider sets how many servers are connected. */
export function ExtendMcpServersStage({ step, reduced, onLive }: StageProps) {
  const [servers, setServers] = useState(DEFAULT_SERVERS);
  const n = connectedCount(step, servers);
  const ids = connectedIds(step, servers);
  const loaded = loadedTokens(step, servers);
  const results = resultTokens(step, servers);
  const total = contextTokens(step, servers);
  const everything = allDefinitionTokens(step, servers);
  const jiraCall = step === 4 && ids.includes("jira");
  const dbCall = step === 5 && ids.includes("db");
  const returning = step === 6;
  const entering = step >= 4 && step <= 6 && results > 0;

  const label = useBn(`MCP servers around Claude Code, ${n} connected, ${fmt(total)} tokens in context`, `Claude Code-এর চারপাশে MCP সার্ভার, ${n}টি সংযুক্ত, কনটেক্সটে ${fmt(total)} টোকেন`);
  const group = useBn("Servers connected", "সংযুক্ত সার্ভার");
  const sliderLabel = useBn("Servers connected (slider)", "সংযুক্ত সার্ভার (স্লাইডার)");

  const claudeC = [CLAUDE.x, CLAUDE.y] as const;
  const barA = [CLAUDE.x, CLAUDE.y + CLAUDE.w * 1.155 + 6] as const;
  const barB = [CLAUDE.x, BAR.y - 6] as const;
  const barPath = linkPath(barA, barB, 0);

  const loadedW = loaded > 0 ? Math.max(3, barWidth(loaded)) : 0;
  const resultW = results > 0 ? Math.max(3, barWidth(results)) : 0;
  const ghostW = step >= 3 && everything > 0 ? Math.max(3, barWidth(everything)) : 0;
  const bracketW = barWidth(MAX_OUTPUT_TOKENS);
  const slide = reduced ? undefined : { transition: "width 300ms ease" };

  const clauseTop: Text | null = n === 0 ? { en: "no servers yet", bn: "এখনো সার্ভার নেই" } : step === 7 ? { en: "review what it proposes", bn: "প্রস্তাব দেখে নিন" } : step >= 3 ? { en: "tool search: on", bn: "টুল সার্চ: চালু" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 0.75} w={CLAUDE.w * 1.55} active />
        {ids.map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + POS[id].w * 0.75} w={POS[id].w * 1.55} active={(id === "jira" && jiraCall) || (id === "db" && dbCall)} />
        ))}

        {ids.map((id) => {
          const p = POS[id];
          const a = anchor(claudeC, CLAUDE.w + 10, [p.x, p.y]);
          const b = anchor([p.x, p.y], p.w + 10, claudeC);
          const calling = (id === "jira" && jiraCall) || (id === "db" && dbCall);
          const answering = returning && (id === "jira" || id === "db");
          const waiting = id === "jira" && needsSignIn(step);
          const state = waiting ? "idle" : calling ? "request" : "response";
          const path = linkPath(a, b, 0);
          const mid: readonly [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          const resultText = id === "jira" || id === "db" ? `${fmt(RESULT_TOKENS[id])} tok` : "";
          const midText: Text | null = calling ? (id === "jira" ? { en: "PROJ-421", bn: "PROJ-421" } : { en: "query · LIMIT 20", bn: "কুয়েরি · LIMIT 20" }) : answering ? { en: resultText, bn: resultText } : null;
          return (
            <g key={id}>
              <Link id={`mcp-link-${id}`} from={a} to={b} state={state} bend={0} />
              {!reduced && (calling || answering) ? <Traveller path={path} reverse={answering} colour={answering ? "#4f9a58" : "#d0683a"} /> : null}
              {midText ? <Pill className="dts-hop" x={mid[0]} y={mid[1] - 20} en={midText.en} bn={midText.bn} tone={answering ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone="yellow" icon="level" active lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en="Code" bn="কোড" />]} />
        {clauseTop ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y - CLAUDE.w * 1.155 - 18} en={clauseTop.en} bn={clauseTop.bn} tone={n === 0 ? "paper" : "green"} /> : null}

        {ids.map((id) => {
          const p = POS[id];
          const st = status(step, id);
          const bl = below(step, id);
          const active = (id === "jira" && jiraCall) || (id === "db" && dbCall);
          return (
            <g key={id}>
              <IsoCube x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={active} dim={id === "jira" && needsSignIn(step)} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              <Pill className="dts-hop" x={p.x} y={p.y - p.w * 1.155 - 18} en={st.en} bn={st.bn} tone={id === "jira" && needsSignIn(step) ? "paper" : "green"} />
              {bl ? <Pill className="dts-hop" x={p.x} y={p.y + p.w * 1.155 + 18} en={bl.en} bn={bl.bn} /> : null}
            </g>
          );
        })}

        {/* The context bar: the window is 200,000 tokens (example). */}
        <text x={BAR.x} y={BAR.y - 10} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="context window (example: 200,000 tokens)" bn="কনটেক্সট উইন্ডো (নমুনা: 200,000 টোকেন)" />
        </text>
        <text x={BAR.x + BAR.w} y={BAR.y - 10} textAnchor="end" fontSize="12" fontWeight="800" fill="#1d1b18">
          <SvgT en={`${percentOfWindow(total)} used`} bn={`${percentOfWindow(total)} ব্যবহৃত`} />
        </text>
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
        {loadedW > 0 ? <rect x={BAR.x} y={BAR.y} width={loadedW} height={BAR.h} rx={3} fill="#7fa9d6" style={slide} /> : null}
        {resultW > 0 ? <rect x={BAR.x + loadedW} y={BAR.y} width={resultW} height={BAR.h} rx={3} fill="#d0683a" style={slide} /> : null}
        {ghostW > 0 ? <rect x={BAR.x} y={BAR.y} width={ghostW} height={BAR.h} rx={4} fill="none" stroke="#46413b" strokeWidth={2} strokeDasharray="5 4" style={slide} /> : null}

        {!reduced && entering ? <Traveller path={barPath} colour="#4f9a58" /> : null}
        {entering ? <Link id="mcp-link-context" from={barA} to={barB} state="response" bend={0} /> : null}
        {entering ? <Pill className="dts-hop" x={CLAUDE.x + 70} y={(barA[1] + barB[1]) / 2 + 14} en="into context" bn="কনটেক্সটে ঢোকে" tone="green" /> : null}

        {step === 6 ? (
          <g>
            <path d={`M${BAR.x} ${BAR.y + BAR.h + 8}V${BAR.y + BAR.h + 16}H${BAR.x + bracketW}V${BAR.y + BAR.h + 8}`} fill="none" stroke="#1d1b18" strokeWidth={2} strokeLinejoin="round" />
            <text x={BAR.x + bracketW + 10} y={BAR.y + BAR.h + 20} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`one result: warning above ${fmt(WARN_TOKENS)}, maximum ${fmt(MAX_OUTPUT_TOKENS)}`} bn={`একটা ফলাফল: ${fmt(WARN_TOKENS)}-এর বেশি হলে সতর্কতা, সর্বোচ্চ ${fmt(MAX_OUTPUT_TOKENS)}`} />
            </text>
          </g>
        ) : null}

        {/* Legend */}
        <g fontSize="12" fill="#34302b">
          <rect x={BAR.x} y={490} width={14} height={14} rx={3} fill="#7fa9d6" stroke="#46413b" strokeWidth={1.5} />
          <text x={BAR.x + 22} y={502}>
            <SvgT en="definitions loaded" bn="লোড হওয়া সংজ্ঞা" />
          </text>
          <rect x={BAR.x + 190} y={490} width={14} height={14} rx={3} fill="#d0683a" stroke="#46413b" strokeWidth={1.5} />
          <text x={BAR.x + 212} y={502}>
            <SvgT en="results" bn="ফলাফল" />
          </text>
          <rect x={BAR.x + 300} y={490} width={14} height={14} rx={3} fill="none" stroke="#46413b" strokeWidth={1.5} strokeDasharray="3 3" />
          <text x={BAR.x + 322} y={502}>
            <SvgT en={`all definitions · ${fmt(TOKENS_PER_TOOL)} tok each (example)`} bn={`সব সংজ্ঞা · প্রতিটা ${fmt(TOKENS_PER_TOOL)} tok (নমুনা)`} />
          </text>
        </g>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Servers" bn="সার্ভার" />
          </span>
          <input
            type="range"
            min={0}
            max={MAX_SERVERS}
            step={1}
            value={servers}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setServers(v);
              onLive(v);
            }}
          />
          <output aria-hidden="true">
            {servers} / {SERVER_IDS.length}
          </output>
        </label>
      </div>
    </div>
  );
}
