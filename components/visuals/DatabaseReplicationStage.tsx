"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_TARGET, LAG_S, sceneFor } from "@/lib/visuals/database-replication";
import type { Target } from "@/lib/visuals/database-replication";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const TOGGLE_STEPS = [3, 4];
const W = 52;
const PRIMARY = { x: 400, y: 110 };
const REPLICAS = [
  { x: 190, y: 285, name: 1 },
  { x: 610, y: 285, name: 2 },
] as const;
const LAPTOP = { x: 400, y: 415 };

type Pt = readonly [number, number];
const COPY_FROM: readonly Pt[] = [
  [352, 150],
  [448, 150],
];
const COPY_TO: readonly Pt[] = [
  [226, 218],
  [574, 218],
];
const READ_PRIMARY: { from: Pt; to: Pt } = { from: [400, 338], to: [400, 186] };
const READ_REPLICA: readonly { from: Pt; to: Pt }[] = [
  { from: [340, 392], to: [236, 336] },
  { from: [460, 392], to: [564, 336] },
];

/** The primary, the two replicas, the copy between them, and the read. */
export function DatabaseReplicationStage({ step, reduced, onLive }: StageProps) {
  const [target, setTarget] = useState<Target>(DEFAULT_TARGET);
  const hasToggle = TOGGLE_STEPS.includes(step);
  const scene = sceneFor(step, hasToggle ? target : DEFAULT_TARGET);

  const groupLabel = useBn("Read from the primary or from a replica", "Primary বা replica থেকে read");
  const aria = useBn(
    `Primary and two replicas, ${scene.copies} of 3 hold the payment`,
    `Primary আর দুটি replica, ${scene.copies} / 3 server-এ payment আছে`,
  );
  const primaryLabel = useBn("Read from the primary", "Primary থেকে read");
  const replicaLabel = useBn("Read from a replica", "Replica থেকে read");

  const readFrom = scene.read?.from;
  const stale = scene.read?.stale ?? false;
  const readsPrimary = readFrom === "primary" || scene.splitting;
  const readsReplica = readFrom === "replica" || scene.splitting;
  const copyState = scene.inFlight ? "request" : scene.wrote ? "response" : "idle";
  const readColour = stale ? "#d0683a" : "#4f9a58";
  const readState = stale ? "request" : "response";
  const writeActive = step === 1;
  const replicaActive = readsReplica;
  const primaryActive = writeActive || readsPrimary || step === 2;
  const replicaPath = (i: number) => linkPath(READ_REPLICA[i].from, READ_REPLICA[i].to, 0.05);
  const primaryPath = linkPath(READ_PRIMARY.from, READ_PRIMARY.to, 0);
  const writePath = linkPath(READ_PRIMARY.from, READ_PRIMARY.to, 0);

  return (
    <div>
      <svg role="img" aria-label={aria} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={PRIMARY.x} y={PRIMARY.y + W * 0.75} w={W * 1.7} active={primaryActive} />
        {REPLICAS.map((r) => (
          <Tile key={r.name} x={r.x} y={r.y + W * 0.75} w={W * 1.7} active={replicaActive || scene.inFlight} />
        ))}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 16} w={110} active={writeActive || scene.read !== null} />

        {/* The copy from the primary to each replica */}
        {REPLICAS.map((r, i) => (
          <g key={r.name}>
            <Link id={`repl-copy-${i}`} from={COPY_FROM[i]} to={COPY_TO[i]} state={copyState} bend={0.06} />
            {!reduced && scene.inFlight ? <Traveller path={linkPath(COPY_FROM[i], COPY_TO[i], 0.06)} /> : null}
          </g>
        ))}

        {/* The write, or a read, from the app */}
        {writeActive ? (
          <g>
            <Link id="repl-write" from={READ_PRIMARY.from} to={READ_PRIMARY.to} state="request" bend={0} />
            {!reduced ? <Traveller path={writePath} /> : null}
          </g>
        ) : null}
        {readsPrimary ? (
          <g>
            <Link id="repl-read-primary" from={READ_PRIMARY.from} to={READ_PRIMARY.to} state={scene.splitting ? "response" : readState} bend={0} />
            {!reduced ? <Traveller path={primaryPath} colour={scene.splitting ? "#4f9a58" : readColour} /> : null}
          </g>
        ) : null}
        {readsReplica ? (
          <g>
            <Link id="repl-read-replica" from={READ_REPLICA[0].from} to={READ_REPLICA[0].to} state={scene.splitting ? "response" : readState} bend={0.05} />
            {!reduced ? <Traveller path={replicaPath(0)} colour={scene.splitting ? "#4f9a58" : readColour} /> : null}
          </g>
        ) : null}

        <IsoCube
          x={PRIMARY.x}
          y={PRIMARY.y}
          w={W}
          tone={scene.primaryPaid ? "green" : "yellow"}
          icon="db"
          active={primaryActive}
          lines={[<SvgT key="a" en="Primary" bn="প্রাইমারি" />, scene.primaryPaid ? <SvgT key="b" en="Paid" bn="পরিশোধিত" /> : <SvgT key="b" en="Unpaid" bn="অপরিশোধিত" />]}
        />
        {REPLICAS.map((r) => (
          <IsoCube
            key={r.name}
            x={r.x}
            y={r.y}
            w={W}
            tone={scene.replicasPaid ? "green" : "blue"}
            icon="db"
            active={replicaActive}
            dim={step === 5 && r.name === 2}
            lines={[<SvgT key="a" en={`Replica ${r.name}`} bn={`রেপ্লিকা ${r.name}`} />, scene.replicasPaid ? <SvgT key="b" en="Paid" bn="পরিশোধিত" /> : <SvgT key="b" en="Unpaid" bn="অপরিশোধিত" />]}
          />
        ))}
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={writeActive || scene.read !== null} />

        {/* Pills */}
        <Pill x={110} y={110} en={`${scene.t} s after the write`} bn={`write-এর ${scene.t} s পরে`} />
        {step === 0 ? <Pill x={400} y={480} en="no payment yet" bn="এখনও payment নেই" /> : null}
        {step === 1 ? <Pill x={640} y={110} en="Write → primary" bn="লেখা → প্রাইমারি" /> : null}
        {scene.inFlight ? <Pill x={286} y={184} en={`lag ${LAG_S} s`} bn={`ল্যাগ ${LAG_S} s`} /> : null}
        {step === 4 ? <Pill x={514} y={184} en="copied" bn="copy হয়েছে" tone="green" /> : null}
        {scene.read ? (
          <Pill
            x={150}
            y={440}
            en={scene.splitting ? "Payment status: Primary" : `Read: ${scene.read.from === "primary" ? "Primary" : "Replica"}`}
            bn={scene.splitting ? "পেমেন্ট স্ট্যাটাস: প্রাইমারি" : `পড়া: ${scene.read.from === "primary" ? "প্রাইমারি" : "রেপ্লিকা"}`}
          />
        ) : null}
        {scene.read ? (
          <Pill
            x={650}
            y={440}
            en={`${scene.read.status === "paid" ? "Paid" : "Unpaid"} (${stale ? "stale" : "fresh"})`}
            bn={`${scene.read.status === "paid" ? "পরিশোধিত" : "অপরিশোধিত"} (${stale ? "পুরোনো" : "নতুন"})`}
            tone={stale ? "paper" : "green"}
          />
        ) : null}
        {scene.splitting ? <Pill x={650} y={480} en="Course list: Replica" bn="কোর্স লিস্ট: রেপ্লিকা" tone="green" /> : null}
      </svg>
      {hasToggle ? (
        <div className="dts-controls" role="group" aria-label={groupLabel}>
          {(["primary", "replica"] as const).map((choice) => (
            <button
              key={choice}
              type="button"
              className="btn btn-outline"
              aria-pressed={target === choice}
              aria-label={choice === "primary" ? primaryLabel : replicaLabel}
              onClick={() => {
                setTarget(choice);
                onLive(choice);
              }}
            >
              {choice === "primary" ? <T en="Primary" bn="প্রাইমারি" /> : <T en="Replica" bn="রেপ্লিকা" />}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
