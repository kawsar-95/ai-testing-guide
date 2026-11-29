"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  DEFAULT_CONSUMERS,
  DEATH_STEP,
  ELECTED_STEP,
  GROUP_STEP,
  MAX_CONSUMERS,
  MIN_CONSUMERS,
  NEXT_OFFSET,
  assign,
  brokerUp,
  clampConsumers,
  idleConsumers,
  leadersAt,
  producerTarget,
} from "@/lib/visuals/kafka-consumer-group";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const r2 = (n: number) => Math.round(n * 100) / 100;
const W = 46;
const PRODUCER = { x: 95, y: 200 };
const BROKER_X = 390;
const BROKER_Y = [100, 250, 400] as const;
const BROKER_TONE: readonly Tone[] = ["blue", "blue", "blue"];
const CONSUMER_X = 730;
const consumerY = (i: number) => 84 + i * 62;
const pillW = (en: string, bn: string) => Math.max(en.length, bn.length) * 7.4 + 24;

/** The three brokers with partitions P0-P2, the producer, and a consumer group whose size follows a slider. */
export function KafkaConsumerGroupStage({ step, reduced, onLive }: StageProps) {
  const [count, setCount] = useState(DEFAULT_CONSUMERS);
  const c = clampConsumers(count);
  const owners = assign(c);
  const leaders = leadersAt(step);
  const target = producerTarget(step);
  const showGroup = step >= GROUP_STEP;
  const producing = step <= 2;
  const idle = idleConsumers(c);

  const label = useBn("Producer, three brokers with partitions, and a consumer group", "প্রোডিউসার, পার্টিশনসহ তিনটা ব্রোকার আর একটা কনজিউমার গ্রুপ");
  const groupLabel = useBn("Consumers in the group", "গ্রুপে কনজিউমার");
  const sliderLabel = useBn("Number of consumers", "কনজিউমারের সংখ্যা");

  const consumerNames = owners.map((ps, i) => {
    const en = ps.length ? `C${i + 1} · ${ps.map((p) => `P${p}`).join(" ")}` : `C${i + 1} · idle`;
    const bn = ps.length ? en : `C${i + 1} · অলস`;
    return { en, bn, w: pillW(en, bn) };
  });

  const brokerLines = BROKER_Y.map((_, b) => {
    const led = leaders.map((l, p) => (l === b ? `P${p}` : null)).filter((x): x is string => x !== null);
    const up = brokerUp(step, b);
    if (!up) return [{ en: `Broker ${b + 1}`, bn: `ব্রোকার ${b + 1}` }, { en: "down", bn: "বন্ধ" }] as const;
    return [{ en: `Broker ${b + 1}`, bn: `ব্রোকার ${b + 1}` }, led.length ? { en: `lead: ${led.join(" ")}`, bn: `লিডার: ${led.join(" ")}` } : { en: "follower", bn: "ফলোয়ার" }] as const;
  });

  const under = (b: number): { en: string; bn: string; tone?: "green" } | null => {
    if (step === 2) {
      const others = [0, 1, 2].filter((p) => p !== b).map((p) => `P${p}`).join(" ");
      return { en: `copies ${others}`, bn: `কপি ${others}` };
    }
    if (step === DEATH_STEP && b === 1) return { en: "no heartbeat 9 s", bn: "heartbeat নেই 9 s" };
    if (step >= ELECTED_STEP && b === 1) return { en: "fenced", bn: "বাইরে (fenced)" };
    if (step >= ELECTED_STEP && b === 0) return { en: "new leader P1", bn: "নতুন লিডার P1", tone: "green" };
    return null;
  };

  const producerLinks = BROKER_Y.map((by, p) => {
    const from: readonly [number, number] = [PRODUCER.x + W + 6, PRODUCER.y];
    const to: readonly [number, number] = [BROKER_X - W - 8, by];
    return { p, from, to, path: linkPath(from, to) };
  });

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={PRODUCER.x} y={PRODUCER.y + 35} w={72} active={producing} />
        {BROKER_Y.map((by, b) => (
          <Tile key={b} x={BROKER_X} y={by + 35} w={72} active={step < GROUP_STEP ? b === target : leaders.some((l) => l === b)} />
        ))}

        {producerLinks.map((l) => {
          const live = producing && l.p === target;
          return (
            <g key={l.p}>
              <Link id={`kcg-in-${l.p}`} from={l.from} to={l.to} state={live ? "request" : "idle"} />
              {live && !reduced ? <Traveller path={l.path} colour="#d0683a" /> : null}
            </g>
          );
        })}

        {showGroup
          ? [0, 1, 2].map((p) => {
              const leader = leaders[p];
              const by = leader === null || leader === undefined ? BROKER_Y[p]! : BROKER_Y[leader]!;
              const ci = p % c;
              const cy = consumerY(ci);
              const from: readonly [number, number] = [BROKER_X + W + 6, by];
              const to: readonly [number, number] = [r2(CONSUMER_X - consumerNames[ci]!.w / 2 - 8), cy];
              const down = leader === null || leader === undefined;
              return (
                <g key={p}>
                  <Link id={`kcg-out-${p}`} from={from} to={to} state={down ? "skipped" : "response"} />
                  {!down && !reduced ? <Traveller path={linkPath(from, to)} colour="#4f9a58" /> : null}
                </g>
              );
            })
          : null}

        <IsoCube x={PRODUCER.x} y={PRODUCER.y} w={W} tone="yellow" icon="download" active={producing} lines={[<SvgT key="p" en="Producer" bn="প্রোডিউসার" />]} />
        {step === 0 ? <Pill className="dts-hop" x={PRODUCER.x} y={PRODUCER.y - 72} en="append at end" bn="শেষে যোগ" /> : null}
        {step >= 1 && step <= 2 ? <Pill className="dts-hop" x={PRODUCER.x} y={PRODUCER.y - 72} en={`goes to P${target}`} bn={`যায় P${target}-এ`} /> : null}

        {producing ? (
          <g>
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const isNew = i === NEXT_OFFSET;
              return (
                <g key={i}>
                  <rect x={35 + i * 20} y={296} width={20} height={24} fill={isNew ? "#f1b58f" : "#fffaf2"} stroke="#46413b" strokeWidth={isNew ? 2.4 : 1.4} />
                  <text x={45 + i * 20} y={312} textAnchor="middle" fontSize="11" fontWeight={isNew ? 800 : 500} fill="#1d1b18">
                    {i}
                  </text>
                </g>
              );
            })}
            <Pill x={95} y={348} en={`P${target} log · next ${NEXT_OFFSET}`} bn={`P${target} log · পরের ${NEXT_OFFSET}`} />
          </g>
        ) : null}

        {BROKER_Y.map((by, b) => {
          const note = under(b);
          const up = brokerUp(step, b);
          return (
            <g key={b}>
              <IsoCube x={BROKER_X} y={by} w={W} tone={BROKER_TONE[b]!} icon="server" active={up && leaders.some((l) => l === b)} dim={!up} lines={brokerLines[b]!.map((t) => <SvgT key={t.en} en={t.en} bn={t.bn} />)} />
              {note ? <Pill className="dts-hop" x={BROKER_X} y={by + 69} en={note.en} bn={note.bn} tone={note.tone} /> : null}
            </g>
          );
        })}

        {showGroup ? (
          <g>
            <Pill x={CONSUMER_X} y={34} en="consumer group" bn="কনজিউমার গ্রুপ" />
            {consumerNames.map((n, i) => {
              const isIdle = owners[i]!.length === 0;
              return (
                <g key={i}>
                  <Tile x={CONSUMER_X} y={consumerY(i) + 10} w={60} active={!isIdle} />
                  <g opacity={isIdle ? 0.6 : 1}>
                    <Pill x={CONSUMER_X} y={consumerY(i)} en={n.en} bn={n.bn} tone={isIdle ? "paper" : "green"} />
                  </g>
                </g>
              );
            })}
            {step >= 5 && idle > 0 ? <Pill className="dts-hop" x={690} y={470} en="limit: 3 partitions" bn="সীমা: 3 partition" /> : null}
          </g>
        ) : (
          <g opacity={0.45}>
            <Tile x={CONSUMER_X} y={262} w={60} />
            <Pill x={CONSUMER_X} y={250} en="consumer group" bn="কনজিউমার গ্রুপ" />
          </g>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        <label>
          <T en="Consumers" bn="কনজিউমার" /> · {c}{" "}
          <input
            type="range"
            min={MIN_CONSUMERS}
            max={MAX_CONSUMERS}
            step={1}
            value={c}
            aria-label={sliderLabel}
            aria-valuetext={`${c}`}
            onChange={(e) => {
              const v = clampConsumers(Number(e.target.value));
              setCount(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
