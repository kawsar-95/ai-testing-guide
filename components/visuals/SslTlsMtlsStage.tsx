"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  VERSIONS,
  certsChecked,
  flow,
  negotiated,
  offered,
  OLD_STEP,
  type Centre,
  type ClientNote,
  type DownMsg,
  type ServerNote,
  type UpMsg,
  type VersionId,
} from "@/lib/visuals/ssl-tls-mtls";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Text = { en: string; bn: string };

const LAPTOP = { x: 130, y: 360 };
const SERVER = { x: 660, y: 290, w: 56 };
const CA = { x: 400, y: 105, w: 46 };
const INK = "#1d1b18";
const RUST = "#d0683a";
const GREEN = "#4f9a58";

const BEND = 0.2;
/** The point halfway along a link (the middle of the curve), rounded. */
function mid(a: Pt, b: Pt, bend: number): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [Math.round((0.25 * a[0] + 0.5 * cx + 0.25 * b[0]) * 100) / 100, Math.round((0.25 * a[1] + 0.5 * cy + 0.25 * b[1]) * 100) / 100];
}

// Link ends: on the edge of the shapes. The client to server link bows down, the reply bows up.
const UP_A: Pt = [191, 348];
const UP_B: Pt = [594, 310];
const DOWN_A: Pt = [594, 282];
const DOWN_B: Pt = [191, 320];
const UP_MID = mid(UP_A, UP_B, BEND);
const DOWN_MID = mid(DOWN_A, DOWN_B, BEND);
const CENTRE: Pt = [Math.round((UP_MID[0] + DOWN_MID[0]) / 2), Math.round((UP_MID[1] + DOWN_MID[1]) / 2)];

const CHECK_A: Pt = [150, 284];
const CHECK_B: Pt = [354, 138];
const CHECK_MID = mid(CHECK_A, CHECK_B, 0.18);
const ISSUED_A: Pt = [445, 138];
const ISSUED_B: Pt = [606, 252];
const ISSUED_MID = mid(ISSUED_A, ISSUED_B, 0.18);

const UP_TEXT: Record<Exclude<UpMsg, null>, Text> = {
  hello: { en: "ClientHello", bn: "ClientHello" },
  clientCert: { en: "Certificate", bn: "Certificate" },
  httpReq: { en: "HTTP request", bn: "HTTP অনুরোধ" },
};
const DOWN_TEXT: Record<Exclude<DownMsg, null>, Text> = {
  serverCert: { en: "Certificate", bn: "Certificate" },
  certRequest: { en: "CertificateRequest", bn: "CertificateRequest" },
  httpRes: { en: "HTTP response", bn: "HTTP উত্তর" },
};
const CENTRE_TEXT: Record<Exclude<Centre, "none">, Text> = {
  keys: { en: "keys agreed", bn: "কী ঠিক হলো" },
  encrypted: { en: "encrypted", bn: "এনক্রিপ্টেড" },
  refused: { en: "refused", bn: "প্রত্যাখ্যাত" },
  connected: { en: "connected", bn: "সংযুক্ত" },
};

function clientNoteText(note: ClientNote, step: number, mtls: boolean): Text | null {
  switch (note) {
    case "offers": {
      const v = offered(step).join(", ");
      return { en: v, bn: v };
    }
    case "checked": {
      const n = certsChecked(step, mtls);
      return { en: `${n} certificate checked`, bn: `${n}টা সার্টিফিকেট যাচাই` };
    }
    case "clientCert":
      return { en: "sends its cert", bn: "নিজের সার্টিফিকেট" };
    case "key":
      return { en: "shared key", bn: "শেয়ার্ড কী" };
    case "oldOffer":
      return { en: `offers ${offered(step).join(", ")}`, bn: `${offered(step).join(", ")} দেয়` };
    case "noCert":
      return { en: "no client cert", bn: "ক্লায়েন্ট সার্টিফিকেট নেই" };
    default:
      return null;
  }
}

function serverNoteText(note: ServerNote, step: number): Text | null {
  switch (note) {
    case "verify":
      return { en: "CertificateVerify", bn: "CertificateVerify" };
    case "checksClient":
      return { en: "checks the client", bn: "ক্লায়েন্ট যাচাই" };
    case "noRequest":
      return { en: "no CertificateRequest", bn: "CertificateRequest নেই" };
    case "key":
      return { en: "shared key", bn: "শেয়ার্ড কী" };
    case "refusesOld":
      return { en: `refuses ${offered(step).join(", ")}`, bn: `${offered(step).join(", ")} প্রত্যাখ্যান` };
    case "failsNoCert":
      return { en: "handshake fails", bn: "হ্যান্ডশেক ব্যর্থ" };
    default:
      return null;
  }
}

/** Width of a Pill, the same formula as iso.tsx, so the badge can sit at its left edge. */
function pillWidth(t: Text): number {
  return Math.max(t.en.length, t.bn.length) * 7.4 + 24;
}

/** A round badge: a padlock, a tick or a cross. */
function Badge({ x, y, kind }: { x: number; y: number; kind: "lock" | "tick" | "cross" }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="13" fill="#fffaf2" stroke={INK} strokeWidth="2" />
      {kind === "lock" ? (
        <g fill="none" stroke={GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-5" y="-1" width="10" height="8" rx="2" fill="#cfe3b2" />
          <path d="M-3 -1V-3.5a3 3 0 0 1 6 0V-1" />
        </g>
      ) : kind === "tick" ? (
        <Glyph name="tick" x={0} y={0} size={15} colour={GREEN} />
      ) : (
        <path d="M-4.5 -4.5L4.5 4.5M4.5 -4.5L-4.5 4.5" stroke={RUST} strokeWidth="3" strokeLinecap="round" fill="none" />
      )}
    </g>
  );
}

const BOARD_X = 24;
const BOARD_Y = 54;

/** The version list: which versions may be negotiated, and which one is picked or refused. */
function VersionBoard({ step }: { step: number }) {
  const offer = offered(step);
  const picked = negotiated(step);
  return (
    <g>
      <Pill className="dts-hop" x={BOARD_X + 62} y={BOARD_Y - 26} en="Versions" bn="ভার্সন" />
      {VERSIONS.map((v, i) => {
        const y = BOARD_Y + i * 30;
        const isOffered = offer.includes(v.id as VersionId);
        const isPicked = picked === v.id;
        const isRefused = isOffered && !v.allowed && step === OLD_STEP;
        const fill = isPicked ? "#cfe3b2" : isRefused ? "#f6d9c9" : "#fffaf2";
        const stroke = isRefused ? RUST : isOffered ? INK : "#c6bbac";
        return (
          <g key={v.id} opacity={isOffered ? 1 : 0.7}>
            <rect x={BOARD_X} y={y} width="124" height="26" rx="13" fill={fill} stroke={stroke} strokeWidth={isOffered ? 2.2 : 1.5} />
            <text x={BOARD_X + 16} y={y + 17.5} fontSize="12" fontWeight="700" fill={INK}>
              <SvgT en={v.id} bn={v.id} />
            </text>
            {v.allowed ? (
              <Glyph name="tick" x={BOARD_X + 106} y={y + 13} size={14} colour={GREEN} />
            ) : (
              <path d={`M${BOARD_X + 100} ${y + 8}L${BOARD_X + 112} ${y + 18}M${BOARD_X + 112} ${y + 8}L${BOARD_X + 100} ${y + 18}`} stroke={RUST} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** A TLS handshake between a client and a server, with a switch for plain TLS or mutual TLS. */
export function SslTlsMtlsStage({ step, reduced, onLive }: StageProps) {
  const [mtls, setMtls] = useState(false);
  const f = flow(step, mtls);
  const label = useBn("TLS handshake between a client and a server, with or without a client certificate", "ক্লায়েন্ট ও সার্ভারের মধ্যে TLS হ্যান্ডশেক, ক্লায়েন্ট সার্টিফিকেট সহ বা ছাড়া");
  const group = useBn("Client certificate", "ক্লায়েন্ট সার্টিফিকেট");
  const plainLabel = useBn("Plain TLS", "সাধারণ TLS");
  const mtlsLabel = useBn("Mutual TLS", "mutual TLS (দুই দিকে)");

  const secure = f.centre === "keys" || f.centre === "encrypted" || f.centre === "connected";
  const upState = f.up ? "request" : secure ? "response" : "idle";
  const downState = f.down ? "response" : secure ? "response" : "idle";
  const upPath = linkPath(UP_A, UP_B, BEND);
  const downPath = linkPath(DOWN_A, DOWN_B, BEND);
  const checkPath = linkPath(CHECK_A, CHECK_B, 0.18);
  const showUpDot = !reduced && (f.up !== null || secure);
  const showDownDot = !reduced && (f.down !== null || secure);
  const clientNote = clientNoteText(f.clientNote, step, mtls);
  const serverNote = serverNoteText(f.serverNote, step);
  const upText = f.up ? UP_TEXT[f.up] : null;
  const downText = f.down ? DOWN_TEXT[f.down] : null;
  const centreText = f.centre === "none" ? null : CENTRE_TEXT[f.centre];
  const centreW = centreText ? pillWidth(centreText) : 0;
  const centreBadge = f.centre === "refused" ? "cross" : f.centre === "keys" ? "tick" : "lock";
  const refused = f.centre === "refused";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={f.up !== null} />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={f.down !== null} />
        <Tile x={CA.x} y={CA.y + CA.w * 0.75} w={CA.w * 1.55} active={f.checkCa} />

        <VersionBoard step={step} />

        {f.caIssued ? <Link id="tls-link-issued" from={ISSUED_A} to={ISSUED_B} state="idle" bend={0.18} /> : null}
        {f.caIssued ? <Pill className="dts-hop" x={ISSUED_MID[0]} y={ISSUED_MID[1]} en="issued" bn="ইস্যু" /> : null}
        {f.checkCa ? <Link id="tls-link-check" from={CHECK_A} to={CHECK_B} state="request" bend={0.18} /> : null}
        {f.checkCa && !reduced ? <Traveller path={checkPath} colour={RUST} /> : null}
        {f.checkCa ? <Pill className="dts-hop" x={CHECK_MID[0]} y={CHECK_MID[1]} en="check chain" bn="চেইন যাচাই" /> : null}

        <Link id="tls-link-up" from={UP_A} to={UP_B} state={upState} bend={BEND} />
        <Link id="tls-link-down" from={DOWN_A} to={DOWN_B} state={downState} bend={BEND} />
        {showUpDot ? <Traveller path={upPath} colour={secure ? GREEN : RUST} /> : null}
        {showDownDot ? <Traveller path={downPath} colour={GREEN} /> : null}

        {upText ? <Pill className="dts-hop" x={UP_MID[0]} y={UP_MID[1]} en={upText.en} bn={upText.bn} /> : null}
        {downText ? <Pill className="dts-hop" x={DOWN_MID[0]} y={DOWN_MID[1]} en={downText.en} bn={downText.bn} /> : null}
        {centreText ? (
          <g className="dts-hop">
            <Badge x={Math.round(CENTRE[0] + 16 - centreW / 2 - 20)} y={CENTRE[1]} kind={centreBadge} />
            <Pill x={CENTRE[0] + 16} y={CENTRE[1]} en={centreText.en} bn={centreText.bn} tone={refused ? "paper" : "green"} />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={f.up !== null} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · client" bn="আপনি · ক্লায়েন্ট" tone="green" />
        {clientNote ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 112} en={clientNote.en} bn={clientNote.bn} tone={f.clientNote === "key" || f.clientNote === "checked" ? "green" : "paper"} /> : null}

        <IsoCube x={CA.x} y={CA.y} w={CA.w} tone="blue" icon="tick" active={f.checkCa} dim={!f.caIssued} lines={[<SvgT key="a" en="CA" bn="CA" />, <SvgT key="b" en="authority" bn="অথরিটি" />]} />

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="yellow" icon="server" active={f.down !== null} lines={[<SvgT key="a" en="Server" bn="সার্ভার" />, <SvgT key="b" en="HTTPS" bn="HTTPS" />]} />
        {serverNote ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + SERVER.w * 1.155 + 22} en={serverNote.en} bn={serverNote.bn} tone={f.serverNote === "key" ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!mtls} aria-label={plainLabel} onClick={() => { setMtls(false); onLive(false); }}>
          <T en="Plain TLS" bn="সাধারণ TLS" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mtls} aria-label={mtlsLabel} onClick={() => { setMtls(true); onLive(true); }}>
          <T en="mTLS" bn="mTLS (দুই দিকে)" />
        </button>
      </div>
    </div>
  );
}
