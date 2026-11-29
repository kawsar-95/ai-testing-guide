"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BURST, DEFAULT_CONSUMERS, MAX_CONSUMERS, MIN_CONSUMERS, SLIDER_STEP, sceneFor } from "@/lib/visuals/message-queue";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const API = { x: 110, y: 250, w: 44 };
const QUEUE = { x: 380, y: 250 };
const CONS_X = 590;
const CONS_W = 24;
const SLOT = 28;
const GAP = 4;
const BEND = 0.06;

/** The producer, the queue, and the consumers of the message-queue visual. */
export function MessageQueueStage({ step, reduced, onLive }: StageProps) {
  const [consumers, setConsumers] = useState(DEFAULT_CONSUMERS);
  const live = step === SLIDER_STEP;
  const scene = sceneFor(step, consumers);
  const transition = reduced ? undefined : "fill 300ms ease, stroke 300ms ease, opacity 300ms ease";

  const label = useBn(
    `Queue with ${scene.waiting} waiting jobs, ${scene.active} taken, ${scene.done} done`,
    `Queue-তে ${scene.waiting}টি অপেক্ষমাণ job, ${scene.active}টি নেওয়া, ${scene.done}টি শেষ`,
  );
  const sliderLabel = useBn("Consumers", "কনজিউমার সংখ্যা");
  const groupLabel = useBn("Consumers", "কনজিউমার");

  const rowY = (i: number) => 250 + (i - (MAX_CONSUMERS - 1) / 2) * 64;
  const apiOut: readonly [number, number] = [API.x + API.w + 12, API.y];
  const queueIn: readonly [number, number] = [QUEUE.x - 110, QUEUE.y];
  const queueOut: readonly [number, number] = [QUEUE.x + 100, QUEUE.y];
  const cols = 4;
  const slotPos = (i: number): [number, number] => [(i % cols) * (SLOT + GAP), Math.floor(i / cols) * (SLOT + GAP)];
  const gridW = cols * SLOT + (cols - 1) * GAP;
  const gridH = (BURST / cols) * SLOT + (BURST / cols - 1) * GAP;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step <= 1} />
        <Tile x={QUEUE.x} y={QUEUE.y + 24} w={230} active={scene.waiting > 0} />
        {Array.from({ length: MAX_CONSUMERS }, (_, i) => (
          <Tile key={i} x={CONS_X} y={rowY(i) + CONS_W * 0.7} w={CONS_W * 1.4} active={i < scene.active} />
        ))}

        {/* API to queue */}
        <Link id="mq-link-in" from={apiOut} to={queueIn} state="request" bend={BEND} />
        {!reduced ? <Traveller path={linkPath(apiOut, queueIn, BEND)} /> : null}

        {/* Queue to consumers */}
        {Array.from({ length: MAX_CONSUMERS }, (_, i) => {
          const present = i < scene.consumers;
          const busy = i < scene.active;
          const dead = scene.crashed && i === scene.consumers - 1;
          const to: readonly [number, number] = [CONS_X - CONS_W - 10, rowY(i)];
          if (!present) return null;
          const state = dead ? "skipped" : busy ? "response" : "idle";
          return (
            <g key={i}>
              <Link id={`mq-link-${i}`} from={queueOut} to={to} state={state} bend={BEND} />
              {!reduced && busy ? <Traveller path={linkPath(queueOut, to, BEND)} colour="#4f9a58" /> : null}
            </g>
          );
        })}

        {/* API */}
        <IsoCube x={API.x} y={API.y} w={API.w} tone="yellow" icon="server" active={step <= 1} lines={[<SvgT key="a" en="API" bn="API" />]} />
        {step <= 1 ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 22} en="202 Accepted" bn="202 Accepted" tone="green" /> : null}

        {/* Queue: slots drawn flat on the tile, turned into the iso plane */}
        <g transform={`translate(${QUEUE.x} ${QUEUE.y + 6}) scale(1 0.5) rotate(45) translate(${-gridW / 2} ${-gridH / 2})`}>
          {Array.from({ length: BURST }, (_, i) => {
            const full = i < scene.waiting;
            const [sx, sy] = slotPos(i);
            return (
              <rect
                key={i}
                x={sx}
                y={sy}
                width={SLOT}
                height={SLOT}
                rx="4"
                fill={full ? "#d0683a" : "#fffdf8"}
                stroke={full ? "#46413b" : "#8a8277"}
                strokeWidth="1.5"
                strokeDasharray={full ? undefined : "3 3"}
                style={{ transition }}
              />
            );
          })}
        </g>
        <Pill className="dts-hop" x={QUEUE.x} y={QUEUE.y - 78} en={`Queue · ${scene.waiting} waiting`} bn={`Queue · ${scene.waiting}টি অপেক্ষায়`} tone={scene.waiting > 0 ? "paper" : "green"} />
        {scene.crashed ? <Pill className="dts-hop" x={QUEUE.x} y={QUEUE.y + 88} en="↩ 1 back in queue" bn="↩ 1টি queue-তে ফিরেছে" /> : null}

        {/* Consumers */}
        {Array.from({ length: MAX_CONSUMERS }, (_, i) => {
          const present = i < scene.consumers;
          const busy = i < scene.active;
          const dead = scene.crashed && i === scene.consumers - 1;
          const y = rowY(i);
          const st = dead ? { en: "crashed", bn: "ক্র্যাশ" } : busy ? { en: "working", bn: "কাজ করছে" } : { en: "idle", bn: "অলস" };
          return (
            <g key={i}>
              <IsoCube x={CONS_X} y={y} w={CONS_W} tone={dead ? "yellow" : "green"} icon={dead ? "change" : "server"} active={busy} dim={!present} lines={[]} />
              {present ? <Pill className="dts-hop" x={CONS_X + 100} y={y} en={`#${i + 1} ${st.en}`} bn={`#${i + 1} ${st.bn}`} tone={busy ? "green" : "paper"} /> : null}
            </g>
          );
        })}
        <Pill className="dts-hop" x={CONS_X + 50} y={40} en={`Consumers · ${scene.consumers}`} bn={`কনজিউমার · ${scene.consumers}`} />

        {/* Footer */}
        <Pill
          className="dts-hop"
          x={QUEUE.x}
          y={474}
          en={scene.workersOn ? `done ${scene.done} / ${scene.total} · ${scene.seconds} s` : `${scene.waiting} / ${scene.total}`}
          bn={scene.workersOn ? `শেষ ${scene.done} / ${scene.total} · ${scene.seconds} s` : `${scene.waiting} / ${scene.total}`}
        />
      </svg>
      {live ? (
        <div className="dts-controls" role="group" aria-label={groupLabel}>
          <label>
            <T en="Consumers" bn="কনজিউমার সংখ্যা" />: <strong>{consumers}</strong>{" "}
            <input
              type="range"
              min={MIN_CONSUMERS}
              max={MAX_CONSUMERS}
              step={1}
              value={consumers}
              aria-label={sliderLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setConsumers(next);
                onLive(next);
              }}
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
