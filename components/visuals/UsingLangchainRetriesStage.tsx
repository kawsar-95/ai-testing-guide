"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_FAILURES, MAX_ATTEMPTS, MAX_FAILURES, MAX_RETRIES, sceneFor, waitBefore } from "@/lib/visuals/using-langchain-retries";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CALLER = { x: 130, y: 165, w: 56 };
const API = { x: 670, y: 165, w: 52 };
const LINE_Y = 385;
const R = 14;
/** Example drawing scale: a gap is 20 units plus 5.3 units for each second of wait. */
const gapPx = (retry: number) => 20 + 5.3 * waitBefore(retry);
const CX: number[] = (() => {
  const xs = [96];
  for (let k = 1; k < MAX_ATTEMPTS; k++) xs.push((xs[k - 1] ?? 0) + 2 * R + gapPx(k));
  return xs;
})();

const CODE_TEXT = { "429": "429", "5xx": "5xx", "401": "401", ok: "200" } as const;

/** A time line of attempts between model.invoke and the provider API, with a slider for the failures. */
export function UsingLangchainRetriesStage({ step, reduced, onLive }: StageProps) {
  const [failures, setFailures] = useState(DEFAULT_FAILURES);
  const scene = sceneFor(step, failures);
  const { plan, shown, last, result, kind } = scene;
  const stopped = kind === "401" && result === "raised";
  const failing = !!last && last.code !== "ok";

  const label = useBn(
    `Retries with backoff: ${shown} of ${MAX_ATTEMPTS} attempts, ${scene.waitS} s of waiting`,
    `backoff সহ আবার চেষ্টা: ${MAX_ATTEMPTS}-এর মধ্যে ${shown}টা চেষ্টা, ${scene.waitS} s অপেক্ষা`,
  );
  const group = useBn("Provider failures", "প্রোভাইডারের ব্যর্থতা");
  const sliderLabel = useBn("Failures before success", "সফল হওয়ার আগে ব্যর্থতা");

  const a = [CALLER.x + CALLER.w + 14, CALLER.y] as const;
  const b = [API.x - API.w - 14, API.y] as const;
  const path = linkPath(a, b, 0);
  const mid = (a[0] + b[0]) / 2;
  const answer = last ? CODE_TEXT[last.code] : "";
  const state = scene.pending ? "request" : failing ? "request" : "response";
  const apiNote = scene.pending ? { en: "waiting…", bn: "অপেক্ষা…" } : failing ? { en: `answers ${answer}`, bn: `উত্তর ${answer}` } : { en: "answers 200", bn: "উত্তর 200" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CALLER.x} y={CALLER.y + CALLER.w * 0.75} w={CALLER.w * 1.55} active={scene.pending} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={!!last} />

        <Link id="retry-link" from={a} to={b} state={state} bend={0} />
        {!reduced ? <Traveller path={path} reverse={!scene.pending} colour={failing || scene.pending ? "#d0683a" : "#4f9a58"} /> : null}
        <Pill className="dts-hop" x={mid} y={a[1] - 24} en={scene.pending ? "attempt 1" : `attempt ${shown}`} bn={scene.pending ? "চেষ্টা 1" : `চেষ্টা ${shown}`} />
        {last ? <Pill className="dts-hop" x={mid} y={a[1] + 26} en={answer} bn={answer} tone={failing ? "paper" : "green"} /> : null}

        <IsoCube x={CALLER.x} y={CALLER.y} w={CALLER.w} tone="violet" icon="steps" active={scene.pending} lines={[<SvgT key="a" en="model" bn="model" />, <SvgT key="b" en=".invoke" bn=".invoke" />]} />
        <IsoCube x={API.x} y={API.y} w={API.w} tone={failing ? "yellow" : last ? "green" : "blue"} icon="server" active={!!last} lines={[<SvgT key="a" en="Provider" bn="প্রোভাইডার" />, <SvgT key="b" en="API" bn="API" />]} />
        <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={apiNote.en} bn={apiNote.bn} tone={failing || scene.pending ? "paper" : "green"} />
        {result ? (
          <Pill className="dts-hop" x={CALLER.x} y={CALLER.y + CALLER.w * 1.155 + 30} en={result === "ok" ? "answer returned" : "error raised"} bn={result === "ok" ? "উত্তর ফেরত" : "এরর raise"} tone={result === "ok" ? "green" : "paper"} />
        ) : null}

        {/* The time line: one slot for each possible attempt, with the wait between two attempts. */}
        <text x={96 - R} y={LINE_Y - 56} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="time →" bn="সময় →" />
        </text>
        {CX.map((cx, k) => {
          if (k === 0) return null;
          const prev = CX[k - 1] ?? 0;
          const on = k < shown;
          return (
            <g key={`gap-${k}`}>
              <line x1={prev + R} y1={LINE_Y} x2={cx - R} y2={LINE_Y} stroke={on ? "#d0683a" : "#c6bbac"} strokeWidth={on ? 4 : 2} strokeDasharray={on ? undefined : "4 5"} strokeLinecap="round" />
              {on ? <Pill className="dts-hop" x={(prev + cx) / 2} y={LINE_Y - 30} en={`${waitBefore(k)} s`} bn={`${waitBefore(k)} s`} /> : null}
            </g>
          );
        })}
        {CX.map((cx, k) => {
          const at = plan.attempts[k];
          const on = k < shown && !!at;
          const pendingNow = scene.pending && k === 0;
          const fill = !on || pendingNow ? "#fffaf2" : at.code === "ok" ? "#4f9a58" : "#d0683a";
          const cut = stopped && k > 0;
          return (
            <g key={`slot-${k}`} opacity={cut ? 0.4 : 1}>
              <circle cx={cx} cy={LINE_Y} r={R} fill={fill} stroke={on ? "#1d1b18" : "#c6bbac"} strokeWidth={on ? 2 : 1.5} strokeDasharray={on ? undefined : "3 3"} />
              <text x={cx} y={LINE_Y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill={on && !pendingNow ? "#fffaf2" : "#46413b"}>
                {k + 1}
              </text>
              {on && !pendingNow && at ? (
                <text x={cx} y={LINE_Y + 36} textAnchor="middle" fontSize="12" fontWeight="700" fill={at.code === "ok" ? "#2f6b38" : "#a8503a"}>
                  {CODE_TEXT[at.code]}
                </text>
              ) : null}
            </g>
          );
        })}
        {stopped ? (
          <Pill className="dts-hop" x={260} y={LINE_Y - 30} en="not retried" bn="আবার চেষ্টা নেই" />
        ) : null}
        <Pill x={400} y={462} en={`retries ${scene.retries}/${MAX_RETRIES} · ${scene.waitS} s`} bn={`চেষ্টা ${scene.retries}/${MAX_RETRIES} · ${scene.waitS} s`} tone={result === "raised" ? "paper" : "green"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
          <span>
            <T en="Failures before success" bn="সফল হওয়ার আগে ব্যর্থতা" />: <strong>{step >= 6 ? MAX_FAILURES : failures}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={MAX_FAILURES}
            step={1}
            value={step >= 6 ? MAX_FAILURES : failures}
            disabled={step >= 6}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setFailures(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
