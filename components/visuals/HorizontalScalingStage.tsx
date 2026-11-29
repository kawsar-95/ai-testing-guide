"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CAPACITY_PER_SERVER, DEFAULT_LOAD, FIRST_LIVE_STEP, LOAD_STEP, MAX_LOAD, MIN_LOAD, sceneFor } from "@/lib/visuals/horizontal-scaling";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const USER = { x: 95, y: 235 };
const LB = { x: 290, y: 250, w: 46 };
const SERVER_X = 505;
const SERVER_W = 46;
const DB = { x: 725, y: 250, w: 38 };

function serverY(i: number, count: number): number {
  return count === 1 ? 250 : [105, 250, 395][i];
}

/** Users, a load balancer, the app servers and a database. */
export function HorizontalScalingStage({ step, reduced, onLive }: StageProps) {
  const [load, setLoad] = useState(DEFAULT_LOAD);
  const live = step >= FIRST_LIVE_STEP;
  const scene = sceneFor(step, load);
  const count = scene.servers.length;
  const label = useBn(
    `${scene.serversUp} of ${count} servers up, demand ${scene.demand}, served ${Math.round(scene.served)}`,
    `${count}টির মধ্যে ${scene.serversUp}টি server চালু, demand ${scene.demand}, served ${Math.round(scene.served)}`,
  );
  const sliderLabel = useBn("Demand in requests a second", "প্রতি সেকেন্ডে অনুরোধের চাহিদা");
  const controlsLabel = useBn("Demand", "চাহিদা");
  const dbSlow = scene.dbLimit !== null;
  const userPoint: readonly [number, number] = [USER.x + 78, USER.y + 6];
  const lbIn: readonly [number, number] = [LB.x - LB.w - 8, LB.y];
  const lbOut: readonly [number, number] = [LB.x + LB.w + 8, LB.y];
  const toFirst: readonly [number, number] = [SERVER_X - SERVER_W - 8, serverY(0, count)];
  const userEnd = scene.hasBalancer ? lbIn : toFirst;
  const userPath = linkPath(userPoint, userEnd, 0.05);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={USER.x} y={USER.y + 28} w={104} active />
        {scene.hasBalancer ? <Tile x={LB.x} y={LB.y + LB.w * 0.9} w={LB.w * 1.55} active /> : null}
        {scene.servers.map((s) => (
          <Tile key={s.index} x={SERVER_X} y={serverY(s.index, count) + SERVER_W * 0.9} w={SERVER_W * 1.55} active={s.up} />
        ))}
        <Tile x={DB.x} y={DB.y + DB.w * 0.9} w={DB.w * 1.55} active={dbSlow} />

        <Link id="hs-link-user" from={userPoint} to={userEnd} state="request" bend={0.05} />
        {!reduced ? <Traveller path={userPath} /> : null}
        {scene.servers.map((s) => {
          const y = serverY(s.index, count);
          const from = lbOut;
          const to: readonly [number, number] = [SERVER_X - SERVER_W - 8, y];
          const path = linkPath(from, to, 0.05);
          return (
            <g key={`in-${s.index}`}>
              {scene.hasBalancer ? <Link id={`hs-link-lb-${s.index}`} from={from} to={to} state={s.up ? "request" : "skipped"} bend={0.05} /> : null}
              {scene.hasBalancer && s.up && !reduced ? <Traveller path={path} /> : null}
            </g>
          );
        })}
        {scene.servers.map((s) => {
          const y = serverY(s.index, count);
          const from: readonly [number, number] = [SERVER_X + SERVER_W + 40, y];
          const to: readonly [number, number] = [DB.x - DB.w - 10, DB.y - 6 + (s.index - (count - 1) / 2) * 6];
          return <Link key={`db-${s.index}`} id={`hs-link-db-${s.index}`} from={from} to={to} state={!s.up ? "skipped" : dbSlow ? "request" : "response"} bend={0.04} />;
        })}

        <IsoLaptop x={USER.x} y={USER.y} active />
        <Pill x={USER.x} y={USER.y + 78} en={`Users: ${scene.demand}`} bn={`ব্যবহারকারী: ${scene.demand}`} tone="green" />

        {scene.hasBalancer ? (
          <IsoCube x={LB.x} y={LB.y} w={LB.w} tone="violet" icon="steps" active lines={[<SvgT key="a" en="Load" bn="লোড" />, <SvgT key="b" en="balancer" bn="ব্যালান্সার" />]} />
        ) : null}

        {scene.servers.map((s) => {
          const y = serverY(s.index, count);
          const fill = Math.min(1, s.load / CAPACITY_PER_SERVER);
          const barH = 70;
          const colour = !s.up ? "#c6bbac" : s.overloaded ? "#d0683a" : "#4f9a58";
          return (
            <g key={`s-${s.index}`}>
              <IsoCube
                x={SERVER_X}
                y={y}
                w={SERVER_W}
                tone={s.up ? "yellow" : "blue"}
                icon="server"
                active={s.up}
                dim={!s.up}
                lines={[
                  <SvgT key="a" en={`App ${s.index + 1}`} bn={`অ্যাপ ${s.index + 1}`} />,
                  s.up ? <SvgT key="b" en={`${Math.round(s.load)} / ${CAPACITY_PER_SERVER}`} bn={`${Math.round(s.load)} / ${CAPACITY_PER_SERVER}`} /> : <SvgT key="b" en="down" bn="বন্ধ" />,
                ]}
              />
              {s.up ? (
                <g>
                  <rect x={SERVER_X + SERVER_W + 12} y={y - barH / 2} width="12" height={barH} rx="4" fill="#fffaf2" stroke="#46413b" strokeWidth="1.8" />
                  <rect
                    x={SERVER_X + SERVER_W + 12}
                    y={y + barH / 2 - fill * barH}
                    width="12"
                    height={fill * barH}
                    rx="4"
                    fill={colour}
                    stroke="#46413b"
                    strokeWidth="1.8"
                    style={reduced ? undefined : { transition: "y 300ms ease, height 300ms ease" }}
                  />
                </g>
              ) : null}
              {!s.up ? <Pill className="dts-hop" x={SERVER_X} y={y + SERVER_W * 1.155 + 22} en="stopped" bn="থেমে গেছে" /> : null}
              {s.overloaded ? <Pill className="dts-hop" x={SERVER_X} y={y + SERVER_W * 1.155 + 22} en="overloaded" bn="ভারী বোঝা" /> : null}
            </g>
          );
        })}

        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="blue" icon="db" active={dbSlow} lines={[<SvgT key="a" en="Database" bn="ডেটাবেস" />]} />
        {dbSlow ? <Pill className="dts-hop" x={DB.x} y={DB.y + DB.w * 1.155 + 24} en={`slow: ${scene.dbLimit}`} bn={`ধীর: ${scene.dbLimit}`} /> : null}
      </svg>
      {live ? (
        <div className="dts-controls" role="group" aria-label={controlsLabel}>
          <label className="flex flex-col gap-1 text-sm">
            <span>
              <T en="Demand (requests a second)" bn="চাহিদা (প্রতি সেকেন্ডে অনুরোধ)" />: <strong>{scene.demand}</strong>
              {" · "}
              <T en="Served" bn="সেবা পেয়েছে" />: <strong>{Math.round(scene.served)}</strong>
              {" · "}
              <T en="Dropped" bn="বাদ পড়েছে" />: <strong>{Math.round(scene.dropped)}</strong>
            </span>
            <input
              type="range"
              min={MIN_LOAD}
              max={MAX_LOAD}
              step={LOAD_STEP}
              value={load}
              aria-label={sliderLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setLoad(next);
                onLive(next);
              }}
              className="w-full"
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
