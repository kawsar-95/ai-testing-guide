"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { END_STEP, changedForOthers, fmt, isOpen, mineAt, othersAt, statement, touched, type Ending } from "@/lib/visuals/transactions";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const CUBE_X = [240, 400, 560] as const;
const CUBE_Y = 200;
const CUBE_W = 52;
const ME = { x: 110, y: 385 };
const OTHER = { x: 690, y: 385 };
const ME_OUT: readonly [number, number] = [170, 372];
const OTHER_OUT: readonly [number, number] = [630, 372];
const CUBE_BOTTOM = 268;

/** A money transfer in one transaction, and what the other session sees. The switch picks COMMIT or ROLLBACK. */
export function TransactionsStage({ step, reduced, onLive }: StageProps) {
  const [end, setEnd] = useState<Ending>("commit");
  const mine = mineAt(step, end);
  const others = othersAt(step, end);
  const open = isOpen(step);
  const ended = step >= END_STEP;
  const target = touched(step);
  const changed = changedForOthers(step, end);
  const hits: readonly number[] = ended ? (end === "commit" ? changed : []) : target >= 0 ? [target] : [];
  const label = useBn("A transaction that moves money, seen by two sessions", "দুটি সেশনের চোখে টাকা সরানোর একটা ট্রানজেকশন");
  const endGroup = useBn("How the transaction ends", "ট্রানজেকশন কীভাবে শেষ হয়");
  const commitLabel = useBn("COMMIT", "COMMIT (কমিট)");
  const rollbackLabel = useBn("ROLLBACK", "ROLLBACK (রোলব্যাক)");
  const stmt = statement(step, end);

  const stateText = open
    ? { en: "transaction open", bn: "ট্রানজেকশন খোলা" }
    : end === "commit"
      ? { en: "committed", bn: "কমিট হয়েছে" }
      : { en: "rolled back", bn: "রোলব্যাক হয়েছে" };
  const spText = step >= 4 && open ? { en: "savepoint still set", bn: "সেভপয়েন্ট এখনও আছে" } : { en: "savepoint set", bn: "সেভপয়েন্ট আছে" };
  const showSp = step >= 2 && open;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={ME.x} y={ME.y + 28} w={104} active={open} />
        <Tile x={OTHER.x} y={OTHER.y + 28} w={104} />
        {CUBE_X.map((x, i) => (
          <Tile key={i} x={x} y={CUBE_Y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={hits.includes(i)} />
        ))}

        {CUBE_X.map((x, i) => {
          const isHit = hits.includes(i);
          const end2: readonly [number, number] = [x, CUBE_BOTTOM];
          return (
            <g key={i}>
              <Link id={`tx-me-${i}`} from={ME_OUT} to={end2} state={isHit ? "request" : "idle"} />
              {isHit && !reduced ? <Traveller path={linkPath(ME_OUT, end2)} colour="#d0683a" /> : null}
            </g>
          );
        })}
        <Link id="tx-other" from={[CUBE_X[2], CUBE_BOTTOM]} to={OTHER_OUT} state="response" />
        {!reduced ? <Traveller path={linkPath([CUBE_X[2], CUBE_BOTTOM], OTHER_OUT)} colour="#4f9a58" /> : null}

        {CUBE_X.map((x, i) => {
          const tone: Tone = changed.includes(i) ? "green" : "yellow";
          const differs = open && mine[i] !== others[i];
          return (
            <g key={i}>
              <IsoCube
                x={x}
                y={CUBE_Y}
                w={CUBE_W}
                tone={tone}
                icon="db"
                active={hits.includes(i)}
                lines={[<SvgT key="a" en={`Account ${i + 1}`} bn={`অ্যাকাউন্ট ${i + 1}`} />, <SvgT key="b" en={`${others[i]}`} bn={`${others[i]}`} />]}
              />
              {differs ? <Pill className="dts-hop" x={x} y={CUBE_Y - CUBE_W * 1.155 - 20} en={`yours: ${mine[i]}`} bn={`আপনার: ${mine[i]}`} tone="green" /> : null}
            </g>
          );
        })}

        <Pill className="dts-hop" x={240} y={48} en={stateText.en} bn={stateText.bn} tone={open ? "paper" : "green"} />
        {showSp ? <Pill className="dts-hop" x={560} y={48} en={spText.en} bn={spText.bn} /> : null}

        <Pill className="dts-hop" x={100} y={262} en={stmt} bn={stmt} />
        <IsoLaptop x={ME.x} y={ME.y} active={open} />
        <Pill x={100} y={298} en={`you: ${fmt(mine)}`} bn={`আপনি: ${fmt(mine)}`} tone="green" />
        <Pill x={ME.x} y={ME.y + 78} en="you · session A" bn="আপনি · সেশন A" tone="green" />

        <IsoLaptop x={OTHER.x} y={OTHER.y} />
        <Pill x={700} y={298} en={`others: ${fmt(others)}`} bn={`অন্যরা: ${fmt(others)}`} tone={changed.length > 0 ? "green" : "paper"} />
        <Pill x={OTHER.x} y={OTHER.y + 78} en="other session" bn="অন্য সেশন" />
      </svg>
      <div className="dts-controls" role="group" aria-label={endGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={end === "commit"} aria-label={commitLabel} onClick={() => { setEnd("commit"); onLive("commit"); }}>
          <T en="COMMIT" bn="COMMIT (কমিট)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={end === "rollback"} aria-label={rollbackLabel} onClick={() => { setEnd("rollback"); onLive("rollback"); }}>
          <T en="ROLLBACK" bn="ROLLBACK (রোলব্যাক)" />
        </button>
      </div>
    </div>
  );
}
