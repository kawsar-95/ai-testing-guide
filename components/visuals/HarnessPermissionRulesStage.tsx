"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CALLS,
  MODE_NAME,
  ORDER,
  RULES,
  callFor,
  checkedCount,
  decide,
  gateState,
  matchesRule,
  reachesShell,
  DEFAULT_CALL_ID,
  type GateState,
  type ListName,
  type Rule,
} from "@/lib/visuals/harness-permission-rules";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { IconName } from "./icons";
import type { StageProps } from "./StepVisual";

const MODEL = { x: 90, y: 240, w: 44 };
const GATE_X: Record<ListName, number> = { deny: 250, ask: 400, allow: 550 };
const GATE_Y = 240;
const GATE_W = 42;
const MODE = { x: 710, y: 240, w: 40 };
const SHELL = { x: 550, y: 400, w: 46 };

const GATE_TONE: Record<ListName, Tone> = { deny: "violet", ask: "yellow", allow: "green" };
const GATE_ICON: Record<ListName, IconName> = { deny: "plus", ask: "user", allow: "tick" };
const LIST_COLOUR: Record<ListName, string> = { deny: "#d0683a", ask: "#c99a2e", allow: "#4f9a58" };
const LIST_TINT: Record<ListName, string> = { deny: "#f6d6c6", ask: "#f7e3a8", allow: "#cfe3b2" };

/** A rule written in a list. It lights up when its list was checked and its pattern fits the call. */
function RulePill({ x, y, en, bn, list, mode }: { x: number; y: number; en: string; bn: string; list: ListName; mode: "plain" | "win" | "lost" | "empty" }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  const col = LIST_COLOUR[list];
  const fill = mode === "win" ? LIST_TINT[list] : "#fffaf2";
  const stroke = mode === "plain" ? "#46413b" : mode === "empty" ? "#c6bbac" : col;
  return (
    <g className="dts-hop" opacity={mode === "empty" ? 0.8 : 1}>
      {mode === "win" ? <rect x={x - width / 2 + 1.5} y={y - 11 + 2.5} width={width} height="22" rx="11" fill="#1d1b18" /> : null}
      <rect x={x - width / 2} y={y - 11} width={width} height="22" rx="11" fill={fill} stroke={stroke} strokeWidth={mode === "win" ? 2.6 : mode === "plain" ? 1.5 : 2} strokeDasharray={mode === "lost" || mode === "empty" ? "4 3" : undefined} />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

const STATUS: Record<string, { en: string; bn: string }> = {
  deny: { en: "blocked", bn: "আটকানো" },
  ask: { en: "asks you", bn: "জিজ্ঞেস করে" },
  allow: { en: "allowed", bn: "অনুমোদিত" },
  pass: { en: "no match", bn: "মিল নেই" },
  skipped: { en: "not reached", bn: "পৌঁছায়নি" },
  loses: { en: "also fits: loses", bn: "মেলে, কিন্তু হারে" },
  sandboxed: { en: "in sandbox", bn: "স্যান্ডবক্সে" },
};

const GATE_NAME: Record<ListName, { en: string; bn: string }> = {
  deny: { en: "deny", bn: "deny" },
  ask: { en: "ask", bn: "ask" },
  allow: { en: "allow", bn: "allow" },
};

function ruleMode(rule: Rule, listIndex: number, checked: number, fits: boolean, winner: Rule | null): "plain" | "win" | "lost" {
  if (!fits || listIndex >= checked) return "plain";
  return winner && winner.id === rule.id ? "win" : "lost";
}

/** Deny, ask and allow gates in a row, the mode after them, and a sandbox around the Bash shell. */
export function HarnessPermissionRulesStage({ step, reduced, onLive }: StageProps) {
  const [callId, setCallId] = useState<string>(DEFAULT_CALL_ID);
  const c = callFor(callId);
  const d = decide(c);
  const checked = checkedCount(step);
  const viaMode = d.winnerIndex >= ORDER.length;
  const reaches = reachesShell(c);
  const sandboxOn = step >= 6;
  const modeOn = step >= 4;

  const label = useBn(
    `Permission check of the call ${c.pill}: decided by ${d.by}, outcome ${d.outcome}`,
    `${c.pill} কলের permission যাচাই: সিদ্ধান্ত নিয়েছে ${d.by}, ফল ${d.outcome}`,
  );
  const group = useBn("Choose a call", "একটা কল বেছে নিন");
  const callLabels = CALLS.map((k) => (k.tool === "Read" ? { en: `Read: ${k.arg}`, bn: `ফাইল পড়া: ${k.arg}` } : { en: `Bash: ${k.arg}`, bn: `Bash কমান্ড: ${k.arg}` }));
  const callAria = [
    useBn(`Call ${CALLS[0].pill}`, `কল ${CALLS[0].pill}`),
    useBn(`Call ${CALLS[1].pill}`, `কল ${CALLS[1].pill}`),
    useBn(`Call ${CALLS[2].pill}`, `কল ${CALLS[2].pill}`),
    useBn(`Call ${CALLS[3].pill}`, `কল ${CALLS[3].pill}`),
  ];

  // Which link carries the call right now (0 into deny, 1 into ask, 2 into allow, 3 into mode, 4 into the shell).
  const lastGate = Math.min(d.winnerIndex, Math.max(checked - 1, 0), 2);
  const activeLink = sandboxOn && reaches ? 4 : modeOn && viaMode ? 3 : lastGate;
  const dotColour = d.outcome === "allow" && step >= 3 ? "#4f9a58" : "#d0683a";

  const rowL = (x1: number, x2: number): { a: readonly [number, number]; b: readonly [number, number]; path: string } => {
    const a = [x1, GATE_Y] as const;
    const b = [x2, GATE_Y] as const;
    return { a, b, path: linkPath(a, b, 0) };
  };
  const links = [
    rowL(MODEL.x + MODEL.w + 8, GATE_X.deny - GATE_W - 8),
    rowL(GATE_X.deny + GATE_W + 8, GATE_X.ask - GATE_W - 8),
    rowL(GATE_X.ask + GATE_W + 8, GATE_X.allow - GATE_W - 8),
    rowL(GATE_X.allow + GATE_W + 8, MODE.x - MODE.w - 8),
    (() => {
      const a = [SHELL.x, GATE_Y + GATE_W * 1.155 + 8] as const;
      const b = [SHELL.x, SHELL.y - SHELL.w * 1.155 - 8] as const;
      return { a, b, path: linkPath(a, b, 0) };
    })(),
  ];
  const linkState = (i: number): "idle" | "request" | "response" | "skipped" => {
    if (i === 0) return "request";
    if (i === 1 || i === 2) {
      if (checked < 2) return "idle";
      return d.winnerIndex >= i ? "request" : "skipped";
    }
    if (i === 3) return !modeOn ? "idle" : viaMode ? "request" : "skipped";
    return !sandboxOn ? "idle" : reaches ? "request" : "skipped";
  };

  const gateStatus = (list: ListName, i: number): { en: string; bn: string } | null => {
    const st: GateState = gateState(step, c, i);
    if (st === "idle") return null;
    if (st === "match") return list === "allow" && sandboxOn && reaches ? STATUS.sandboxed : STATUS[list];
    if (st === "pass") return STATUS.pass;
    const allowFits = list === "allow" && RULES.some((r) => r.list === "allow" && matchesRule(c, r));
    return allowFits && step >= 3 ? STATUS.loses : STATUS.skipped;
  };

  const modeTop = modeOn ? (viaMode ? { en: "no rule matched", bn: "কোনো rule মেলেনি" } : { en: "not needed", bn: "লাগেনি" }) : null;
  const modeBottom = modeOn && viaMode ? STATUS.ask : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={step === 0} />
        {ORDER.map((list, i) => (
          <Tile key={list} x={GATE_X[list]} y={GATE_Y + GATE_W * 0.75} w={GATE_W * 1.55} active={gateState(step, c, i) === "match"} />
        ))}
        <Tile x={MODE.x} y={MODE.y + MODE.w * 0.75} w={MODE.w * 1.55} active={modeOn && viaMode} />
        <Tile x={SHELL.x} y={SHELL.y + SHELL.w * 0.75} w={SHELL.w * 1.55} active={sandboxOn && reaches} />

        {/* The harness encloses the three lists from step 5: the model cannot reach inside. */}
        {step >= 5 ? <rect x={178} y={85} width={457} height={253} rx={18} fill="none" stroke="#46413b" strokeWidth={2} strokeDasharray="8 6" opacity={0.7} /> : null}

        {/* The sandbox: a dashed diamond around the Bash shell. */}
        {sandboxOn ? <polygon points={`${SHELL.x - 150},${SHELL.y + 10} ${SHELL.x},${SHELL.y - 65} ${SHELL.x + 150},${SHELL.y + 10} ${SHELL.x},${SHELL.y + 85}`} fill="#4f9a58" fillOpacity={0.08} stroke="#4f9a58" strokeWidth={2.4} strokeDasharray="9 6" strokeLinejoin="round" /> : null}

        {links.map((l, i) => {
          const state = linkState(i);
          const showDot = !reduced && i === activeLink && state === "request";
          return (
            <g key={i}>
              <Link id={`hpr-link-${i}`} from={l.a} to={l.b} state={state} bend={0} />
              {showDot ? <Traveller path={l.path} colour={dotColour} /> : null}
            </g>
          );
        })}

        {/* The call that arrives. */}
        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="blue" icon="user" active={step === 0} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en={c.pill} bn={c.pill} tone="green" />
        {step >= 5 ? <Pill className="dts-hop" x={MODEL.x} y={330} en="can't edit rules" bn="rule বদলাতে পারে না" /> : null}

        {/* The three gates and the rules written in each list. */}
        {ORDER.map((list, i) => {
          const x = GATE_X[list];
          const state = gateState(step, c, i);
          const status = gateStatus(list, i);
          const rules = RULES.filter((r) => r.list === list);
          return (
            <g key={list}>
              <IsoCube x={x} y={GATE_Y} w={GATE_W} tone={GATE_TONE[list]} active={state === "match" || state === "pass"} dim={state === "skipped"} lines={[<SvgT key="a" en={GATE_NAME[list].en} bn={GATE_NAME[list].bn} />]} />
              <g transform={list === "deny" ? `rotate(45 ${x} ${GATE_Y - 18})` : undefined} opacity={state === "skipped" ? 0.45 : 1}>
                <Glyph name={GATE_ICON[list]} x={x} y={GATE_Y - 18} size={GATE_W * 0.42} />
              </g>
              {rules.length === 0 ? <RulePill x={x} y={160} en="no ask rules" bn="ask rule নেই" list={list} mode="empty" /> : null}
              {rules.map((r, k) => (
                <RulePill key={r.id} x={x} y={160 - k * 32} en={r.pattern} bn={r.pattern} list={list} mode={ruleMode(r, i, checked, matchesRule(c, r), d.winner)} />
              ))}
              {status ? <Pill className="dts-hop" x={x} y={312} en={status.en} bn={status.bn} tone={state === "match" && list === "allow" ? "green" : "paper"} /> : null}
            </g>
          );
        })}
        {step >= 5 ? <Pill className="dts-hop" x={406} y={85} en="enforced by Claude Code" bn="Claude Code প্রয়োগ করে" /> : null}

        {/* The permission mode: it decides only when no rule fits. */}
        <IsoCube x={MODE.x} y={MODE.y} w={MODE.w} tone="blue" icon="level" dim={!modeOn || !viaMode} active={modeOn && viaMode} lines={[<SvgT key="a" en="Mode" bn="মোড" />, <SvgT key="b" en={MODE_NAME} bn={MODE_NAME} />]} />
        {modeTop ? <Pill className="dts-hop" x={MODE.x} y={172} en={modeTop.en} bn={modeTop.bn} /> : null}
        {modeBottom ? <Pill className="dts-hop" x={MODE.x} y={312} en={modeBottom.en} bn={modeBottom.bn} /> : null}

        {/* The Bash shell, inside its sandbox from step 6. */}
        <IsoCube x={SHELL.x} y={SHELL.y} w={SHELL.w} tone="yellow" icon="server" dim={!sandboxOn || !reaches} active={sandboxOn && reaches} lines={[<SvgT key="a" en="Bash" bn="Bash" />, <SvgT key="b" en="shell" bn="শেল" />]} />
        {sandboxOn ? <Pill className="dts-hop" x={330} y={372} en="OS sandbox" bn="OS স্যান্ডবক্স" tone="green" /> : null}
        {sandboxOn ? <Pill className="dts-hop" x={330} y={412} en="shell only" bn="শুধু শেল" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {CALLS.map((k, i) => (
          <button
            key={k.id}
            type="button"
            className="btn btn-outline"
            aria-pressed={k.id === callId}
            aria-label={callAria[i]}
            onClick={() => {
              setCallId(k.id);
              onLive(k.id);
            }}
          >
            <T en={callLabels[i].en} bn={callLabels[i].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
