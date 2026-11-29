"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { GRACE_SECONDS, HEARTBEAT_STEP, MAX_SILENCE_SECONDS, NODES, bestNode, podPhase, readyFor, silenceFor } from "@/lib/visuals/k8s-architecture-create-pod";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 90, y: 330 };
const API = { x: 320, y: 300, w: 54 };
const ETCD = { x: 320, y: 100, w: 50 };
const SCHED = { x: 540, y: 100, w: 50 };
const NODE = { x: 620, y: 320, w: 60 };

const L_A = { a: [172, 322], b: [256, 312] } as const;
const A_E = { a: [320, 228], b: [320, 166] } as const;
const A_S = { a: [372, 258], b: [496, 146] } as const;
const A_N = { a: [384, 312], b: [552, 322] } as const;

const mid = (p: { a: readonly [number, number]; b: readonly [number, number] }): readonly [number, number] => [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2];

const BAR = { x: 190, y: 462, w: 360, h: 16 };
const PER_SECOND = BAR.w / MAX_SILENCE_SECONDS;

type LinkState = "idle" | "request" | "response" | "skipped";

/** The path of one Pod request, then the heartbeat of its node, with a slider for the silence. */
export function K8sArchitectureCreatePodStage({ step, reduced, onLive }: StageProps) {
  const [secs, setSecs] = useState<number | null>(null);
  const silence = silenceFor(step, secs);
  const ready = readyFor(silence);
  const unknown = ready === "Unknown";
  const phase = podPhase(step);
  const best = bestNode();
  const beating = step >= HEARTBEAT_STEP;
  const sliderOn = step >= HEARTBEAT_STEP;

  const label = useBn(
    `Pod request from kubectl to a running Pod, Pod ${phase}, node Ready ${ready}, silence ${silence} s`,
    `kubectl থেকে চলমান Pod পর্যন্ত অনুরোধ, Pod ${phase}, node Ready ${ready}, নীরবতা ${silence} s`,
  );
  const group = useBn("Heartbeat silence", "হার্টবিটের নীরবতা");
  const sliderLabel = useBn("Seconds since the last heartbeat", "শেষ হার্টবিটের পর কত সেকেন্ড");

  const lAE: LinkState = step === 0 ? "request" : "response";
  const aE: LinkState = step < 1 ? "idle" : step === 1 ? "request" : "response";
  const aS: LinkState = step < 2 ? "idle" : step === 2 ? "request" : "response";
  const aN: LinkState = step < 4 ? "idle" : step === 4 ? "request" : silence === 0 ? "response" : "skipped";

  const pathLA = linkPath(L_A.a, L_A.b, 0);
  const pathAE = linkPath(A_E.a, A_E.b, 0);
  const pathAS = linkPath(A_S.a, A_S.b, 0);
  const pathAN = linkPath(A_N.a, A_N.b, 0);

  const mLA = mid(L_A);
  const mAE = mid(A_E);
  const mAS = mid(A_S);
  const mAN = mid(A_N);

  const showRows = step >= 2 && step <= 4;
  const barFill = Math.max(0, Math.min(BAR.w, silence * PER_SECOND));
  const graceX = BAR.x + GRACE_SECONDS * PER_SECOND;
  const barColour = unknown ? "#d0683a" : "#4f9a58";
  const barStyle = reduced ? undefined : { transition: "width 200ms ease, fill 200ms ease" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step <= 1} />
        <Tile x={ETCD.x} y={ETCD.y + ETCD.w * 0.75} w={ETCD.w * 1.55} active={step === 1} />
        <Tile x={SCHED.x} y={SCHED.y + SCHED.w * 0.75} w={SCHED.w * 1.55} active={step === 2 || step === 3} />
        <Tile x={NODE.x} y={NODE.y + NODE.w * 0.75} w={NODE.w * 1.55} active={step >= 4 && !unknown} />

        <Link id="k8s-link-kubectl" from={L_A.a} to={L_A.b} state={lAE} bend={0} />
        <Link id="k8s-link-etcd" from={A_E.a} to={A_E.b} state={aE} bend={0} />
        <Link id="k8s-link-scheduler" from={A_S.a} to={A_S.b} state={aS} bend={0} />
        <Link id="k8s-link-kubelet" from={A_N.a} to={A_N.b} state={aN} bend={0} />

        {!reduced && step === 0 ? <Traveller path={pathLA} colour="#d0683a" /> : null}
        {!reduced && step === 1 ? <Traveller path={pathAE} colour="#d0683a" /> : null}
        {!reduced && step === 2 ? <Traveller path={pathAS} colour="#d0683a" /> : null}
        {!reduced && step === 3 ? <Traveller path={pathAS} reverse colour="#4f9a58" /> : null}
        {!reduced && step === 4 ? <Traveller path={pathAN} colour="#d0683a" /> : null}
        {!reduced && beating && silence === 0 ? <Traveller path={pathAN} reverse colour="#4f9a58" /> : null}

        <Pill className="dts-hop" x={mLA[0]} y={mLA[1] - 26} en="apply" bn="অ্যাপ্লাই" />
        {step >= 1 ? <Pill className="dts-hop" x={mAE[0]} y={mAE[1]} en="write" bn="লেখা" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={mAS[0]} y={mAS[1]} en="new Pod" bn="নতুন Pod" /> : null}
        {step === 3 ? <Pill className="dts-hop" x={mAS[0]} y={mAS[1]} en={`node: ${best.id}`} bn={`node: ${best.id}`} tone="green" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={mAN[0]} y={mAN[1] - 26} en="PodSpec" bn="PodSpec" /> : null}
        {beating && silence === 0 ? <Pill className="dts-hop" x={mAN[0]} y={mAN[1] - 26} en="heartbeat" bn="হার্টবিট" tone="green" /> : null}
        {beating && silence > 0 ? <Pill className="dts-hop" x={mAN[0]} y={mAN[1] - 26} en="no heartbeat" bn="হার্টবিট নেই" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="kubectl" bn="kubectl" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 105} en="kubectl apply" bn="kubectl apply" /> : null}

        <IsoCube x={API.x} y={API.y} w={API.w} tone="yellow" icon="server" active={step <= 1} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
        <IsoCube x={ETCD.x} y={ETCD.y} w={ETCD.w} tone="green" icon="db" active={step === 1} lines={[<SvgT key="a" en="etcd" bn="etcd" />, <SvgT key="b" en="store" bn="স্টোর" />]} />
        <IsoCube x={SCHED.x} y={SCHED.y} w={SCHED.w} tone="violet" icon="steps" active={step === 2 || step === 3} lines={[<SvgT key="a" en="Scheduler" bn="শিডিউলার" />]} />
        <IsoCube x={NODE.x} y={NODE.y} w={NODE.w} tone="blue" icon="server" active={step >= 4 && !unknown} dim={unknown} lines={[<SvgT key="a" en="Node" bn="নোড" />, <SvgT key="b" en="kubelet" bn="kubelet" />]} />

        {phase === "Pending" ? <Pill className="dts-hop" x={160} y={ETCD.y} en="Pod · Pending" bn="Pod · অপেক্ষায়" /> : null}
        {phase === "Running" ? <Pill className="dts-hop" x={NODE.x} y={NODE.y - NODE.w * 1.155 - 18} en="Pod · Running" bn="Pod · চলছে" tone="green" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={SCHED.x} y={22} en="filtering" bn="ফিল্টারিং" /> : null}
        {step === 3 ? <Pill className="dts-hop" x={SCHED.x} y={22} en="scoring" bn="স্কোরিং" /> : null}
        {step >= 4 ? <Pill className="dts-hop" x={NODE.x} y={NODE.y + NODE.w * 1.155 + 22} en={`Ready · ${ready}`} bn={`Ready · ${ready}`} tone={unknown ? "paper" : "green"} /> : null}

        {showRows ? (
          <g>
            <text x={630} y={22} fontSize="11" fontWeight="700" fill="#34302b">
              <SvgT en="4 example nodes" bn="4টা উদাহরণ নোড" />
            </text>
            {NODES.map((n, i) => {
              const y = 34 + i * 38;
              const scored = step >= 3 && n.passesFilter;
              const isBest = step >= 3 && n.id === best.id;
              return (
                <g key={n.id} opacity={n.passesFilter ? 1 : 0.55}>
                  <rect x={630} y={y} width={150} height={28} rx={8} fill={isBest ? "#cfe3b2" : n.passesFilter ? "#fffaf2" : "#ece2d4"} stroke={isBest ? "#1d1b18" : "#46413b"} strokeWidth={isBest ? 2.4 : 1.5} />
                  <text x={640} y={y + 18} fontSize="12" fontWeight="700" fill="#1d1b18">
                    <SvgT en={n.id} bn={n.id} />
                  </text>
                  {scored ? (
                    <g>
                      <rect x={694} y={y + 9} width={n.score * 0.7} height={10} rx={3} fill="#4f9a58" stroke="#1d1b18" strokeWidth={1} />
                      <text x={772} y={y + 18} textAnchor="end" fontSize="12" fontWeight="800" fill="#1d1b18">
                        <SvgT en={`${n.score}`} bn={`${n.score}`} />
                      </text>
                    </g>
                  ) : (
                    <text x={772} y={y + 18} textAnchor="end" fontSize="13" fontWeight="800" fill={n.passesFilter ? "#4f9a58" : "#d0683a"}>
                      <SvgT en={n.passesFilter ? "✓" : "✗"} bn={n.passesFilter ? "✓" : "✗"} />
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ) : null}

        {beating ? (
          <g>
            <text x={BAR.x} y={BAR.y - 10} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`silence ${silence} s`} bn={`নীরবতা ${silence} s`} />
            </text>
            <text x={graceX} y={BAR.y - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="#d0683a">
              <SvgT en={`${GRACE_SECONDS} s grace period`} bn={`${GRACE_SECONDS} s গ্রেস পিরিয়ড`} />
            </text>
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={6} fill="#ece2d4" stroke="#46413b" strokeWidth={2} />
            {barFill > 0 ? <rect x={BAR.x} y={BAR.y} width={barFill} height={BAR.h} rx={6} fill={barColour} stroke="#46413b" strokeWidth={2} style={barStyle} /> : null}
            <line x1={graceX} y1={BAR.y - 4} x2={graceX} y2={BAR.y + BAR.h + 4} stroke="#d0683a" strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex w-full flex-col gap-1 text-sm">
          <span>
            <T en="Seconds since the last heartbeat" bn="শেষ হার্টবিটের পর কত সেকেন্ড" />: <strong>{silence} s</strong>
          </span>
          <input
            type="range"
            min={0}
            max={MAX_SILENCE_SECONDS}
            step={1}
            value={silence}
            disabled={!sliderOn}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setSecs(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
