"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  COMMIT_STEPS,
  DEFAULT_SETTINGS,
  RESOURCE_NAME,
  RES_IDS,
  V_HAND,
  differs,
  statusAt,
  syncRan,
  waitNote,
  worldAt,
  type ResId,
  type Settings,
  type Version,
} from "@/lib/visuals/gitops-reconcile-loop";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const GIT = { x: 150, y: 150 };
const ARGO = { x: 395, y: 150 };
const CLUSTER = { x: 640, y: 150 };
const W = 52;
const ROW_Y: Record<ResId, number> = { deploy: 255, svc: 287, config: 319 };
const CI = { x: 150, y: 36 };
const LAPTOP = { x: 640, y: 440 };

const BEND = 0.12;
/** The middle of a curved link, for its time pill. */
function midOf(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [(a[0] + b[0]) / 2 - ((b[1] - a[1]) * BEND) / 2, (a[1] + b[1]) / 2 + ((b[0] - a[0]) * BEND) / 2];
}

function versionText(id: ResId, v: Version): { en: string; bn: string } {
  const name = RESOURCE_NAME[id];
  if (v === null) return { en: `${name} gone`, bn: `${name} নেই` };
  if (v === V_HAND) return { en: `${name} edited`, bn: `${name} বদলানো` };
  return { en: `${name} v${v}`, bn: `${name} v${v}` };
}

const NOTES: Record<"manual" | "prune-off" | "heal-off", { en: string; bn: string }> = {
  manual: { en: "needs a manual sync", bn: "হাতে sync লাগবে" },
  "prune-off": { en: "prune is off: kept", bn: "প্রুন বন্ধ: থাকল" },
  "heal-off": { en: "self-heal is off", bn: "সেলফ-হিল বন্ধ" },
};

/** Git, Argo CD and the cluster, with three buttons for the three settings. */
export function GitopsReconcileLoopStage({ step, reduced, onLive }: StageProps) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const world = worldAt(step, settings);
  const status = statusAt(step, settings);
  const synced = status === "Synced";
  const ran = syncRan(step, settings);
  const note = waitNote(step, settings);
  const expectedSync = step === 2 || step === 4 || step === 6;
  const committing = COMMIT_STEPS.includes(step);
  const handEdit = step >= 5;
  const label = useBn("Git, Argo CD and the cluster: the reconcile loop", "Git, Argo CD ও ক্লাস্টার: মেলানোর চক্র");
  const group = useBn("Argo CD settings", "Argo CD-র সেটিং");

  const gitSide: readonly [number, number] = [GIT.x + W + 10, GIT.y];
  const argoLeft: readonly [number, number] = [ARGO.x - W - 10, ARGO.y];
  const argoRight: readonly [number, number] = [ARGO.x + W + 10, ARGO.y];
  const clusterSide: readonly [number, number] = [CLUSTER.x - W - 10, CLUSTER.y];
  const compareFrom = argoLeft;
  const compareTo = gitSide;
  const syncPath = linkPath(argoRight, clusterSide, BEND);
  const comparePath = linkPath(compareFrom, compareTo, BEND);
  const ciFrom: readonly [number, number] = [CI.x, CI.y + 18];
  const ciTo: readonly [number, number] = [GIT.x, GIT.y - W * 1.155 - 6];
  const ciPath = linkPath(ciFrom, ciTo, 0);
  const handFrom: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 74];
  const handTo: readonly [number, number] = [CLUSTER.x, ROW_Y.config + 18];
  const compareMid = midOf(compareFrom, compareTo);
  const syncMid = midOf(argoRight, clusterSide);
  const compareState = step === 0 ? "response" : synced ? "response" : "request";
  const syncState = ran ? "request" : expectedSync ? "skipped" : "idle";
  const noteText = note ? NOTES[note] : null;

  const toggle = (key: keyof Settings) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    onLive(next);
  };
  const onOff = (value: boolean) => (value ? { en: "on", bn: "চালু" } : { en: "off", bn: "বন্ধ" });
  const autoState = onOff(settings.auto);
  const healState = onOff(settings.heal);
  const pruneState = onOff(settings.prune);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={GIT.x} y={GIT.y + W * 0.75} w={W * 1.55} active={committing} />
        <Tile x={ARGO.x} y={ARGO.y + W * 0.75} w={W * 1.55} active={step >= 1} />
        <Tile x={CLUSTER.x} y={CLUSTER.y + W * 0.75} w={W * 1.55} active={ran || step === 5} />

        <Pill x={CI.x} y={CI.y} en="CI pipeline" bn="CI পাইপলাইন" tone="green" />
        <Link id="gor-link-ci" from={ciFrom} to={ciTo} state={committing ? "request" : "idle"} bend={0} />
        {committing && !reduced ? <Traveller path={ciPath} colour="#d0683a" /> : null}

        <Link id="gor-link-compare" from={compareFrom} to={compareTo} state={compareState} bend={BEND} />
        {!reduced && step >= 1 && !synced ? <Traveller path={comparePath} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={compareMid[0]} y={compareMid[1] - 4} en="compare" bn="তুলনা" />

        <Link id="gor-link-sync" from={argoRight} to={clusterSide} state={syncState} bend={BEND} />
        {!reduced && ran ? <Traveller path={syncPath} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={syncMid[0]} y={syncMid[1] + 4} en="sync" bn="সিঙ্ক" />

        <IsoCube x={GIT.x} y={GIT.y} w={W} tone="violet" icon="db" active={committing} lines={[<SvgT key="a" en="Git" bn="Git" />, <SvgT key="b" en="desired" bn="কাঙ্ক্ষিত" />]} />
        <IsoCube x={ARGO.x} y={ARGO.y} w={W} tone="yellow" icon="change" active={step >= 1} lines={[<SvgT key="a" en="Argo CD" bn="Argo CD" />, <SvgT key="b" en="controller" bn="কন্ট্রোলার" />]} />
        <IsoCube x={CLUSTER.x} y={CLUSTER.y} w={W} tone="blue" icon="server" active={ran || step === 5} lines={[<SvgT key="a" en="Cluster" bn="ক্লাস্টার" />, <SvgT key="b" en="live" bn="লাইভ" />]} />

        <Pill x={ARGO.x} y={ARGO.y + 100} en={status} bn={synced ? "Synced" : "OutOfSync"} tone={synced ? "green" : "paper"} />
        {noteText ? <Pill className="dts-hop" x={ARGO.x} y={ARGO.y + 134} en={noteText.en} bn={noteText.bn} /> : null}

        {RES_IDS.map((id) => {
          const g = versionText(id, world.git[id]);
          const l = versionText(id, world.live[id]);
          const bad = differs(world, id);
          return (
            <g key={id}>
              <g opacity={world.git[id] === null ? 0.5 : 1}>
                <Pill x={GIT.x} y={ROW_Y[id]} en={g.en} bn={g.bn} tone="green" />
              </g>
              <g opacity={world.live[id] === null ? 0.5 : 1}>
                <Pill x={CLUSTER.x} y={ROW_Y[id]} en={l.en} bn={l.bn} tone={bad ? "paper" : "green"} />
              </g>
            </g>
          );
        })}

        {handEdit ? (
          <g>
            <Link id="gor-link-hand" from={handFrom} to={handTo} state="request" bend={0} />
            <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
            <Pill x={LAPTOP.x - 130} y={LAPTOP.y + 12} en="by hand" bn="হাতে" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={settings.auto} onClick={() => toggle("auto")}>
          <T en={`Automated sync: ${autoState.en}`} bn={`অটোমেটেড সিঙ্ক: ${autoState.bn}`} />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={settings.heal} onClick={() => toggle("heal")}>
          <T en={`Self-heal: ${healState.en}`} bn={`সেলফ-হিল: ${healState.bn}`} />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={settings.prune} onClick={() => toggle("prune")}>
          <T en={`Prune: ${pruneState.en}`} bn={`প্রুন: ${pruneState.bn}`} />
        </button>
      </div>
    </div>
  );
}
