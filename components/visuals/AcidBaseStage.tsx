"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { AMOUNT, DEFAULT_MODE, sceneFor, toMode, type Mode } from "@/lib/visuals/acid-base";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Status = "waiting" | "pending" | "done" | "failed" | "undone";

const ANA = { x: 170, y: 170, w: 60 };
const BEN = { x: 630, y: 170, w: 60 };
const SERVER = { x: 400, y: 340, w: 56 };

const anchor = (from: { x: number; y: number }, to: { x: number; y: number }, r: number): readonly [number, number] => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return [from.x + (dx / len) * r, from.y + (dy / len) * r];
};

/** The two accounts, the server that updates them, and the transaction toggle of the ACID visual. */
export function AcidBaseStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>(DEFAULT_MODE);
  const scene = sceneFor(step, mode);
  const tx = mode === "transaction";

  const label = useBn(`Ana ${scene.ana}, Ben ${scene.ben}, total ${scene.total}`, `Ana ${scene.ana}, Ben ${scene.ben}, মোট ${scene.total}`);
  const groupLabel = useBn("Transaction on or off", "ট্রানজেকশন চালু বা বন্ধ");
  const buttonLabel = useBn("Transaction on or off", "ট্রানজেকশন চালু বা বন্ধ");
  const word = {
    total: useBn("total", "মোট"),
    u1: useBn("remove 40 from Ana", "Ana থেকে 40 কাটা"),
    u2: useBn("add 40 to Ben", "Ben-এ 40 যোগ"),
    waiting: useBn("waiting", "অপেক্ষা"),
    pending: useBn("not saved yet", "এখনো সেভ হয়নি"),
    done: useBn("saved", "সেভ হয়েছে"),
    failed: useBn("never runs", "চলে না"),
    undone: useBn("cancelled", "বাতিল"),
  };

  const status = (n: number): Status => {
    if (scene.cancelled && n === 1) return "undone";
    if (scene.phase === "crashed" && n > scene.applied) return "failed";
    if (n > scene.applied) return "waiting";
    return tx && scene.phase !== "committed" ? "pending" : "done";
  };
  const crashed = scene.phase === "crashed";
  const statuses = [status(1), status(2)] as const;
  const targets = [ANA, BEN] as const;
  const updateEn = ["remove 40 from Ana", "add 40 to Ben"] as const;
  const updateBn = ["Ana থেকে 40 কাটা", "Ben-এ 40 যোগ"] as const;
  const ok = scene.total === 120;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {tx ? <rect x="20" y="24" width="760" height="456" rx="22" fill="none" stroke={scene.cancelled ? "#d0683a" : scene.phase === "committed" ? "#4f9a58" : "#46413b"} strokeWidth="2.5" strokeDasharray="10 7" /> : null}
        {tx ? <Pill x={110} y={480} en="transaction" bn="ট্রানজেকশন" tone={scene.phase === "committed" ? "green" : "paper"} /> : null}

        <Tile x={ANA.x} y={ANA.y + ANA.w * 0.75} w={ANA.w * 1.55} active={step === 2 || step === 5} />
        <Tile x={BEN.x} y={BEN.y + BEN.w * 0.75} w={BEN.w * 1.55} active={step === 5} />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={step >= 1 && step <= 2} />

        <Link id="acid-link-pay" from={anchor(ANA, BEN, 78)} to={anchor(BEN, ANA, 78)} state="idle" bend={0} />
        <Pill x={400} y={150} en={`${AMOUNT}`} bn={`${AMOUNT}`} />
        <Pill x={400} y={210} en={`${word.total}: ${scene.total}`} bn={`${word.total}: ${scene.total}`} tone={ok ? "green" : "paper"} />

        {targets.map((target, k) => {
          const st = statuses[k];
          const a = anchor(SERVER, target, 74);
          const b = anchor(target, SERVER, 76);
          const state = st === "pending" ? "request" : st === "done" ? "response" : st === "waiting" ? "idle" : "skipped";
          const live = !reduced && ((k === 0 && step === 2) || (k === 1 && step === 5));
          const mid: readonly [number, number] = [(a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09];
          return (
            <g key={k}>
              <Link id={`acid-link-${k + 1}`} from={a} to={b} state={state} />
              {live ? <Traveller path={linkPath(a, b)} colour={st === "done" ? "#4f9a58" : "#d0683a"} /> : null}
              {step >= 1 ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={word[st]} bn={word[st]} tone={st === "done" ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        <IsoCube x={ANA.x} y={ANA.y} w={ANA.w} tone="blue" icon="user" active={step === 2 || step === 5} lines={[<SvgT key="n" en="Ana" bn="Ana" />, <SvgT key="v" en={`${scene.ana}`} bn={`${scene.ana}`} />]} />
        <IsoCube x={BEN.x} y={BEN.y} w={BEN.w} tone="violet" icon="user" active={step === 5} dim={statuses[1] === "failed"} lines={[<SvgT key="n" en="Ben" bn="Ben" />, <SvgT key="v" en={`${scene.ben}`} bn={`${scene.ben}`} />]} />
        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone={crashed ? "yellow" : "green"} icon="server" active={step >= 1 && step <= 2} dim={step === 0} lines={[<SvgT key="n" en="Server" bn="সার্ভার" />]} />

        {step >= 1 ? <Pill className="dts-hop" x={ANA.x} y={ANA.y - ANA.w * 1.155 - 20} en={updateEn[0]} bn={updateBn[0]} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={BEN.x} y={BEN.y - BEN.w * 1.155 - 20} en={updateEn[1]} bn={updateBn[1]} /> : null}
        {crashed ? (
          <g>
            <Glyph name="change" x={SERVER.x - 82} y={SERVER.y + SERVER.w * 1.155 + 38} size={20} colour="#d0683a" />
            <Pill className="dts-hop" x={SERVER.x + 10} y={SERVER.y + SERVER.w * 1.155 + 38} en="server fails" bn="সার্ভার ব্যর্থ" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={tx}
          aria-label={buttonLabel}
          onClick={() => {
            const next: Mode = toMode(tx ? "plain" : "transaction");
            setMode(next);
            onLive(next);
          }}
        >
          <T en="Transaction" bn="ট্রানজেকশন" />: <strong>{tx ? <T en="on" bn="চালু" /> : <T en="off" bn="বন্ধ" />}</strong>
        </button>
      </div>
    </div>
  );
}
