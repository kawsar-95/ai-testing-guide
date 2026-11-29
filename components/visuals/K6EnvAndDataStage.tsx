"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ENVS, EXAMPLE_ITER, ROWS, STEP, activeEnvs, hostsReached, logShows, rowIndex, rowFor, tokenInLog, vusAt, type EnvId } from "@/lib/visuals/k6-env-and-data";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CSV = { x: 100, y: 110, w: 44 };
const SCRIPT = { x: 330, y: 210, w: 58 };
const SERVER_W = 40;
const SERVER_POS: Record<EnvId, { x: number; y: number; name: string }> = {
  dev: { x: 680, y: 85, name: "Dev" },
  qa: { x: 680, y: 235, name: "QA" },
  prod: { x: 680, y: 385, name: "Prod" },
};
const LOG = { x: 160, y: 395, w: 42 };

const SCRIPT_OUT: readonly [number, number] = [SCRIPT.x + SCRIPT.w + 10, SCRIPT.y];

/** The small label above the script cube, for each step. */
function topNote(step: number, secret: boolean): { en: string; bn: string } {
  if (step === STEP.hardcoded) return { en: "one script, one host", bn: "এক স্ক্রিপ্ট, এক হোস্ট" };
  if (step === STEP.envFlag) return { en: "__ENV.BASE_URL", bn: "__ENV.BASE_URL" };
  if (step === STEP.fallback) return { en: "no -e VUS → 1 VU", bn: "-e VUS নেই → 1 VU" };
  if (step === STEP.threeEnvs) return { en: "same file, no edit", bn: "একই ফাইল, এডিট নেই" };
  if (step === STEP.csv) return { en: `row = __ITER % ${ROWS.length}`, bn: `row = __ITER % ${ROWS.length}` };
  if (step === STEP.prefix) return { en: `K6_VUS=${vusAt(step)} → ${vusAt(step)} VUs`, bn: `K6_VUS=${vusAt(step)} → ${vusAt(step)} VU` };
  return secret ? { en: "k6/secrets", bn: "k6/secrets" } : { en: "console.log(token)", bn: "console.log(token)" };
}

/** One k6 script reaching Dev, QA and Prod, with a CSV, VUs and a log that shows or hides a token. */
export function K6EnvAndDataStage({ step, reduced, onLive }: StageProps) {
  const [secret, setSecret] = useState(false);
  const envs = activeEnvs(step);
  const hosts = hostsReached(step);
  const vus = vusAt(step);
  const showCsv = step >= STEP.csv;
  const showVus = step >= STEP.fallback;
  const showLog = logShows(step);
  const top = topNote(step, secret);
  const logText = tokenInLog(secret);
  const hl = rowIndex(EXAMPLE_ITER);

  const label = useBn(`A k6 script reaching ${hosts} of ${ENVS.length} hosts, ${vus} VUs`, `k6 স্ক্রিপ্ট ${ENVS.length}টির মধ্যে ${hosts}টি হোস্টে পৌঁছাচ্ছে, ${vus}টি VU`);
  const group = useBn("How the token is passed", "টোকেন কীভাবে দেওয়া হয়");
  const envLabel = useBn("Pass the token with -e", "-e দিয়ে টোকেন দিন");
  const secretLabel = useBn("Pass the token from a secret source", "secret source থেকে টোকেন দিন");

  const vusX0 = 360 - ((vus - 1) * 22) / 2;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={SCRIPT.x} y={SCRIPT.y + SCRIPT.w * 0.75} w={SCRIPT.w * 1.55} active />
        {ENVS.map((id) => (
          <Tile key={id} x={SERVER_POS[id].x} y={SERVER_POS[id].y + SERVER_W * 0.75} w={SERVER_W * 1.55} active={envs.includes(id)} />
        ))}
        {showCsv ? <Tile x={CSV.x} y={CSV.y + CSV.w * 0.75} w={CSV.w * 1.55} active /> : null}
        {showLog ? <Tile x={LOG.x} y={LOG.y + LOG.w * 0.75} w={LOG.w * 1.55} active /> : null}

        {ENVS.map((id) => {
          const pos = SERVER_POS[id];
          const on = envs.includes(id);
          const to: readonly [number, number] = [pos.x - SERVER_W - 10, pos.y];
          const path = linkPath(SCRIPT_OUT, to, 0);
          const mid: readonly [number, number] = [(SCRIPT_OUT[0] + to[0]) / 2, (SCRIPT_OUT[1] + to[1]) / 2];
          const text = step === STEP.hardcoded ? { en: "fixed host", bn: "বাঁধা হোস্ট" } : { en: `-e BASE_URL=${id}`, bn: `-e BASE_URL=${id}` };
          return (
            <g key={id}>
              <Link id={`k6env-link-${id}`} from={SCRIPT_OUT} to={to} state={on ? "request" : "idle"} bend={0} />
              {on && !reduced ? <Traveller path={path} colour="#d0683a" /> : null}
              {on ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={text.en} bn={text.bn} /> : null}
            </g>
          );
        })}

        {showCsv
          ? (() => {
              const from: readonly [number, number] = [CSV.x + CSV.w + 12, CSV.y + 18];
              const to: readonly [number, number] = [SCRIPT.x - SCRIPT.w - 10, SCRIPT.y - 20];
              const path = linkPath(from, to, 0);
              return (
                <g>
                  <Link id="k6env-link-csv" from={from} to={to} state="request" bend={0} />
                  {!reduced ? <Traveller path={path} colour="#d0683a" /> : null}
                  <Pill className="dts-hop" x={(from[0] + to[0]) / 2} y={(from[1] + to[1]) / 2 - 8} en={`${ROWS.length} rows`} bn={`${ROWS.length}টি row`} />
                </g>
              );
            })()
          : null}

        {showLog
          ? (() => {
              const from: readonly [number, number] = [SCRIPT.x - 38, SCRIPT.y + 52];
              const to: readonly [number, number] = [LOG.x + 28, LOG.y - LOG.w - 8];
              const path = linkPath(from, to, 0);
              return (
                <g>
                  <Link id="k6env-link-log" from={from} to={to} state={secret ? "response" : "request"} bend={0} />
                  {!reduced ? <Traveller path={path} colour={secret ? "#4f9a58" : "#d0683a"} /> : null}
                </g>
              );
            })()
          : null}

        <IsoCube x={SCRIPT.x} y={SCRIPT.y} w={SCRIPT.w} tone="yellow" icon="steps" active lines={[<SvgT key="a" en="k6 script" bn="k6 স্ক্রিপ্ট" />]} />
        <Pill className="dts-hop" x={SCRIPT.x} y={SCRIPT.y - SCRIPT.w * 1.155 - 22} en={top.en} bn={top.bn} />

        {showVus ? (
          <g>
            {Array.from({ length: vus }, (_, i) => (
              <circle key={i} cx={vusX0 + i * 22} cy={312} r={8} fill="#cfe3b2" stroke="#1d1b18" strokeWidth={2} />
            ))}
            <Pill className="dts-hop" x={360} y={342} en={`VUs · ${vus}`} bn={`ভিইউ · ${vus}`} tone={step >= STEP.prefix ? "green" : "paper"} />
          </g>
        ) : null}
        {step >= STEP.prefix ? <Pill className="dts-hop" x={360} y={376} en="-e K6_ITERATIONS ✗" bn="-e K6_ITERATIONS ✗" /> : null}

        {ENVS.map((id) => {
          const pos = SERVER_POS[id];
          return <IsoCube key={id} x={pos.x} y={pos.y} w={SERVER_W} tone={id === "prod" ? "violet" : id === "qa" ? "blue" : "green"} icon="server" active={envs.includes(id)} dim={!envs.includes(id)} lines={[<SvgT key="a" en={pos.name} bn={pos.name} />]} />;
        })}

        {showCsv ? (
          <g>
            <IsoCube x={CSV.x} y={CSV.y} w={CSV.w} tone="blue" icon="db" active lines={[<SvgT key="a" en="users.csv" bn="users.csv" />]} />
            {ROWS.map((row, i) => (
              <g key={row}>
                <rect x={45} y={196 + i * 28} width={110} height={22} rx={5} fill={i === hl ? "#cfe3b2" : "#fffaf2"} stroke="#46413b" strokeWidth={i === hl ? 2.2 : 1.5} />
                <text x={100} y={211.5 + i * 28} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
                  {row}
                </text>
              </g>
            ))}
            <Pill className="dts-hop" x={100} y={296} en={`__ITER ${EXAMPLE_ITER} → ${rowFor(EXAMPLE_ITER)}`} bn={`ইটারেশন ${EXAMPLE_ITER} → ${rowFor(EXAMPLE_ITER)}`} tone="green" />
          </g>
        ) : null}

        {showLog ? (
          <g>
            <IsoCube x={LOG.x} y={LOG.y} w={LOG.w} tone={secret ? "green" : "yellow"} icon="steps" active lines={[<SvgT key="a" en="Log" bn="লগ" />]} />
            <Pill className="dts-hop" x={LOG.x} y={LOG.y + LOG.w * 1.155 + 36} en={`token is ${logText}`} bn={`টোকেন: ${logText}`} tone={secret ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={!secret}
          aria-label={envLabel}
          onClick={() => {
            setSecret(false);
            onLive(false);
          }}
        >
          <T en="-e variable" bn="-e ভেরিয়েবল" />
        </button>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={secret}
          aria-label={secretLabel}
          onClick={() => {
            setSecret(true);
            onLive(true);
          }}
        >
          <T en="Secret source" bn="সিক্রেট সোর্স" />
        </button>
      </div>
    </div>
  );
}
