"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ADDRESS,
  INSTANCE_IDS,
  INTERVAL_DEFAULT,
  INTERVAL_MAX,
  INTERVAL_MIN,
  POOL_SIZE,
  clampInterval,
  deadCallsSoFar,
  poolSize,
  sceneFor,
  type InstanceId,
  type InstanceState,
} from "@/lib/visuals/service-discovery";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pair = { en: string; bn: string };

const LAPTOP = { x: 105, y: 290 };
const LAPTOP_LINK: readonly [number, number] = [105, 268];
const REG = { x: 380, y: 110, w: 52 };
const IW = 46;
const POS: Record<InstanceId, { x: number; y: number }> = { a: { x: 690, y: 100 }, b: { x: 690, y: 250 }, c: { x: 690, y: 400 } };
const NUMBER: Record<InstanceId, number> = { a: 1, b: 2, c: 3 };

const BAR = { x: 60, y: 440, w: 360, h: 14 };

/** A point on the edge of a shape: `r` away from the centre, toward another point. */
function edge(centre: readonly [number, number], toward: readonly [number, number], r: number): readonly [number, number] {
  const dx = toward[0] - centre[0];
  const dy = toward[1] - centre[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((centre[0] + (dx / len) * r) * 100) / 100, Math.round((centre[1] + (dy / len) * r) * 100) / 100];
}

const REG_C: readonly [number, number] = [REG.x, REG.y];
const centreOf = (id: InstanceId): readonly [number, number] => [POS[id].x, POS[id].y];

function tone(i: InstanceState): Tone {
  if (!i.alive) return "violet";
  return i.check === "passing" ? "green" : "yellow";
}

function statusOf(i: InstanceState): Pair {
  if (!i.listed) return { en: "removed", bn: "সরানো" };
  if (!i.alive) return { en: "crashed · listed", bn: "বন্ধ · তালিকায়" };
  if (i.check === "passing") return { en: "passing", bn: "পাস করেছে" };
  return i.fresh ? { en: "new · critical", bn: "নতুন · ক্রিটিক্যাল" } : { en: "critical", bn: "ক্রিটিক্যাল" };
}

function registryNote(step: number, stale: boolean, removedOne: boolean, listed: number): Pair {
  if (step === 0) return { en: "new check: critical", bn: "নতুন চেক: ক্রিটিক্যাল" };
  if (step === 1) return { en: "checks pass: in pool", bn: "চেক পাস: পুলে" };
  if (stale) return { en: "still lists api 2", bn: "api 2 এখনো তালিকায়" };
  if (removedOne) return { en: "removed api 2", bn: "api 2 সরানো" };
  if (step === 6) return { en: "new entry: critical", bn: "নতুন এন্ট্রি: ক্রিটিক্যাল" };
  return { en: `lists ${listed} instances`, bn: `তালিকায় ${listed}টি` };
}

/** The registry, three instances and the CI job; a slider sets the health-check interval. */
export function ServiceDiscoveryStage({ step, reduced, onLive }: StageProps) {
  const [interval, setIntervalState] = useState(INTERVAL_DEFAULT);
  const scene = sceneFor(step);
  const pool = poolSize(step);
  const wrong = deadCallsSoFar(step, interval);
  const listed = INSTANCE_IDS.filter((id) => scene.instances[id].listed).length;
  const stale = step === 4 || step === 7;
  const removedOne = step === 5;
  const note = registryNote(step, stale, removedOne, listed);
  const target = scene.target;
  const targetDead = target !== null && !scene.instances[target].alive;
  const showBar = step >= 4;
  const fill = Math.round(((BAR.w * interval) / INTERVAL_MAX) * 100) / 100;

  const label = useBn(
    `Service discovery, step ${step + 1}: ${pool} of ${POOL_SIZE} instances in the pool`,
    `সার্ভিস ডিসকভারি, ধাপ ${step + 1}: পুলে ${POOL_SIZE}টির মধ্যে ${pool}টি ইনস্ট্যান্স`,
  );
  const group = useBn("Health-check interval", "হেলথ চেকের ব্যবধান");
  const sliderLabel = useBn("Check interval in seconds", "চেকের ব্যবধান, সেকেন্ডে");

  /** Link between the registry and one instance. */
  const healthLinks = INSTANCE_IDS.map((id) => {
    const inst = scene.instances[id];
    const c = centreOf(id);
    const a = edge(REG_C, c, 62);
    const b = edge(c, REG_C, IW + 10);
    const registering = scene.linkMode === "register" && (step === 0 || id === "b");
    const checking = scene.linkMode === "check";
    const dead = !inst.alive;
    const state = dead ? "skipped" : registering || checking ? "request" : "response";
    const from = registering ? b : a;
    const to = registering ? a : b;
    const mid: readonly [number, number] = [Math.round(((a[0] + b[0]) / 2) * 100) / 100, Math.round(((a[1] + b[1]) / 2) * 100) / 100];
    const pill = registering ? { en: "register", bn: "রেজিস্টার" } : checking ? { en: "health check", bn: "হেলথ চেক" } : null;
    return { id, state: state as "request" | "response" | "skipped", from, to, mid, pill, moving: !reduced && !dead && (registering || checking) };
  });

  const lookupFrom = edge(LAPTOP_LINK, REG_C, 90);
  const lookupTo = edge(REG_C, LAPTOP_LINK, 62);
  const lookupMid: readonly [number, number] = [(lookupFrom[0] + lookupTo[0]) / 2, (lookupFrom[1] + lookupTo[1]) / 2];
  const lookupState = !scene.asked ? "idle" : step === 2 ? "request" : "response";

  const callFrom = target ? edge(LAPTOP_LINK, centreOf(target), 90) : LAPTOP_LINK;
  const callTo = target ? edge(centreOf(target), LAPTOP_LINK, IW + 10) : LAPTOP_LINK;
  const callMid: readonly [number, number] = [Math.round(((callFrom[0] + callTo[0]) / 2) * 100) / 100, Math.round(((callFrom[1] + callTo[1]) / 2) * 100) / 100];
  const callState = targetDead || step === 3 ? "request" : "response";
  const callColour = callState === "request" ? "#d0683a" : "#4f9a58";
  const barLabel: Pair = stale ? { en: `stale window ≤ ${interval} s`, bn: `পুরনো তালিকা ≤ ${interval} s` } : { en: `was stale ${interval} s`, bn: `পুরনো ছিল ${interval} s` };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 2 || step === 3} />
        <Tile x={REG.x} y={REG.y + REG.w * 0.75} w={REG.w * 1.55} active={step <= 2 || step === 5 || step === 6} />
        {INSTANCE_IDS.map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + IW * 0.75} w={IW * 1.55} active={target === id && scene.instances[id].alive} />
        ))}

        {healthLinks.map((l) => (
          <g key={l.id}>
            <Link id={`sd-link-${l.id}`} from={l.from} to={l.to} state={l.state} bend={0} />
            {l.moving ? <Traveller path={linkPath(l.from, l.to, 0)} colour="#d0683a" /> : null}
            {l.pill && !(step === 6 && l.id !== "b") ? <Pill className="dts-hop" x={l.mid[0]} y={l.mid[1]} en={l.pill.en} bn={l.pill.bn} /> : null}
          </g>
        ))}

        <Link id="sd-link-lookup" from={lookupFrom} to={lookupTo} state={lookupState} bend={0} />
        {!reduced && step === 2 ? <Traveller path={linkPath(lookupFrom, lookupTo, 0)} colour="#d0683a" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={lookupMid[0]} y={lookupMid[1]} en="name: results-api" bn="নাম: results-api" /> : null}

        {target ? (
          <g>
            <Link id="sd-link-call" from={callFrom} to={callTo} state={callState} bend={0} />
            {!reduced ? <Traveller path={linkPath(callFrom, callTo, 0)} colour={callColour} /> : null}
            <Pill className="dts-hop" x={callMid[0]} y={callMid[1]} en={targetDead ? "call fails" : "direct call"} bn={targetDead ? "কল ব্যর্থ" : "সরাসরি কল"} tone={targetDead ? "paper" : "green"} />
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 2 || step === 3} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="CI job" bn="CI জব" tone="green" />

        <IsoCube
          x={REG.x}
          y={REG.y}
          w={REG.w}
          tone="blue"
          icon="db"
          active={step <= 2 || step === 5}
          lines={[<SvgT key="a" en="Registry" bn="রেজিস্ট্রি" />, <SvgT key="b" en={`${listed} listed`} bn={`${listed}টি তালিকায়`} />]}
        />
        <Pill className="dts-hop" x={REG.x} y={26} en={note.en} bn={note.bn} tone={stale ? "paper" : "green"} />

        {INSTANCE_IDS.map((id) => {
          const inst = scene.instances[id];
          const p = POS[id];
          const status = statusOf(inst);
          const dead = !inst.alive;
          return (
            <g key={id}>
              <IsoCube
                x={p.x}
                y={p.y}
                w={IW}
                tone={tone(inst)}
                icon={dead ? undefined : "server"}
                active={target === id && !dead}
                dim={!inst.listed || (dead && !inst.listed)}
                lines={[<SvgT key="a" en={`api ${NUMBER[id]}`} bn={`এপিআই ${NUMBER[id]}`} />, <SvgT key="b" en={ADDRESS[id]} bn={ADDRESS[id]} />]}
              />
              {dead ? <path d={`M${p.x - 13} ${p.y - 31}L${p.x + 13} ${p.y - 5}M${p.x + 13} ${p.y - 31}L${p.x - 13} ${p.y - 5}`} stroke="#d0683a" strokeWidth="5" strokeLinecap="round" fill="none" /> : null}
              <Pill className="dts-hop" x={p.x} y={p.y + IW * 1.155 + 18} en={status.en} bn={status.bn} tone={inst.alive && inst.check === "passing" ? "green" : "paper"} />
            </g>
          );
        })}

        {showBar ? (
          <g>
            <Pill className="dts-hop" x={BAR.x + BAR.w / 2} y={BAR.y - 24} en={barLabel.en} bn={barLabel.bn} />
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={7} fill="none" stroke="#46413b" strokeWidth="2" strokeDasharray="4 4" />
            <rect x={BAR.x} y={BAR.y} width={fill} height={BAR.h} rx={7} fill={stale ? "#d0683a" : "#e0b040"} stroke="#46413b" strokeWidth="2" />
            <text x={BAR.x} y={BAR.y + 32} fontSize="11" fontWeight="700" fill="#34302b">
              <SvgT en="0 s" bn="0 s" />
            </text>
            <text x={BAR.x + BAR.w} y={BAR.y + 32} textAnchor="end" fontSize="11" fontWeight="700" fill="#34302b">
              <SvgT en={`${INTERVAL_MAX} s`} bn={`${INTERVAL_MAX} s`} />
            </text>
            <Pill className="dts-hop" x={520} y={BAR.y + 7} en={`wrong calls · ${wrong}`} bn={`ভুল কল · ${wrong}`} tone={wrong > 0 && stale ? "paper" : "green"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label htmlFor="sd-interval">
          <T en="Check interval" bn="চেকের ব্যবধান" />: <strong>{interval} s</strong>
        </label>
        <input
          id="sd-interval"
          type="range"
          aria-label={sliderLabel}
          min={INTERVAL_MIN}
          max={INTERVAL_MAX}
          step={1}
          value={interval}
          onChange={(e) => {
            const next = clampInterval(Number(e.target.value));
            setIntervalState(next);
            onLive(next);
          }}
        />
      </div>
    </div>
  );
}
