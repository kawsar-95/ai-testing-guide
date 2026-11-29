"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { KEY, PRESIGN_SECONDS, REQUESTS, SERVERS, linkLeft, loads, showPercent, type Mode } from "@/lib/visuals/object-storage";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 250 };
const S1 = { x: 300, y: 115, w: 52 };
const S2 = { x: 300, y: 385, w: 52 };
const BUCKET = { x: 680, y: 115, w: 52 };
const DB = { x: 680, y: 385, w: 52 };

type Pt = readonly [number, number];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(centre: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - centre[0];
  const dy = toward[1] - centre[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((centre[0] + (dx / len) * r) * 100) / 100, Math.round((centre[1] + (dy / len) * r) * 100) / 100];
}

const C_LAPTOP: Pt = [LAPTOP.x, LAPTOP.y - 20];
const C_S1: Pt = [S1.x, S1.y];
const C_S2: Pt = [S2.x, S2.y];
const C_BUCKET: Pt = [BUCKET.x, BUCKET.y];
const C_DB: Pt = [DB.x, DB.y];
const R_LAPTOP = 62;
const R_CUBE = 62;

type LinkState = "idle" | "request" | "response" | "skipped";
type Edge = { id: string; a: Pt; b: Pt; state: LinkState; reverse: boolean };

function edge(id: string, from: Pt, rFrom: number, to: Pt, rTo: number, state: LinkState, reverse = false): Edge {
  return { id, a: anchor(from, rFrom, to), b: anchor(to, rTo, from), state, reverse };
}

/** A small picture file. `missing` draws the empty dashed outline (the file is not there). */
function FileToken({ x, y, missing = false }: { x: number; y: number; missing?: boolean }) {
  return (
    <g>
      <path d={`M${x - 14} ${y - 17}H${x + 5}L${x + 14} ${y - 8}V${y + 17}H${x - 14}z`} fill={missing ? "none" : "#fffaf2"} stroke={missing ? "#d0683a" : "#1d1b18"} strokeWidth={2} strokeDasharray={missing ? "4 3" : undefined} strokeLinejoin="round" />
      {missing ? (
        <path d={`M${x - 6} ${y - 4}L${x + 6} ${y + 8}M${x + 6} ${y - 4}L${x - 6} ${y + 8}`} stroke="#d0683a" strokeWidth={2.4} strokeLinecap="round" />
      ) : (
        <path d={`M${x + 5} ${y - 17}V${y - 8}H${x + 14}M${x - 9} ${y + 11}L${x - 3} ${y + 1}L${x + 2} ${y + 7}L${x + 6} ${y + 3}L${x + 10} ${y + 11}`} fill="none" stroke="#4f9a58" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </g>
  );
}

function cubeLines(en: readonly string[], bn: readonly string[]) {
  return en.map((e, i) => <SvgT key={e} en={e} bn={bn[i] ?? e} />);
}

/** Upload on Server 1, read on Server 2: a local disk loses the file, a bucket keeps it for every server. */
export function ObjectStorageStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("local");
  const bucket = mode === "bucket";
  const outcomes = loads(mode);
  const left = linkLeft(step);
  const found = bucket;
  const label = useBn(
    `Upload on Server 1 and read on Server 2, with ${bucket ? "a bucket" : "a local disk"}`,
    `Server 1-এ আপলোড আর Server 2-এ পড়া, ${bucket ? "বাকেট দিয়ে" : "লোকাল ডিস্ক দিয়ে"}`,
  );
  const groupLabel = useBn("Where the file is stored", "ফাইল কোথায় রাখা হয়");
  const localLabel = useBn("Local disk", "লোকাল ডিস্ক");
  const bucketLabel = useBn("Object storage", "অবজেক্ট স্টোরেজ");

  const up: LinkState = step === 0 ? "request" : step <= 2 ? "response" : "idle";
  const edges: Edge[] = [
    edge("os-up", C_LAPTOP, R_LAPTOP, C_S1, R_CUBE, up),
    edge("os-read", C_LAPTOP, R_LAPTOP, C_S2, R_CUBE, step === 3 ? "request" : step >= 4 && step <= 5 ? (found ? "response" : "skipped") : "idle", step >= 4),
    edge("os-s1-bucket", C_S1, R_CUBE, C_BUCKET, R_CUBE, !bucket ? "skipped" : step === 1 ? "request" : step === 5 ? "response" : "idle", step === 5),
    edge("os-s1-db", C_S1, R_CUBE, C_DB, R_CUBE, !bucket ? "skipped" : step === 2 ? "request" : "idle"),
    edge("os-s2-db", C_S2, R_CUBE, C_DB, R_CUBE, !bucket ? "skipped" : step === 4 ? "request" : "idle"),
    edge("os-s2-bucket", C_S2, R_CUBE, C_BUCKET, R_CUBE, !bucket ? "skipped" : step === 4 || step === 5 ? "response" : "idle", true),
  ];
  const movers = new Set(["os-up", "os-read", "os-s1-bucket", "os-s1-db", "os-s2-db", "os-s2-bucket"]);
  const mid = (e: Edge): Pt => [Math.round(((e.a[0] + e.b[0]) / 2) * 100) / 100, Math.round(((e.a[1] + e.b[1]) / 2) * 100) / 100];
  const byId = (id: string) => edges.find((e) => e.id === id) as Edge;
  const upMid = mid(byId("os-up"));
  const readMid = mid(byId("os-read"));
  const bucketMid = mid(byId("os-s1-bucket"));
  const dbMid = mid(byId("os-s2-db"));

  // Laptop status pill.
  let laptopText: { en: string; bn: string; tone: "paper" | "green" };
  if (step <= 2) laptopText = { en: "uploading 42.jpg", bn: "আপলোড 42.jpg", tone: "paper" };
  else if (step === 3) laptopText = { en: "profile page", bn: "প্রোফাইল পেজ", tone: "paper" };
  else if (step >= 7 && bucket) laptopText = { en: "link expired", bn: "লিঙ্ক শেষ", tone: "paper" };
  else if (step === 6 && bucket) laptopText = { en: "presigned link", bn: "প্রিসাইনড লিঙ্ক", tone: "green" };
  else laptopText = found ? { en: "image shown", bn: "ছবি দেখা যায়", tone: "green" } : { en: "broken image", bn: "ভাঙা ছবি", tone: "paper" };

  // Notes on the cubes.
  const s1Note = !bucket && step >= 1 ? { en: "file on local disk", bn: "লোকাল ডিস্কে ফাইল" } : null;
  const s2Note =
    step === 3 ? { en: "request arrives", bn: "অনুরোধ এসেছে" } : step >= 4 && step <= 5 ? (found ? { en: "loads from bucket", bn: "বাকেট থেকে আনে" } : { en: "no file here", bn: "এখানে ফাইল নেই" }) : null;
  const bucketNote = bucket ? (step >= 1 ? { en: `key: ${KEY}`, bn: `কী: ${KEY}` } : null) : step >= 1 ? { en: "no bucket here", bn: "এখানে বাকেট নেই" } : null;
  const dbNote = bucket && step >= 2 ? { en: "key + metadata", bn: "key + মেটাডেটা" } : null;

  const showLink = bucket && step >= 6;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 3 || step === 4} />
        <Tile x={S1.x} y={S1.y + S1.w * 0.75} w={S1.w * 1.55} active={step <= 2 && step >= 0} />
        <Tile x={S2.x} y={S2.y + S2.w * 0.75} w={S2.w * 1.55} active={step >= 3 && step <= 5} />
        <Tile x={BUCKET.x} y={BUCKET.y + BUCKET.w * 0.75} w={BUCKET.w * 1.55} active={bucket && step >= 1} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={bucket && step >= 2} />

        {edges.map((e) => {
          const dot = !reduced && (e.state === "request" || e.state === "response") && movers.has(e.id);
          return (
            <g key={e.id}>
              <Link id={e.id} from={e.a} to={e.b} state={e.state} bend={0} />
              {dot ? <Traveller path={linkPath(e.a, e.b, 0)} reverse={e.reverse && e.state === "response"} colour={e.state === "request" ? "#d0683a" : "#4f9a58"} /> : null}
            </g>
          );
        })}
        {step === 0 ? <Pill className="dts-hop" x={upMid[0]} y={upMid[1] - 24} en="upload" bn="আপলোড" /> : null}
        {step === 3 ? <Pill className="dts-hop" x={readMid[0]} y={readMid[1] + 24} en="page request" bn="পেজ অনুরোধ" /> : null}
        {bucket && step === 1 ? <Pill className="dts-hop" x={bucketMid[0]} y={bucketMid[1] - 24} en="file bytes" bn="ফাইলের বাইট" /> : null}
        {bucket && step === 4 ? <Pill className="dts-hop" x={dbMid[0]} y={dbMid[1] + 24} en="read key" bn="key পড়া" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 3} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="student" bn="শিক্ষার্থী" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en={laptopText.en} bn={laptopText.bn} tone={laptopText.tone} />

        <IsoCube x={S1.x} y={S1.y} w={S1.w} tone="yellow" icon="server" active={step <= 2} lines={cubeLines(["App", "Server 1"], ["অ্যাপ", "সার্ভার 1"])} />
        {s1Note ? <Pill className="dts-hop" x={S1.x} y={S1.y - S1.w * 1.155 - 18} en={s1Note.en} bn={s1Note.bn} tone="green" /> : null}
        {!bucket && step >= 1 ? <FileToken x={388} y={78} /> : null}

        <IsoCube x={S2.x} y={S2.y} w={S2.w} tone="violet" icon="server" active={step >= 3 && step <= 5} lines={cubeLines(["App", "Server 2"], ["অ্যাপ", "সার্ভার 2"])} />
        {s2Note ? <Pill className="dts-hop" x={S2.x} y={S2.y - S2.w * 1.155 - 18} en={s2Note.en} bn={s2Note.bn} tone={found && step >= 4 ? "green" : "paper"} /> : null}
        {step >= 4 ? <FileToken x={388} y={432} missing={!found} /> : null}

        <IsoCube x={BUCKET.x} y={BUCKET.y} w={BUCKET.w} tone="blue" icon={"download" as IconName} dim={!bucket} active={bucket && step >= 1} lines={cubeLines(["Bucket", "storage"], ["বাকেট", "স্টোরেজ"])} />
        {bucketNote ? <Pill className="dts-hop" x={BUCKET.x} y={BUCKET.y - BUCKET.w * 1.155 - 18} en={bucketNote.en} bn={bucketNote.bn} tone={bucket ? "green" : "paper"} /> : null}
        {bucket && step >= 1 ? <FileToken x={759} y={80} /> : null}

        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="green" icon="db" dim={!bucket} active={bucket && step >= 2} lines={cubeLines(["Database"], ["ডাটাবেস"])} />
        {dbNote ? <Pill className="dts-hop" x={DB.x} y={DB.y - DB.w * 1.155 - 18} en={dbNote.en} bn={dbNote.bn} tone="green" /> : null}

        {showLink ? (
          <g>
            <rect x={610} y={212} width={140} height={12} rx={6} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
            <rect x={612} y={214} width={Math.round((136 * left) / PRESIGN_SECONDS)} height={8} rx={4} fill={left > 0 ? "#4f9a58" : "#d0683a"} style={reduced ? undefined : { transition: "width 300ms ease" }} />
            <Pill className="dts-hop" x={680} y={250} en={left > 0 ? `link works · ${left} s` : `expired · ${left} s`} bn={left > 0 ? `লিঙ্ক চলে · ${left} s` : `মেয়াদ শেষ · ${left} s`} tone={left > 0 ? "green" : "paper"} />
          </g>
        ) : null}

        {/* Page loads in turn: one cell each, with the server that answered. */}
        {step >= 5 ? (
          <g>
            <text x={35} y={396} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`${REQUESTS} page loads →`} bn={`${REQUESTS}টা পেজ লোড →`} />
            </text>
            {outcomes.map((o, i) => (
              <g key={i}>
                <rect x={35 + i * 26} y={404} width={23} height={26} rx={5} fill={o.ok ? "#4f9a58" : "#d0683a"} stroke="#46413b" strokeWidth={1.5} />
                <text x={35 + i * 26 + 11.5} y={422} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">
                  {o.ok ? "✓" : "✗"}
                </text>
              </g>
            ))}
            <Pill className="dts-hop" x={115} y={456} en={`${showPercent(mode)}% show the image`} bn={`${showPercent(mode)}% ছবি দেখায়`} tone={bucket ? "green" : "paper"} />
          </g>
        ) : null}
        {step >= 5 && !bucket ? (
          <text x={35} y={480} fontSize="11" fill="#34302b">
            <SvgT en={`1 of ${SERVERS} servers has the file`} bn={`${SERVERS}টার মধ্যে 1টা সার্ভারে ফাইল`} />
          </text>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <button type="button" className="btn btn-outline" aria-pressed={!bucket} aria-label={localLabel} onClick={() => { setMode("local"); onLive("local"); }}>
          <T en="Local disk" bn="লোকাল ডিস্ক" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={bucket} aria-label={bucketLabel} onClick={() => { setMode("bucket"); onLive("bucket"); }}>
          <T en="Object storage" bn="অবজেক্ট স্টোরেজ" />
        </button>
      </div>
    </div>
  );
}
