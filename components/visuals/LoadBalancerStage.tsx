"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { SERVICE_TICKS, SERVER_COUNT, STEP_ALGORITHM, STEP_TICKS, TOTAL_REQUESTS, simulate } from "@/lib/visuals/load-balancer";
import type { Algorithm } from "@/lib/visuals/load-balancer";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const ROW_Y = [105, 250, 395] as const;
const TONES: readonly Tone[] = ["green", "yellow", "violet"];
const CLIENT = { x: 95, y: 250 };
const LB = { x: 310, y: 250, w: 56 };
const SERVER_X = 520;
const SERVER_W = 46;
const BOX = 13; // one queued request
const GAP = 3;
const MAX_BOXES = 9;
const QUEUE_X = 618;

function boxColour(q: number): string {
  return q > 4 ? "#d0683a" : q > 2 ? "#e0a93b" : "#4f9a58";
}

/** The balancer, three servers of different speed, and their queues. */
export function LoadBalancerStage({ step, reduced, onLive }: StageProps) {
  const [choice, setChoice] = useState<Algorithm>("round-robin");
  const at = Math.max(0, Math.min(STEP_TICKS.length - 1, step));
  const forced = STEP_ALGORITHM[at];
  const algorithm = forced ?? choice;
  const sim = simulate(algorithm, STEP_TICKS[at]);
  const transition = reduced ? undefined : "width 340ms cubic-bezier(.2,.7,.2,1)";
  const rule = algorithm === "round-robin" ? "Round Robin" : "Least Connections";
  const ruleBn = algorithm === "round-robin" ? "রাউন্ড রবিন" : "সবচেয়ে কম কানেকশন";
  const label = useBn(
    `Load balancer with ${SERVER_COUNT} servers, rule ${rule}, queues ${sim.queue.join(", ")}`,
    `${SERVER_COUNT}টি সার্ভার সহ load balancer, নিয়ম ${ruleBn}, কিউ ${sim.queue.join(", ")}`,
  );
  const group = useBn("Algorithm", "অ্যালগরিদম");
  const started = at > 0;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CLIENT.x} y={CLIENT.y + 28} w={104} active={at === 0} />
        <Tile x={LB.x} y={LB.y + LB.w * 0.75} w={LB.w * 1.55} active={started} />
        {ROW_Y.map((y, i) => (
          <Tile key={i} x={SERVER_X} y={y + SERVER_W * 0.75} w={SERVER_W * 1.55} active={sim.queue[i] > 0} />
        ))}

        <Link id="lb-link-client" from={[CLIENT.x + 76, CLIENT.y + 6]} to={[LB.x - LB.w - 8, LB.y]} state="request" bend={0} />
        {!reduced ? <Traveller path={linkPath([CLIENT.x + 76, CLIENT.y + 6], [LB.x - LB.w - 8, LB.y], 0)} /> : null}
        {ROW_Y.map((y, i) => {
          const a: readonly [number, number] = [LB.x + LB.w + 6, LB.y + (y - LB.y) * 0.12];
          const b: readonly [number, number] = [SERVER_X - SERVER_W - 8, y];
          const used = started && sim.sent[i] > 0;
          return (
            <g key={i}>
              <Link id={`lb-link-${i}`} from={a} to={b} state={used ? "request" : "idle"} bend={0.08} />
              {!reduced && used ? <Traveller path={linkPath(a, b, 0.08)} /> : null}
            </g>
          );
        })}

        <IsoLaptop x={CLIENT.x} y={CLIENT.y} active={at === 0} />
        <Pill x={CLIENT.x} y={CLIENT.y + 78} en="you · client" bn="আপনি · ক্লায়েন্ট" tone="green" />
        {started ? (
          <Pill className="dts-hop" x={CLIENT.x} y={CLIENT.y - 110} en={`tick ${sim.tick} / ${TOTAL_REQUESTS}`} bn={`টিক ${sim.tick} / ${TOTAL_REQUESTS}`} />
        ) : (
          <Pill className="dts-hop" x={CLIENT.x} y={CLIENT.y - 110} en={`${TOTAL_REQUESTS} requests`} bn={`${TOTAL_REQUESTS}টি অনুরোধ`} />
        )}

        <IsoCube x={LB.x} y={LB.y} w={LB.w} tone="blue" icon="hops" active={at === 0 || started} lines={[<SvgT key="a" en="Balancer" bn="ব্যালান্সার" />]} />
        {started ? <Pill className="dts-hop" x={LB.x} y={LB.y + LB.w * 1.155 + 40} en={rule} bn={ruleBn} tone={algorithm === "least-connections" ? "green" : "paper"} /> : null}

        {SERVICE_TICKS.map((ticks, i) => {
          const y = ROW_Y[i];
          const q = sim.queue[i];
          const shown = Math.min(q, MAX_BOXES);
          return (
            <g key={i}>
              <IsoCube
                x={SERVER_X}
                y={y}
                w={SERVER_W}
                tone={TONES[i]}
                icon="server"
                active={q > 0}
                dim={!started}
                lines={[<SvgT key="a" en={`Server ${i + 1}`} bn={`সার্ভার ${i + 1}`} />, <SvgT key="b" en={`${ticks} ticks`} bn={`${ticks} টিক`} />]}
              />
              {Array.from({ length: shown }, (_, k) => (
                <rect key={k} x={QUEUE_X + k * (BOX + GAP)} y={y - BOX / 2} width={BOX} height={BOX} rx="2" fill={boxColour(q)} stroke="#46413b" strokeWidth="1" style={{ transition }} />
              ))}
              {q > MAX_BOXES ? (
                <text x={QUEUE_X + MAX_BOXES * (BOX + GAP)} y={y + 4} fontSize="12" fontWeight="700" fill="#1d1b18">{`+${q - MAX_BOXES}`}</text>
              ) : null}
              {started ? (
                <Pill className="dts-hop" x={QUEUE_X + 70} y={y + 32} en={`queue ${q} · sent ${sim.sent[i]}`} bn={`কিউ ${q} · পাঠানো ${sim.sent[i]}`} />
              ) : null}
            </g>
          );
        })}
      </svg>
      {forced === null ? (
        <div className="dts-controls" role="group" aria-label={group}>
          <button type="button" className="btn btn-outline" aria-pressed={algorithm === "round-robin"} aria-label="Round Robin" onClick={() => { setChoice("round-robin"); onLive("round-robin"); }}>
            <T en="Round Robin" bn="রাউন্ড রবিন" />
          </button>
          <button type="button" className="btn btn-outline" aria-pressed={algorithm === "least-connections"} aria-label="Least Connections" onClick={() => { setChoice("least-connections"); onLive("least-connections"); }}>
            <T en="Least Connections" bn="সবচেয়ে কম কানেকশন" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
