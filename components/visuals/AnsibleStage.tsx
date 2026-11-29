"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { GROUP, HOST_NAME, TASK_NAMES, diskAt, recapLine, runAt, type HandlerState, type TaskState } from "@/lib/visuals/ansible";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const LAPTOP = { x: 125, y: 310 };
const INVENTORY = { x: 125, y: 110, w: 50 };
const HOST = { x: 650, y: 270, w: 62 };
const TASK_X = 395;
const TASK_Y = [200, 250] as const;
const HANDLER_Y = 345;

/** A pill's width, as Pill sizes it. */
function pillWidth(t: Text): number {
  return Math.max(t.en.length, t.bn.length) * 7.4 + 24;
}

function taskText(name: string, state: TaskState): Text {
  if (state === "changed") return { en: `${name} · changed`, bn: `${name} · বদলেছে` };
  if (state === "ok") return { en: `${name} · ok`, bn: `${name} · ঠিক আছে` };
  return { en: `${name} task`, bn: `${name} টাস্ক` };
}

function handlerText(state: HandlerState): Text {
  if (state === "queued") return { en: "handler · notified", bn: "handler · নোটিফাই" };
  if (state === "changed") return { en: "handler · changed", bn: "handler · বদলেছে" };
  if (state === "ok") return { en: "handler · ran, ok", bn: "handler · চলল, ok" };
  if (state === "silent") return { en: "handler · not run", bn: "handler · চলেনি" };
  return { en: "handler · waits", bn: "handler · অপেক্ষায়" };
}

/** A pill with a small status mark on its left: a tick for ok, arrows for changed. */
function Status({ x, y, text, mark, tone }: { x: number; y: number; text: Text; mark: "none" | "ok" | "changed"; tone: "paper" | "green" }) {
  const gx = x - pillWidth(text) / 2 - 16;
  return (
    <g>
      <Pill className="dts-hop" x={x} y={y} en={text.en} bn={text.bn} tone={tone} />
      {mark === "ok" ? <Glyph name="tick" x={gx} y={y} size={20} colour="#4f9a58" /> : null}
      {mark === "changed" ? <Glyph name="change" x={gx} y={y} size={20} colour="#d0683a" /> : null}
    </g>
  );
}

/** One playbook on one host: the tasks, the handler, a real run or check mode. */
export function AnsibleStage({ step, reduced, onLive }: StageProps) {
  const [check, setCheck] = useState(false);
  const run = runAt(step, check);
  const disk = diskAt(step, check);
  const showPlay = step >= 1;
  const running = run !== null;

  const label = useBn("An Ansible playbook run against one host", "একটা host-এর বিরুদ্ধে একটা Ansible playbook রান");
  const modeGroup = useBn("Run mode", "রানের ধরন");
  const realLabel = useBn("Real run", "আসল রান");
  const checkLabel = useBn("Check mode", "চেক মোড (check mode)");

  const taskStates: readonly TaskState[] = run ? run.tasks : ["idle", "idle"];
  const handlerState: HandlerState = run ? run.handler : "idle";

  const laptopEdge: readonly [number, number] = [LAPTOP.x + 88, LAPTOP.y - 8];
  const hostEdge: readonly [number, number] = [HOST.x - HOST.w - 14, HOST.y + 6];
  const forward = linkPath(laptopEdge, hostEdge, 0);

  let diskText: Text;
  if (!disk.dir) diskText = { en: "no out/ folder yet", bn: "out/ এখনও নেই" };
  else if (disk.env === "edited") diskText = { en: "qa.env edited", bn: "qa.env হাতে বদলানো" };
  else if (disk.env === "ok") diskText = disk.log ? { en: "qa.env + log", bn: "qa.env + লগ" } : { en: "qa.env ok", bn: "qa.env ঠিক" };
  else diskText = { en: "out/ is empty", bn: "out/ খালি" };

  let noteText: Text | null = null;
  if (run) {
    if (check) noteText = { en: "check: nothing written", bn: "check: কিছু লেখা হয়নি" };
    else noteText = run.wrote ? { en: "files written", bn: "ফাইল লেখা হলো" } : { en: "already in state", bn: "আগে থেকেই ঠিক" };
  } else if (step === 5) noteText = { en: "drift", bn: "ড্রিফট (drift)" };

  const runPill: Text | null = run
    ? {
        en: `run ${run.runNo}${check ? " --check" : ""} · ${recapLine(run)}`,
        bn: `রান ${run.runNo}${check ? " --check" : ""} · ${recapLine(run)}`,
      }
    : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 1 || running} />
        <Tile x={INVENTORY.x} y={INVENTORY.y + INVENTORY.w * 0.75} w={INVENTORY.w * 1.55} active={step === 0} />
        <Tile x={HOST.x} y={HOST.y + HOST.w * 0.75} w={HOST.w * 1.55} active={step === 0 || running} />

        <Link id="ansible-inventory-link" from={[LAPTOP.x - 3, INVENTORY.y + 62]} to={[LAPTOP.x - 10, LAPTOP.y - 62]} state={step === 0 ? "request" : "idle"} bend={0} />
        <Link id="ansible-run-link" from={laptopEdge} to={hostEdge} state={running ? "request" : "idle"} bend={0} />
        {running && !reduced ? <Traveller path={forward} colour="#d0683a" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="control node" bn="কন্ট্রোল নোড" tone="green" />

        <IsoCube x={INVENTORY.x} y={INVENTORY.y} w={INVENTORY.w} tone="violet" icon="steps" active={step === 0} lines={[<SvgT key="inv" en="inventory" bn="ইনভেন্টরি" />]} />
        <Pill className="dts-hop" x={285} y={INVENTORY.y} en={`${GROUP}: ${HOST_NAME}`} bn={`${GROUP}: ${HOST_NAME}`} />

        <IsoCube x={HOST.x} y={HOST.y} w={HOST.w} tone="green" icon="server" active={step === 0 || running} lines={[<SvgT key="h" en={HOST_NAME} bn={HOST_NAME} />, <SvgT key="m" en="managed host" bn="ম্যানেজড হোস্ট" />]} />
        <Pill className="dts-hop" x={HOST.x} y={HOST.y - HOST.w * 1.155 - 18} en={`group ${GROUP}`} bn={`গ্রুপ ${GROUP}`} />
        <Status x={HOST.x} y={HOST.y + HOST.w * 1.155 + 22} text={diskText} mark="none" tone={disk.env === "ok" ? "green" : "paper"} />
        {noteText ? <Pill className="dts-hop" x={HOST.x} y={HOST.y + HOST.w * 1.155 + 58} en={noteText.en} bn={noteText.bn} tone={run && !check && !run.wrote ? "green" : "paper"} /> : null}

        {runPill ? <Pill className="dts-hop" x={400} y={50} en={runPill.en} bn={runPill.bn} tone={run && run.changed === 0 ? "green" : "paper"} /> : null}

        {showPlay ? (
          <g>
            {TASK_NAMES.map((name, i) => (
              <Status key={name} x={TASK_X} y={TASK_Y[i] ?? 200} text={taskText(name, taskStates[i] ?? "idle")} mark={taskStates[i] === "changed" ? "changed" : taskStates[i] === "ok" ? "ok" : "none"} tone={taskStates[i] === "ok" ? "green" : "paper"} />
            ))}
            <Status x={TASK_X} y={HANDLER_Y} text={handlerText(handlerState)} mark={handlerState === "changed" ? "changed" : handlerState === "ok" ? "ok" : "none"} tone={handlerState === "silent" ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={modeGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={!check} aria-label={realLabel} onClick={() => { setCheck(false); onLive(false); }}>
          <T en="Real run" bn="আসল রান" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={check} aria-label={checkLabel} onClick={() => { setCheck(true); onLive(true); }}>
          <T en="Check mode" bn="চেক মোড (check mode)" />
        </button>
      </div>
    </div>
  );
}
