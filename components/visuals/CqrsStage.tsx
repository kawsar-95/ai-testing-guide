"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { AFTER, LAG_DEFAULT, LAG_MAX, LAG_MIN, LAG_STEP, READ_AT_MS, isStale, modelsAt, readStoreValue, readSees, storesAt, writeStoreValue } from "@/lib/visuals/cqrs";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type LinkState = "idle" | "request" | "response" | "skipped";

const W = 50;
const HALF_H = Math.round(W * 1.155 * 100) / 100;
const LAPTOP = { x: 100, y: 250 };
const ONE_MODEL: Pt = [350, 250];
const ONE_STORE: Pt = [650, 250];
const WRITE_MODEL: Pt = [350, 130];
const READ_MODEL: Pt = [350, 370];
const WRITE_STORE: Pt = [650, 130];
const READ_STORE: Pt = [650, 370];

const RUST = "#d0683a";
const GREEN = "#4f9a58";

/** One link with its traveller. `back` makes the dot run from the end to the start. */
function Flow({ id, a, b, state, dot, back = false, colour, reduced }: { id: string; a: Pt; b: Pt; state: LinkState; dot: boolean; back?: boolean; colour: string; reduced: boolean }) {
  const path = linkPath(a, b, 0);
  return (
    <g>
      <Link id={id} from={a} to={b} state={state} bend={0} />
      {!reduced && dot ? <Traveller path={path} reverse={back} colour={colour} /> : null}
    </g>
  );
}

/** Commands go to the write side, queries to the read side. The slider sets the event delay. */
export function CqrsStage({ step, reduced, onLive }: StageProps) {
  const [lag, setLag] = useState(LAG_DEFAULT);
  const stale = isStale(lag);
  const seen = readSees(lag);
  const models = modelsAt(step);
  const stores = storesAt(step);
  const split = models === 2;
  const twoStores = stores === 2;
  const viewValue = readStoreValue(step, lag);
  const roomValue = writeStoreValue(step);
  const eventState: LinkState = step === 4 || step === 7 ? "request" : step === 5 ? "response" : step === 6 ? (stale ? "request" : "response") : "idle";
  const eventDot = step === 4 || step === 7 || (step === 6 && stale);
  const readColour = stale ? RUST : GREEN;

  const label = useBn(
    `CQRS: ${models} model${models === 1 ? "" : "s"}, ${stores} store${stores === 1 ? "" : "s"}, step ${step + 1}`,
    `CQRS: ${models}টি মডেল, ${stores}টি স্টোর, ধাপ ${step + 1}`,
  );
  const group = useBn("Event delay", "ইভেন্টের দেরি");
  const sliderLabel = useBn("Event delay in ms (example)", "ইভেন্টের দেরি ms-এ (নমুনা)");

  // Link ends, on the edge of the cubes.
  const cmdOne: readonly [Pt, Pt] = [[188, 236], [288, 240]];
  const qryOne: readonly [Pt, Pt] = [[188, 268], [288, 262]];
  const cmd: readonly [Pt, Pt] = [[188, 236], [290, 142]];
  const qry: readonly [Pt, Pt] = [[188, 268], [290, 360]];
  const modelStoreOne: readonly [Pt, Pt] = [[412, 250], [588, 250]];
  const writeOne: readonly [Pt, Pt] = [[412, 150], [590, 232]];
  const readOne: readonly [Pt, Pt] = [[590, 268], [412, 350]];
  const writeTwo: readonly [Pt, Pt] = [[412, 130], [588, 130]];
  const readTwo: readonly [Pt, Pt] = [[588, 370], [412, 370]];
  const event: readonly [Pt, Pt] = [[650, 200], [650, 300]];

  const writeFlow = step === 3;
  const readFlow = step === 6;
  const cmdState: LinkState = writeFlow ? "request" : "idle";
  const qryState: LinkState = readFlow ? (stale ? "request" : "response") : "idle";
  const storeToModelState: LinkState = readFlow ? (stale ? "request" : "response") : "idle";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 3 || step === 6} />
        {!split ? <Tile x={ONE_MODEL[0]} y={ONE_MODEL[1] + W * 0.75} w={W * 1.55} active /> : null}
        {split ? <Tile x={WRITE_MODEL[0]} y={WRITE_MODEL[1] + W * 0.75} w={W * 1.55} active={step === 3} /> : null}
        {split ? <Tile x={READ_MODEL[0]} y={READ_MODEL[1] + W * 0.75} w={W * 1.55} active={step === 6} /> : null}
        {!twoStores ? <Tile x={ONE_STORE[0]} y={ONE_STORE[1] + W * 0.75} w={W * 1.55} active={step <= 1} /> : null}
        {twoStores ? <Tile x={WRITE_STORE[0]} y={WRITE_STORE[1] + W * 0.75} w={W * 1.55} active={step === 3 || step === 4} /> : null}
        {twoStores ? <Tile x={READ_STORE[0]} y={READ_STORE[1] + W * 0.75} w={W * 1.55} active={step === 5 || step === 7} /> : null}

        {/* Step 1: one model takes the commands and the queries, so they collide. */}
        {!split ? (
          <g>
            <Flow id="cqrs-cmd-one" a={cmdOne[0]} b={cmdOne[1]} state="request" dot colour={RUST} reduced={reduced} />
            <Flow id="cqrs-qry-one" a={qryOne[0]} b={qryOne[1]} state="request" dot colour={RUST} reduced={reduced} />
            <Flow id="cqrs-store-one" a={modelStoreOne[0]} b={modelStoreOne[1]} state="request" dot={false} colour={RUST} reduced={reduced} />
            <Pill className="dts-hop" x={238} y={214} en="command" bn="কমান্ড" />
            <Pill className="dts-hop" x={238} y={290} en="query" bn="কুয়েরি" />
          </g>
        ) : null}

        {/* From step 2: a write side and a read side. */}
        {split ? (
          <g>
            <Flow id="cqrs-cmd" a={cmd[0]} b={cmd[1]} state={cmdState} dot={writeFlow} colour={RUST} reduced={reduced} />
            <Flow id="cqrs-qry" a={qry[0]} b={qry[1]} state={qryState} dot={readFlow} back colour={readColour} reduced={reduced} />
            {!twoStores ? (
              <g>
                <Flow id="cqrs-write-one" a={writeOne[0]} b={writeOne[1]} state="idle" dot={false} colour={RUST} reduced={reduced} />
                <Flow id="cqrs-read-one" a={readOne[0]} b={readOne[1]} state="idle" dot={false} colour={RUST} reduced={reduced} />
              </g>
            ) : (
              <g>
                <Flow id="cqrs-write-store" a={writeTwo[0]} b={writeTwo[1]} state={writeFlow ? "request" : "idle"} dot={writeFlow} colour={RUST} reduced={reduced} />
                <Flow id="cqrs-read-store" a={readTwo[0]} b={readTwo[1]} state={storeToModelState} dot={readFlow} colour={readColour} reduced={reduced} />
                <Flow id="cqrs-event" a={event[0]} b={event[1]} state={eventState} dot={eventDot} colour={RUST} reduced={reduced} />
                {!reduced && step === 7 ? (
                  <circle r="6" fill="#fffaf2" stroke={RUST} strokeWidth="3">
                    <animateMotion dur="1.8s" begin="0.9s" repeatCount="indefinite" path={linkPath(event[0], event[1], 0)} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
                  </circle>
                ) : null}
              </g>
            )}
          </g>
        ) : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 3 || step === 6} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="you · user" bn="আপনি · ইউজার" tone="green" />

        {/* The model cubes. */}
        {!split ? (
          <g>
            <IsoCube x={ONE_MODEL[0]} y={ONE_MODEL[1]} w={W} tone="violet" icon="server" active lines={[<SvgT key="a" en="One" bn="একটা" />, <SvgT key="b" en="model" bn="মডেল" />]} />
            <Pill className="dts-hop" x={ONE_MODEL[0]} y={ONE_MODEL[1] - HALF_H - 18} en="lock contention" bn="লক কনটেনশন" />
          </g>
        ) : (
          <g>
            <IsoCube x={WRITE_MODEL[0]} y={WRITE_MODEL[1]} w={W} tone="yellow" icon="server" active={step === 3} lines={[<SvgT key="a" en="Write" bn="রাইট" />, <SvgT key="b" en="model" bn="মডেল" />]} />
            <Pill className="dts-hop" x={WRITE_MODEL[0]} y={WRITE_MODEL[1] - HALF_H - 18} en="validation + logic" bn="ভ্যালিডেশন + লজিক" />
            <IsoCube x={READ_MODEL[0]} y={READ_MODEL[1]} w={W} tone="blue" icon="server" active={step === 6} lines={[<SvgT key="a" en="Read" bn="রিড" />, <SvgT key="b" en="model" bn="মডেল" />]} />
            <Pill className="dts-hop" x={READ_MODEL[0]} y={READ_MODEL[1] + HALF_H + 22} en="no domain logic" bn="ডোমেইন লজিক নেই" />
          </g>
        )}

        {/* The stores. */}
        {!twoStores ? (
          <g>
            <IsoCube x={ONE_STORE[0]} y={ONE_STORE[1]} w={W} tone="green" icon="db" active lines={[<SvgT key="a" en="One" bn="একটা" />, <SvgT key="b" en="store" bn="স্টোর" />]} />
            <Pill className="dts-hop" x={ONE_STORE[0]} y={ONE_STORE[1] - HALF_H - 18} en="one database" bn="একটা ডেটাবেস" />
          </g>
        ) : (
          <g>
            <IsoCube x={WRITE_STORE[0]} y={WRITE_STORE[1]} w={W} tone="yellow" icon="db" active={step === 3 || step === 4} lines={[<SvgT key="a" en="Write" bn="রাইট" />, <SvgT key="b" en="store" bn="স্টোর" />]} />
            <Pill className="dts-hop" x={WRITE_STORE[0]} y={WRITE_STORE[1] - HALF_H - 18} en={`room: ${roomValue}`} bn={`রুম: ${roomValue}`} tone={roomValue === AFTER ? "green" : "paper"} />
            <IsoCube x={READ_STORE[0]} y={READ_STORE[1]} w={W} tone="blue" icon="db" active={step === 5 || step === 7} lines={[<SvgT key="a" en="Read" bn="রিড" />, <SvgT key="b" en="store" bn="স্টোর" />]} />
            {step === 7 ? (
              <Pill className="dts-hop" x={READ_STORE[0]} y={READ_STORE[1] + HALF_H + 22} en="duplicate ignored" bn="ডুপ্লিকেট বাদ" tone="green" />
            ) : (
              <Pill className="dts-hop" x={READ_STORE[0]} y={READ_STORE[1] + HALF_H + 22} en={`view: ${viewValue}`} bn={`ভিউ: ${viewValue}`} tone={viewValue === AFTER ? "green" : "paper"} />
            )}
          </g>
        )}

        {/* Words on the links. */}
        {split && step >= 1 && step <= 2 ? <Pill className="dts-hop" x={212} y={112} en="command" bn="কমান্ড" /> : null}
        {split && step === 3 ? <Pill className="dts-hop" x={212} y={112} en="Book hotel room" bn="Book hotel room" /> : null}
        {split && step >= 1 && step <= 5 ? <Pill className="dts-hop" x={212} y={415} en="query" bn="কুয়েরি" /> : null}
        {split && step === 6 ? <Pill className="dts-hop" x={212} y={415} en={`read at ${READ_AT_MS} ms`} bn={`রিড ${READ_AT_MS} ms-এ`} /> : null}
        {split && step === 6 ? <Pill className="dts-hop" x={239} y={314} en={`DTO · ${seen}`} bn={`DTO · ${seen}`} tone={stale ? "paper" : "green"} /> : null}
        {split && step === 6 ? <Pill className="dts-hop" x={READ_MODEL[0]} y={READ_MODEL[1] - HALF_H - 18} en={stale ? "stale read" : "fresh read"} bn={stale ? "পুরোনো রিড" : "নতুন রিড"} tone={stale ? "paper" : "green"} /> : null}
        {twoStores && step >= 4 && step <= 6 ? <Pill className="dts-hop" x={650} y={250} en={`event · ${lag} ms`} bn={`ইভেন্ট · ${lag} ms`} /> : null}
        {twoStores && step === 7 ? <Pill className="dts-hop" x={650} y={250} en="event ×2 · applied 1" bn="ইভেন্ট ×2 · প্রয়োগ 1" tone="green" /> : null}
        {twoStores && step < 4 ? <Pill className="dts-hop" x={650} y={250} en="event link" bn="ইভেন্ট লিংক" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="flex flex-col gap-1 text-sm">
          <span>
            <T en="Event delay (example)" bn="ইভেন্টের দেরি (নমুনা)" />: <strong>{lag} ms</strong>
          </span>
          <input
            type="range"
            min={LAG_MIN}
            max={LAG_MAX}
            step={LAG_STEP}
            value={lag}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setLag(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
