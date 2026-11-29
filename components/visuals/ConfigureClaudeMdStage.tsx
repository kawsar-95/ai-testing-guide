"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { LAYERS, LAYER_STEP, MEMORY_LINE_CAP, MEMORY_STEP, RULE_STEP, TOUCH_STEP, filesInContext, layerLoaded, subfolderLoaded, type LayerId } from "@/lib/visuals/configure-claude-md";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; tone: Tone; icon: IconName; path: string; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const W = 44;
const CY = 150;
const PLACES: Record<LayerId, Place> = {
  managed: { x: 120, y: CY, tone: "violet", icon: "db", path: "/etc/claude-code", face: [{ en: "Managed", bn: "ম্যানেজড" }, { en: "policy", bn: "নীতি" }] },
  user: { x: 290, y: CY, tone: "blue", icon: "user", path: "~/.claude", face: [{ en: "User", bn: "ইউজার" }, { en: "all projects", bn: "সব প্রজেক্ট" }] },
  project: { x: 460, y: CY, tone: "yellow", icon: "server", path: "./CLAUDE.md", face: [{ en: "Project", bn: "প্রজেক্ট" }, { en: "team", bn: "টিম" }] },
  local: { x: 630, y: CY, tone: "green", icon: "tick", path: "CLAUDE.local.md", face: [{ en: "Local", bn: "লোকাল" }, { en: "just you", bn: "শুধু আপনি" }] },
};
const E2E = { x: 660, y: 400, w: 50 };
const LAPTOP = { x: 270, y: 395 };
const LAPTOP_C: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 70];

const r2 = (n: number) => Math.round(n * 100) / 100;
/** A point on the edge of a circle around `c`, in the direction of `toward`. */
function edge(c: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * r), r2(c[1] + (dy / len) * r)];
}

/** The four CLAUDE.md layers and a subfolder file, loading into one session. */
export function ConfigureClaudeMdStage({ step, reduced, onLive }: StageProps) {
  const [touched, setTouched] = useState(true);
  const subLoaded = subfolderLoaded(step, touched);
  const count = filesInContext(step, touched);
  const label = useBn("CLAUDE.md files loading into one session, from broad to specific", "এক সেশনে CLAUDE.md ফাইল লোড হওয়া, বড় সীমা থেকে নির্দিষ্টের ক্রমে");
  const group = useBn("Claude edits a file in tests/e2e/", "Claude tests/e2e/-এ ফাইল এডিট করে");
  const offLabel = useBn("No edit in tests/e2e/", "tests/e2e/-এ এডিট নেই");
  const onLabel = useBn("Edits a file in tests/e2e/", "tests/e2e/-এ এডিট করে");

  const e2eEnd = edge([E2E.x, E2E.y], E2E.w + 10, LAPTOP_C);
  const e2eStart = edge(LAPTOP_C, 70, [E2E.x, E2E.y]);
  const e2eMid: readonly [number, number] = [r2((e2eStart[0] + e2eEnd[0]) / 2 + (e2eEnd[1] - e2eStart[1]) * -0.09), r2((e2eStart[1] + e2eEnd[1]) / 2 + (e2eEnd[0] - e2eStart[0]) * 0.09)];
  const e2eLoadedNow = step === TOUCH_STEP && subLoaded;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        {LAYERS.map((id) => (
          <Tile key={id} x={PLACES[id].x} y={PLACES[id].y + W * 0.75} w={W * 1.55} active={step === LAYER_STEP[id]} />
        ))}
        <Tile x={E2E.x} y={E2E.y + E2E.w * 0.75} w={E2E.w * 1.55} active={e2eLoadedNow} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === MEMORY_STEP} />

        {LAYERS.map((id) => {
          const p = PLACES[id];
          const a = edge([p.x, p.y], W + 12, LAPTOP_C);
          const b = edge(LAPTOP_C, 66, [p.x, p.y]);
          const on = layerLoaded(id, step);
          const showDot = !reduced && step === LAYER_STEP[id];
          return (
            <g key={id}>
              <Link id={`ccm-link-${id}`} from={a} to={b} state={on ? "request" : "idle"} />
              {showDot ? <Traveller path={linkPath(a, b)} colour="#d0683a" /> : null}
            </g>
          );
        })}
        <g>
          <Link id="ccm-link-e2e" from={e2eEnd} to={e2eStart} state={subLoaded ? "request" : "skipped"} />
          {!reduced && e2eLoadedNow ? <Traveller path={linkPath(e2eEnd, e2eStart)} colour="#d0683a" /> : null}
          {step >= 4 ? <Pill className="dts-hop" x={e2eMid[0]} y={e2eMid[1]} en={subLoaded ? "loaded on touch" : "not loaded"} bn={subLoaded ? "ছুঁতেই লোড" : "লোড হয়নি"} tone={subLoaded ? "green" : "paper"} /> : null}
        </g>

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 1 && step <= 3} />
        <Pill className="dts-hop" x={95} y={340} en={`context · ${count} files`} bn={`কনটেক্সট · ${count} ফাইল`} tone={count > 0 ? "green" : "paper"} />
        {step >= MEMORY_STEP ? <Pill className="dts-hop" x={LAPTOP.x} y={488} en={`MEMORY.md · ${MEMORY_LINE_CAP} lines`} bn={`MEMORY.md · ${MEMORY_LINE_CAP} লাইন`} tone="green" /> : null}
        {step >= RULE_STEP ? <Pill className="dts-hop" x={520} y={458} en="request, not a block" bn="অনুরোধ, বাধা নয়" /> : null}

        {LAYERS.map((id, k) => {
          const p = PLACES[id];
          const on = layerLoaded(id, step);
          return (
            <g key={id}>
              <IsoCube x={p.x} y={p.y} w={W} tone={p.tone} icon={p.icon} active={step === LAYER_STEP[id]} dim={!on} lines={p.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              <circle cx={p.x - 38} cy={p.y - 44} r="10" fill="#fffaf2" stroke="#1d1b18" strokeWidth="2" />
              <text x={p.x - 38} y={p.y - 40} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">{k + 1}</text>
              <Pill x={p.x} y={p.y - W * 1.155 - 22} en={p.path} bn={p.path} />
            </g>
          );
        })}

        <IsoCube x={E2E.x} y={E2E.y} w={E2E.w} tone="violet" icon="steps" active={e2eLoadedNow} dim={!subLoaded} lines={[<SvgT key="a" en="tests/e2e" bn="tests/e2e" />, <SvgT key="b" en="subfolder" bn="সাবফোল্ডার" />]} />
        <Pill x={E2E.x} y={E2E.y + E2E.w * 1.155 + 24} en="tests/e2e/CLAUDE.md" bn="tests/e2e/CLAUDE.md" />
        {step >= TOUCH_STEP && touched ? <Pill className="dts-hop" x={E2E.x} y={E2E.y - E2E.w * 1.155 - 22} en="Claude edits a spec" bn="Claude স্পেক এডিট করে" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!touched} aria-label={offLabel} onClick={() => { setTouched(false); onLive(false); }}>
          <T en="No edit in e2e" bn="e2e-তে এডিট নেই" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={touched} aria-label={onLabel} onClick={() => { setTouched(true); onLive(true); }}>
          <T en="Edit in e2e" bn="e2e-তে এডিট" />
        </button>
      </div>
    </div>
  );
}
