"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ACTION_IDS,
  ACTION_LABEL,
  BAR_MAX_CENTS,
  CAP_CENTS,
  GATES,
  allowedCount,
  blockedCount,
  capHit,
  decide,
  decidedCount,
  focusAction,
  overCapCents,
  spendCents,
  usd,
  type ActionId,
  type GateId,
} from "@/lib/visuals/ai-agents-guardrails";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const AGENT = { x: 95, y: 170 };
const GATE_POS: Record<GateId, { x: number; tone: Tone }> = {
  rules: { x: 285, tone: "yellow" },
  approval: { x: 460, tone: "violet" },
  sandbox: { x: 635, tone: "blue" },
};
const CUBE_Y = 170;
const W = 52;
const H = W * 1.155;

const BAR = { x: 150, y: 384, w: 500, h: 24 };
const CELL_W = 180;
const CELL_GAP = 10;
const CELL_X0 = (800 - (4 * CELL_W + 3 * CELL_GAP)) / 2;

const VERDICT: Record<string, { en: string; bn: string }> = {
  allow: { en: "allow · runs", bn: "allow · চলে" },
  deny: { en: "deny rule wins", bn: "deny নিয়ম জেতে" },
  "no-allow": { en: "no allow · denied", bn: "allow নেই · না" },
  approval: { en: "paused · person", bn: "থামা · মানুষ" },
  sandbox: { en: "host refused", bn: "host আটকানো" },
};

const CELL_TEXT: Record<string, { en: string; bn: string }> = {
  run: { en: "✓ runs", bn: "✓ চলে" },
  deny: { en: "✗ deny rule", bn: "✗ deny নিয়ম" },
  "no-allow": { en: "✗ no allow rule", bn: "✗ allow নেই" },
  sandbox: { en: "✗ sandbox", bn: "✗ sandbox" },
  approval: { en: "⏸ needs approval", bn: "⏸ approval লাগে" },
};

/** The gates an agent action passes, with a switch for a broad allow rule on Bash. */
export function AiAgentsGuardrailsStage({ step, reduced, onLive }: StageProps) {
  const [broad, setBroad] = useState(true);
  const focus: ActionId | null = focusAction(step);
  const decided = decidedCount(step);
  const decision = focus ? decide(focus, broad) : null;
  const reachedGate = decision ? GATES.indexOf(decision.gate) : -1; // index of the gate where it stops
  const rejection = step === 3;
  const spend = spendCents(step);
  const over = overCapCents(step);
  const hit = capHit(step);

  const label = useBn(
    `Guardrails: ${allowedCount(step, broad)} allowed, ${blockedCount(step, broad)} blocked, spend ${usd(spend)} of ${usd(CAP_CENTS)}`,
    `গার্ডরেইল: ${allowedCount(step, broad)}টি অনুমোদিত, ${blockedCount(step, broad)}টি আটকানো, খরচ ${usd(spend)} / ${usd(CAP_CENTS)}`,
  );
  const group = useBn("Broad allow rule on Bash", "Bash-এর বড় allow নিয়ম");
  const onText = useBn("Broad allow on Bash: on", "Bash-এর বড় allow: চালু");
  const offText = useBn("Broad allow on Bash: off", "Bash-এর বড় allow: বন্ধ");

  const agentEdge: readonly [number, number] = [AGENT.x + 82, AGENT.y + 4];
  const links = GATES.map((id, k) => {
    const from: readonly [number, number] = k === 0 ? agentEdge : [GATE_POS[GATES[k - 1]].x + W + 10, CUBE_Y];
    const to: readonly [number, number] = [GATE_POS[id].x - W - 10, CUBE_Y];
    return { id, from, to };
  });

  const capX = Math.round(BAR.x + (BAR.w * CAP_CENTS) / BAR_MAX_CENTS);
  const spendW = Math.round((BAR.w * Math.min(spend, BAR_MAX_CENTS)) / BAR_MAX_CENTS);
  const greenW = Math.min(spendW, capX - BAR.x);
  const redW = Math.max(0, spendW - (capX - BAR.x));

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={AGENT.x} y={AGENT.y + 28} w={104} active={!!focus} />
        {GATES.map((id) => (
          <Tile key={id} x={GATE_POS[id].x} y={CUBE_Y + W * 0.75} w={W * 1.55} active={!!decision && decision.gate === id} />
        ))}

        {links.map((l, k) => {
          const reached = focus !== null && k <= reachedGate;
          const last = focus !== null && k === reachedGate;
          const state = !reached ? "idle" : rejection && k === 0 ? "response" : "request";
          const path = linkPath(l.from, l.to, 0);
          const showDot = !reduced && last;
          return (
            <g key={l.id}>
              <Link id={`gr-link-${l.id}`} from={l.from} to={l.to} state={state} bend={0} />
              {showDot ? <Traveller path={path} reverse={rejection && k === 0} colour={rejection && k === 0 ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={AGENT.x} y={AGENT.y} active={!!focus} />
        <Pill x={AGENT.x} y={AGENT.y + 82} en="agent" bn="এজেন্ট" tone="green" />
        {focus && !rejection ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - 100} en={ACTION_LABEL[focus]} bn={ACTION_LABEL[focus]} /> : null}
        {rejection ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - 100} en="rejected → model" bn="ফেরত → মডেল" tone="green" /> : null}
        {step === 0 ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - 100} en="4 actions" bn="৪টা action" /> : null}

        {GATES.map((id) => {
          const pos = GATE_POS[id];
          const index = GATES.indexOf(id);
          const stopsHere = !!decision && decision.gate === id;
          const dim = !!decision && index > reachedGate;
          const lines =
            id === "rules"
              ? [<SvgT key="a" en="Rules" bn="নিয়ম" />, <SvgT key="b" en={broad ? "allow Bash" : "allow npm"} bn={broad ? "অনুমতি Bash" : "অনুমতি npm"} />]
              : id === "approval"
                ? [<SvgT key="a" en="Approval" bn="অনুমোদন" />, <SvgT key="b" en="needs_approval" bn="needs_approval" />]
                : [<SvgT key="a" en="Sandbox" bn="স্যান্ডবক্স" />, <SvgT key="b" en="files · hosts" bn="ফাইল · হোস্ট" />];
          const icon = id === "rules" ? "steps" : id === "approval" ? "user" : "globe";
          return (
            <g key={id}>
              <IsoCube x={pos.x} y={CUBE_Y} w={W} tone={pos.tone} icon={icon} active={stopsHere} dim={dim} lines={lines} />
              {stopsHere && decision ? (
                <Pill className="dts-hop" x={pos.x} y={CUBE_Y + H + 22} en={VERDICT[decision.by].en} bn={VERDICT[decision.by].bn} tone={decision.outcome === "run" ? "green" : "paper"} />
              ) : null}
            </g>
          );
        })}
        <Pill x={GATE_POS.rules.x} y={CUBE_Y - H - 18} en="deny → ask → allow" bn="deny → ask → allow" />

        {/* One cell for each action, filled when the action is decided. */}
        {ACTION_IDS.map((id, i) => {
          const x = CELL_X0 + i * (CELL_W + CELL_GAP);
          const done = i < decided;
          const d = done ? decide(id, broad) : null;
          const fill = !d ? "none" : d.outcome === "run" ? "#4f9a58" : d.outcome === "paused" ? "#e0b040" : "#d0683a";
          const ink = d && d.outcome === "paused" ? "#1d1b18" : "#fffaf2";
          const verdictKey = !d ? "" : d.outcome === "run" ? "run" : d.by;
          const verdict = d ? CELL_TEXT[verdictKey] : step === 0 ? { en: "asks…", bn: "চাইছে…" } : { en: "waiting", bn: "অপেক্ষায়" };
          return (
            <g key={id}>
              <rect x={x} y={286} width={CELL_W} height={46} rx={7} fill={fill} stroke={d ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={d ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              <text x={x + CELL_W / 2} y={305} textAnchor="middle" fontSize="12" fontWeight="800" fill={d ? ink : "#34302b"}>
                {ACTION_LABEL[id]}
              </text>
              <text x={x + CELL_W / 2} y={323} textAnchor="middle" fontSize="12" fill={d ? ink : "#34302b"}>
                <SvgT en={verdict.en} bn={verdict.bn} />
              </text>
            </g>
          );
        })}

        {/* The budget bar: spend against the cap. */}
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#46413b" strokeWidth={1.8} />
        {greenW > 0 ? <rect x={BAR.x} y={BAR.y} width={greenW} height={BAR.h} rx={6} fill="#4f9a58" /> : null}
        {redW > 0 ? <rect x={capX} y={BAR.y} width={redW} height={BAR.h} fill="#d0683a" /> : null}
        <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={6} fill="none" stroke="#46413b" strokeWidth={1.8} />
        <path d={`M${capX} ${BAR.y - 8}V${BAR.y + BAR.h + 8}`} stroke="#1d1b18" strokeWidth={2.5} />
        <text x={capX} y={BAR.y - 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d1b18">
          <SvgT en={`cap ${usd(CAP_CENTS)}`} bn={`সীমা ${usd(CAP_CENTS)}`} />
        </text>
        <text x={BAR.x} y={BAR.y - 14} fontSize="11" fontWeight="700" fill="#34302b">
          <SvgT en="spend (example)" bn="খরচ (উদাহরণ)" />
        </text>
        <text x={400} y={BAR.y + BAR.h + 28} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d1b18">
          <SvgT en={hit ? `${usd(spend)} · ${usd(over)} over the cap` : `${usd(spend)} of ${usd(CAP_CENTS)}`} bn={hit ? `${usd(spend)} · সীমার ${usd(over)} ওপরে` : `${usd(spend)} / ${usd(CAP_CENTS)}`} />
        </text>
        {hit ? <Pill className="dts-hop" x={400} y={BAR.y + BAR.h + 62} en="error_max_budget_usd" bn="error_max_budget_usd" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={broad} aria-label={broad ? onText : offText} onClick={() => { setBroad(!broad); onLive(!broad); }}>
          {broad ? <T en="Broad allow on Bash: on" bn="Bash-এর বড় allow: চালু" /> : <T en="Broad allow on Bash: off" bn="Bash-এর বড় allow: বন্ধ" />}
        </button>
      </div>
    </div>
  );
}
