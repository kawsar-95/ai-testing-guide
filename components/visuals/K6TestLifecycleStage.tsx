"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ITERATIONS_PER_VU, MAX_VUS, MIN_VUS, DEFAULT_VUS, SETUP_TIMEOUT_S, clampVus, sceneFor } from "@/lib/visuals/k6-test-lifecycle";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const INIT = { x: 110, y: 270, w: 46 };
const SETUP = { x: 270, y: 130, w: 52 };
const LAPTOP = { x: 480, y: 290 };
const TEARDOWN = { x: 690, y: 130, w: 52 };
const CELL_W = 40;
const GAP = 6;
const STRIP_Y = 436;

/** A point on the line from `from` to `to`, `r` away from `from` (rounded, so Node and the browser agree). */
function along(from: Pt, to: Pt, r: number): Pt {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

const C_INIT: Pt = [INIT.x, INIT.y];
const C_SETUP: Pt = [SETUP.x, SETUP.y];
const C_LAPTOP: Pt = [LAPTOP.x, LAPTOP.y];
const C_TEARDOWN: Pt = [TEARDOWN.x, TEARDOWN.y];

const L_INIT_SETUP = { a: along(C_INIT, C_SETUP, 56), b: along(C_SETUP, C_INIT, 62) };
const L_SETUP_VU = { a: along(C_SETUP, C_LAPTOP, 62), b: along(C_LAPTOP, C_SETUP, 85) };
const L_SETUP_TD = { a: [SETUP.x + 62, SETUP.y] as Pt, b: [TEARDOWN.x - 62, TEARDOWN.y] as Pt };
const L_VU_TD = { a: along(C_LAPTOP, C_TEARDOWN, 85), b: along(C_TEARDOWN, C_LAPTOP, 62) };

const mid = (a: Pt, b: Pt, t = 0.5): Pt => [Math.round((a[0] + (b[0] - a[0]) * t) * 100) / 100, Math.round((a[1] + (b[1] - a[1]) * t) * 100) / 100];

/** The four stages, the setup data fanning out to each VU, and a slider for the number of VUs. */
export function K6TestLifecycleStage({ step, reduced, onLive }: StageProps) {
  const [vus, setVus] = useState(DEFAULT_VUS);
  const scene = sceneFor(step, vus);
  const broken = step >= 6;
  const label = useBn(
    `k6 test lifecycle with ${vus} VUs: init ${scene.init} times, setup ${scene.setup}, VU code ${scene.iterations}, teardown ${scene.teardown}`,
    `k6 টেস্ট lifecycle, ${vus}টি VU: init ${scene.init} বার, setup ${scene.setup}, VU কোড ${scene.iterations}, teardown ${scene.teardown}`,
  );
  const group = useBn("Virtual users", "ভার্চুয়াল ইউজার");
  const sliderLabel = useBn("Number of VUs", "VU-র সংখ্যা");

  const x0 = Math.round((800 - (vus * CELL_W + (vus - 1) * GAP)) / 2);
  const cellFill = scene.stopped || step === 5 ? "#c6bbac" : scene.looping ? "#4f9a58" : step === 2 ? "#a9d08a" : "#9dbde4";
  const cellEn = scene.stopped ? "done" : scene.looping ? `${ITERATIONS_PER_VU}×` : step === 2 ? "data" : "init";
  const cellBn = scene.stopped ? "শেষ" : scene.looping ? `${ITERATIONS_PER_VU}×` : step === 2 ? "ডেটা" : "init";
  const cellText = scene.looping ? "#fffaf2" : "#1d1b18";

  const dataFlows = !broken && step >= 2;
  const dataState = dataFlows ? "request" : broken ? "skipped" : "idle";
  const tdState = step === 4 ? "request" : step === 5 ? "response" : broken ? "skipped" : "idle";

  const setupNote = step === 6 ? { en: "throws error", bn: "error দেয়" } : step === 7 ? { en: "over 60 s", bn: "60 s ছাড়াল" } : step >= 1 ? { en: "gets token", bn: "token পায়" } : null;
  const tdNote = step === 5 ? { en: "gets data copy", bn: "ডেটার কপি পায়" } : step === 6 ? { en: "not called", bn: "ডাকা হয়নি" } : null;
  const vuName = step === 7 ? { en: "no VU starts", bn: "কোনো VU শুরু হয় না" } : { en: `VU code · ${scene.iterations} runs`, bn: `VU কোড · ${scene.iterations} বার` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={INIT.x} y={INIT.y + INIT.w * 0.75} w={INIT.w * 1.55} active={step === 0} />
        <Tile x={SETUP.x} y={SETUP.y + SETUP.w * 0.75} w={SETUP.w * 1.55} active={step === 1 || broken} />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={scene.looping} />
        <Tile x={TEARDOWN.x} y={TEARDOWN.y + TEARDOWN.w * 0.75} w={TEARDOWN.w * 1.55} active={step === 5} />

        <Link id="k6lc-link-init" from={L_INIT_SETUP.a} to={L_INIT_SETUP.b} state={step >= 1 ? "request" : "idle"} />
        <Link id="k6lc-link-vu" from={L_SETUP_VU.a} to={L_SETUP_VU.b} state={dataState} bend={0.05} />
        <Link id="k6lc-link-copy" from={L_SETUP_TD.a} to={L_SETUP_TD.b} state={dataState} bend={0} />
        <Link id="k6lc-link-end" from={L_VU_TD.a} to={L_VU_TD.b} state={tdState} bend={0.05} />
        {!reduced && step === 1 ? <Traveller path={linkPath(L_INIT_SETUP.a, L_INIT_SETUP.b)} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={linkPath(L_SETUP_VU.a, L_SETUP_VU.b, 0.05)} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={linkPath(L_SETUP_TD.a, L_SETUP_TD.b, 0)} colour="#d0683a" /> : null}
        {!reduced && step === 5 ? <Traveller path={linkPath(L_VU_TD.a, L_VU_TD.b, 0.05)} colour="#4f9a58" /> : null}
        {dataFlows ? <Pill className="dts-hop" x={mid(L_SETUP_VU.a, L_SETUP_VU.b, 0.6)[0]} y={mid(L_SETUP_VU.a, L_SETUP_VU.b, 0.6)[1]} en="copy" bn="কপি" /> : null}
        {dataFlows ? <Pill className="dts-hop" x={480} y={112} en="copy" bn="কপি" /> : null}
        {(step === 4 || step === 5) ? <Pill className="dts-hop" x={mid(L_VU_TD.a, L_VU_TD.b)[0]} y={mid(L_VU_TD.a, L_VU_TD.b)[1]} en="end" bn="শেষে" /> : null}

        <IsoCube x={INIT.x} y={INIT.y} w={INIT.w} tone="violet" icon="steps" active={step === 0} lines={[<SvgT key="a" en="init" bn="init" />]} />
        <Pill className="dts-hop" x={INIT.x} y={INIT.y - INIT.w * 1.155 - 18} en={`runs · ${scene.init}`} bn={`চলে · ${scene.init}`} tone={step === 0 ? "green" : "paper"} />

        <IsoCube x={SETUP.x} y={SETUP.y} w={SETUP.w} tone="yellow" icon="server" active={step === 1 || broken} dim={step === 0} lines={[<SvgT key="a" en="setup()" bn="setup()" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={SETUP.x} y={SETUP.y - SETUP.w * 1.155 - 18} en={`runs · ${scene.setup}`} bn={`চলে · ${scene.setup}`} tone={step === 1 ? "green" : "paper"} /> : null}
        {setupNote ? <Pill className="dts-hop" x={SETUP.x} y={SETUP.y + 82} en={setupNote.en} bn={setupNote.bn} /> : null}
        {step === 6 ? (
          <text x={SETUP.x + 54} y={SETUP.y - 38} textAnchor="middle" fontSize="30" fontWeight="800" fill="#d0683a">
            ✗
          </text>
        ) : null}
        {step === 7 ? <Pill className="dts-hop" x={480} y={52} en={`setupTimeout · ${SETUP_TIMEOUT_S} s`} bn={`setupTimeout · ${SETUP_TIMEOUT_S} s`} /> : null}

        <g opacity={step === 7 ? 0.45 : 1}>
          <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={scene.looping} />
        </g>
        <Pill className={step === 7 ? "dts-hop" : undefined} x={LAPTOP.x} y={LAPTOP.y + 80} en={vuName.en} bn={vuName.bn} tone={scene.looping ? "green" : "paper"} />

        <IsoCube x={TEARDOWN.x} y={TEARDOWN.y} w={TEARDOWN.w} tone="green" icon="tick" active={step === 5} dim={step < 5 || broken} lines={[<SvgT key="a" en="teardown()" bn="teardown()" />]} />
        {step >= 5 && step <= 6 ? <Pill className="dts-hop" x={TEARDOWN.x} y={TEARDOWN.y - TEARDOWN.w * 1.155 - 18} en={`runs · ${scene.teardown}`} bn={`চলে · ${scene.teardown}`} tone={step === 5 ? "green" : "paper"} /> : null}
        {tdNote ? <Pill className="dts-hop" x={TEARDOWN.x} y={TEARDOWN.y + 82} en={tdNote.en} bn={tdNote.bn} /> : null}

        {/* One cell for each VU: its init, its copy of the data, its loops. */}
        <text x={x0} y={STRIP_Y - 10} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en={`VUs · ${vus}`} bn={`VU · ${vus}`} />
        </text>
        {Array.from({ length: vus }, (_, i) => (
          <g key={i}>
            <rect x={x0 + i * (CELL_W + GAP)} y={STRIP_Y} width={CELL_W} height={34} rx={5} fill={step === 7 ? "none" : cellFill} stroke={step === 7 ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={step === 7 ? "4 4" : undefined} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
            {step === 7 ? null : (
              <text x={x0 + i * (CELL_W + GAP) + CELL_W / 2} y={STRIP_Y + 22} textAnchor="middle" fontSize="12" fontWeight="800" fill={cellText}>
                <SvgT en={cellEn} bn={cellBn} />
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="VUs" bn="ভার্চুয়াল ইউজার (VU)" />: <strong>{vus}</strong>
          </span>
          <input
            type="range"
            min={MIN_VUS}
            max={MAX_VUS}
            step={1}
            value={vus}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampVus(Number(e.target.value));
              setVus(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
