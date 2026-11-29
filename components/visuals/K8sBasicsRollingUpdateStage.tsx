"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { MAX_PODS, NEW_HASH, NEW_IMAGE, OLD_HASH, OLD_IMAGE, sceneFor, type Mode, type PodState } from "@/lib/visuals/k8s-basics-rolling-update";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Note = { en: string; bn: string };

const DEPLOY = { x: 400, y: 100, w: 56 };
const RS_OLD = { x: 230, y: 270, w: 52 };
const RS_NEW = { x: 570, y: 270, w: 52 };
const POD_Y = 398;
const POD_W = 17;
const POD_GAP = 44;

/** One row of five Pod slots: a cube for each Pod that exists, a dashed diamond for a free slot. */
function PodRow({ x, pods }: { x: number; pods: readonly PodState[] }) {
  return (
    <g>
      {Array.from({ length: MAX_PODS }, (_, i) => {
        const px = x + (i - (MAX_PODS - 1) / 2) * POD_GAP;
        const state = pods[i];
        if (!state) {
          return <polygon key={i} points={`${px},${POD_Y - 10} ${px + POD_W},${POD_Y} ${px},${POD_Y + 10} ${px - POD_W},${POD_Y}`} fill="none" stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="4 4" />;
        }
        return <IsoCube key={i} x={px} y={POD_Y} w={POD_W} tone={state === "ready" ? "green" : "yellow"} lines={[]} active={state === "starting"} />;
      })}
    </g>
  );
}

/** The note on the link from the Deployment to the first (old) ReplicaSet. */
function oldNote(step: number, mode: Mode): Note | null {
  if (step === 1 || step === 2) return { en: "makes Pods", bn: "Pod বানায়" };
  if (mode === "image" && step === 5) return { en: "scales down", bn: "কমায়" };
  if (mode === "replicas" && (step === 4 || step === 5)) return { en: "scales up", bn: "বাড়ায়" };
  return null;
}

/** The note on the link from the Deployment to the second (new) ReplicaSet. */
function newNote(step: number, mode: Mode): Note | null {
  if (mode === "image" && (step === 4 || step === 5)) return { en: "scales up", bn: "বাড়ায়" };
  return null;
}

/** A Deployment, its ReplicaSets and their Pods, with a switch: change the image or change replicas. */
export function K8sBasicsRollingUpdateStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("image");
  const scene = sceneFor(step, mode);
  const left = oldNote(step, mode);
  const right = newNote(step, mode);
  const oldActive = step === 1 || step === 2 || (mode === "replicas" && (step === 4 || step === 5)) || (mode === "image" && step === 5);
  const newActive = mode === "image" && (step === 4 || step === 5);

  const label = useBn(
    `Deployment with ${scene.replicaSets} ReplicaSets, ${scene.ready} of ${scene.desired} Pods ready`,
    `Deployment, ${scene.replicaSets}টি ReplicaSet, ${scene.desired}টির মধ্যে ${scene.ready}টি Pod প্রস্তুত`,
  );
  const group = useBn("What you change", "আপনি কী বদলান");
  const imageLabel = useBn("Change the image", "image বদলান");
  const replicasLabel = useBn("Change replicas", "replicas বদলান");

  const a1 = [DEPLOY.x - 28, 180] as const;
  const b1 = [RS_OLD.x + 20, 204] as const;
  const a2 = [DEPLOY.x + 28, 180] as const;
  const b2 = [RS_NEW.x - 20, 204] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const done = scene.ready === scene.desired && scene.desired > 0;

  const ghostOld: Note = { en: "not yet", bn: "এখনো নেই" };
  const ghostNew: Note = mode === "replicas" && step >= 4 ? { en: "no new ReplicaSet", bn: "নতুন ReplicaSet নেই" } : { en: "not yet", bn: "এখনো নেই" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={DEPLOY.x} y={DEPLOY.y + 42} w={DEPLOY.w * 1.55} active={step <= 3} />
        <Tile x={RS_OLD.x} y={RS_OLD.y + 39} w={RS_OLD.w * 1.55} active={scene.oldExists && oldActive} />
        <Tile x={RS_NEW.x} y={RS_NEW.y + 39} w={RS_NEW.w * 1.55} active={scene.newExists && newActive} />
        <Tile x={RS_OLD.x} y={POD_Y + 16} w={118} active={scene.oldExists && oldActive} />
        <Tile x={RS_NEW.x} y={POD_Y + 16} w={118} active={scene.newExists && newActive} />

        <Link id="k8s-link-old" from={a1} to={b1} state={scene.oldExists ? "response" : "idle"} bend={0} />
        <Link id="k8s-link-new" from={a2} to={b2} state={scene.newExists ? "request" : mode === "replicas" && step >= 4 ? "skipped" : "idle"} bend={0} />
        {!reduced && oldActive ? <Traveller path={path1} reverse={mode === "image" && step === 5} colour={mode === "image" && step === 5 ? "#4f9a58" : "#d0683a"} /> : null}
        {!reduced && newActive ? <Traveller path={path2} colour="#d0683a" /> : null}
        {left ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2 - 8} y={192} en={left.en} bn={left.bn} /> : null}
        {right ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2 + 8} y={192} en={right.en} bn={right.bn} /> : null}

        <IsoCube x={DEPLOY.x} y={DEPLOY.y} w={DEPLOY.w} tone="yellow" icon="steps" active={step <= 3} lines={[<SvgT key="a" en="Deployment" bn="Deployment" />, <SvgT key="b" en="nginx" bn="nginx" />]} />
        <Pill x={150} y={82} en={`spec.replicas: ${scene.desired}`} bn={`spec.replicas: ${scene.desired}`} tone={mode === "replicas" && step >= 3 ? "green" : "paper"} />
        <Pill x={150} y={122} en={`image: ${scene.image}`} bn={`image: ${scene.image}`} tone={scene.templateChanged ? "green" : "paper"} />
        <Pill x={650} y={82} en={`ready ${scene.ready} / ${scene.desired}`} bn={`প্রস্তুত ${scene.ready} / ${scene.desired}`} tone={done ? "green" : "paper"} />
        {step >= 3 ? (
          <Pill className="dts-hop" x={650} y={122} en={scene.templateChanged ? "template changed" : "replicas only"} bn={scene.templateChanged ? "template বদলেছে" : "শুধু replicas"} tone={scene.templateChanged ? "green" : "paper"} />
        ) : null}

        <IsoCube x={RS_OLD.x} y={RS_OLD.y} w={RS_OLD.w} tone="blue" icon="level" dim={!scene.oldExists} active={scene.oldExists && oldActive} lines={[<SvgT key="a" en="ReplicaSet" bn="ReplicaSet" />, <SvgT key="b" en={scene.oldExists ? OLD_HASH : "…"} bn={scene.oldExists ? OLD_HASH : "…"} />]} />
        {scene.oldExists ? <Pill className="dts-hop" x={RS_OLD.x} y={350} en={`Pods · ${scene.oldPods.length}`} bn={`Pod সংখ্যা · ${scene.oldPods.length}`} /> : <Pill className="dts-hop" x={RS_OLD.x} y={350} en={ghostOld.en} bn={ghostOld.bn} />}
        <PodRow x={RS_OLD.x} pods={scene.oldPods} />
        {scene.oldExists ? <Pill x={RS_OLD.x} y={452} en={OLD_IMAGE} bn={OLD_IMAGE} /> : null}

        <IsoCube x={RS_NEW.x} y={RS_NEW.y} w={RS_NEW.w} tone="violet" icon="level" dim={!scene.newExists} active={scene.newExists && newActive} lines={[<SvgT key="a" en="ReplicaSet" bn="ReplicaSet" />, <SvgT key="b" en={scene.newExists ? NEW_HASH : "…"} bn={scene.newExists ? NEW_HASH : "…"} />]} />
        {scene.newExists ? <Pill className="dts-hop" x={RS_NEW.x} y={350} en={`Pods · ${scene.newPods.length}`} bn={`Pod সংখ্যা · ${scene.newPods.length}`} tone={step >= 6 ? "green" : "paper"} /> : <Pill className="dts-hop" x={RS_NEW.x} y={350} en={ghostNew.en} bn={ghostNew.bn} />}
        <PodRow x={RS_NEW.x} pods={scene.newPods} />
        {scene.newExists ? <Pill x={RS_NEW.x} y={452} en={NEW_IMAGE} bn={NEW_IMAGE} tone="green" /> : null}

        <text x={400} y={488} textAnchor="middle" fontSize="12" fill="#34302b">
          <SvgT en="Pod: green = ready, yellow = starting" bn="Pod: সবুজ = প্রস্তুত, হলুদ = চালু হচ্ছে" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "image"} aria-label={imageLabel} onClick={() => { setMode("image"); onLive("image"); }}>
          <T en="Change the image" bn="image বদলান" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "replicas"} aria-label={replicasLabel} onClick={() => { setMode("replicas"); onLive("replicas"); }}>
          <T en="Change replicas" bn="replicas বদলান" />
        </button>
      </div>
    </div>
  );
}
