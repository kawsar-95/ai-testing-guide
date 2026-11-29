"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  PROVIDER,
  PROVIDER_VERSION,
  REAL_FILE,
  RESOURCE,
  STATE_FILE,
  configBlocks,
  noChanges,
  planAtStep,
  planText,
  realExists,
  stateResources,
  statePlainText,
} from "@/lib/visuals/terraform-plan-apply-state";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CONFIG = { x: 130, y: 140, w: 52 };
const TF = { x: 400, y: 250, w: 62 };
const STATE = { x: 670, y: 130, w: 52 };
const REAL = { x: 670, y: 380, w: 52 };

type Pt = readonly [number, number];
type LinkState = "idle" | "request" | "response";
type LinkInfo = { state: LinkState; pill?: { en: string; bn: string } };

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(from: { x: number; y: number; w: number }, toward: { x: number; y: number }): Pt {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 12;
  return [round2(from.x + (dx / len) * r), round2(from.y + (dy / len) * r)];
}

function midOf(a: Pt, b: Pt): Pt {
  return [round2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), round2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
}

const IDLE: LinkInfo = { state: "idle" };

/** What each of the three links shows at a step. */
function linksAt(step: number): readonly [LinkInfo, LinkInfo, LinkInfo] {
  if (step === 1) return [{ state: "request", pill: { en: "init", bn: "init" } }, IDLE, IDLE];
  if (step === 2 || step === 5) {
    return [
      { state: "response", pill: { en: "read config", bn: "config পড়া" } },
      { state: "request", pill: { en: "read state", bn: "state পড়া" } },
      { state: "request", pill: { en: "refresh", bn: "refresh" } },
    ];
  }
  if (step === 4) {
    return [IDLE, { state: "request", pill: { en: "write state", bn: "state লেখা" } }, { state: "request", pill: { en: "create", bn: "তৈরি" } }];
  }
  if (step === 6) return [IDLE, { state: "response", pill: { en: "read state", bn: "state পড়া" } }, IDLE];
  return [IDLE, IDLE, IDLE];
}

const COMMAND = [
  { en: "write", bn: "লেখা" },
  { en: "init", bn: "init" },
  { en: "plan", bn: "plan" },
  { en: "plan", bn: "plan" },
  { en: "apply", bn: "apply" },
  { en: "plan", bn: "plan" },
  { en: "plan", bn: "plan" },
] as const;

const BOXES = [
  { key: "add", sign: "+", en: "add", bn: "যোগ", stroke: "#4f9a58", tint: "#cfe3b2" },
  { key: "change", sign: "~", en: "change", bn: "বদল", stroke: "#c9971f", tint: "#f6dfa0" },
  { key: "destroy", sign: "-", en: "destroy", bn: "মুছে ফেলা", stroke: "#d0683a", tint: "#f2c9b6" },
] as const;

/** Config, state and the real world, and the plan that compares them. */
export function TerraformPlanApplyStateStage({ step, reduced, onLive }: StageProps) {
  const [removed, setRemoved] = useState(false);
  const blocks = configBlocks(step, removed);
  const inState = stateResources(step);
  const plan = planAtStep(step, removed);
  const configGone = blocks === 0;
  const links = linksAt(step);
  const command = COMMAND[Math.max(0, Math.min(step, COMMAND.length - 1))];

  const label = useBn(
    `Terraform: config has ${blocks}, state has ${inState}${plan ? `, plan ${planText(plan)}` : ""}`,
    `Terraform: config-এ ${blocks}টা, state-এ ${inState}টা${plan ? `, plan ${planText(plan)}` : ""}`,
  );
  const group = useBn("Config edit after the apply", "apply-এর পর config বদল");
  const keepText = useBn("No edit", "কোনো বদল নেই");
  const removeText = useBn("Remove the block", "block সরান");

  const aCfg = anchor(CONFIG, TF);
  const bCfg = anchor(TF, CONFIG);
  const aState = anchor(TF, STATE);
  const bState = anchor(STATE, TF);
  const aReal = anchor(TF, REAL);
  const bReal = anchor(REAL, TF);
  const ends: readonly (readonly [Pt, Pt])[] = [
    [aCfg, bCfg],
    [aState, bState],
    [aReal, bReal],
  ];

  const tfActive = step >= 1 && step <= 5;
  const stateActive = step === 2 || step === 4 || step === 5 || step === 6;
  const realActive = step === 2 || step === 4 || step === 5;
  const tfNote = plan ? (noChanges(plan) ? { en: "no changes", bn: "কোনো বদল নেই" } : { en: planText(plan), bn: planText(plan) }) : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CONFIG.x} y={CONFIG.y + CONFIG.w * 0.75} w={CONFIG.w * 1.55} active={step === 0} />
        <Tile x={TF.x} y={TF.y + TF.w * 0.75} w={TF.w * 1.55} active={tfActive} />
        <Tile x={STATE.x} y={STATE.y + STATE.w * 0.75} w={STATE.w * 1.55} active={stateActive} />
        <Tile x={REAL.x} y={REAL.y + REAL.w * 0.75} w={REAL.w * 1.55} active={realActive} />

        {links.map((info, i) => {
          const [a, b] = ends[i] as readonly [Pt, Pt];
          const mid = midOf(a, b);
          const reverse = info.state === "response" && i !== 0;
          return (
            <g key={i}>
              <Link id={`tfps-link-${i}`} from={a} to={b} state={info.state} />
              {!reduced && info.state !== "idle" ? <Traveller path={linkPath(a, b)} reverse={reverse} colour={info.state === "response" ? "#4f9a58" : "#d0683a"} /> : null}
              {info.pill ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={info.pill.en} bn={info.pill.bn} /> : null}
            </g>
          );
        })}

        <IsoCube x={CONFIG.x} y={CONFIG.y} w={CONFIG.w} tone="blue" icon="steps" active={step === 0} dim={configGone} lines={[<SvgT key="a" en="Config" bn="কনফিগ" />, <SvgT key="b" en="main.tf" bn="main.tf" />]} />
        <Pill className="dts-hop" x={CONFIG.x} y={CONFIG.y - CONFIG.w * 1.155 - 18} en={configGone ? "block removed" : RESOURCE} bn={configGone ? "block সরানো" : RESOURCE} tone={configGone ? "paper" : "green"} />

        <IsoCube x={TF.x} y={TF.y} w={TF.w} tone="yellow" icon="change" active={tfActive} dim={step < 1} lines={[<SvgT key="a" en="Terraform" bn="Terraform" />, <SvgT key="b" en={command.en} bn={command.bn} />]} />
        {tfNote ? <Pill className="dts-hop" x={TF.x} y={TF.y - TF.w * 1.155 - 18} en={tfNote.en} bn={tfNote.bn} tone={plan && noChanges(plan) ? "green" : "paper"} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={TF.x} y={TF.y + TF.w * 1.155 + 22} en={`${PROVIDER} ${PROVIDER_VERSION}`} bn={`${PROVIDER} ${PROVIDER_VERSION}`} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={TF.x} y={TF.y + TF.w * 1.155 + 52} en=".terraform.lock.hcl" bn=".terraform.lock.hcl" /> : null}

        <IsoCube x={STATE.x} y={STATE.y} w={STATE.w} tone="violet" icon="db" active={stateActive} dim={step < 2} lines={[<SvgT key="a" en="State" bn="স্টেট" />]} />
        <Pill className="dts-hop" x={STATE.x} y={STATE.y - STATE.w * 1.155 - 18} en={STATE_FILE} bn={STATE_FILE} />
        <Pill className="dts-hop" x={STATE.x} y={STATE.y + STATE.w * 1.155 + 22} en={inState === 0 ? "empty" : RESOURCE} bn={inState === 0 ? "ফাঁকা" : RESOURCE} tone={inState === 0 ? "paper" : "green"} />
        {statePlainText(step) ? <Pill className="dts-hop" x={STATE.x} y={STATE.y + STATE.w * 1.155 + 52} en="env=qa · plain text" bn="env=qa · সাধারণ text" /> : null}

        <IsoCube x={REAL.x} y={REAL.y} w={REAL.w} tone="green" icon="server" active={realActive} dim={step < 2} lines={[<SvgT key="a" en="Real world" bn="বাস্তব জগৎ" />]} />
        <Pill className="dts-hop" x={REAL.x} y={REAL.y + REAL.w * 1.155 + 22} en={realExists(step) ? `${REAL_FILE} exists` : "no file yet"} bn={realExists(step) ? `${REAL_FILE} আছে` : "ফাইল নেই"} tone={realExists(step) ? "green" : "paper"} />

        {/* The plan: how many to add, change and destroy. */}
        <text x={40} y={372} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="Plan: add · change · destroy" bn="প্ল্যান: যোগ · বদল · মুছে ফেলা" />
        </text>
        {BOXES.map((box, i) => {
          const n = plan ? plan[box.key] : 0;
          const x = 40 + i * 84;
          return (
            <g key={box.key}>
              <rect x={x} y={384} width={76} height={54} rx={8} fill={plan && n > 0 ? box.tint : "#fffaf2"} stroke={plan ? box.stroke : "#c6bbac"} strokeWidth={plan && n > 0 ? 2.5 : 1.5} strokeDasharray={plan ? undefined : "4 4"} />
              <text x={x + 38} y={412} textAnchor="middle" fontSize="22" fontWeight="800" fill="#1d1b18">
                {plan ? `${box.sign}${n}` : "–"}
              </text>
              <text x={x + 38} y={430} textAnchor="middle" fontSize="11" fontWeight="600" fill="#34302b">
                <SvgT en={box.en} bn={box.bn} />
              </text>
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!removed} aria-label={keepText} onClick={() => { setRemoved(false); onLive(false); }}>
          <T en="No edit" bn="কোনো বদল নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={removed} aria-label={removeText} onClick={() => { setRemoved(true); onLive(true); }}>
          <T en="Remove the block" bn="block সরান" />
        </button>
      </div>
    </div>
  );
}
