"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ALLOW_RULE, EXAMPLE_LOG_MB, STDIN_LIMIT_MB, stageAt } from "@/lib/visuals/headless-ci";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Obj = { x: number; y: number; w: number };

const LOG: Obj = { x: 110, y: 250, w: 48 };
const CLAUDE: Obj = { x: 300, y: 250, w: 56 };
const GATE: Obj = { x: 500, y: 170, w: 50 };
const BASH: Obj = { x: 690, y: 250, w: 50 };
const OUT: Obj = { x: 690, y: 410, w: 44 };

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(o: Obj, toward: Obj): readonly [number, number] {
  const dx = toward.x - o.x;
  const dy = toward.y - o.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = o.w + 10;
  return [Math.round(o.x + (dx / len) * r), Math.round(o.y + (dy / len) * r)];
}

function mid(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [Math.round((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), Math.round((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
}

type LinkState = "idle" | "request" | "response" | "skipped";

/** A CI run: the log goes in, the permission gate decides, JSON and an exit code come out. */
export function HeadlessCiStage({ step, reduced, onLive }: StageProps) {
  const [allowed, setAllowed] = useState(false);
  const s = stageAt(step, allowed);
  const label = useBn("A CI run of claude -p: the log, the permission gate, the Bash call and the output", "claude -p-এর একটা CI রান: লগ, পারমিশন গেট, Bash কল আর আউটপুট");
  const group = useBn("Allow rule", "অ্যালাও রুল");
  const withRule = useBn("Allow Bash(npm test)", "Bash(npm test) অনুমতি");
  const noRule = useBn("No allow rule", "অ্যালাও রুল নেই");

  const aLog = anchor(LOG, CLAUDE);
  const bLog = anchor(CLAUDE, LOG);
  const aCall = anchor(CLAUDE, GATE);
  const bCall = anchor(GATE, CLAUDE);
  const aRun = anchor(GATE, BASH);
  const bRun = anchor(BASH, GATE);
  const aOut = anchor(CLAUDE, OUT);
  const bOut = anchor(OUT, CLAUDE);

  const logState: LinkState = step === 7 ? "skipped" : step === 0 ? "request" : "response";
  const callState: LinkState = step === 3 || step === 4 ? "request" : step === 5 || step === 6 ? "response" : "idle";
  const runState: LinkState = !s.asked ? "idle" : s.decision === "run" ? (step <= 4 ? "request" : "response") : "skipped";
  const outState: LinkState = s.json ? "response" : "idle";

  const outMid = mid(aOut, bOut);
  const logMid = mid(aLog, bLog);
  const denied = s.decision === "denied";
  const ran = s.decision === "run";

  const gateNote = step < 2 || step > 6 ? null : step === 2 ? { en: "prompt → deny", bn: "প্রম্পট → বাতিল" } : step === 3 ? { en: "checks the rule", bn: "রুল দেখে" } : ran ? { en: "rule matched", bn: "রুল মিলেছে" } : { en: "no one to ask", bn: "কেউ নেই" };
  const bashNote = !s.asked || step < 3 ? null : ran ? { en: "runs", bn: "চলে" } : { en: "denied: no rule", bn: "বাতিল · রুল নেই" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LOG.x} y={LOG.y + LOG.w * 0.75} w={LOG.w * 1.55} active={step === 0} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 0.75} w={CLAUDE.w * 1.55} active={step === 1 || step === 5} />
        <Tile x={GATE.x} y={GATE.y + GATE.w * 0.75} w={GATE.w * 1.55} active={step === 2 || step === 4} />
        <Tile x={BASH.x} y={BASH.y + BASH.w * 0.75} w={BASH.w * 1.55} active={step === 3 && ran} />
        <Tile x={OUT.x} y={OUT.y + OUT.w * 0.75} w={OUT.w * 1.55} active={step === 6} />

        <Link id="hci-link-log" from={aLog} to={bLog} state={logState} />
        {!reduced && step === 0 ? <Traveller path={linkPath(aLog, bLog)} /> : null}
        <Link id="hci-link-call" from={aCall} to={bCall} state={callState} />
        {!reduced && (step === 3 || step === 4) ? <Traveller path={linkPath(aCall, bCall)} /> : null}
        <Link id="hci-link-run" from={aRun} to={bRun} state={runState} />
        {!reduced && ran && step <= 4 ? <Traveller path={linkPath(aRun, bRun)} /> : null}
        <Link id="hci-link-out" from={aOut} to={bOut} state={outState} />
        {!reduced && s.json ? <Traveller path={linkPath(aOut, bOut)} colour="#4f9a58" /> : null}

        {step === 0 ? <Pill className="dts-hop" x={logMid[0]} y={logMid[1]} en={`${STDIN_LIMIT_MB} MB`} bn={`${STDIN_LIMIT_MB} MB`} /> : null}
        {s.json ? <Pill className="dts-hop" x={outMid[0]} y={outMid[1]} en="json" bn="json" /> : null}

        <IsoCube x={LOG.x} y={LOG.y} w={LOG.w} tone="blue" icon="steps" active={step === 0} dim={step > 0 && step < 7} lines={[<SvgT key="a" en="Test" bn="টেস্ট" />, <SvgT key="b" en="log" bn="লগ" />]} />
        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone="yellow" icon="server" active={step === 1 || step === 5} lines={[<SvgT key="a" en="claude -p" bn="claude -p" />, <SvgT key="b" en="headless" bn="হেডলেস" />]} />
        <IsoCube x={GATE.x} y={GATE.y} w={GATE.w} tone="violet" icon="user" active={step === 2 || step === 4} dim={!s.gate} lines={[<SvgT key="a" en="Mode" bn="মোড" />, <SvgT key="b" en="dontAsk" bn="dontAsk" />]} />
        <IsoCube x={BASH.x} y={BASH.y} w={BASH.w} tone={denied ? "violet" : "green"} icon="play" active={ran && step <= 4} dim={!ran} lines={[<SvgT key="a" en="Bash" bn="Bash" />, <SvgT key="b" en="npm test" bn="npm test" />]} />
        <IsoCube x={OUT.x} y={OUT.y} w={OUT.w} tone="green" icon="db" active={step === 5 || step === 6} dim={!s.json} lines={[<SvgT key="a" en="JSON" bn="JSON" />, <SvgT key="b" en="result" bn="ফল" />]} />

        {step < 7 ? <Pill className="dts-hop" x={LOG.x} y={LOG.y + LOG.w * 1.155 + 22} en="test-output.txt" bn="test-output.txt" /> : null}
        {s.big ? <Pill className="dts-hop" x={LOG.x} y={LOG.y - LOG.w * 1.155 - 18} en={`${EXAMPLE_LOG_MB} MB > ${STDIN_LIMIT_MB} MB`} bn={`${EXAMPLE_LOG_MB} MB > ${STDIN_LIMIT_MB} MB`} /> : null}
        {s.big ? <Pill className="dts-hop" x={LOG.x} y={LOG.y + LOG.w * 1.155 + 22} en="write to a file" bn="ফাইলে লিখুন" tone="green" /> : null}

        {s.bare ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 1.155 + 22} en="--bare" bn="--bare" tone="green" /> : null}
        {s.asked ? <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y - CLAUDE.w * 1.155 - 18} en={allowed ? `allow: ${ALLOW_RULE}` : "no allow rule"} bn={allowed ? `অনুমতি: ${ALLOW_RULE}` : "অ্যালাও রুল নেই"} tone={allowed ? "green" : "paper"} /> : null}

        {gateNote ? <Pill className="dts-hop" x={GATE.x} y={GATE.y - GATE.w * 1.155 - 18} en={gateNote.en} bn={gateNote.bn} tone={step >= 4 && ran ? "green" : "paper"} /> : null}
        {bashNote ? <Pill className="dts-hop" x={BASH.x} y={BASH.y - BASH.w * 1.155 - 18} en={bashNote.en} bn={bashNote.bn} tone={ran ? "green" : "paper"} /> : null}

        {step === 5 ? <Pill className="dts-hop" x={OUT.x} y={OUT.y - OUT.w * 1.155 - 18} en="total_cost_usd" bn="total_cost_usd" /> : null}
        {s.exit ? <Pill className="dts-hop" x={OUT.x} y={OUT.y + OUT.w * 1.155 + 22} en="0 = ok · ≠0 = fail" bn="0 = সফল · ≠0 = ব্যর্থ" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={allowed} aria-label={withRule} onClick={() => { setAllowed(true); onLive(true); }}>
          <T en="Allow Bash(npm test)" bn="Bash(npm test) অনুমতি" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!allowed} aria-label={noRule} onClick={() => { setAllowed(false); onLive(false); }}>
          <T en="No allow rule" bn="অ্যালাও রুল নেই" />
        </button>
      </div>
    </div>
  );
}
