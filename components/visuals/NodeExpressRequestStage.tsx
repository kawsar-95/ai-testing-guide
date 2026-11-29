"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_LIVE, TOTAL_MIDDLEWARE, requestLine, sceneFor, statusLabel, type Live } from "@/lib/visuals/node-express-request";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Face = readonly [{ en: string; bn: string }, { en: string; bn: string }];

const LAPTOP = { x: 95, y: 215 };
const CUBE_W = 50;
const CUBE_Y = 190;
const CUBE_X = [300, 490, 680] as const;
const CUBE_H = CUBE_W * 1.155;
const HANDLER = { x: 680, y: 390, w: 42 };

const CUBES: readonly { tone: Tone; icon: "download" | "user" | "server"; face: Face }[] = [
  { tone: "blue", icon: "download", face: [{ en: "express", bn: "express" }, { en: ".json()", bn: ".json()" }] },
  { tone: "violet", icon: "user", face: [{ en: "require", bn: "require" }, { en: "Login", bn: "Login" }] },
  { tone: "yellow", icon: "server", face: [{ en: "route", bn: "রুট" }, { en: "handler", bn: "হ্যান্ডলার" }] },
];

/** Straight links: laptop to the first cube, between cubes, and down to the error handler. */
const LINKS: readonly { a: readonly [number, number]; b: readonly [number, number] }[] = [
  { a: [LAPTOP.x + 84, 205], b: [CUBE_X[0] - CUBE_W - 10, CUBE_Y] },
  { a: [CUBE_X[0] + CUBE_W + 10, CUBE_Y], b: [CUBE_X[1] - CUBE_W - 10, CUBE_Y] },
  { a: [CUBE_X[1] + CUBE_W + 10, CUBE_Y], b: [CUBE_X[2] - CUBE_W - 10, CUBE_Y] },
  { a: [HANDLER.x, CUBE_Y + CUBE_H + 8], b: [HANDLER.x, HANDLER.y - HANDLER.w * 1.155 - 10] },
];

const mid = (i: number): readonly [number, number] => [(LINKS[i].a[0] + LINKS[i].b[0]) / 2, (LINKS[i].a[1] + LINKS[i].b[1]) / 2];

/** A request walks the middleware, with two switches: next() and the Content-Type. */
export function NodeExpressRequestStage({ step, reduced, onLive }: StageProps) {
  const [live, setLive] = useState<Live>(DEFAULT_LIVE);
  const scene = sceneFor(step, live);
  const answered = scene.status !== null;
  const label = useBn(
    `Request in Express: ${scene.reached} of ${TOTAL_MIDDLEWARE} middleware reached`,
    `Express-এ অনুরোধ: ${TOTAL_MIDDLEWARE}টির মধ্যে ${scene.reached}টি মিডলওয়্যারে পৌঁছেছে`,
  );
  const group = useBn("Switches", "সুইচ");
  const nextLabel = useBn("Forget next()", "next() ভুলে যান");
  const typeLabel = useBn("Wrong Content-Type", "ভুল Content-Type");

  const toggleNext = () => {
    const value: Live = { callsNext: !live.callsNext, typeMatches: live.typeMatches };
    setLive(value);
    onLive(value);
  };
  const toggleType = () => {
    const value: Live = { callsNext: live.callsNext, typeMatches: !live.typeMatches };
    setLive(value);
    onLive(value);
  };

  /** A link is walked once the request has entered the cube it leads to. */
  const walked = (i: number) => (i < 3 ? i < scene.reached || (i === 0 && (step === 0 || scene.unknownPath)) : scene.thrown);
  const current = step === 0 ? 0 : scene.reached - 1;
  const okStatus = scene.status !== null && scene.status < 300;
  const bodyNote = scene.body === "parsed" ? { en: "req.body parsed", bn: "req.body পার্স হলো" } : scene.body === "undefined" ? { en: "req.body undefined", bn: "req.body undefined" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        {CUBE_X.map((x, i) => (
          <Tile key={x} x={x} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={i === current && !answered && !scene.hung} />
        ))}
        <Tile x={HANDLER.x} y={HANDLER.y + HANDLER.w * 0.75} w={HANDLER.w * 1.55} active={scene.thrown} />

        {LINKS.map((l, i) => {
          const isWalked = walked(i);
          const state = !isWalked ? "idle" : answered ? "response" : "request";
          const path = linkPath(l.a, l.b, 0);
          const showDot = !reduced && isWalked && !scene.hung && (answered || i === current);
          return (
            <g key={i}>
              <Link id={`ner-link-${i}`} from={l.a} to={l.b} state={state} bend={0} />
              {showDot ? <Traveller path={path} reverse={answered} colour={answered ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}
        {walked(0) ? <Pill className="dts-hop" x={mid(0)[0]} y={mid(0)[1] - 38} en="request" bn="অনুরোধ" /> : null}
        {walked(2) ? <Pill className="dts-hop" x={mid(2)[0]} y={mid(2)[1] - 38} en="next()" bn="next()" tone="green" /> : null}
        {scene.hung ? <Pill className="dts-hop" x={mid(2)[0]} y={mid(2)[1] - 38} en="no next()" bn="next() নেই" /> : null}
        {scene.thrown ? <Pill className="dts-hop" x={mid(3)[0]} y={mid(3)[1]} en="throws" bn="throw" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="client" bn="ক্লায়েন্ট" tone="green" />
        {answered && scene.status !== null ? (
          <Pill className="dts-hop" x={LAPTOP.x} y={118} en={statusLabel(scene.status)} bn={statusLabel(scene.status)} tone={okStatus ? "green" : "paper"} />
        ) : scene.hung ? (
          <Pill className="dts-hop" x={LAPTOP.x} y={118} en="waiting…" bn="অপেক্ষা করছে" />
        ) : (
          <Pill className="dts-hop" x={LAPTOP.x} y={118} en={requestLine(step)} bn={requestLine(step)} />
        )}

        {CUBES.map((cube, i) => (
          <IsoCube
            key={cube.face[0].en}
            x={CUBE_X[i]}
            y={CUBE_Y}
            w={CUBE_W}
            tone={cube.tone}
            icon={cube.icon}
            active={i === current && !answered}
            dim={step >= 1 && i >= scene.reached}
            lines={cube.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)}
          />
        ))}
        {bodyNote ? <Pill className="dts-hop" x={CUBE_X[0]} y={CUBE_Y - CUBE_H - 18} en={bodyNote.en} bn={bodyNote.bn} tone={scene.body === "parsed" ? "green" : "paper"} /> : null}
        {scene.reached >= 2 && !scene.unknownPath ? <Pill className="dts-hop" x={CUBE_X[1]} y={CUBE_Y + CUBE_H + 22} en="reads Authorization" bn="Authorization পড়ে" /> : null}
        {scene.hung ? <Pill className="dts-hop" x={CUBE_X[1]} y={CUBE_Y - CUBE_H - 18} en="never calls next()" bn="next() ডাকে না" /> : null}
        {scene.status !== null && step === 4 ? <Pill className="dts-hop" x={CUBE_X[2]} y={CUBE_Y - CUBE_H - 18} en={`res.status(${scene.status})`} bn={`res.status(${scene.status})`} tone={okStatus ? "green" : "paper"} /> : null}
        {scene.thrown ? <Pill className="dts-hop" x={CUBE_X[2]} y={CUBE_Y - CUBE_H - 18} en="route throws" bn="রুট throw করে" /> : null}
        {scene.unknownPath ? <Pill className="dts-hop" x={CUBE_X[2]} y={CUBE_Y - CUBE_H - 18} en="no route matches" bn="কোনো রুট মেলে না" /> : null}

        {/* The stop sign: the request is stuck in requireLogin. */}
        {scene.hung ? (
          <g>
            <circle cx={CUBE_X[1] + CUBE_W + 4} cy={CUBE_Y - 4} r={13} fill="#d0683a" stroke="#1d1b18" strokeWidth={2} />
            <path d={`M${CUBE_X[1] + CUBE_W - 1} ${CUBE_Y - 9}L${CUBE_X[1] + CUBE_W + 9} ${CUBE_Y + 1}M${CUBE_X[1] + CUBE_W + 9} ${CUBE_Y - 9}L${CUBE_X[1] + CUBE_W - 1} ${CUBE_Y + 1}`} stroke="#fffaf2" strokeWidth={3} strokeLinecap="round" />
          </g>
        ) : null}

        <IsoCube
          x={HANDLER.x}
          y={HANDLER.y}
          w={HANDLER.w}
          tone="green"
          icon="change"
          active={scene.thrown}
          dim={!scene.thrown}
          lines={[<SvgT key="a" en="error" bn="এরর" />, <SvgT key="b" en="handler" bn="হ্যান্ডলার" />]}
        />
        <Pill x={HANDLER.x} y={HANDLER.y + HANDLER.w * 1.155 + 22} en="(err, req, res, next)" bn="(err, req, res, next)" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!live.callsNext} aria-label={nextLabel} onClick={toggleNext}>
          <T en="Forget next()" bn="next() ভুলে যান" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!live.typeMatches} aria-label={typeLabel} onClick={toggleType}>
          <T en="Wrong Content-Type" bn="ভুল Content-Type" />
        </button>
      </div>
    </div>
  );
}
