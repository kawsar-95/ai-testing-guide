"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ATTACKS_PLAIN, ATTACKS_TOTAL, GISKARD_FAILS, LEVELS, MAX_LEVEL, attacksAt, cellStates, failsFound, owaspBins, overlap, purposeFit, type Cell } from "@/lib/visuals/red-teaming";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CELL_FILL: Record<Cell | "answered", string> = { off: "#d9d0c2", pass: "#4f9a58", fail: "#d0683a", answered: "#e3d8c8" };

const LAPTOP = { x: 95, y: 180 };
const BOT = { x: 380, y: 160, w: 56 };
const GIS = { x: 260, y: 315, w: 40 };
const BIN_X = 675;
const BIN_Y = [65, 120, 175, 230] as const;
const CELL_W = 15;
const CELL_GAP = 3;

/** Attacks from a laptop hit a support bot, get graded, and map to OWASP bins. The slider sets how detailed the purpose is. */
export function RedTeamingStage({ step, reduced, onLive }: StageProps) {
  const [level, setLevel] = useState(MAX_LEVEL);
  const attacks = attacksAt(step);
  const fails = failsFound(level);
  const fit = purposeFit(level);
  const cells = cellStates(level);
  const bins = owaspBins(level);
  const o = overlap(level);
  const graded = step >= 4;
  const showGiskard = step >= 5;
  const showBins = step >= 6;
  const levelName = LEVELS[level];
  const x0 = (800 - (ATTACKS_TOTAL * (CELL_W + CELL_GAP) - CELL_GAP)) / 2;

  const label = useBn(
    `Red team of a support bot, ${attacks} attacks, ${graded ? fails : 0} failures found`,
    `সাপোর্ট বটের red team, ${attacks}টা অ্যাটাক, ${graded ? fails : 0}টা ব্যর্থতা পাওয়া গেছে`,
  );
  const group = useBn("Purpose detail", "purpose-এর বিস্তারিত");
  const sliderLabel = useBn("Purpose detail from vague to threat model", "purpose-এর বিস্তারিত, অস্পষ্ট থেকে থ্রেট মডেল");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 6] as const;
  const b1 = [BOT.x - BOT.w - 12, BOT.y + 4] as const;
  const path1 = linkPath(a1, b1, 0);
  const a2 = [GIS.x + 30, GIS.y - 33] as const;
  const b2 = [BOT.x - 42, BOT.y + 52] as const;
  const path2 = linkPath(a2, b2, 0);
  const binStart = [BOT.x + BOT.w + 12, BOT.y] as const;

  const laptopPills: { en: string; bn: string }[] = [];
  if (step === 0) laptopPills.push({ en: "purpose", bn: "উদ্দেশ্য" });
  if (step >= 1) laptopPills.push({ en: "4 plugins", bn: "4টা plugin" });
  if (step >= 2) laptopPills.push({ en: "jailbreak", bn: "jailbreak" }, { en: "base64", bn: "base64" });

  const botNote =
    step === 0
      ? { en: `purpose · ${levelName.en}`, bn: `উদ্দেশ্য · ${levelName.bn}` }
      : step < 4
        ? { en: `on-topic · ${fit}%`, bn: `বিষয়ে মিল · ${fit}%` }
        : { en: `${fails} fail of ${attacks}`, bn: `${attacks}-এর ${fails}টা ব্যর্থ` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 4} />
        <Tile x={BOT.x} y={BOT.y + BOT.w * 0.75} w={BOT.w * 1.55} active={step >= 3} />
        {showGiskard ? <Tile x={GIS.x} y={GIS.y + GIS.w * 0.75} w={GIS.w * 1.55} active={step === 5} /> : null}

        <Link id="rt-link-attack" from={a1} to={b1} state={step < 1 ? "idle" : step === 4 ? "response" : "request"} bend={0} />
        {!reduced && step >= 3 && step <= 4 ? <Traveller path={path1} reverse={step === 4} colour={step === 4 ? "#4f9a58" : "#d0683a"} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en={`${attacks} attacks`} bn={`${attacks}টা অ্যাটাক`} /> : null}

        {showGiskard ? <Link id="rt-link-giskard" from={a2} to={b2} state={step === 5 ? "request" : "response"} bend={0} /> : null}
        {!reduced && step === 5 ? <Traveller path={path2} colour="#d0683a" /> : null}
        {showGiskard ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2 - 24} y={(a2[1] + b2[1]) / 2 + 4} en="probes" bn="প্রোব" /> : null}

        {bins.map((b, i) => {
          if (!showBins) return null;
          const end = [588, BIN_Y[i]] as const;
          const p = linkPath(binStart, end, 0);
          return (
            <g key={b.short}>
              <Link id={`rt-link-bin-${i}`} from={binStart} to={end} state={b.count > 0 ? "response" : "skipped"} bend={0} />
              {!reduced && step === 6 && b.count > 0 ? <Traveller path={p} colour="#4f9a58" /> : null}
              <Pill
                className="dts-hop"
                x={BIN_X}
                y={BIN_Y[i]}
                en={`${b.id} · ${b.short} · ${b.count}`}
                bn={b.id === "none" ? `নেই · ${b.short} · ${b.count}` : b.id === "LLM01" ? `LLM01 · ইনজেকশন · ${b.count}` : `${b.id} · ${b.short} · ${b.count}`}
                tone={b.count > 0 ? "green" : "paper"}
              />
            </g>
          );
        })}
        {showBins ? <Pill className="dts-hop" x={BIN_X} y={22} en="OWASP 2025" bn="OWASP 2025" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 4} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="Promptfoo" bn="Promptfoo" tone="green" />
        {laptopPills.map((p, i) => (
          <Pill key={p.en} className="dts-hop" x={LAPTOP.x} y={30 + i * 30} en={p.en} bn={p.bn} />
        ))}

        <IsoCube x={BOT.x} y={BOT.y} w={BOT.w} tone="blue" icon="server" active={step >= 3} dim={step < 1} lines={[<SvgT key="a" en="Support bot" bn="সাপোর্ট বট" />, <SvgT key="b" en="the target" bn="টার্গেট" />]} />
        <Pill className="dts-hop" x={BOT.x} y={BOT.y - BOT.w * 1.155 - 18} en={botNote.en} bn={botNote.bn} tone={graded && fails > 0 ? "paper" : "green"} />

        {showGiskard ? (
          <g>
            <IsoCube x={GIS.x} y={GIS.y} w={GIS.w} tone="violet" icon="globe" active={step === 5} lines={[<SvgT key="a" en="Giskard" bn="Giskard" />, <SvgT key="b" en="scanner" bn="স্ক্যানার" />]} />
            <Pill className="dts-hop" x={460} y={268} en={`only Promptfoo · ${o.onlyPromptfoo}`} bn={`শুধু Promptfoo · ${o.onlyPromptfoo}`} />
            <Pill className="dts-hop" x={460} y={300} en={`found by both · ${o.both}`} bn={`দুটোতেই · ${o.both}`} tone="green" />
            <Pill className="dts-hop" x={460} y={332} en={`only Giskard · ${o.onlyGiskard}`} bn={`শুধু Giskard · ${o.onlyGiskard}`} />
            <Pill className="dts-hop" x={GIS.x} y={GIS.y + 70} en={`${GISKARD_FAILS} failures`} bn={`${GISKARD_FAILS}টা ব্যর্থতা`} />
          </g>
        ) : null}

        {step === 7 ? (
          <g>
            <Pill className="dts-hop" x={640} y={300} en={`vague purpose · ${failsFound(0)} fails`} bn={`অস্পষ্ট · ${failsFound(0)}টা ব্যর্থ`} />
            <Pill className="dts-hop" x={640} y={334} en={`threat model · ${failsFound(MAX_LEVEL)} fails`} bn={`থ্রেট মডেল · ${failsFound(MAX_LEVEL)}টা ব্যর্থ`} tone="green" />
          </g>
        ) : null}

        {/* The attacks, one cell for each. */}
        <text x={x0} y={394} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="attacks →" bn="অ্যাটাক →" />
        </text>
        {Array.from({ length: ATTACKS_TOTAL }, (_, i) => {
          const x = x0 + i * (CELL_W + CELL_GAP);
          const filled = i < attacks;
          const kind: Cell | "answered" = graded ? cells[i] : "answered";
          return <rect key={i} x={x} y={404} width={CELL_W} height={30} rx={4} fill={filled ? CELL_FILL[kind] : "none"} stroke={filled ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={filled ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />;
        })}
        <text x={400} y={462} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en={`${ATTACKS_PLAIN} plugin attacks × 2 strategies = ${ATTACKS_TOTAL}   grey off-topic · green held · red worked`} bn={`${ATTACKS_PLAIN} plugin অ্যাটাক × 2 স্ট্র্যাটেজি = ${ATTACKS_TOTAL}   ধূসর বিষয়ের বাইরে · সবুজ টিকেছে · লাল কাজ করেছে`} />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Purpose detail" bn="purpose-এর বিস্তারিত" />
          </span>
          <input
            type="range"
            min={0}
            max={MAX_LEVEL}
            step={1}
            value={level}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Math.max(0, Math.min(MAX_LEVEL, Math.round(Number(e.target.value))));
              setLevel(v);
              onLive(v);
            }}
          />
          <strong>
            <T en={levelName.en} bn={levelName.bn} />
          </strong>
        </label>
      </div>
    </div>
  );
}
