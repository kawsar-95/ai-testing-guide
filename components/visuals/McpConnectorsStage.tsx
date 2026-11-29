"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ROWS_DELETED, SERVERS, canWrite, clientsAt, connectedCount, toolsListed, type Access, type ServerId } from "@/lib/visuals/mcp-connectors";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pair = { en: string; bn: string };
type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; face: readonly [Pair, Pair] };

const HOST = { x: 230, y: 230, w: 62 };
const LAPTOP = { x: 85, y: 400 };
const PLACES: Record<ServerId, Place> = {
  playwright: { x: 640, y: 90, w: 48, tone: "blue", icon: "globe", face: [{ en: "Playwright", bn: "Playwright" }, { en: "local", bn: "লোকাল" }] },
  tracker: { x: 640, y: 230, w: 48, tone: "violet", icon: "server", face: [{ en: "Tracker", bn: "ট্র্যাকার" }, { en: "remote", bn: "রিমোট" }] },
  database: { x: 640, y: 375, w: 48, tone: "green", icon: "db", face: [{ en: "Database", bn: "ডেটাবেস" }, { en: "local", bn: "লোকাল" }] },
};
const START_Y = [195, 230, 265] as const;
const CLIENT_BN = ["ক্লায়েন্ট 1", "ক্লায়েন্ট 2", "ক্লায়েন্ট 3"] as const;
const TRANSPORT_BN: Record<string, string> = { stdio: "stdio", "Streamable HTTP": "Streamable HTTP" };

/** The links that carry a message at a step (they get the travelling dot). */
function activeLinks(step: number): readonly number[] {
  if (step >= 1 && step <= 3) return [step - 1];
  if (step === 4) return [0, 1, 2];
  if (step >= 5) return [2];
  return [];
}

function lerp(a: readonly [number, number], b: readonly [number, number], t: number): readonly [number, number] {
  return [Math.round((a[0] + (b[0] - a[0]) * t) * 100) / 100, Math.round((a[1] + (b[1] - a[1]) * t) * 100) / 100];
}

/** The note under the database cube: what the client does at this step. */
function dbNote(step: number, access: Access): Pair {
  if (step <= 3) return { en: "tools/list next", bn: "এরপর tools/list" };
  if (step === 4) return { en: `tools/list · ${SERVERS[2].tools} tools`, bn: `tools/list · ${SERVERS[2].tools} টুল` };
  if (step === 5) return { en: "tools/call · query", bn: "tools/call · query" };
  return canWrite(access)
    ? { en: `delete_rows: ${ROWS_DELETED} rows`, bn: `delete_rows: ${ROWS_DELETED}টা সারি` }
    : { en: "delete_rows: refused", bn: "delete_rows: ঠেকানো" };
}

/** One host, a client for each server, then a tool call that depends on the database user. */
export function McpConnectorsStage({ step, reduced, onLive }: StageProps) {
  const [access, setAccess] = useState<Access>("read-only");
  const connected = connectedCount(step);
  const active = activeLinks(step);
  const write = canWrite(access);
  const listing = step === 4;
  const deleting = step >= 6;
  const label = useBn(
    `One host with ${clientsAt(step)} clients and ${toolsListed(step)} tools listed, database user ${access}`,
    `একটা host, ${clientsAt(step)}টা client, ${toolsListed(step)}টা টুল তালিকায়, ডেটাবেস ইউজার ${write ? "পূর্ণ অধিকার" : "শুধু পড়া"}`,
  );
  const group = useBn("Database user", "ডেটাবেস ইউজার");
  const readLabel = useBn("Read-only", "শুধু পড়া (read-only)");
  const fullLabel = useBn("Full rights", "পূর্ণ অধিকার (full)");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={HOST.x} y={HOST.y + HOST.w * 0.75} w={HOST.w * 1.55} active />
        {SERVERS.map((s, i) => {
          const p = PLACES[s.id];
          return <Tile key={s.id} x={p.x} y={p.y + p.w * 0.75} w={p.w * 1.55} active={i < connected && active.includes(i)} />;
        })}

        <Link id="mcp-link-prompt" from={[150, 380]} to={[210, 306]} state={step === 5 || deleting ? "request" : "response"} bend={0} />

        {SERVERS.map((s, i) => {
          if (i >= connected) return null;
          const p = PLACES[s.id];
          const a: readonly [number, number] = [HOST.x + HOST.w + 10, START_Y[i]];
          const b: readonly [number, number] = [p.x - p.w - 10, p.y];
          const isActive = active.includes(i);
          const state = isActive ? (listing ? "response" : "request") : "response";
          const path = linkPath(a, b, 0);
          const cp = lerp(a, b, 0.17);
          const tp = lerp(a, b, 0.62);
          return (
            <g key={s.id}>
              <Link id={`mcp-link-${s.id}`} from={a} to={b} state={state} bend={0} />
              {!reduced && isActive ? <Traveller path={path} reverse={listing} colour={listing ? "#4f9a58" : "#d0683a"} /> : null}
              <Pill className="dts-hop" x={cp[0]} y={cp[1]} en={`client ${i + 1}`} bn={CLIENT_BN[i]} tone="green" />
              <Pill className="dts-hop" x={tp[0]} y={tp[1]} en={s.transport} bn={TRANSPORT_BN[s.transport]} />
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step >= 5} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="tester" bn="টেস্টার" tone="green" />
        <Pill
          className="dts-hop"
          x={LAPTOP.x}
          y={308}
          en={step >= 6 ? "clean up data" : step === 5 ? "expired cards?" : "your prompt"}
          bn={step >= 6 ? "ডেটা মুছুন" : step === 5 ? "মেয়াদ শেষ কার্ড?" : "আপনার প্রম্পট"}
        />

        <IsoCube x={HOST.x} y={HOST.y} w={HOST.w} tone="yellow" icon="steps" active lines={[<SvgT key="a" en="Claude Code" bn="Claude Code" />, <SvgT key="b" en="(host)" bn="(host)" />]} />
        <Pill className="dts-hop" x={HOST.x} y={HOST.y - HOST.w * 1.155 - 18} en={`${clientsAt(step)} clients`} bn={`${clientsAt(step)}টা client`} tone={connected === SERVERS.length ? "green" : "paper"} />

        {SERVERS.map((s, i) => {
          const p = PLACES[s.id];
          const on = i < connected;
          const isDb = s.id === "database";
          const below = p.y + p.w * 1.155 + 18;
          const toolNote: Pair | null = step >= 4 && !isDb ? (listing ? { en: `tools/list · ${s.tools} tools`, bn: `tools/list · ${s.tools} টুল` } : { en: `${s.tools} tools`, bn: `${s.tools} টুল` }) : null;
          const note: Pair | null = isDb && on ? dbNote(step, access) : toolNote;
          return (
            <g key={s.id}>
              <IsoCube x={p.x} y={p.y} w={p.w} tone={isDb && write && deleting ? "yellow" : p.tone} icon={p.icon} active={on && active.includes(i)} dim={!on} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              {on && note ? <Pill className="dts-hop" x={p.x} y={below} en={note.en} bn={note.bn} tone={isDb && deleting && !write ? "green" : "paper"} /> : null}
              {isDb && step >= 3 ? <Pill className="dts-hop" x={p.x} y={below + 32} en={write ? "full rights" : "read-only user"} bn={write ? "পূর্ণ অধিকার" : "শুধু-পড়া ইউজার"} tone={write ? "paper" : "green"} /> : null}
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!write} aria-label={readLabel} onClick={() => { setAccess("read-only"); onLive("read-only"); }}>
          <T en="Read-only" bn="শুধু পড়া (read-only)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={write} aria-label={fullLabel} onClick={() => { setAccess("full"); onLive("full"); }}>
          <T en="Full rights" bn="পূর্ণ অধিকার (full)" />
        </button>
      </div>
    </div>
  );
}
