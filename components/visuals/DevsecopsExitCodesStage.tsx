"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { TOOLS, TOTAL_COMMITS, commitsScanned, continueOnError, flagFor, gate, hiddenFindings, isShallow, toolExit, visibleTools, type ToolId } from "@/lib/visuals/devsecops-exit-codes";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] };

const W = 40;
const POS: Record<ToolId, Place> = {
  semgrep: { icon: "steps", x: 290, y: 70, tone: "violet", face: [{ en: "Semgrep", bn: "Semgrep" }, { en: "SAST", bn: "SAST" }] },
  trivy: { icon: "db", x: 290, y: 185, tone: "blue", face: [{ en: "Trivy", bn: "Trivy" }, { en: "SCA", bn: "SCA" }] },
  gitleaks: { icon: "clock", x: 290, y: 300, tone: "yellow", face: [{ en: "Gitleaks", bn: "Gitleaks" }, { en: "secret", bn: "সিক্রেট" }] },
  zap: { icon: "globe", x: 290, y: 415, tone: "violet", face: [{ en: "ZAP", bn: "ZAP" }, { en: "DAST", bn: "DAST" }] },
};
const LAPTOP = { x: 95, y: 255 };
const CI = { x: 640, y: 255, w: 70 };
const GREEN = "#4f9a58";
const RUST = "#d0683a";
const DOTS = 8; // 8 dots stand for the commit history; the last one is the newest
const SECRET_DOT = 3; // a secret that was committed and deleted later

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(c: readonly [number, number], r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * r), r2(c[1] + (dy / len) * r)];
}

const SCAN_C = (t: ToolId): readonly [number, number] => [POS[t].x, POS[t].y];
const CI_C: readonly [number, number] = [CI.x, CI.y];
const LAPTOP_C: readonly [number, number] = [LAPTOP.x, LAPTOP.y];

/** Four scanners feed one CI job; the exit codes decide if the job is green. */
export function DevsecopsExitCodesStage({ step, reduced, onLive }: StageProps) {
  const [strict, setStrict] = useState(false);
  const visible = visibleTools(step);
  const result = gate(step, strict);
  const coe = continueOnError(step);
  const shallow = isShallow(step);
  const scanned = commitsScanned(step);
  const hidden = hiddenFindings(step, strict);
  const current = step >= 1 && step <= 4 ? TOOLS[step - 1] : null;
  const label = useBn("Four scanners feed a CI job. Their exit codes decide if the job passes.", "চারটা স্ক্যানার একটা CI জবে ফল দেয়। তাদের exit code ঠিক করে জব পাস করবে কিনা।");
  const flagsGroup = useBn("Flags", "ফ্ল্যাগ");
  const defaultLabel = useBn("Default flags", "ডিফল্ট ফ্ল্যাগ");
  const strictLabel = useBn("Strict flags", "কঠোর ফ্ল্যাগ");

  const badgeColour = result === "pass" ? GREEN : RUST;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        {TOOLS.map((t) => (
          <Tile key={t} x={POS[t].x} y={POS[t].y + W * 0.75} w={W * 1.55} active={t === current} />
        ))}
        <Tile x={CI.x} y={CI.y + CI.w * 0.75} w={CI.w * 1.55} active={step >= 1} />

        {TOOLS.map((t) => {
          const isVisible = visible.includes(t);
          const state = !isVisible ? "idle" : "request";
          const a = anchor(LAPTOP_C, 80, SCAN_C(t));
          const b = anchor(SCAN_C(t), W + 10, LAPTOP_C);
          return (
            <g key={`in-${t}`}>
              <Link id={`dec-in-${t}`} from={a} to={b} state={state} />
              {!reduced && isVisible && (t === current || step >= 5) ? <Traveller path={linkPath(a, b)} colour={RUST} /> : null}
            </g>
          );
        })}

        {TOOLS.map((t) => {
          if (!visible.includes(t)) return null;
          const code = toolExit(step, t, strict);
          const a = anchor(SCAN_C(t), W + 10, CI_C);
          const b = anchor(CI_C, CI.w + 10, SCAN_C(t));
          const flag = flagFor(t, strict);
          const text = flag ? `${flag}` : `exit ${code}`;
          const mid: readonly [number, number] = [r2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
          return (
            <g key={`out-${t}`}>
              <Link id={`dec-out-${t}`} from={a} to={b} state={code === 0 ? "response" : "request"} />
              {!reduced && (t === current || step >= 5) ? <Traveller path={linkPath(a, b)} colour={code === 0 ? GREEN : RUST} /> : null}
              <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={flag ? `${text} → ${code}` : text} bn={flag ? `${text} → ${code}` : text} tone={code === 0 ? "green" : "paper"} />
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="commit · PR" bn="কমিট · PR" tone="green" />

        {TOOLS.map((t) => (
          <IsoCube key={t} x={POS[t].x} y={POS[t].y} w={W} tone={POS[t].tone} icon={POS[t].icon} active={t === current} dim={!visible.includes(t)} lines={POS[t].face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
        ))}

        <IsoCube x={CI.x} y={CI.y} w={CI.w} tone={result === "pass" ? "green" : "yellow"} icon="server" active={step >= 1} dim={step < 1} lines={[<SvgT key="a" en="CI job" bn="CI জব" />]} />
        {result !== "waiting" ? (
          <g>
            <circle cx={712} cy={190} r={15} fill={badgeColour} stroke="#1d1b18" strokeWidth={2} />
            {result === "pass" ? <path d="M705 190L710 195L719 184" fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /> : <path d="M706 184L718 196M718 184L706 196" fill="none" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />}
          </g>
        ) : null}
        {coe ? <Pill className="dts-hop" x={CI.x} y={140} en="continue-on-error: true" bn="continue-on-error: true" /> : null}
        <Pill className="dts-hop" x={CI.x} y={CI.y + 118} en={result === "waiting" ? "job: waiting" : result === "pass" ? "job: pass" : "job: fail"} bn={result === "waiting" ? "জব: অপেক্ষা" : result === "pass" ? "জব: পাস" : "জব: ব্যর্থ"} tone={result === "pass" ? "green" : "paper"} />
        {hidden > 0 ? <Pill className="dts-hop" x={CI.x} y={CI.y + 158} en={`${hidden} findings still there`} bn={`${hidden}টা সমস্যা রয়ে গেল`} /> : null}

        <g>
          {Array.from({ length: DOTS }, (_, i) => {
            const seen = scanned > 0 && (!shallow || i === DOTS - 1);
            const missed = shallow && i === SECRET_DOT;
            return <circle key={i} cx={25 + i * 20} cy={372} r={7} fill={seen ? "#cfe3b2" : "#e3d8c8"} stroke={missed ? RUST : seen ? "#4f9a58" : "#b8ab98"} strokeWidth={missed ? 3 : 2} />;
          })}
        </g>
        {step >= 3 ? <Pill className="dts-hop" x={LAPTOP.x} y={410} en={`scanned ${scanned} / ${TOTAL_COMMITS}`} bn={`স্ক্যান ${scanned} / ${TOTAL_COMMITS}`} tone={shallow ? "paper" : "green"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={flagsGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={!strict} aria-label={defaultLabel} onClick={() => { setStrict(false); onLive(false); }}>
          <T en="Default flags" bn="ডিফল্ট ফ্ল্যাগ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={strict} aria-label={strictLabel} onClick={() => { setStrict(true); onLive(true); }}>
          <T en="Strict flags" bn="কঠোর ফ্ল্যাগ" />
        </button>
      </div>
    </div>
  );
}
