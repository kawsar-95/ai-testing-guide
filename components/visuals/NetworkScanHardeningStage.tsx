"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { LISTENING, RESCAN_STEP, formatCount, firewallOn, openCount, portState, scannedPorts, type PortState } from "@/lib/visuals/network-scan-hardening";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 120, y: 350 };
const SERVER = { x: 620, y: 250, w: 64 };
const FROM: readonly [number, number] = [196, 318];
const TO: readonly [number, number] = [556, 262];
const PORT_X = 738;
const PORT_Y = [160, 205, 250, 295] as const;

/** One port of the server, drawn as a small door-like badge. */
function PortDoor({ x, y, state, port, name, showName }: { x: number; y: number; state: PortState; port: number; name: string; showName: boolean }) {
  const open = state === "open";
  const blocked = state === "blocked";
  const label = state === "unknown" ? "?" : showName ? `${port} · ${name}` : `${port}`;
  return (
    <g opacity={blocked ? 0.6 : 1}>
      <rect x={x - 50 + 1.5} y={y - 13 + 2.5} width={100} height={26} rx={7} fill="#1d1b18" />
      <rect x={x - 50} y={y - 13} width={100} height={26} rx={7} fill={open ? "#cfe3b2" : blocked ? "#e3d8c8" : "#fffaf2"} stroke="#1d1b18" strokeWidth={2} strokeDasharray={state === "unknown" ? "4 4" : undefined} />
      <circle cx={x - 38} cy={y} r={4.5} fill={open ? "#4f9a58" : blocked ? "#d0683a" : "#c6bbac"} stroke="#1d1b18" strokeWidth={1.2} />
      {blocked ? <path d={`M${x - 40.5} ${y - 2.5}L${x - 35.5} ${y + 2.5}M${x - 35.5} ${y - 2.5}L${x - 40.5} ${y + 2.5}`} stroke="#fffaf2" strokeWidth={1.4} strokeLinecap="round" /> : null}
      <text x={x + 6} y={y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#1d1b18">
        <SvgT en={label} bn={label} />
      </text>
    </g>
  );
}

/** A brick wall in front of the server: the firewall. The gate is where the allowed ports pass. */
function FirewallWall() {
  return (
    <g>
      <polygon points="455,335 515,305 522,309 462,339" fill="#c9b89f" stroke="#46413b" strokeWidth={2} strokeLinejoin="round" />
      <polygon points="455,335 515,305 515,205 455,235" fill="#e3d8c8" stroke="#46413b" strokeWidth={2.2} strokeLinejoin="round" />
      <polygon points="455,235 515,205 522,209 462,239" fill="#f4ece0" stroke="#46413b" strokeWidth={1.6} strokeLinejoin="round" />
      <polygon points="515,305 522,309 522,209 515,205" fill="#d8cbb9" stroke="#46413b" strokeWidth={1.6} strokeLinejoin="round" />
      <path d="M455 260L515 230M455 285L515 255M455 310L515 280" stroke="#46413b" strokeWidth={1} opacity={0.3} />
      <polygon points="470,327.5 500,312.5 500,262.5 470,277.5" fill="#dfeccb" stroke="#46413b" strokeWidth={1.8} strokeLinejoin="round" />
    </g>
  );
}

/** A server with four listening ports. Scan it, harden it, scan again: fewer ports are open. */
export function NetworkScanHardeningStage({ step, reduced, onLive }: StageProps) {
  const [ufw, setUfw] = useState(true);
  const wall = firewallOn(step, ufw);
  const open = openCount(step, ufw);
  const scanned = scannedPorts(step);
  const rescan = step >= RESCAN_STEP;
  const showNames = step >= 3;
  const linkState = step === 1 || step === 3 ? "request" : step === 2 || rescan ? "response" : "idle";
  const forward = linkPath(FROM, TO);
  const showDot = !reduced && linkState !== "idle";
  const mid: readonly [number, number] = [381, 322];
  const label = useBn("A scanner, a firewall and a server with four listening ports", "একটা scanner, একটা firewall আর চারটা শোনা পোর্টসহ একটা সার্ভার");
  const group = useBn("Firewall", "ফায়ারওয়াল");
  const onLabel = useBn("ufw: deny incoming", "ufw: ইনকামিং বন্ধ");
  const offLabel = useBn("ufw off", "ufw বন্ধ");
  const scanText = scanned === null ? "" : `${formatCount(scanned)} ports`;
  const scanTextBn = scanned === null ? "" : `${formatCount(scanned)} টি পোর্ট`;
  const cmd = step === 0 ? { en: "written permission", bn: "লিখিত অনুমতি", tone: "green" as const } : step <= 2 ? { en: "nmap server", bn: "nmap সার্ভার", tone: "paper" as const } : step === 3 ? { en: "nmap -sV server", bn: "nmap -sV সার্ভার", tone: "paper" as const } : rescan ? { en: "nmap again", bn: "আবার nmap", tone: "paper" as const } : null;
  const summary = step >= 2 && step <= 3 && open !== null ? { en: `${open} open`, bn: `${open}টা খোলা` } : step === 4 ? { en: "ss -tulpn", bn: "ss -tulpn" } : rescan && open !== null ? { en: `rescan: ${open} open`, bn: `আবার scan: ${open} খোলা` } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 1} />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={step >= 4 && step !== 7} />

        <Link id="nsh-link" from={FROM} to={TO} state={linkState} />
        {step >= 1 && step <= 3 ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={scanText} bn={scanTextBn} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 1 || rescan} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · Nmap" bn="আপনি · Nmap" tone="green" />
        {cmd ? <Pill className="dts-hop" x={130} y={235} en={cmd.en} bn={cmd.bn} tone={cmd.tone} /> : null}

        {wall ? <FirewallWall /> : null}
        {showDot ? <Traveller path={forward} reverse={linkState === "response"} colour={linkState === "response" ? "#4f9a58" : "#d0683a"} /> : null}
        {step >= 6 ? <Pill className="dts-hop" x={485} y={372} en={wall ? "ufw deny incoming" : "ufw: off"} bn={wall ? "ufw ইনকামিং বন্ধ" : "ufw: বন্ধ"} tone={wall ? "green" : "paper"} /> : null}

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="blue" icon="server" active={step >= 4 && step !== 7} lines={[<SvgT key="s" en="Server" bn="সার্ভার" />]} />
        {summary ? <Pill className="dts-hop" x={SERVER.x} y={130} en={summary.en} bn={summary.bn} tone={rescan ? "green" : "paper"} /> : null}
        {step >= 5 ? <Pill className="dts-hop" x={SERVER.x} y={410} en="keys only · no root" bn="শুধু key · root নেই" tone="green" /> : null}

        {LISTENING.map((s, i) => (
          <PortDoor key={s.port} x={PORT_X} y={PORT_Y[i] ?? 160} state={portState(s.port, step, ufw)} port={s.port} name={s.name} showName={showNames} />
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={ufw} aria-label={onLabel} onClick={() => { setUfw(true); onLive(true); }}>
          <T en="ufw: deny incoming" bn="ufw: ইনকামিং বন্ধ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!ufw} aria-label={offLabel} onClick={() => { setUfw(false); onLive(false); }}>
          <T en="ufw off" bn="ufw বন্ধ" />
        </button>
      </div>
    </div>
  );
}
