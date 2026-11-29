"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { LEGACY_CALLS, MESH_CALLS, POLICY_ORDER, legacyCalls, modeFor, type Mode } from "@/lib/visuals/cncf-network-security-observability";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Id = "istiod" | "client" | "server" | "legacy";
type Place = { x: number; y: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const W = 50;
const POS: Record<Id, Place> = {
  istiod: { x: 390, y: 90, tone: "green", icon: "globe", face: [{ en: "Istiod", bn: "Istiod" }, { en: "CA", bn: "সিএ (CA)" }] },
  client: { x: 150, y: 190, tone: "violet", icon: "server", face: [{ en: "Client", bn: "ক্লায়েন্ট" }, { en: "service", bn: "সার্ভিস" }] },
  server: { x: 630, y: 290, tone: "yellow", icon: "db", face: [{ en: "Server", bn: "সার্ভার" }, { en: "service", bn: "সার্ভিস" }] },
  legacy: { x: 150, y: 390, tone: "blue", icon: "user", face: [{ en: "Legacy", bn: "লেগাসি" }, { en: "caller", bn: "কলার" }] },
};
const IDS: readonly Id[] = ["istiod", "client", "server", "legacy"];
const RED = "#c0392b";
const INK = "#1d1b18";

function anchor(from: Id, toward: Id): Pt {
  const a = POS[from];
  const b = POS[toward];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = W + 10;
  return [Math.round((a.x + (dx / len) * r) * 100) / 100, Math.round((a.y + (dy / len) * r) * 100) / 100];
}

function midOf(a: Pt, b: Pt): Pt {
  return [Math.round(((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100];
}

/** A small padlock drawn on the stage, centred on (x, y). */
function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round">
      <path d="M-5 -2V-6a5 5 0 0 1 10 0V-2" />
      <rect x="-8" y="-2" width="16" height="11" rx="2" fill="#cfe3b2" />
    </g>
  );
}

/** A red cross, centred on (x, y). */
function Cross({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={RED} strokeWidth="3.5" strokeLinecap="round">
      <path d="M-7 -7L7 7M7 -7L-7 7" />
    </g>
  );
}

/** Mesh calls over mutual TLS, a legacy caller in plaintext, and a switch between permissive and mTLS only. */
export function CncfNetworkSecurityObservabilityStage({ step, reduced, onLive }: StageProps) {
  const [override, setOverride] = useState<Mode | null>(null);
  const mode = modeFor(step, override);
  const strict = mode === "mtls-only";
  const sent = legacyCalls(step) > 0;
  const refused = sent && strict;
  const meshOn = step >= 2;
  const certs = step >= 1;
  const label = useBn("Mesh with sidecars, Istiod, and a legacy caller", "সাইডকার, Istiod আর একটা লেগাসি কলার-সহ মেশ");
  const modeGroup = useBn("Server mode", "সার্ভারের মোড");
  const permissiveLabel = useBn("Permissive", "পারমিসিভ (permissive)");
  const onlyLabel = useBn("mTLS only", "শুধু mTLS");

  const istiodClient: readonly [Pt, Pt] = [anchor("istiod", "client"), anchor("client", "istiod")];
  const istiodServer: readonly [Pt, Pt] = [anchor("istiod", "server"), anchor("server", "istiod")];
  const mesh: readonly [Pt, Pt] = [anchor("client", "server"), anchor("server", "client")];
  const legacy: readonly [Pt, Pt] = [anchor("legacy", "server"), anchor("server", "legacy")];
  const meshMid = midOf(mesh[0], mesh[1]);
  const legacyMid = midOf(legacy[0], legacy[1]);
  const meshWidth = 14 * 7.4 + 24;
  const legacyText = refused ? { en: "refused", bn: "প্রত্যাখ্যাত" } : { en: `plaintext · ${LEGACY_CALLS} call`, bn: `plaintext · ${LEGACY_CALLS}টা কল` };
  const legacyWidth = Math.max(legacyText.en.length, legacyText.bn.length) * 7.4 + 24;
  const modeText = strict ? { en: "mode: mTLS only", bn: "মোড: শুধু mTLS" } : { en: "mode: permissive", bn: "মোড: permissive" };
  const sidecarText = certs ? { en: "Envoy + certificate", bn: "Envoy + সার্টিফিকেট" } : { en: "Envoy sidecar", bn: "Envoy সাইডকার" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <defs>
          <marker id="cncf-nso-arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M1 1.5L9 5L1 8.5z" fill={RED} />
          </marker>
        </defs>
        {IDS.map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + W * 0.75} w={W * 1.55} active={(id === "client" || id === "server") && meshOn && step < 3} />
        ))}

        <Link id="cncf-nso-link-istiod-client" from={istiodClient[0]} to={istiodClient[1]} state={certs ? "response" : "idle"} />
        <Link id="cncf-nso-link-istiod-server" from={istiodServer[0]} to={istiodServer[1]} state={certs ? "response" : "idle"} />
        {!reduced && step === 1 ? <Traveller path={linkPath(istiodClient[0], istiodClient[1])} colour="#4f9a58" /> : null}
        {!reduced && step === 1 ? <Traveller path={linkPath(istiodServer[0], istiodServer[1])} colour="#4f9a58" /> : null}

        <Link id="cncf-nso-link-mesh" from={mesh[0]} to={mesh[1]} state={meshOn ? "response" : "idle"} />
        {!reduced && meshOn ? <Traveller path={linkPath(mesh[0], mesh[1])} colour="#4f9a58" /> : null}

        {refused ? (
          <path d={linkPath(legacy[0], legacy[1])} fill="none" stroke={RED} strokeWidth="3.5" strokeLinecap="round" markerEnd="url(#cncf-nso-arrow-red)" />
        ) : (
          <Link id="cncf-nso-link-legacy" from={legacy[0]} to={legacy[1]} state={sent ? "request" : "idle"} />
        )}
        {!reduced && sent && !refused ? <Traveller path={linkPath(legacy[0], legacy[1])} colour="#d0683a" /> : null}

        {IDS.map((id) => {
          const p = POS[id];
          return (
            <IsoCube
              key={id}
              x={p.x}
              y={p.y}
              w={W}
              tone={p.tone}
              icon={p.icon}
              active={(id === "istiod" && step === 1) || (id === "legacy" && sent) || ((id === "client" || id === "server") && step === 2)}
              lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)}
            />
          );
        })}

        <Pill className="dts-hop" x={POS.client.x} y={POS.client.y + 80} en={sidecarText.en} bn={sidecarText.bn} tone={certs ? "green" : "paper"} />
        <Pill className="dts-hop" x={POS.server.x} y={POS.server.y + 112} en={sidecarText.en} bn={sidecarText.bn} tone={certs ? "green" : "paper"} />
        <Pill className="dts-hop" x={POS.legacy.x} y={POS.legacy.y + 80} en="no sidecar · plaintext" bn="সাইডকার নেই · plaintext" />
        {certs ? <Pill className="dts-hop" x={POS.istiod.x} y={POS.istiod.y + 80} en="certificates" bn="সার্টিফিকেট" tone="green" /> : null}

        {meshOn ? (
          <g>
            <Pill className="dts-hop" x={meshMid[0]} y={meshMid[1]} en={`mTLS · ${MESH_CALLS} calls`} bn={`mTLS · ${MESH_CALLS}টা কল`} tone="green" />
            <Lock x={meshMid[0] - meshWidth / 2 - 14} y={meshMid[1] - 4} />
          </g>
        ) : null}
        {sent ? (
          <g>
            <Pill className="dts-hop" x={legacyMid[0]} y={legacyMid[1]} en={legacyText.en} bn={legacyText.bn} />
            {refused ? <Cross x={legacyMid[0] - legacyWidth / 2 - 14} y={legacyMid[1]} /> : null}
          </g>
        ) : null}
        {step >= 3 ? <Pill className="dts-hop" x={POS.server.x} y={POS.server.y + 80} en={modeText.en} bn={modeText.bn} tone={strict ? "green" : "paper"} /> : null}

        {step >= 6 ? (
          <g>
            <Pill className="dts-hop" x={420} y={432} en="policy check order" bn="নীতি যাচাইয়ের ক্রম" />
            {POLICY_ORDER.map((name, i) => (
              <Pill key={name} className="dts-hop" x={330 + i * 110} y={472} en={`${i + 1} · ${name}`} bn={`${i + 1} · ${name}`} tone={name === "DENY" ? "green" : "paper"} />
            ))}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={modeGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={!strict} aria-label={permissiveLabel} onClick={() => { setOverride("permissive"); onLive("permissive"); }}>
          <T en="Permissive" bn="পারমিসিভ (permissive)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={strict} aria-label={onlyLabel} onClick={() => { setOverride("mtls-only"); onLive("mtls-only"); }}>
          <T en="mTLS only" bn="শুধু mTLS" />
        </button>
      </div>
    </div>
  );
}
