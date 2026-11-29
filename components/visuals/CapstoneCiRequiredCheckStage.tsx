"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CASES_FAILED, CASES_TOTAL, EXIT_FAIL, FAST_MIN, SLOW_MIN, sceneFor } from "@/lib/visuals/capstone-ci-required-check";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 95, y: 170 };
const CI = { x: 390, y: 170, w: 62 };
const MAIN = { x: 710, y: 170, w: 50 };
const NIGHT = { x: 390, y: 400, w: 52 };
const GATE = { x: 556, y: 170 };

/** The merge gate: a wall across the link between the fast suite and main. */
function Gate({ state, reduced }: { state: "idle" | "blocked" | "open"; reduced: boolean }) {
  const { x, y } = GATE;
  const lift = state === "open" ? -34 : 0;
  const fill = state === "blocked" ? "#d0683a" : state === "open" ? "#a9d08a" : "#e3d8c8";
  const wall = `${x - 14},${y - 30 + lift} ${x + 14},${y - 44 + lift} ${x + 14},${y + 26 + lift} ${x - 14},${y + 40 + lift}`;
  return (
    <g>
      <polygon points={`${x - 22},${y + 40} ${x + 22},${y + 18} ${x + 22},${y + 30} ${x - 22},${y + 52}`} fill="#d8cbb9" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={wall} fill={fill} stroke="#46413b" strokeWidth="2.2" strokeLinejoin="round" style={reduced ? undefined : { transition: "transform 300ms ease" }} />
      {state === "blocked" ? (
        <text x={x} y={y + 6} textAnchor="middle" fontSize="20" fontWeight="800" fill="#fffaf2">
          <SvgT en="✗" bn="✗" />
        </text>
      ) : null}
    </g>
  );
}

/** A pull request, a fast suite, a merge gate and a nightly suite, with a required-check switch. */
export function CapstoneCiRequiredCheckStage({ step, reduced, onLive }: StageProps) {
  const [required, setRequired] = useState(true);
  const scene = sceneFor(step, required);
  const label = useBn("A pull request goes through the fast suite and the merge gate", "একটা pull request দ্রুত suite আর মার্জ gate পার হয়");
  const group = useBn("Fast suite", "দ্রুত suite");
  const reqText = useBn("Required check", "required check");
  const notReqText = useBn("Not required", "required নয়");

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [CI.x - CI.w - 10, CI.y] as const;
  const a2 = [CI.x + CI.w + 10, CI.y] as const;
  const b2 = [MAIN.x - MAIN.w - 10, MAIN.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const running = step === 1;
  const gateState = scene.allowed === null ? "idle" : scene.allowed ? "open" : "blocked";
  const link2 = scene.allowed === null ? "idle" : scene.allowed ? "request" : "skipped";
  const ciLine = scene.exit !== null ? { en: `exit code ${EXIT_FAIL}`, bn: `এক্সিট কোড ${EXIT_FAIL}` } : scene.fastRan ? { en: "running", bn: "চলছে" } : { en: "waiting", bn: "অপেক্ষায়" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={CI.x} y={CI.y + CI.w * 0.75} w={CI.w * 1.55} active={scene.fastRan && !scene.decided} />
        <Tile x={MAIN.x} y={MAIN.y + MAIN.w * 0.75} w={MAIN.w * 1.55} active={scene.allowed === true} />
        <Tile x={NIGHT.x} y={NIGHT.y + NIGHT.w * 0.75} w={NIGHT.w * 1.55} active={scene.nightly} />

        <Link id="ci-link-pr" from={a1} to={b1} state="request" bend={0} />
        <Link id="ci-link-merge" from={a2} to={b2} state={link2} bend={0} />
        {!reduced && step <= 1 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && scene.allowed === true ? <Traveller path={path2} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en="pull request" bn="pull request" />
        {scene.exit !== null ? <Pill className="dts-hop" x={GATE.x} y={a2[1] - 66} en={`exit code ${EXIT_FAIL}`} bn={`এক্সিট কোড ${EXIT_FAIL}`} /> : null}

        <Gate state={gateState} reduced={reduced} />
        {scene.decided ? (
          <Pill className="dts-hop" x={GATE.x} y={GATE.y + 62} en={scene.allowed ? "merge allowed" : "merge blocked"} bn={scene.allowed ? "মার্জ চলবে" : "মার্জ বন্ধ"} tone={scene.allowed ? "paper" : "green"} />
        ) : null}
        {scene.advice ? <Pill className="dts-hop" x={GATE.x} y={GATE.y + 92} en="branch protection" bn="branch protection" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · developer" bn="আপনি · ডেভেলপার" tone="green" />

        <IsoCube x={CI.x} y={CI.y} w={CI.w} tone={scene.exit !== null ? "yellow" : "blue"} icon="steps" active={scene.fastRan && !scene.decided} dim={!scene.fastRan} lines={[<SvgT key="a" en="Fast suite" bn="দ্রুত suite" />, <SvgT key="b" en={ciLine.en} bn={ciLine.bn} />]} />
        {scene.commented ? <Pill className="dts-hop" x={CI.x} y={CI.y - CI.w * 1.155 - 18} en={`PR comment · ${CASES_FAILED} of ${CASES_TOTAL} failed`} bn={`PR comment · ${CASES_TOTAL}-এর ${CASES_FAILED}টি ব্যর্থ`} /> : null}
        {scene.fastRan ? <Pill className="dts-hop" x={CI.x} y={CI.y + CI.w * 1.155 + 22} en={`${FAST_MIN} min · example`} bn={`${FAST_MIN} min · নমুনা`} /> : null}

        <IsoCube x={MAIN.x} y={MAIN.y} w={MAIN.w} tone="green" icon="db" dim={scene.allowed === false} lines={[<SvgT key="a" en="main" bn="main" />, <SvgT key="b" en="branch" bn="ব্রাঞ্চ" />]} />
        {scene.allowed === true ? <Pill className="dts-hop" x={MAIN.x} y={MAIN.y + MAIN.w * 1.155 + 22} en="red code in main" bn="main-এ লাল কোড" /> : null}
        {scene.allowed === false ? <Pill className="dts-hop" x={MAIN.x} y={MAIN.y + MAIN.w * 1.155 + 22} en="main stays safe" bn="main নিরাপদ" tone="green" /> : null}

        <IsoCube x={NIGHT.x} y={NIGHT.y} w={NIGHT.w} tone="violet" icon="clock" dim={!scene.nightly} lines={[<SvgT key="a" en="Nightly" bn="নাইটলি" />, <SvgT key="b" en="slow suites" bn="ধীর suite" />]} />
        <Pill x={NIGHT.x} y={NIGHT.y - NIGHT.w * 1.155 - 18} en="schedule · cron" bn="schedule · cron" />
        {scene.nightly ? <Pill className="dts-hop" x={NIGHT.x} y={NIGHT.y + NIGHT.w * 1.155 + 22} en={`${SLOW_MIN} min · off the PR`} bn={`${SLOW_MIN} min · PR-এর বাইরে`} /> : null}
        {scene.nightly ? <Pill className="dts-hop" x={620} y={NIGHT.y} en="visible, not blocking" bn="দেখা যায়, আটকায় না" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={required} aria-label={reqText} onClick={() => { setRequired(true); onLive(true); }}>
          <T en="Required check" bn="required check" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!required} aria-label={notReqText} onClick={() => { setRequired(false); onLive(false); }}>
          <T en="Not required" bn="required নয়" />
        </button>
      </div>
    </div>
  );
}
