"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_TTL, SENDER_IP, SERVER_IP, TTL_MAX, TTL_MIN, ROUTERS, clampTtl, sceneFor, ttlAfter } from "@/lib/visuals/ip-addresses";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const LAPTOP = { x: 100, y: 350 };
const ROUTER_W = 44;
const SERVER_W = 50;
const ROUTER: readonly { x: number; y: number; tone: Tone; below: boolean }[] = [
  { x: 255, y: 250, tone: "violet", below: false },
  { x: 420, y: 330, tone: "yellow", below: true },
  { x: 560, y: 200, tone: "blue", below: false },
];
const SERVER = { x: 700, y: 330 };

/** Centre of each place: 0 sender, 1 to 3 routers, 4 server. */
const CENTRE: readonly Pt[] = [[LAPTOP.x, LAPTOP.y - 20], [ROUTER[0].x, ROUTER[0].y], [ROUTER[1].x, ROUTER[1].y], [ROUTER[2].x, ROUTER[2].y], [SERVER.x, SERVER.y]];
const RADIUS: readonly number[] = [62, ROUTER_W + 10, ROUTER_W + 10, ROUTER_W + 10, SERVER_W + 10];

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(id: number, toward: Pt): Pt {
  const [cx, cy] = CENTRE[id];
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  const r = RADIUS[id];
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

const FROM_TO: readonly (readonly [number, number])[] = [[0, 1], [1, 2], [2, 3], [3, 4]];

/** The packet's journey over three routers; the slider sets the start TTL. */
export function IpAddressesStage({ step, reduced, onLive }: StageProps) {
  const [ttl0, setTtl0] = useState(DEFAULT_TTL);
  const scene = sceneFor(step, ttl0);
  const loop = scene.mode === "loop";
  const dropped = scene.outcome === "dropped";
  const delivered = scene.outcome === "delivered";

  const label = useBn(
    `A packet with start TTL ${ttl0} goes over ${ROUTERS} routers, now TTL ${scene.ttl}`,
    `শুরুর TTL ${ttl0}-সহ একটা প্যাকেট ${ROUTERS}টা রাউটার পার হয়, এখন TTL ${scene.ttl}`,
  );
  const group = useBn("Start TTL", "শুরুর TTL");
  const sliderLabel = useBn("Start TTL of the packet", "প্যাকেটের শুরুর TTL");

  const links = FROM_TO.map(([a, b]) => ({ a: anchor(a, CENTRE[b]), b: anchor(b, CENTRE[a]) }));
  const back = { a: links[2].b, b: links[2].a };

  function linkState(i: number): "idle" | "request" | "skipped" {
    if (loop) {
      if (i === 3) return "skipped";
      return scene.forwards >= i + 1 || (i === 2 && scene.forwards >= 3) ? "request" : "idle";
    }
    return scene.at >= i + 1 ? "request" : "idle";
  }
  const backState = loop && scene.forwards >= 4 ? "request" : "idle";

  /** The link the packet has just crossed (it moves along it again and again), or null. */
  function dotLink(): { path: string; colour: string } | null {
    if (reduced || dropped || scene.at === 0) return null;
    const colour = delivered ? "#4f9a58" : "#d0683a";
    if (loop && scene.forwards >= 4) {
      return scene.at === 3 ? { path: linkPath(links[2].a, links[2].b), colour } : { path: linkPath(back.a, back.b), colour };
    }
    const i = scene.at - 1;
    return { path: linkPath(links[i].a, links[i].b), colour };
  }
  const dot = dotLink();

  /** What each router says about the TTL, or null. */
  function routerNote(k: number): { en: string; bn: string; tone: "paper" | "green" } | null {
    const here = scene.at === k;
    if (here && dropped) return { en: "dropped · TTL 0", bn: "বাতিল · TTL 0", tone: "paper" };
    if (here) return { en: `TTL ${scene.ttl}`, bn: `TTL ${scene.ttl}`, tone: "green" };
    if (!loop && scene.at > k) return { en: `TTL ${ttlAfter(ttl0, k)}`, bn: `TTL ${ttlAfter(ttl0, k)}`, tone: "paper" };
    if (loop && k === 1 && scene.forwards >= 1) return { en: `TTL ${ttlAfter(ttl0, 1)}`, bn: `TTL ${ttlAfter(ttl0, 1)}`, tone: "paper" };
    return null;
  }

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={scene.at === 0} />
        {ROUTER.map((r, i) => (
          <Tile key={i} x={r.x} y={r.y + ROUTER_W * 0.75} w={ROUTER_W * 1.55} active={scene.at === i + 1} />
        ))}
        <Tile x={SERVER.x} y={SERVER.y + SERVER_W * 0.75} w={SERVER_W * 1.55} active={scene.at === 4} />

        {links.map((l, i) => (
          <Link key={i} id={`ip-link-${i}`} from={l.a} to={l.b} state={linkState(i)} />
        ))}
        {loop ? <Link id="ip-link-back" from={back.a} to={back.b} state={backState} /> : null}
        {dot ? <Traveller path={dot.path} colour={dot.colour} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={scene.at === 0} />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 98} en={`start TTL ${ttl0}`} bn={`শুরুর TTL ${ttl0}`} tone={step === 0 ? "green" : "paper"} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 88} en="test runner" bn="টেস্ট রানার" tone="green" />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 118} en={SENDER_IP} bn={SENDER_IP} />

        {ROUTER.map((r, i) => {
          const k = i + 1;
          const note = routerNote(k);
          const y = r.below ? r.y + ROUTER_W * 1.155 + 22 : r.y - ROUTER_W * 1.155 - 18;
          return (
            <g key={k}>
              <IsoCube x={r.x} y={r.y} w={ROUTER_W} tone={r.tone} icon="hops" active={scene.at === k} dim={dropped && scene.at !== k && !loop && scene.at < k} lines={[<SvgT key="a" en="Router" bn="রাউটার" />, <SvgT key="b" en={`${k}`} bn={`${k}`} />]} />
              {note ? <Pill className="dts-hop" x={r.x} y={y} en={note.en} bn={note.bn} tone={note.tone} /> : null}
            </g>
          );
        })}

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER_W} tone="green" icon="server" active={scene.at === 4} dim={dropped || loop} lines={[<SvgT key="a" en="Web" bn="ওয়েব" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
        {delivered ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER_W * 1.155 - 18} en={`arrived · TTL ${scene.ttl}`} bn={`পৌঁছেছে · TTL ${scene.ttl}`} tone="green" /> : null}
        <Pill x={SERVER.x} y={SERVER.y + 80} en="web server" bn="ওয়েব সার্ভার" tone="green" />
        <Pill x={SERVER.x} y={SERVER.y + 110} en={SERVER_IP} bn={SERVER_IP} />

        {loop ? <Pill className="dts-hop" x={545} y={330} en={`forwarded ${scene.forwards}×`} bn={`ফরওয়ার্ড ${scene.forwards}×`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Start TTL" bn="শুরুর TTL" />: <strong>{ttl0}</strong>
          </span>
          <input
            type="range"
            min={TTL_MIN}
            max={TTL_MAX}
            step={1}
            value={ttl0}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampTtl(Number(e.target.value));
              setTtl0(next);
              onLive(next);
            }}
            className="w-full"
          />
        </label>
      </div>
    </div>
  );
}
