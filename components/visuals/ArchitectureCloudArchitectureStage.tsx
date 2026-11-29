"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { STEP, hasDatabase, hasLoadBalancer, hasSecretsStore, serverCount, testerReachesDb } from "@/lib/visuals/architecture-cloud-architecture";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const r2 = (n: number) => Math.round(n * 100) / 100;

type Pt = readonly [number, number];

const LAPTOP = { x: 95, y: 250 };
const LAPTOP_C: Pt = [LAPTOP.x, LAPTOP.y - 20];
const LB = { x: 300, y: 125, w: 52 };
const DB = { w: 52, priv: { x: 270, y: 365 }, pub: { x: 520, y: 125 } };
const APP = { x: 500, y: 365, w: 30, gap: 64 };
const SECRETS = { x: 735, y: 255, w: 30 };
const MONITOR = { x: 735, y: 385, w: 30 };

/** A point on the edge of a round area around `c`, towards `toward`. */
function edge(c: Pt, radius: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(c[0] + (dx / len) * radius), r2(c[1] + (dy / len) * radius)];
}

/** The middle of the curve that linkPath draws. */
function curveMid(a: Pt, b: Pt, bend: number): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [r2(0.25 * a[0] + 0.5 * cx + 0.25 * b[0]), r2(0.25 * a[1] + 0.5 * cy + 0.25 * b[1])];
}

/** Layers of a VPC: the internet, a public subnet, a private subnet, and a switch for where the database lives. */
export function ArchitectureCloudArchitectureStage({ step, reduced, onLive }: StageProps) {
  const [dbPublic, setDbPublic] = useState(false);
  const lb = hasLoadBalancer(step);
  const apps = serverCount(step);
  const db = hasDatabase(step);
  const secrets = hasSecretsStore(step);
  const probe = step >= STEP.probe;
  const loadTest = step >= STEP.loadTest;
  const exposed = testerReachesDb(step, dbPublic);
  const dbPos = dbPublic ? DB.pub : DB.priv;

  const label = useBn("Cloud network: internet, public subnet, private subnet and the parts in them", "ক্লাউড নেটওয়ার্ক: ইন্টারনেট, পাবলিক সাবনেট, প্রাইভেট সাবনেট আর তাদের অংশগুলো");
  const group = useBn("Database subnet", "ডেটাবেস সাবনেট");

  const xs = Array.from({ length: apps }, (_, i) => r2(APP.x + (i - (apps - 1) / 2) * APP.gap));
  const leftEdge = (xs[0] ?? APP.x) - 42;

  // The tester to the load balancer.
  const t1a = edge(LAPTOP_C, 62, [LB.x, LB.y]);
  const t1b = edge([LB.x, LB.y], LB.w + 10, LAPTOP_C);
  const t1Path = linkPath(t1a, t1b, 0);
  const t1Mid: Pt = [r2((t1a[0] + t1b[0]) / 2), r2((t1a[1] + t1b[1]) / 2)];

  // The load balancer to the app servers.
  const lbA = edge([LB.x, LB.y], LB.w + 10, [APP.x - 20, APP.y - 40]);
  const lbB: Pt = [APP.x - 20, APP.y - 46];
  const lbPath = linkPath(lbA, lbB, 0);
  const lbMid: Pt = [r2((lbA[0] + lbB[0]) / 2), r2((lbA[1] + lbB[1]) / 2)];

  // The app servers to the database.
  const adA: Pt = dbPublic ? [APP.x + 30, APP.y - 46] : [leftEdge, APP.y];
  const adB: Pt = dbPublic ? edge([DB.pub.x, DB.pub.y], DB.w + 10, adA) : edge([DB.priv.x, DB.priv.y], DB.w + 10, adA);

  // The tester straight to the database.
  const probeA = edge(LAPTOP_C, 62, [dbPos.x, dbPos.y]);
  const probeB = edge([dbPos.x, dbPos.y], DB.w + 10, LAPTOP_C);
  const probeBend = dbPublic ? 0.3 : 0;
  const probePath = linkPath(probeA, probeB, probeBend);
  const probeMid = dbPublic ? curveMid(probeA, probeB, probeBend) : ([r2(probeA[0] + (probeB[0] - probeA[0]) * 0.6), r2(probeA[1] + (probeB[1] - probeA[1]) * 0.6)] as Pt);

  // The app servers to the secrets store and to monitoring.
  const rightEdge = (xs[xs.length - 1] ?? APP.x) + 42;
  const sA: Pt = [rightEdge, APP.y - 14];
  const sB: Pt = [SECRETS.x - 44, SECRETS.y + 8];
  const mA: Pt = [rightEdge, APP.y + 10];
  const mB: Pt = [MONITOR.x - 44, MONITOR.y];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {/* The VPC and its two layers. */}
        <rect x={185} y={22} width={465} height={460} rx={16} fill="none" stroke="#46413b" strokeWidth={2} strokeDasharray="8 6" />
        <rect x={195} y={32} width={445} height={176} rx={10} fill="#e8f1fb" fillOpacity={0.55} stroke="#9dbde4" strokeWidth={1.5} />
        <rect x={195} y={232} width={445} height={240} rx={10} fill="#f2ebfa" fillOpacity={0.6} stroke="#c7b5e6" strokeWidth={1.5} />
        <text x={207} y={52} fontSize="12" fontWeight="800" fill="#34302b">
          <SvgT en="public subnet" bn="পাবলিক সাবনেট" />
        </text>
        <text x={207} y={254} fontSize="12" fontWeight="800" fill="#34302b">
          <SvgT en="private subnet" bn="প্রাইভেট সাবনেট" />
        </text>
        <text x={632} y={52} textAnchor="end" fontSize="12" fontWeight="800" fill="#34302b">
          <SvgT en="VPC" bn="VPC নেট" />
        </text>

        {/* The tester outside, on the internet. */}
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={lb || probe} />
        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={lb} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="tester" bn="টেস্টার" tone="green" />
        <Pill x={LAPTOP.x} y={150} en="internet" bn="ইন্টারনেট" />

        {/* Links. */}
        {lb ? (
          <g>
            <Link id="cloud-link-lb" from={t1a} to={t1b} state="response" bend={0} />
            {!reduced ? <Traveller path={t1Path} colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={t1Mid[0]} y={t1Mid[1] - 22} en="answers" bn="সাড়া দেয়" tone="green" />
          </g>
        ) : null}
        {apps > 0 ? (
          <g>
            <Link id="cloud-link-app" from={lbA} to={lbB} state="request" bend={0} />
            {!reduced ? <Traveller path={lbPath} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={lbMid[0] + 8} y={lbMid[1] + 4} en="forwards" bn="পাঠায়" />
          </g>
        ) : null}
        {db ? <Link id="cloud-link-db" from={adA} to={adB} state="request" bend={0} /> : null}
        {secrets ? (
          <g>
            <Link id="cloud-link-secrets" from={sA} to={sB} state="response" bend={0} />
            <Link id="cloud-link-monitor" from={mA} to={mB} state={loadTest ? "request" : "idle"} bend={0} />
          </g>
        ) : null}
        {probe && db ? (
          <g>
            <Link id="cloud-link-probe" from={probeA} to={probeB} state={exposed ? "request" : "skipped"} bend={probeBend} />
            {!reduced && exposed ? <Traveller path={probePath} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={probeMid[0]} y={probeMid[1]} en={exposed ? "connected!" : "no route"} bn={exposed ? "কানেক্ট হলো!" : "রুট নেই"} tone={exposed ? "paper" : "green"} />
          </g>
        ) : null}

        {/* Load balancer. */}
        {lb ? (
          <g>
            <Tile x={LB.x} y={LB.y + LB.w * 0.75} w={LB.w * 1.55} active={step === STEP.loadBalancer} />
            <IsoCube x={LB.x} y={LB.y} w={LB.w} tone="blue" icon="globe" active={step === STEP.loadBalancer} lines={[<SvgT key="a" en="Load" bn="লোড" />, <SvgT key="b" en="balancer" bn="ব্যালান্সার" />]} />
          </g>
        ) : null}

        {/* App servers: one cube each, more of them under load. */}
        {xs.map((x, i) => {
          const added = loadTest && i >= 2;
          return (
            <g key={`app-${i}`}>
              <Tile x={x} y={APP.y + APP.w * 0.75} w={APP.w * 1.55} active={step === STEP.appServers || added} />
              <IsoCube x={x} y={APP.y} w={APP.w} tone={added ? "green" : "yellow"} icon="server" active={step === STEP.appServers || added} lines={[]} />
            </g>
          );
        })}
        {apps > 0 ? (
          <g>
            <Pill x={APP.x} y={428} en={`app servers · ${apps}`} bn={`অ্যাপ সার্ভার · ${apps}`} tone={loadTest ? "green" : "paper"} />
            <Pill className="dts-hop" x={APP.x} y={458} en="no route from internet" bn="ইন্টারনেট থেকে রুট নেই" />
          </g>
        ) : null}

        {/* Managed database, in the private or the public subnet. */}
        {db ? (
          <g>
            <Tile x={dbPos.x} y={dbPos.y + DB.w * 0.75} w={DB.w * 1.55} active={exposed || step === STEP.database} />
            <IsoCube x={dbPos.x} y={dbPos.y} w={DB.w} tone={exposed ? "yellow" : "green"} icon="db" active={exposed || step === STEP.database} lines={[<SvgT key="a" en="Managed" bn="ম্যানেজড" />, <SvgT key="b" en="database" bn="ডেটাবেস" />]} />
            {dbPublic ? (
              <Pill className="dts-hop" x={dbPos.x} y={dbPos.y - DB.w * 1.155 - 18} en="open to internet" bn="ইন্টারনেটে খোলা" />
            ) : (
              <Pill className="dts-hop" x={dbPos.x} y={dbPos.y + DB.w * 1.155 + 22} en="managed · private" bn="ম্যানেজড · প্রাইভেট" tone="green" />
            )}
          </g>
        ) : null}

        {/* Secrets store and monitoring, outside the subnets. */}
        {secrets ? (
          <g>
            <Tile x={SECRETS.x} y={SECRETS.y + SECRETS.w * 0.75} w={SECRETS.w * 1.55} active={step === STEP.secrets} />
            <IsoCube x={SECRETS.x} y={SECRETS.y} w={SECRETS.w} tone="violet" icon="user" active={step === STEP.secrets} lines={[]} />
            <Pill x={SECRETS.x} y={SECRETS.y + 62} en="secrets store" bn="সিক্রেট স্টোর" />
            <Tile x={MONITOR.x} y={MONITOR.y + MONITOR.w * 0.75} w={MONITOR.w * 1.55} active={loadTest} />
            <IsoCube x={MONITOR.x} y={MONITOR.y} w={MONITOR.w} tone={loadTest ? "yellow" : "blue"} icon="level" active={loadTest} lines={[]} />
            <Pill x={MONITOR.x} y={MONITOR.y + 62} en="monitoring" bn="মনিটরিং" tone={loadTest ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!dbPublic} onClick={() => { setDbPublic(false); onLive(false); }}>
          <T en="Database: private" bn="ডেটাবেস: প্রাইভেট" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={dbPublic} onClick={() => { setDbPublic(true); onLive(true); }}>
          <T en="Database: public" bn="ডেটাবেস: পাবলিক" />
        </button>
      </div>
    </div>
  );
}
