"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_SUBS, LIVE_STEP, MAX_SUBS, MIN_SUBS, NAMES, directSends, sceneFor } from "@/lib/visuals/pub-sub";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const PUB = { x: 110, y: 250, w: 52 };
const TOPIC = { x: 390, y: 250, w: 52 };
const SUB_X = 590;
const SUB_ICONS: readonly IconName[] = ["tick", "user", "steps", "db", "globe", "server"];

/** The publisher, the topic, and the subscriptions of the pub-sub visual. */
export function PubSubStage({ step, reduced, onLive }: StageProps) {
  const [subs, setSubs] = useState(DEFAULT_SUBS);
  const live = step === LIVE_STEP;
  const scene = sceneFor(step, live ? subs : DEFAULT_SUBS);

  const label = useBn(
    `Publisher, ${scene.broker ? "topic, " : ""}${scene.subs} subscribers, ${scene.copies} copies`,
    `পাবলিশার, ${scene.broker ? "টপিক, " : ""}${scene.subs}টি সাবস্ক্রাইবার, ${scene.copies}টি কপি`,
  );
  const sliderLabel = useBn("Number of subscriptions", "সাবস্ক্রিপশনের সংখ্যা");
  const groupLabel = useBn("Subscriptions", "সাবস্ক্রিপশন");

  const n = scene.subs;
  const subW = n <= 3 ? 40 : n <= 4 ? 36 : 32;
  const gap = n <= 1 ? 0 : Math.min(110, 380 / (n - 1));
  const rowY = (i: number) => 250 + (i - (n - 1) / 2) * gap;
  const reachedAll = scene.copies > 0 || scene.direct;

  const pubOut: readonly [number, number] = [PUB.x + PUB.w + 10, PUB.y];
  const topicIn: readonly [number, number] = [TOPIC.x - TOPIC.w - 10, TOPIC.y];
  const topicOut: readonly [number, number] = [TOPIC.x + TOPIC.w + 10, TOPIC.y];
  const BEND = 0.06;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={PUB.x} y={PUB.y + PUB.w * 0.75} w={PUB.w * 1.55} active={step === 0} />
        {scene.broker ? <Tile x={TOPIC.x} y={TOPIC.y + TOPIC.w * 0.75} w={TOPIC.w * 1.55} active={step === 1 || step === 2} /> : null}
        {Array.from({ length: n }, (_, i) => (
          <Tile key={i} x={SUB_X} y={rowY(i) + subW * 0.7} w={subW * 1.4} active={reachedAll && scene.down !== i && scene.lostAck !== i && !scene.direct} />
        ))}

        {/* Publisher to topic */}
        {scene.broker ? (
          <g>
            <Link id="pubsub-link-topic" from={pubOut} to={topicIn} state="request" bend={BEND} />
            {!reduced ? <Traveller path={linkPath(pubOut, topicIn, BEND)} /> : null}
          </g>
        ) : null}
        {step === 0 ? <Pill className="dts-hop" x={250} y={318} en="answer submitted" bn="উত্তর জমা হয়েছে" /> : null}

        {/* Links to the subscriptions */}
        {Array.from({ length: n }, (_, i) => {
          const isDown = scene.down === i;
          const lost = scene.lostAck === i;
          const from = scene.direct ? pubOut : topicOut;
          const to: readonly [number, number] = [SUB_X - subW - 8, rowY(i)];
          const state = scene.direct ? "request" : !reachedAll ? "idle" : isDown ? "skipped" : lost ? "request" : "response";
          const path = linkPath(from, to, BEND);
          const showDot = !reduced && reachedAll && !isDown;
          return (
            <g key={i}>
              <Link id={`pubsub-link-${i}`} from={from} to={to} state={state} bend={BEND} />
              {showDot ? <Traveller path={path} reverse={state === "response"} colour={state === "response" ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}

        {/* Objects */}
        <IsoCube x={PUB.x} y={PUB.y} w={PUB.w} tone="yellow" icon="server" active={step === 0} lines={[<SvgT key="p" en="Publisher" bn="পাবলিশার" />]} />
        <Pill className="dts-hop" x={PUB.x} y={PUB.y - PUB.w * 1.155 - 20} en={`sends ${scene.publisherSends}`} bn={`পাঠায় ${scene.publisherSends}`} tone={scene.direct ? "paper" : "green"} />

        {scene.broker ? (
          <g>
            <IsoCube x={TOPIC.x} y={TOPIC.y} w={TOPIC.w} tone="blue" icon="level" active={step === 1 || step === 2} lines={[<SvgT key="t" en="Topic" bn="টপিক" />]} />
            {scene.copies > 0 ? <Pill className="dts-hop" x={TOPIC.x} y={TOPIC.y + TOPIC.w * 1.155 + 24} en={`${scene.copies} copies`} bn={`${scene.copies}টি কপি`} tone="green" /> : null}
          </g>
        ) : (
          <Pill className="dts-hop" x={TOPIC.x} y={80} en="no broker" bn="ব্রোকার নেই" />
        )}

        {Array.from({ length: n }, (_, i) => {
          const y = rowY(i);
          const isDown = scene.down === i;
          const lost = scene.lostAck === i;
          const got = scene.deliveries[i] ?? 0;
          const acked = scene.copies > 0 && !isDown && !lost;
          const name = i < NAMES.length ? NAMES[i] : { en: `#${i + 1}`, bn: `#${i + 1}` };
          const status = isDown
            ? { en: "down", bn: "বন্ধ" }
            : lost
              ? { en: `ack lost · ×${got}`, bn: `অ্যাক হারাল · ×${got}` }
              : acked
                ? { en: "✓ ack", bn: "✓ অ্যাক" }
                : scene.direct
                  ? { en: "✓ got it", bn: "✓ পেয়েছে" }
                  : null;
          return (
            <g key={i}>
              <IsoCube x={SUB_X} y={y} w={subW} tone={lost ? "yellow" : "green"} icon={SUB_ICONS[i % SUB_ICONS.length]} active={reachedAll && !isDown} dim={isDown} lines={[]} />
              <Pill x={SUB_X + 100} y={y - 12} en={name.en} bn={name.bn} />
              {status ? <Pill className="dts-hop" x={SUB_X + 100} y={y + 17} en={status.en} bn={status.bn} tone={acked || scene.direct ? "green" : "paper"} /> : null}
            </g>
          );
        })}

        {live ? <Pill className="dts-hop" x={400} y={474} en={`with a topic ${scene.publisherSends} · direct ${directSends(scene.subs)}`} bn={`টপিকে ${scene.publisherSends} · সরাসরি ${directSends(scene.subs)}`} /> : null}
      </svg>
      {live ? (
        <div className="dts-controls" role="group" aria-label={groupLabel}>
          <label>
            <T en="Subscriptions" bn="সাবস্ক্রিপশন" />: <strong>{subs}</strong>{" "}
            <input
              type="range"
              min={MIN_SUBS}
              max={MAX_SUBS}
              step={1}
              value={subs}
              aria-label={sliderLabel}
              onChange={(e) => {
                const next = Number(e.target.value);
                setSubs(next);
                onLive(next);
              }}
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
