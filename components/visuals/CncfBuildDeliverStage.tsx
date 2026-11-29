"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_REPLICAS, SET_DEFAULT, SLIDER_MAX, SLIDER_MIN, history, isValid, lintErrors, renderedObjects, replicasAt, type RevisionKind } from "@/lib/visuals/cncf-build-deliver";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const CHART = { x: 130, y: 150, w: 50 };
const RENDER = { x: 400, y: 150, w: 50 };
const CLUSTER = { x: 670, y: 150, w: 50 };
const STACK_X = 580;
/** Centre of the slab of revision 1, 2, 3 (the stack grows upward). */
const SLAB_Y = [440, 400, 360] as const;

/** Where a link starts or ends: on the edge of a cube, not in its middle. */
function edge(c: { x: number; y: number; w: number }, toward: Pt): Pt {
  const dx = toward[0] - c.x;
  const dy = toward[1] - c.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = c.w + 10;
  return [Math.round((c.x + (dx / len) * r) * 100) / 100, Math.round((c.y + (dy / len) * r) * 100) / 100];
}

/** The middle of a link drawn with `linkPath`, for a pill. */
function mid(a: Pt, b: Pt): Pt {
  return [Math.round(((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09) * 100) / 100];
}

const SLAB_FILL: Record<RevisionKind, string> = { install: "#e8f1fb", upgrade: "#fff1c4", rollback: "#cfe3b2" };

/** One flat plate of the release history stack. (x, y) is the middle of its top face. */
function Slab({ x, y, kind, n, active }: { x: number; y: number; kind: RevisionKind; n: number; active: boolean }) {
  const top = `${x},${y - 26} ${x + 56},${y} ${x},${y + 26} ${x - 56},${y}`;
  const left = `${x - 56},${y} ${x},${y + 26} ${x},${y + 38} ${x - 56},${y + 12}`;
  const right = `${x},${y + 26} ${x + 56},${y} ${x + 56},${y + 12} ${x},${y + 38}`;
  return (
    <g>
      <polygon points={top} transform="translate(2.5 4)" fill="#1d1b18" opacity="0.18" />
      <polygon points={left} fill="#e3d8c8" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={right} fill="#d8cbb9" stroke="#46413b" strokeWidth="2" strokeLinejoin="round" />
      <polygon points={top} fill={SLAB_FILL[kind]} stroke="#46413b" strokeWidth={active ? 3.2 : 2.2} strokeLinejoin="round" />
      <text x={x} y={y + 16} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1d1b18">
        {n}
      </text>
    </g>
  );
}

/** A chart, its values, a local render, a release and its history of revisions. */
export function CncfBuildDeliverStage({ step, reduced, onLive }: StageProps) {
  const [value, setValue] = useState(SET_DEFAULT);
  const valid = isValid(value);
  const label = useBn("Helm chart, values, render, release and revision history", "Helm chart, value, রেন্ডার, রিলিজ আর রিভিশনের ইতিহাস");
  const groupLabel = useBn("Value to set", "বসানোর মান");
  const sliderLabel = useBn("replicaCount to set with --set", "--set দিয়ে বসানোর replicaCount");

  const list = history(step, value);
  const running = replicasAt(step, value);
  const released = step >= 4;
  const rendered = renderedObjects(step, value);
  const errors = lintErrors(value);

  const chartEdge = edge(CHART, [RENDER.x, RENDER.y]);
  const renderLeft = edge(RENDER, [CHART.x, CHART.y]);
  const renderRight = edge(RENDER, [CLUSTER.x, CLUSTER.y]);
  const clusterLeft = edge(CLUSTER, [RENDER.x, RENDER.y]);
  const rollFrom: Pt = [STACK_X + 5, 334];
  const rollTo = edge(CLUSTER, rollFrom);

  const link1State = step >= 2 && valid ? "response" : "idle";
  const link2Live = step === 4 || (step === 5 && valid);
  const link2State = link2Live ? "request" : "idle";
  const link3Live = step === 6;
  const link2Text = step === 4 ? "helm install" : valid ? "helm upgrade" : "upgrade rejected";
  const link2TextBn = step === 4 ? "helm install" : valid ? "helm upgrade" : "upgrade বাতিল";
  const m1 = mid(chartEdge, renderLeft);
  const m2 = mid(renderRight, clusterLeft);
  const m3 = mid(rollFrom, rollTo);
  const lastIdx = list.length - 1;
  const pods = released ? Math.min(running, SLIDER_MAX) : 0;
  const labelPill = step === 6 ? { en: "same content as revision 1", bn: "রিভিশন 1-এর মতোই বিষয়বস্তু" } : { en: "helm history", bn: "helm history (ইতিহাস)" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CHART.x} y={CHART.y + CHART.w * 0.75} w={CHART.w * 1.55} active={step <= 1 || step === 3} />
        <Tile x={RENDER.x} y={RENDER.y + RENDER.w * 0.75} w={RENDER.w * 1.55} active={step === 2} />
        <Tile x={CLUSTER.x} y={CLUSTER.y + CLUSTER.w * 0.75} w={CLUSTER.w * 1.55} active={step === 4 || step === 5} />
        <Tile x={STACK_X} y={425} w={100} active={released} />

        <g>
          <Link id="helm-link-render" from={chartEdge} to={renderLeft} state={link1State} />
          {step === 2 && valid && !reduced ? <Traveller path={linkPath(chartEdge, renderLeft)} colour="#d0683a" /> : null}
          {step >= 2 ? <Pill className="dts-hop" x={m1[0]} y={m1[1]} en="helm template" bn="helm template" /> : null}
        </g>
        <g>
          <Link id="helm-link-release" from={renderRight} to={clusterLeft} state={link2State} />
          {link2Live && !reduced ? <Traveller path={linkPath(renderRight, clusterLeft)} colour="#d0683a" /> : null}
          {step === 4 || step === 5 ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en={link2Text} bn={link2TextBn} tone={link2Live ? "paper" : "green"} /> : null}
        </g>
        {step === 6 ? (
          <g>
            <Link id="helm-link-rollback" from={rollFrom} to={rollTo} state="response" />
            {link3Live && !reduced ? <Traveller path={linkPath(rollFrom, rollTo)} colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={m3[0]} y={m3[1]} en="helm rollback" bn="helm rollback" tone="green" />
          </g>
        ) : null}

        <IsoCube x={CHART.x} y={CHART.y} w={CHART.w} tone="violet" icon="steps" active={step <= 1 || step === 3} lines={[<SvgT key="a" en="Chart" bn="চার্ট" />, <SvgT key="b" en="qa-demo" bn="qa-demo" />]} />
        <Pill className="dts-hop" x={CHART.x} y={32} en={`values.yaml · replicaCount ${DEFAULT_REPLICAS}`} bn={`ডিফল্ট · replicaCount ${DEFAULT_REPLICAS}`} />
        {step >= 1 ? <Pill className="dts-hop" x={CHART.x} y={64} en={`--set replicaCount=${value}`} bn={`--set replicaCount=${value}`} tone="green" /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={CHART.x} y={CHART.y + CHART.w * 1.155 + 22} en={`lint · ${errors} errors`} bn={`লিন্ট · ${errors}টা ত্রুটি`} tone={errors === 0 ? "green" : "paper"} /> : null}

        <IsoCube x={RENDER.x} y={RENDER.y} w={RENDER.w} tone="blue" icon="change" active={step === 2} dim={step < 2} lines={[<SvgT key="a" en="Rendered" bn="রেন্ডার করা" />, <SvgT key="b" en="YAML" bn="YAML" />]} />
        {step >= 2 ? (
          <Pill className="dts-hop" x={RENDER.x} y={RENDER.y - RENDER.w * 1.155 - 18} en={valid ? `replicas: ${value}` : "render failed"} bn={valid ? `replicas: ${value}` : "রেন্ডার ব্যর্থ"} tone={valid ? "green" : "paper"} />
        ) : null}
        {step >= 2 ? (
          <Pill className="dts-hop" x={RENDER.x} y={RENDER.y + RENDER.w * 1.155 + 22} en={`${rendered} objects · no cluster`} bn={`${rendered}টা অবজেক্ট · cluster ছাড়া`} />
        ) : null}

        <IsoCube x={CLUSTER.x} y={CLUSTER.y} w={CLUSTER.w} tone="green" icon="server" active={step === 4 || step === 5} dim={!released} lines={[<SvgT key="a" en="Cluster" bn="ক্লাস্টার" />, <SvgT key="b" en="release demo" bn="রিলিজ demo" />]} />
        {released ? <Pill className="dts-hop" x={CLUSTER.x} y={CLUSTER.y - CLUSTER.w * 1.155 - 18} en={`demo · replicas ${running}`} bn={`রিলিজ demo · replicas ${running}`} tone="green" /> : null}
        {Array.from({ length: pods }, (_, i) => (
          <circle key={i} cx={672 + i * 26} cy={246} r={8} fill="#cfe3b2" stroke="#4f9a58" strokeWidth={2.4} />
        ))}

        {list.map((r, i) => (
          <g key={r.rev}>
            <Slab x={STACK_X} y={SLAB_Y[i] ?? 360} kind={r.kind} n={r.rev} active={i === lastIdx && step >= 4} />
            <Pill className="dts-hop" x={370} y={(SLAB_Y[i] ?? 360) + 12} en={`rev ${r.rev} · ${r.kind} · replicas ${r.replicas}`} bn={`রিভিশন ${r.rev} · ${r.kind} · replicas ${r.replicas}`} tone={i === lastIdx && r.kind === "rollback" ? "green" : "paper"} />
          </g>
        ))}
        {released ? <Pill className="dts-hop" x={370} y={322} en={labelPill.en} bn={labelPill.bn} tone={step === 6 ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label htmlFor="helm-replicas" className="m-0 text-sm">
          <T en="replicaCount" bn="রেপ্লিকার সংখ্যা (replicaCount)" />: <strong>{value}</strong>
        </label>
        <input
          id="helm-replicas"
          type="range"
          min={SLIDER_MIN}
          max={SLIDER_MAX}
          step={1}
          value={value}
          onChange={(e) => {
            const next = Number(e.target.value);
            setValue(next);
            onLive(next);
          }}
          aria-label={sliderLabel}
          aria-valuetext={String(value)}
          className="w-full"
        />
      </div>
    </div>
  );
}
