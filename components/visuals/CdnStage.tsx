"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_MODE, LAST_STEP, sceneFor } from "@/lib/visuals/cdn";
import type { Mode } from "@/lib/visuals/cdn";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 270 };
const EDGE = { x: 340, y: 360, w: 50 };
const ORIGIN = { x: 690, y: 190, w: 52 };

/** A far user, a near edge, and the origin. The toggle on the last step picks a cached copy or a miss. */
export function CdnStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>(DEFAULT_MODE);
  const live = step === LAST_STEP;
  const scene = sceneFor(step, live ? mode : DEFAULT_MODE);

  const label = useBn(`User ${scene.km} km from the answer, ${scene.ms} ms`, `User থেকে উত্তর ${scene.km} km দূরে, ${scene.ms} ms`);
  const group = useBn("Edge copy", "Edge-এর copy");
  const switchLabel = useBn("Switch the edge between a cached copy and a miss", "Edge-এ cached copy আর miss-এর মধ্যে বদলান");

  const toOrigin = scene.answeredBy === "origin";
  const toEdge = scene.answeredBy === "edge" && step !== 1;
  const originActive = toOrigin && step !== 1;
  const copying = step === 2;
  const timeText = `${scene.km} km · ${scene.ms} ms`;

  const a1 = [LAPTOP.x + 92, LAPTOP.y - 8] as const;
  const b1 = [ORIGIN.x - ORIGIN.w - 12, ORIGIN.y + 6] as const;
  const a2 = [LAPTOP.x + 96, LAPTOP.y + 32] as const;
  const b2 = [EDGE.x - EDGE.w - 10, EDGE.y - 4] as const;
  const a3 = [ORIGIN.x - 40, ORIGIN.y + 64] as const;
  const b3 = [EDGE.x + EDGE.w + 10, EDGE.y - 20] as const;
  const path1 = linkPath(a1, b1, -0.15);
  const path2 = linkPath(a2, b2, 0);
  const path3 = linkPath(a3, b3, 0.1);
  const midX = (a1[0] + b1[0]) / 2;
  const midY = (a1[1] + b1[1]) / 2 - ((b1[0] - a1[0]) * 0.15) / 2;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        {scene.edgeShown ? <Tile x={EDGE.x} y={EDGE.y + EDGE.w * 0.75} w={EDGE.w * 1.55} active={toEdge || copying} /> : null}
        <Tile x={ORIGIN.x} y={ORIGIN.y + ORIGIN.w * 0.75} w={ORIGIN.w * 1.55} active={originActive || step === 0} />

        <Link id="cdn-link-origin" from={a1} to={b1} state={originActive || step === 0 ? "request" : "skipped"} bend={-0.15} />
        {scene.edgeShown ? <Link id="cdn-link-edge" from={a2} to={b2} state={toEdge ? "response" : "skipped"} bend={0} /> : null}
        {copying ? <Link id="cdn-link-copy" from={a3} to={b3} state="response" bend={0.1} /> : null}
        {!reduced && (originActive || step === 0) ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && toEdge ? <Traveller path={path2} colour="#4f9a58" /> : null}
        {!reduced && copying ? <Traveller path={path3} colour="#4f9a58" /> : null}

        {step === 1 ? null : toOrigin ? <Pill className="dts-hop" x={midX} y={midY - 24} en={timeText} bn={timeText} /> : null}
        {copying ? <Pill className="dts-hop" x={(a3[0] + b3[0]) / 2 + 10} y={(a3[1] + b3[1]) / 2 + 14} en="copy sent" bn="copy পাঠানো" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="User" bn="ব্যবহারকারী" tone="green" />

        {scene.edgeShown ? (
          <>
            <IsoCube x={EDGE.x} y={EDGE.y} w={EDGE.w} tone={scene.edgeHasCopy ? "green" : "blue"} icon="globe" active={toEdge} dim={!toEdge && !scene.edgeHasCopy} lines={[<SvgT key="a" en="Edge" bn="এজ" />, <SvgT key="b" en={scene.edgeHasCopy ? "copy" : "empty"} bn={scene.edgeHasCopy ? "কপি" : "খালি"} />]} />
            {toEdge ? <Pill className="dts-hop" x={EDGE.x} y={EDGE.y + 108} en={timeText} bn={timeText} tone="green" /> : null}
          </>
        ) : null}

        <IsoCube x={ORIGIN.x} y={ORIGIN.y} w={ORIGIN.w} tone="violet" icon="server" active={originActive || step === 0} dim={toEdge} lines={[<SvgT key="a" en="Origin" bn="অরিজিন" />]} />
        {step === 0 ? null : <Pill className="dts-hop" x={ORIGIN.x} y={ORIGIN.y - ORIGIN.w * 1.155 - 18} en={`origin requests ${scene.originRequests}`} bn={`origin-এ request ${scene.originRequests}`} />}
        {step === 0 ? null : (
          <Pill
            x={ORIGIN.x}
            y={ORIGIN.y + 108}
            en={step === 1 ? "no request yet" : toOrigin ? "miss" : "hit"}
            bn={step === 1 ? "এখনো request নেই" : toOrigin ? "মিস" : "হিট"}
            tone={toOrigin ? "paper" : "green"}
          />
        )}
      </svg>
      {live ? (
        <div className="dts-controls" role="group" aria-label={group}>
          <button
            type="button"
            className="btn btn-outline"
            aria-label={switchLabel}
            aria-pressed={mode === "miss"}
            onClick={() => {
              const next: Mode = mode === "hit" ? "miss" : "hit";
              setMode(next);
              onLive(next);
            }}
          >
            {mode === "hit" ? <T en="Make it a miss" bn="মিস বানান" /> : <T en="Make it a hit" bn="হিট বানান" />}
          </button>
        </div>
      ) : null}
    </div>
  );
}
