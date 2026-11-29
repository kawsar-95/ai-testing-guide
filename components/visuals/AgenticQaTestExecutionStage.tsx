"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { amounts, evidenceSaved, EVIDENCE_TOTAL, EXPECTED, firstWrongLayer, MODES, type Layer, type Mode } from "@/lib/visuals/agentic-qa-test-execution";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 330 };
const CUBE: Record<Layer, { x: number; y: number; w: number; en: string; bn: string; icon: "globe" | "server" | "db"; tone: "blue" | "violet" | "green" }> = {
  ui: { x: 300, y: 120, w: 52, en: "UI", bn: "UI", icon: "globe", tone: "blue" },
  api: { x: 420, y: 350, w: 52, en: "API", bn: "API", icon: "server", tone: "violet" },
  db: { x: 660, y: 200, w: 52, en: "Database", bn: "ডেটাবেস", icon: "db", tone: "green" },
};
const FOLDER = { x: 690, y: 385, w: 36 };
const BEND: Record<Layer, number> = { ui: 0.18, api: 0.18, db: -0.12 };

const r2 = (n: number) => Math.round(n * 100) / 100;

function anchor(c: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * r), r2(c[1] + (dy / len) * r)];
}

const MODE_LABEL: Record<Mode, { en: string; bn: string }> = {
  same: { en: "All agree", bn: "সব মেলে" },
  api: { en: "API wrong", bn: "API ভুল" },
  row: { en: "Stored row wrong", bn: "জমা সারি ভুল" },
};

function hexPoints(x: number, y: number, w: number): string {
  const h = w * 1.155;
  return `${x},${y - h} ${x + w},${y - h / 2} ${x + w},${y + h / 2} ${x},${y + h} ${x - w},${y + h / 2} ${x - w},${y - h / 2}`;
}

/** One cash-out checked on the page, the API and the database, with a switch for what is broken. */
export function AgenticQaTestExecutionStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("same");
  const label = useBn("The same cash-out result checked on the UI, the API and the database", "একই cash-out ফলাফল UI, API আর ডেটাবেসে যাচাই");
  const group = useBn("What is broken", "কী ভাঙা");
  const labelSame = useBn(MODE_LABEL.same.en, MODE_LABEL.same.bn);
  const labelApi = useBn(MODE_LABEL.api.en, MODE_LABEL.api.bn);
  const labelRow = useBn(MODE_LABEL.row.en, MODE_LABEL.row.bn);
  const modeLabels = [labelSame, labelApi, labelRow];

  const a = amounts(mode);
  const wrong = firstWrongLayer(mode);
  const saved = evidenceSaved(step);
  const activeLayer: Layer | null = step <= 3 ? "ui" : step === 4 ? "api" : step === 5 ? "db" : null;

  const laptopC: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 20];
  const cubeC = (l: Layer): readonly [number, number] => [CUBE[l].x, CUBE[l].y];
  const linkState = (l: Layer): "idle" | "request" | "response" => {
    if (l === "ui") return step === 1 ? "request" : step >= 3 ? "response" : "idle";
    if (l === "api") return step === 4 ? "request" : step >= 5 ? "response" : "idle";
    return step === 5 ? "request" : step >= 6 ? "response" : "idle";
  };
  const dotStep = (l: Layer): { show: boolean; reverse: boolean } => {
    if (l === "ui") return { show: step === 1 || step === 3, reverse: step === 3 };
    if (l === "api") return { show: step === 4, reverse: false };
    return { show: step === 5, reverse: false };
  };
  const linkPill: Record<Layer, { en: string; bn: string } | null> = {
    ui: step === 1 ? { en: "click @e1", bn: "click @e1" } : step >= 3 ? { en: "snapshot", bn: "স্ন্যাপশট" } : null,
    api: step >= 4 ? { en: "curl API", bn: "curl API" } : null,
    db: step >= 5 ? { en: "read-only SELECT", bn: "শুধু-পড়া SELECT" } : null,
  };

  const note = (l: Layer): { en: string; bn: string; good: boolean } | null => {
    const flag = step >= 6 && wrong === l ? " ✗" : "";
    if (l === "ui") {
      if (step === 2) return { en: "page changed", bn: "পেজ বদলেছে", good: false };
      if (step >= 3) return { en: `shows ${a.ui}`, bn: `দেখায় ${a.ui}`, good: true };
      return null;
    }
    if (l === "api") return step >= 4 ? { en: `returns ${a.api}${flag}`, bn: `ফেরত ${a.api}${flag}`, good: a.api === EXPECTED } : null;
    return step >= 5 ? { en: `row ${a.db}${flag}`, bn: `সারি ${a.db}${flag}`, good: a.db === EXPECTED } : null;
  };

  const ref: { en: string; bn: string; good: boolean } =
    step < 2 ? { en: "ref @e1", bn: "ref @e1", good: true } : step === 2 ? { en: "@e1 · stale", bn: "@e1 · পুরোনো", good: false } : { en: "new refs", bn: "নতুন ref", good: true };

  const verdict =
    step === 6
      ? wrong === null
        ? { en: "all three agree", bn: "তিনটাই মেলে", good: true }
        : { en: `first wrong: ${wrong === "db" ? "DB" : "API"}`, bn: `প্রথম ভুল: ${wrong === "db" ? "DB" : "API"}`, good: false }
      : step === 7
        ? wrong === null
          ? { en: "pass", bn: "পাস", good: true }
          : { en: "repeats: defect", bn: "আবার হয়: ডিফেক্ট", good: false }
        : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 2} />
        {(["ui", "api", "db"] as const).map((l) => (
          <Tile key={l} x={CUBE[l].x} y={CUBE[l].y + CUBE[l].w * 0.75} w={CUBE[l].w * 1.55} active={activeLayer === l} />
        ))}
        <Tile x={FOLDER.x} y={FOLDER.y + FOLDER.w * 0.75} w={FOLDER.w * 1.55} active={step === 3 || step === 4 || step === 5 || step === 0} />

        {(["ui", "api", "db"] as const).map((l) => {
          const c = cubeC(l);
          const from = anchor(laptopC, 62, c);
          const to = anchor(c, CUBE[l].w + 10, laptopC);
          const state = linkState(l);
          const path = linkPath(from, to, BEND[l]);
          const dot = dotStep(l);
          const bend = BEND[l];
          const mid: readonly [number, number] = [r2((from[0] + to[0]) / 2 - ((to[1] - from[1]) * bend) / 2), r2((from[1] + to[1]) / 2 + ((to[0] - from[0]) * bend) / 2)];
          const lp = linkPill[l];
          return (
            <g key={l}>
              <Link id={`aqte-link-${l}`} from={from} to={to} state={state} bend={bend} />
              {!reduced && dot.show ? <Traveller path={path} reverse={dot.reverse} colour={dot.reverse ? "#4f9a58" : "#d0683a"} /> : null}
              {lp ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={lp.en} bn={lp.bn} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 2} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="agent-browser" bn="agent-browser" tone="green" />
        {step >= 1 ? <Pill className="dts-hop" x={105} y={60} en={`expected ${EXPECTED}`} bn={`প্রত্যাশিত ${EXPECTED}`} /> : null}

        {(["ui", "api", "db"] as const).map((l) => {
          const c = CUBE[l];
          const n = note(l);
          const dim = (l === "api" && step < 4) || (l === "db" && step < 5);
          return (
            <g key={l}>
              <IsoCube x={c.x} y={c.y} w={c.w} tone={c.tone} icon={c.icon} active={activeLayer === l} dim={dim} lines={[<SvgT key="n" en={c.en} bn={c.bn} />]} />
              {step >= 6 && wrong === l ? <polygon points={hexPoints(c.x, c.y, c.w + 9)} fill="none" stroke="#d0683a" strokeWidth={4} strokeLinejoin="round" strokeDasharray="9 5" /> : null}
              {n ? <Pill className="dts-hop" x={c.x} y={l === "ui" ? c.y - c.w * 1.155 - 18 : c.y + c.w * 1.155 + 22} en={n.en} bn={n.bn} tone={n.good ? "green" : "paper"} /> : null}
            </g>
          );
        })}
        <Pill className="dts-hop" x={CUBE.ui.x + 125} y={CUBE.ui.y} en={ref.en} bn={ref.bn} tone={ref.good ? "green" : "paper"} />

        <IsoCube x={FOLDER.x} y={FOLDER.y} w={FOLDER.w} tone="yellow" icon="download" active={step === 3 || step === 4 || step === 5} lines={[]} />
        <Pill className="dts-hop" x={FOLDER.x} y={FOLDER.y + FOLDER.w * 1.155 + 24} en={`evidence ${saved} / ${EVIDENCE_TOTAL}`} bn={`প্রমাণ ${saved} / ${EVIDENCE_TOTAL}`} tone={saved === EVIDENCE_TOTAL ? "green" : "paper"} />
        {verdict ? <Pill className="dts-hop" x={235} y={470} en={verdict.en} bn={verdict.bn} tone={verdict.good ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {MODES.map((m, i) => (
          <button key={m} type="button" className="btn btn-outline" aria-pressed={mode === m} aria-label={modeLabels[i]} onClick={() => { setMode(m); onLive(m); }}>
            <T en={MODE_LABEL[m].en} bn={MODE_LABEL[m].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
