"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { COMPONENTS, PLUGIN_NAME, REGISTERED_AS, TOTAL_COMPONENTS, CONTEXT_ITEMS, toolFound, toolNameFor, type ToolNaming } from "@/lib/visuals/extend-plugin-bundle";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const MARKET = { x: 120, y: 150 };
const PLUGIN = { x: 370, y: 150 };
const CLAUDE = { x: 650, y: 150 };
const SERVER = { x: 330, y: 395 };
const CUBE_W = 52;
const BIG_W = 58;
const SMALL_W = 46;

type Part = { id: "skills" | "agents" | "hooks" | "servers"; en: string; bn: string; dx: number; dy: number };
const PARTS: readonly Part[] = [
  { id: "skills", en: `${COMPONENTS.skills} skills`, bn: `${COMPONENTS.skills} স্কিল`, dx: -62, dy: 0 },
  { id: "agents", en: `${COMPONENTS.agents} agents`, bn: `${COMPONENTS.agents} এজেন্ট`, dx: 62, dy: 0 },
  { id: "hooks", en: "hooks.json", bn: "hooks ফাইল", dx: -62, dy: 36 },
  { id: "servers", en: `${COMPONENTS.servers} servers`, bn: `${COMPONENTS.servers} সার্ভার`, dx: 62, dy: 36 },
];
const GROUP_Y = 300;

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Which parts are lit at a step. */
function lit(step: number, id: Part["id"]): boolean {
  if (step === 2) return true;
  if (step === 3) return id === "skills";
  if (step === 4) return id === "hooks" || id === "servers";
  if (step === 5) return id === "skills" || id === "agents";
  if (step === 6) return id === "agents" || id === "servers";
  return false;
}

/** The note under the group of parts. */
function note(step: number, naming: ToolNaming): { en: string; bn: string } | null {
  if (step === 1) return { en: "read hooks.json, .mcp.json", bn: "পড়ুন hooks.json, .mcp.json" };
  if (step === 2) return { en: `${TOTAL_COMPONENTS} components arrived`, bn: `${TOTAL_COMPONENTS}টি অংশ এসেছে` };
  if (step === 3) return { en: `/${PLUGIN_NAME}:find-bug`, bn: `স্কিল /${PLUGIN_NAME}:find-bug` };
  if (step === 4) return { en: "run outside the sandbox", bn: "sandbox-এর বাইরে চলে" };
  if (step === 5) return { en: `${CONTEXT_ITEMS} names in context / turn`, bn: `প্রতি টার্নে ${CONTEXT_ITEMS}টি নাম` };
  if (step >= 6) return naming === "full" ? { en: "tools: full name", bn: "tools: পুরো নাম" } : { en: "tools: short name", bn: "tools: ছোট নাম" };
  return null;
}

/** A plugin bundling its parts, and the tool name a plugin agent must use. */
export function ExtendPluginBundleStage({ step, reduced, onLive }: StageProps) {
  const [naming, setNaming] = useState<ToolNaming>("short");
  const installed = step >= 2;
  const groupX = installed ? CLAUDE.x : PLUGIN.x;
  const showGroup = step >= 1;
  const showServer = step >= 4;
  const found = toolFound(naming);
  const text = note(step, naming);
  const label = useBn("A plugin bundles skills, agents, hooks and servers and installs them as one", "একটা plugin skills, agents, hooks ও সার্ভার একসাথে বান্ডিল করে ও install করে");
  const group = useBn("Tool name in the plugin agent", "plugin agent-এর টুল নাম");
  const shortLabel = useBn("Short name", "ছোট নাম");
  const fullLabel = useBn("Full name", "পুরো নাম");

  // Links: marketplace to plugin, plugin to Claude Code, parts to the server.
  const mpA: readonly [number, number] = [MARKET.x + 62, MARKET.y];
  const mpB: readonly [number, number] = [PLUGIN.x - 68, PLUGIN.y];
  const plA: readonly [number, number] = [PLUGIN.x + 68, PLUGIN.y];
  const plB: readonly [number, number] = [CLAUDE.x - 68, CLAUDE.y];
  const svA: readonly [number, number] = [537, GROUP_Y + 45];
  const dx = svA[0] - SERVER.x;
  const dy = svA[1] - SERVER.y;
  const len = Math.hypot(dx, dy) || 1;
  const svB: readonly [number, number] = [round(SERVER.x + (dx / len) * 56), round(SERVER.y + (dy / len) * 56)];
  const svMid: readonly [number, number] = [round((svA[0] + svB[0]) / 2 + 7), round((svA[1] + svB[1]) / 2 - 14)];
  const mpState = step === 0 ? "request" : "response";
  const plState = step < 2 ? "idle" : step === 2 ? "request" : "response";
  const svState = step >= 6 && found ? "request" : "idle";
  const serverName = step >= 6 ? toolNameFor(naming) : REGISTERED_AS;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={MARKET.x} y={MARKET.y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={step === 0} />
        <Tile x={PLUGIN.x} y={PLUGIN.y + BIG_W * 0.75} w={BIG_W * 1.55} active={step <= 1} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + BIG_W * 0.75} w={BIG_W * 1.55} active={installed} />
        {showGroup ? <Tile x={groupX} y={GROUP_Y + 18} w={140} active={installed} /> : null}
        {showServer ? <Tile x={SERVER.x} y={SERVER.y + SMALL_W * 0.75} w={SMALL_W * 1.55} active={step === 4} /> : null}

        <Link id="plugin-link-market" from={mpA} to={mpB} state={mpState} />
        {!reduced && step === 0 ? <Traveller path={linkPath(mpA, mpB)} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={round((mpA[0] + mpB[0]) / 2)} y={round(MARKET.y + 12)} en="catalog" bn="তালিকা" />

        <Link id="plugin-link-claude" from={plA} to={plB} state={plState} />
        {!reduced && step === 2 ? <Traveller path={linkPath(plA, plB)} colour="#d0683a" /> : null}
        {installed ? <Pill className="dts-hop" x={round((plA[0] + plB[0]) / 2)} y={round(PLUGIN.y + 33)} en="install" bn="install" /> : null}

        {showServer ? <Link id="plugin-link-server" from={svA} to={svB} state={svState} /> : null}
        {showServer && !reduced && step >= 6 && found ? <Traveller path={linkPath(svA, svB)} colour="#d0683a" /> : null}
        {step >= 6 ? <Pill className="dts-hop" x={svMid[0]} y={svMid[1]} en={found ? "found" : "not found"} bn={found ? "পাওয়া গেছে" : "পাওয়া যায়নি"} tone={found ? "green" : "paper"} /> : null}

        <IsoCube x={MARKET.x} y={MARKET.y} w={CUBE_W} tone="blue" icon="db" active={step === 0} lines={[<SvgT key="a" en="Marketplace" bn="মার্কেটপ্লেস" />]} />
        <Pill className="dts-hop" x={MARKET.x} y={round(MARKET.y + CUBE_W * 1.155 + 22)} en="marketplace.json" bn="marketplace.json" />

        <IsoCube x={PLUGIN.x} y={PLUGIN.y} w={BIG_W} tone="yellow" icon="download" active={step <= 1} dim={installed} lines={[<SvgT key="a" en={PLUGIN_NAME} bn={PLUGIN_NAME} />, <SvgT key="b" en="plugin" bn="plugin" />]} />
        {step <= 1 ? <Pill className="dts-hop" x={PLUGIN.x} y={round(PLUGIN.y + BIG_W * 1.155 + 22)} en="plugin.json" bn="plugin.json" /> : null}
        {step === 1 ? <Pill className="dts-hop" x={PLUGIN.x} y={round(PLUGIN.y - BIG_W * 1.155 - 18)} en="Will install" bn="Will install প্যানেল" /> : null}

        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={BIG_W} tone="violet" icon="steps" active={installed && step <= 2} dim={!installed} lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en="Code" bn="কোড" />]} />
        {installed ? <Pill className="dts-hop" x={CLAUDE.x} y={round(CLAUDE.y - BIG_W * 1.155 - 18)} en="scope: project" bn="স্কোপ: project" /> : null}

        {showGroup
          ? PARTS.map((p) => (
              <Pill key={p.id} className="dts-hop" x={groupX + p.dx} y={GROUP_Y + p.dy} en={p.en} bn={p.bn} tone={lit(step, p.id) ? "green" : "paper"} />
            ))
          : null}
        {showGroup && text ? <Pill className="dts-hop" x={groupX} y={430} en={text.en} bn={text.bn} tone={step === 6 && !found ? "paper" : "green"} /> : null}

        {showServer ? (
          <g>
            <IsoCube x={SERVER.x} y={SERVER.y} w={SMALL_W} tone="green" icon="server" active={step === 4} lines={[<SvgT key="a" en="atlassian" bn="atlassian" />]} />
            <Pill className="dts-hop" x={SERVER.x} y={484} en={serverName} bn={serverName} tone={step >= 6 ? (found ? "green" : "paper") : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={naming === "short"} aria-label={shortLabel} onClick={() => { setNaming("short"); onLive("short"); }}>
          <T en="Short name" bn="ছোট নাম" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={naming === "full"} aria-label={fullLabel} onClick={() => { setNaming("full"); onLive("full"); }}>
          <T en="Full name" bn="পুরো নাম" />
        </button>
      </div>
    </div>
  );
}
