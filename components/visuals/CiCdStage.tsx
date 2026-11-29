"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  checks,
  DEFAULT_VERSIONS,
  e2eState,
  E2E_MIN,
  matrixJobs,
  MAX_VERSIONS,
  MIN_VERSIONS,
  OS_COUNT,
  OS_NAMES,
  reportShown,
  reportState,
  REPORT_MIN,
  sequentialMin,
  startedJobs,
  STEP_GREEN,
  STEP_MATRIX,
  STEP_PARALLEL,
  STEP_PUSH,
  STEP_RED,
  STEP_RUNNERS,
  unitJobs,
  unitState,
  UNIT_MIN,
  verdict,
  wallMin,
  type JobState,
  type Verdict,
} from "@/lib/visuals/ci-cd";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 80, y: 175 };
const WF = { x: 255, y: 175, w: 44 };
const UNIT = { x: 470, y: 105, w: 42 };
const E2E = { x: 470, y: 255, w: 42 };
const REPORT = { x: 710, y: 180, w: 40 };
const CARD = { x: 618, y: 258, w: 164, h: 72 };

const CELL_W = 30;
const CELL_H = 22;
const GAP = 5;
const GRID_X = 470;
const GRID_Y = 67;

const BAR_X = 180;
const MIN_PX = 11;

const CELL_FILL: Record<JobState, string> = {
  idle: "#fffaf2",
  running: "#fff1c4",
  waiting: "#fffaf2",
  passed: "#4f9a58",
  failed: "#d0683a",
  skipped: "#e3d8c8",
};

const VERDICT: Record<Verdict, { en: string; bn: string; badge: string; glyph: string }> = {
  none: { en: "no checks yet", bn: "এখনও চেক নেই", badge: "#c6bbac", glyph: "…" },
  running: { en: "checks running", bn: "চেক চলছে", badge: "#e0b040", glyph: "…" },
  ready: { en: "ready to merge", bn: "merge-এর জন্য তৈরি", badge: "#4f9a58", glyph: "✓" },
  blocked: { en: "merge blocked", bn: "merge আটকানো", badge: "#d0683a", glyph: "✗" },
};

const STATE_WORD: Record<JobState, { en: string; bn: string }> = {
  idle: { en: "idle", bn: "বসে আছে" },
  running: { en: "running", bn: "চলছে" },
  waiting: { en: "waits", bn: "অপেক্ষা" },
  passed: { en: "passed", bn: "পাস" },
  failed: { en: "failed", bn: "ব্যর্থ" },
  skipped: { en: "skipped", bn: "বাদ" },
};

/** One push: a workflow, jobs on runners in parallel, a matrix, a job that needs, and the verdict of the pull request. */
export function CiCdStage({ step, reduced, onLive }: StageProps) {
  const [versions, setVersions] = useState(DEFAULT_VERSIONS);
  const matrixOn = step >= STEP_MATRIX;
  const unitCount = unitJobs(step, versions);
  const unitStates = Array.from({ length: unitCount }, (_, i) => unitState(step, i, versions));
  const e2e = e2eState(step);
  const report = reportState(step);
  const result = verdict(step);
  const wall = wallMin(step, versions);
  const seq = sequentialMin(step, versions);
  const check = checks(step, versions);
  const started = startedJobs(step, versions);
  const unitMain = unitStates[0] ?? "idle";
  const gridW = versions * (CELL_W + GAP) - GAP;
  const showTimes = step >= STEP_PARALLEL;
  const reportOn = reportShown(step);
  const verdictText = VERDICT[result];

  const label = useBn(
    `CI/CD pipeline: ${started} jobs at once, wall time ${wall} min, pull request ${verdictText.en}`,
    `CI/CD pipeline: একসাথে ${started}টা জব, ঘড়ির সময় ${wall} min, pull request ${verdictText.bn}`,
  );
  const controlsLabel = useBn("Matrix size", "matrix-এর আকার");
  const sliderLabel = useBn("Versions in the matrix", "matrix-এ ভার্সনের সংখ্যা");

  // Points for the links.
  const unitRight = (matrixOn ? GRID_X + gridW : UNIT.x + UNIT.w) + 10;
  const e2eRight = E2E.x + E2E.w + 10;
  const wfOut: readonly [number, number] = [WF.x + WF.w + 10, WF.y];
  const unitIn: readonly [number, number] = [404, UNIT.y];
  const e2eIn: readonly [number, number] = [404, E2E.y];
  const reportIn = (y: number): readonly [number, number] => [REPORT.x - REPORT.w - 10, y];
  const cardIn: readonly [number, number] = [CARD.x - 8, CARD.y + 36];
  const laptopOut: readonly [number, number] = [LAPTOP.x + 82, LAPTOP.y + 4];
  const wfIn: readonly [number, number] = [WF.x - WF.w - 10, WF.y];
  const unitOutTo = reportOn ? reportIn(REPORT.y - 14) : cardIn;
  const e2eOutTo = reportOn ? reportIn(REPORT.y + 20) : cardIn;
  const reportOut: readonly [number, number] = [REPORT.x, REPORT.y + REPORT.w * 1.155 + 8];
  const cardTop: readonly [number, number] = [CARD.x + CARD.w / 2, CARD.y - 4];

  const working = step >= STEP_RUNNERS;
  const doneLinks = step >= STEP_GREEN;
  const toRunners = !working ? "idle" : doneLinks ? "response" : "request";
  const toResult = !doneLinks ? "idle" : step === STEP_RED ? "skipped" : "response";
  const resultColour = "#4f9a58";

  const pushPath = linkPath(laptopOut, wfIn, 0);
  const unitPath = linkPath(wfOut, unitIn, 0);
  const e2ePath = linkPath(wfOut, e2eIn, 0);
  const unitResPath = linkPath([unitRight, UNIT.y], unitOutTo, 0);
  const e2eResPath = linkPath([e2eRight, E2E.y], e2eOutTo, 0);

  const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2)];
  const unitMid = mid(wfOut, unitIn);
  const e2eMid = mid(wfOut, e2eIn);

  const gridCentre = GRID_X + gridW / 2;
  const failed = unitStates.filter((s) => s === "failed").length;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === STEP_PUSH} />
        <Tile x={WF.x} y={WF.y + WF.w * 0.75} w={WF.w * 1.55} active={step <= STEP_RUNNERS} />
        {matrixOn ? <Tile x={gridCentre} y={UNIT.y + 8} w={gridW / 2 + 36} active={unitMain === "running"} /> : <Tile x={UNIT.x} y={UNIT.y + UNIT.w * 0.75} w={UNIT.w * 1.55} active={unitMain === "running"} />}
        <Tile x={E2E.x} y={E2E.y + E2E.w * 0.75} w={E2E.w * 1.55} active={e2e === "running"} />
        {reportOn ? <Tile x={REPORT.x} y={REPORT.y + REPORT.w * 0.75} w={REPORT.w * 1.55} active={report === "passed"} /> : null}

        {/* Links: push, workflow to jobs, jobs to the report (or the pull request), report to the pull request. */}
        <Link id="cicd-link-push" from={laptopOut} to={wfIn} state={step === STEP_PUSH ? "request" : "response"} bend={0} />
        <Link id="cicd-link-unit" from={wfOut} to={unitIn} state={toRunners} bend={0} />
        <Link id="cicd-link-e2e" from={wfOut} to={e2eIn} state={toRunners} bend={0} />
        <Link id="cicd-link-unit-out" from={[unitRight, UNIT.y]} to={unitOutTo} state={toResult} bend={0} />
        <Link id="cicd-link-e2e-out" from={[e2eRight, E2E.y]} to={e2eOutTo} state={doneLinks ? "response" : "idle"} bend={0} />
        {reportOn ? <Link id="cicd-link-report" from={reportOut} to={cardTop} state={toResult} bend={0} /> : null}
        {!reduced && step === STEP_PUSH ? <Traveller path={pushPath} colour="#d0683a" /> : null}
        {!reduced && working && !doneLinks ? <Traveller path={unitPath} colour="#d0683a" /> : null}
        {!reduced && working && !doneLinks ? <Traveller path={e2ePath} colour="#d0683a" /> : null}
        {!reduced && doneLinks && step !== STEP_RED ? <Traveller path={unitResPath} colour={resultColour} /> : null}
        {!reduced && doneLinks ? <Traveller path={e2eResPath} colour={resultColour} /> : null}
        {showTimes ? <Pill className="dts-hop" x={unitMid[0]} y={unitMid[1]} en={`${UNIT_MIN} min`} bn={`${UNIT_MIN} min`} /> : null}
        {showTimes ? <Pill className="dts-hop" x={e2eMid[0]} y={e2eMid[1]} en={`${E2E_MIN} min`} bn={`${E2E_MIN} min`} /> : null}

        {/* The laptop and the workflow. */}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === STEP_PUSH} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="git push" bn="আপনি · push" tone="green" />
        <IsoCube x={WF.x} y={WF.y} w={WF.w} tone="violet" icon="steps" active={step <= STEP_RUNNERS} lines={[<SvgT key="a" en="Workflow" bn="workflow" />, <SvgT key="b" en="tests.yml" bn="tests.yml" />]} />
        <Pill className="dts-hop" x={WF.x} y={WF.y - WF.w * 1.155 - 18} en="event: push" bn="event: push" />

        {/* The unit job: one runner, or a matrix of cells. */}
        {matrixOn ? (
          <g>
            {OS_NAMES.map((os, r) => (
              <text key={os} x={GRID_X - 6} y={GRID_Y + r * (CELL_H + GAP) + 15} textAnchor="end" fontSize="10" fontWeight="700" fill="#34302b">
                <SvgT en={os} bn={os} />
              </text>
            ))}
            {unitStates.map((s, i) => {
              const col = Math.floor(i / OS_COUNT);
              const row = i % OS_COUNT;
              const x = GRID_X + col * (CELL_W + GAP);
              const y = GRID_Y + row * (CELL_H + GAP);
              const glyph = s === "passed" ? "✓" : s === "failed" ? "✗" : "";
              return (
                <g key={i}>
                  <rect x={x + 1.5} y={y + 2.5} width={CELL_W} height={CELL_H} rx={5} fill="#1d1b18" opacity={0.85} />
                  <rect x={x} y={y} width={CELL_W} height={CELL_H} rx={5} fill={CELL_FILL[s]} stroke="#1d1b18" strokeWidth={s === "failed" ? 3 : 2} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
                  {glyph ? (
                    <text x={x + CELL_W / 2} y={y + 16} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
                      {glyph}
                    </text>
                  ) : null}
                </g>
              );
            })}
            <Pill className="dts-hop" x={UNIT.x + 70} y={40} en={`unit × ${unitCount}`} bn={`unit × ${unitCount}`} />
            <Pill className="dts-hop" x={530} y={165} en={`${OS_COUNT} OS × ${versions} versions = ${matrixJobs(versions)}`} bn={`${OS_COUNT} OS × ${versions} ভার্সন = ${matrixJobs(versions)}`} />
            {failed > 0 ? <Pill className="dts-hop" x={530} y={196} en={`${failed} job failed`} bn={`${failed}টা জব ব্যর্থ`} /> : null}
          </g>
        ) : (
          <g>
            <IsoCube x={UNIT.x} y={UNIT.y} w={UNIT.w} tone={unitMain === "passed" ? "green" : "yellow"} icon="server" dim={unitMain === "idle"} active={unitMain === "running"} lines={[<SvgT key="a" en="unit" bn="unit" />, <SvgT key="b" en="runner" bn="রানার" />]} />
            {unitMain !== "idle" ? <Pill className="dts-hop" x={UNIT.x} y={UNIT.y - UNIT.w * 1.155 - 18} en={STATE_WORD[unitMain].en} bn={STATE_WORD[unitMain].bn} tone={unitMain === "passed" ? "green" : "paper"} /> : null}
          </g>
        )}

        {/* The e2e job. */}
        <IsoCube x={E2E.x} y={E2E.y} w={E2E.w} tone={e2e === "passed" ? "green" : "blue"} icon="globe" dim={e2e === "idle"} active={e2e === "running"} lines={[<SvgT key="a" en="e2e" bn="e2e" />, <SvgT key="b" en="runner" bn="রানার" />]} />
        {e2e !== "idle" ? <Pill className="dts-hop" x={E2E.x} y={E2E.y + E2E.w * 1.155 + 22} en={STATE_WORD[e2e].en} bn={STATE_WORD[e2e].bn} tone={e2e === "passed" ? "green" : "paper"} /> : null}

        {/* The job that needs the others. */}
        {reportOn ? (
          <g>
            <IsoCube x={REPORT.x} y={REPORT.y} w={REPORT.w} tone={report === "passed" ? "green" : "violet"} icon="download" dim={report === "waiting" || report === "skipped"} active={report === "passed"} lines={[<SvgT key="a" en="report" bn="report" />]} />
            <Pill
              className="dts-hop"
              x={REPORT.x}
              y={REPORT.y - REPORT.w * 1.155 - 18}
              en={report === "waiting" ? `needs · ${REPORT_MIN} min` : report === "skipped" ? "skipped" : `passed · ${REPORT_MIN} min`}
              bn={report === "waiting" ? `needs · ${REPORT_MIN} min` : report === "skipped" ? "বাদ পড়েছে" : `পাস · ${REPORT_MIN} min`}
              tone={report === "passed" ? "green" : "paper"}
            />
          </g>
        ) : null}

        {/* The pull request and its verdict. */}
        <g>
          <rect x={CARD.x + 2} y={CARD.y + 3} width={CARD.w} height={CARD.h} rx={10} fill="#1d1b18" />
          <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={10} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
          <text x={CARD.x + 14} y={CARD.y + 24} fontSize="13" fontWeight="800" fill="#1d1b18">
            <SvgT en="pull request" bn="pull request" />
          </text>
          <circle cx={CARD.x + CARD.w - 22} cy={CARD.y + 20} r={11} fill={verdictText.badge} stroke="#1d1b18" strokeWidth={2} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
          <text x={CARD.x + CARD.w - 22} y={CARD.y + 25} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fffaf2">
            {verdictText.glyph}
          </text>
          <Pill x={CARD.x + CARD.w / 2} y={CARD.y + 50} en={verdictText.en} bn={verdictText.bn} tone={result === "ready" ? "green" : "paper"} />
        </g>

        {/* Time: the wall clock against one by one. */}
        {showTimes ? (
          <g>
            <text x={60} y={396} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="in parallel" bn="একসাথে" />
            </text>
            <rect x={BAR_X + 1.5} y={386 + 2.5} width={Math.max(wall * MIN_PX, 2)} height={16} rx={4} fill="#1d1b18" />
            <rect x={BAR_X} y={386} width={Math.max(wall * MIN_PX, 2)} height={16} rx={4} fill="#4f9a58" stroke="#1d1b18" strokeWidth={2} style={reduced ? undefined : { transition: "width 400ms ease" }} />
            <Pill x={BAR_X + wall * MIN_PX + 40} y={394} en={`${wall} min`} bn={`${wall} min`} tone="green" />
            <text x={60} y={436} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="one by one" bn="একটার পর একটা" />
            </text>
            <rect x={BAR_X + 1.5} y={426 + 2.5} width={Math.max(seq * MIN_PX, 2)} height={16} rx={4} fill="#1d1b18" />
            <rect x={BAR_X} y={426} width={Math.max(seq * MIN_PX, 2)} height={16} rx={4} fill="#e3d8c8" stroke="#1d1b18" strokeWidth={2} style={reduced ? undefined : { transition: "width 400ms ease" }} />
            <Pill x={BAR_X + seq * MIN_PX + 40} y={434} en={`${seq} min`} bn={`${seq} min`} />
            <text x={400} y={480} textAnchor="middle" fontSize="11" fill="#34302b">
              <SvgT en={`example job times: unit ${UNIT_MIN} · e2e ${E2E_MIN} · report ${REPORT_MIN} min`} bn={`উদাহরণ জবের সময়: unit ${UNIT_MIN} · e2e ${E2E_MIN} · report ${REPORT_MIN} min`} />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={controlsLabel}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Versions" bn="ভার্সন" />: <strong>{versions}</strong>
            {" · "}
            <T en="Matrix jobs" bn="matrix জব" />: <strong>{matrixJobs(versions)}</strong>
          </span>
          <input
            type="range"
            min={MIN_VERSIONS}
            max={MAX_VERSIONS}
            step={1}
            value={versions}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setVersions(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
