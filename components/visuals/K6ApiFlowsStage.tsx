"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CHECKS_TOTAL, ITERATIONS, LOG_LINES, checksPassed, iterationsShown, loginCount, loginIterations, modeFor, requestCount, type Mode } from "@/lib/visuals/k6-api-flows";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 170 };
const API = { x: 610, y: 170, w: 56 };
const LAMP = { x: 610, y: 262 };
const A = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
const B = [API.x - API.w - 10, API.y] as const;
const MID = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2] as const;

const CELL_X0 = 230;
const CELL_W = 44;
const CELL_STEP = 52;

const LABELS: Record<Mode, { en: string; bn: string }> = {
  each: { en: "Every iteration", bn: "প্রতিটা iteration-এ" },
  setup: { en: "In setup()", bn: "setup()-এ" },
  perVU: { en: "Once per VU", bn: "প্রতি VU-তে একবার" },
};

const TOKEN_NOTE: Record<Mode, { en: string; bn: string }> = {
  each: { en: "login each time", bn: "প্রতিবার লগইন" },
  setup: { en: "one shared token", bn: "একটাই টোকেন" },
  perVU: { en: "token per VU", bn: "প্রতি VU-র টোকেন" },
};

/** What the link says at a step (the request or the answer, in the page's words). */
function linkText(step: number): { en: string; bn: string } {
  if (step === 0) return { en: "POST /user/login", bn: "POST /user/login" };
  if (step === 1) return { en: "200 + token", bn: "200 + টোকেন" };
  if (step === 2) return { en: "res.json('token')", bn: "res.json('token')" };
  if (step === 3) return { en: "header: Bearer ***", bn: "হেডার: Bearer ***" };
  if (step === 4) return { en: "GET /user/search/id/1001", bn: "GET /user/search/id/1001" };
  return { en: "GET + token", bn: "GET + টোকেন" };
}

/** A laptop (the VU), an API, a token, a check lamp, and a timeline of the logins of the run. */
export function K6ApiFlowsStage({ step, reduced, onLive }: StageProps) {
  const [choice, setChoice] = useState<Mode | null>(null);
  const mode = modeFor(step, choice);
  const passed = checksPassed(step);
  const shown = iterationsShown(step);
  const withLogin = loginIterations(mode);
  const showSetup = mode === "setup" && step >= 5;
  const linkState = step === 1 || step === 2 ? "response" : "request";
  const dot = step === 0 || step >= 3 ? "forward" : step === 1 ? "back" : "none";
  const lampOn = step >= 1;
  const text = linkText(step);

  const label = useBn(
    `A VU logs in, reads the token and calls the API. Mode: ${LABELS[mode].en}. Logins: ${loginCount(mode)}.`,
    `একটা VU লগইন করে, token পড়ে আর API কল করে। উপায়: ${LABELS[mode].bn}। লগইন: ${loginCount(mode)}।`,
  );
  const group = useBn("Where to log in", "কোথায় লগইন করবেন");
  const eachLabel = useBn(LABELS.each.en, LABELS.each.bn);
  const setupLabel = useBn(LABELS.setup.en, LABELS.setup.bn);
  const perVuLabel = useBn(LABELS.perVU.en, LABELS.perVU.bn);
  const buttonLabel: Record<Mode, string> = { each: eachLabel, setup: setupLabel, perVU: perVuLabel };

  const path = linkPath(A, B, 0);
  const fade = reduced ? undefined : { transition: "fill 300ms ease" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 4 || mode === "each"} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 1 || step === 4} />

        <Link id="k6af-link" from={A} to={B} state={linkState} bend={0} />
        {!reduced && dot === "forward" ? <Traveller path={path} colour="#d0683a" /> : null}
        {!reduced && dot === "back" ? <Traveller path={path} reverse colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={MID[0]} y={MID[1]} en={text.en} bn={text.bn} tone={step === 1 || step === 2 ? "green" : "paper"} />
        {step === 0 ? <Pill className="dts-hop" x={MID[0]} y={MID[1] - 38} en="JSON body" bn="JSON বডি" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={MID[0]} y={MID[1] - 38} en="header: Bearer ***" bn="হেডার: Bearer ***" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0 || step === 3} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="VU · k6" bn="VU · k6" tone="green" />
        {step >= 2 && step <= 4 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 88} en="token saved" bn="টোকেন রাখা" tone="green" /> : null}
        {step >= 5 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 88} en={TOKEN_NOTE[mode].en} bn={TOKEN_NOTE[mode].bn} tone="green" /> : null}

        <IsoCube x={API.x} y={API.y} w={API.w} tone="violet" icon="server" active={step === 1 || step === 4} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
        {step === 1 ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en="200 · token in body" bn="200 · বডিতে টোকেন" tone="green" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en="200 · user found" bn="200 · ইউজার মিলেছে" tone="green" /> : null}

        {/* The check lamp. */}
        <circle cx={LAMP.x} cy={LAMP.y} r={14} fill={lampOn ? "#4f9a58" : "#e3d8c8"} stroke="#46413b" strokeWidth="2" style={fade} />
        <Glyph name="tick" x={LAMP.x} y={LAMP.y} size={16} colour={lampOn ? "#fffaf2" : "#b9ad9c"} />
        <Pill className="dts-hop" x={LAMP.x} y={LAMP.y + 36} en={lampOn ? `${passed} / ${CHECKS_TOTAL} checks` : "no checks yet"} bn={lampOn ? `${passed} / ${CHECKS_TOTAL} চেক` : "এখনো চেক নেই"} tone={lampOn ? "green" : "paper"} />

        {/* Step 7: what to print. */}
        {step === 7 ? (
          <g>
            <rect x={282} y={262} width={230} height={52} rx={8} fill="#1d1b18" stroke="#46413b" strokeWidth="2" />
            <text x={296} y={284} fontSize="12" fontWeight="700" fill="#f0a07a">
              <SvgT en="console.log(token) ✗" bn="console.log(token) ✗" />
            </text>
            <text x={296} y={304} fontSize="12" fontWeight="700" fill="#9fd69a">
              <SvgT en="console.log(res.status) ✓" bn="console.log(res.status) ✓" />
            </text>
          </g>
        ) : null}

        {/* The timeline: one column for each iteration, a login row and a call row. */}
        {shown > 0 ? (
          <g>
            <text x={CELL_X0 - 10} y={369} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="login" bn="লগইন" />
            </text>
            <text x={CELL_X0 - 10} y={399} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="call" bn="কল" />
            </text>
            {step === 7 ? (
              <text x={CELL_X0 - 10} y={427} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
                <SvgT en="log" bn="লগ" />
              </text>
            ) : null}
            {showSetup ? (
              <g>
                <text x={CELL_X0 + CELL_W / 2} y={344} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34302b">
                  <SvgT en="setup()" bn="setup()" />
                </text>
                <rect x={CELL_X0} y={352} width={CELL_W} height={26} rx={5} fill="#d0683a" stroke="#46413b" strokeWidth="1.5" />
                <text x={CELL_X0 + CELL_W / 2} y={369} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fffaf2">
                  <SvgT en="POST" bn="POST" />
                </text>
                <rect x={CELL_X0} y={382} width={CELL_W} height={26} rx={5} fill="none" stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="4 4" />
              </g>
            ) : null}
            {Array.from({ length: ITERATIONS }, (_, k) => {
              const n = k + 1;
              const x = CELL_X0 + n * CELL_STEP;
              const done = n <= shown;
              const logs = done && withLogin.includes(n);
              return (
                <g key={n}>
                  <text x={x + CELL_W / 2} y={344} textAnchor="middle" fontSize="11" fontWeight="700" fill="#34302b">
                    {n}
                  </text>
                  <rect x={x} y={352} width={CELL_W} height={26} rx={5} fill={logs ? "#d0683a" : "none"} stroke={logs ? "#46413b" : "#c6bbac"} strokeWidth="1.5" strokeDasharray={logs ? undefined : "4 4"} style={fade} />
                  {logs ? (
                    <text x={x + CELL_W / 2} y={369} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fffaf2">
                      <SvgT en="POST" bn="POST" />
                    </text>
                  ) : null}
                  <rect x={x} y={382} width={CELL_W} height={26} rx={5} fill={done ? "#4f9a58" : "none"} stroke={done ? "#46413b" : "#c6bbac"} strokeWidth="1.5" strokeDasharray={done ? undefined : "4 4"} style={fade} />
                  {done ? (
                    <text x={x + CELL_W / 2} y={399} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fffaf2">
                      <SvgT en="GET" bn="GET" />
                    </text>
                  ) : null}
                  {step === 7 && done ? (
                    <g>
                      <rect x={x} y={412} width={CELL_W} height={20} rx={4} fill="#efe4d4" stroke="#46413b" strokeWidth="1.2" />
                      <text x={x + CELL_W / 2} y={426} textAnchor="middle" fontSize="11" fontWeight="800" fill="#a8503a">
                        <SvgT en="***" bn="***" />
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}
            {step >= 5 ? (
              <g>
                <Pill className="dts-hop" x={690} y={365} en={`logins · ${loginCount(mode)}`} bn={`লগইন · ${loginCount(mode)}`} tone={mode === "each" ? "paper" : "green"} />
                <Pill className="dts-hop" x={690} y={395} en={`requests · ${requestCount(mode)}`} bn={`অনুরোধ · ${requestCount(mode)}`} />
                {step === 7 ? <Pill className="dts-hop" x={690} y={425} en={`log lines · ${LOG_LINES}`} bn={`লগ লাইন · ${LOG_LINES}`} /> : null}
              </g>
            ) : null}
            <Pill x={400} y={466} en={`example: 2 VUs, ${ITERATIONS} iterations`} bn={`উদাহরণ: 2 VU, ${ITERATIONS} iteration`} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {(["each", "setup", "perVU"] as const).map((m) => (
          <button
            key={m}
            type="button"
            className="btn btn-outline"
            aria-pressed={mode === m}
            aria-label={buttonLabel[m]}
            onClick={() => {
              setChoice(m);
              onLive(m);
            }}
          >
            <T en={LABELS[m].en} bn={LABELS[m].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
