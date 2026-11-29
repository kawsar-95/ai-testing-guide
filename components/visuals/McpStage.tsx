"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_SERVERS, MAX_SERVERS, MIN_SERVERS, SERVERS, STEP_CALL, STEP_CLIENTS, STEP_CONSENT, STEP_LIST, STEP_PICK, STEP_RESULT, TOOLS_PER_SERVER, clampServers, toolsVisible, type ServerId } from "@/lib/visuals/mcp";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const ROWS = [90, 240, 390] as const;
const HOST = { x: 110, y: 240 };
const CLIENT_X = 320;
const CLIENT_W = 42;
const SERVER_X = 620;
const SERVER_W = 50;

const LOOK: Record<ServerId, { icon: IconName; tone: Tone; face: { en: string; bn: string } }> = {
  files: { icon: "server", tone: "yellow", face: { en: "Files", bn: "ফাইল" } },
  github: { icon: "globe", tone: "blue", face: { en: "GitHub", bn: "GitHub" } },
  database: { icon: "db", tone: "green", face: { en: "Database", bn: "ডেটাবেস" } },
};

/** A host with one client for each server. A slider sets how many servers (1 to 3). */
export function McpStage({ step, reduced, onLive }: StageProps) {
  const [servers, setServers] = useState(DEFAULT_SERVERS);
  const hasClients = step >= STEP_CLIENTS;
  const label = useBn("MCP host with one client for each server", "MCP host, প্রতি server-এ একটা client");
  const group = useBn("Servers", "সার্ভার");
  const sliderLabel = useBn("Number of servers", "server-এর সংখ্যা");
  const total = toolsVisible(STEP_LIST, servers);

  const hostNote =
    step === STEP_PICK ? { en: "model picks a tool", bn: "model tool বাছে" }
    : step === STEP_CONSENT ? { en: "host asks: allow?", bn: "host: অনুমতি?" }
    : step === STEP_RESULT ? { en: "result to the model", bn: "model-এ ফল" }
    : step >= 7 ? { en: `${total} tools in all`, bn: `মোট ${total}টা tool` }
    : null;
  const tools = { en: `${TOOLS_PER_SERVER} tools`, bn: `${TOOLS_PER_SERVER}টা tool` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={HOST.x} y={HOST.y + 28} w={104} active={step === 0 || (step >= STEP_PICK && step <= STEP_CONSENT) || step === STEP_RESULT} />
        {SERVERS.slice(0, servers).map((s, i) => {
          const y = ROWS[i] ?? 240;
          return (
            <g key={s.id}>
              <Tile x={SERVER_X} y={y + SERVER_W * 0.75} w={SERVER_W * 1.55} active={step === STEP_CALL && i === 0} />
              {hasClients ? <Tile x={CLIENT_X} y={y + CLIENT_W * 0.75} w={CLIENT_W * 1.4} /> : null}
            </g>
          );
        })}

        {hasClients
          ? SERVERS.slice(0, servers).map((s, i) => {
              const y = ROWS[i] ?? 240;
              const picked = i === 0;
              const listing = step === STEP_LIST;
              const calling = step === STEP_CALL && picked;
              const returning = step === STEP_RESULT && picked;
              const state = listing || calling ? "request" : "response";
              const showDot = !reduced && (listing || calling || returning);
              const a: readonly [number, number] = [CLIENT_X + CLIENT_W + 6, y];
              const b: readonly [number, number] = [SERVER_X - SERVER_W - 8, y];
              const path = linkPath(a, b);
              const mid: readonly [number, number] = [(a[0] + b[0]) / 2, y + (b[0] - a[0]) * 0.09];
              const word = listing ? "tools/list" : calling ? "tools/call" : returning ? "result" : s.transport === "stdio" ? "stdio" : "HTTP";
              return (
                <g key={s.id}>
                  <Link id={`mcp-host-${s.id}`} from={[HOST.x + 86, HOST.y]} to={[CLIENT_X - CLIENT_W - 6, y]} state={state} />
                  <Link id={`mcp-wire-${s.id}`} from={a} to={b} state={state} />
                  {showDot ? <Traveller path={path} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
                  <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={word} bn={word} tone={returning ? "green" : "paper"} />
                </g>
              );
            })
          : null}

        <IsoLaptop x={HOST.x} y={HOST.y} active={step === 0 || step === STEP_PICK || step === STEP_CONSENT} />
        <Pill x={HOST.x} y={HOST.y + 78} en="Host · AI app" bn="হোস্ট · AI অ্যাপ" tone="green" />
        {hostNote ? <Pill className="dts-hop" x={HOST.x + 10} y={HOST.y - 120} en={hostNote.en} bn={hostNote.bn} tone={step === STEP_RESULT ? "green" : "paper"} /> : null}

        {SERVERS.slice(0, servers).map((s, i) => {
          const y = ROWS[i] ?? 240;
          const look = LOOK[s.id];
          const picked = i === 0;
          const busy = (step === STEP_LIST) || (step >= STEP_PICK && step <= STEP_RESULT && picked);
          const note =
            step === STEP_RESULT && picked ? { en: "ran the tool", bn: "tool চালাল" }
            : step >= STEP_LIST ? tools
            : step === 0 ? (s.local ? { en: "local", bn: "লোকাল" } : { en: "remote", bn: "দূরে (remote)" })
            : null;
          return (
            <g key={s.id}>
              {hasClients ? (
                <IsoCube x={CLIENT_X} y={y} w={CLIENT_W} tone="violet" active={busy} lines={[<SvgT key="c" en="Client" bn="ক্লায়েন্ট" />]} />
              ) : null}
              <IsoCube x={SERVER_X} y={y} w={SERVER_W} tone={look.tone} icon={look.icon} active={busy} lines={[<SvgT key="s" en={look.face.en} bn={look.face.bn} />]} />
              {note ? <Pill className="dts-hop" x={SERVER_X} y={y + SERVER_W * 1.155 + 18} en={note.en} bn={note.bn} tone={step === STEP_RESULT && picked ? "green" : "paper"} /> : null}
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span><T en="Servers" bn="সার্ভার" /></span>
          <input
            type="range"
            min={MIN_SERVERS}
            max={MAX_SERVERS}
            step={1}
            value={servers}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampServers(Number(e.target.value));
              setServers(v);
              onLive(v);
            }}
          />
          <strong>{servers}</strong>
        </label>
      </div>
    </div>
  );
}
