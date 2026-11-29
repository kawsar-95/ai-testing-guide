"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  HERD_CLIENTS,
  MEMBERS_DEFAULT,
  MEMBERS_MAX,
  MEMBERS_MIN,
  WINDOW_JITTER_S,
  WINDOW_NO_JITTER_S,
  barFraction,
  clampMembers,
  dotsShown,
  phaseAt,
  pushes,
  reconnectRate,
} from "@/lib/visuals/slack-fanout-herd";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type LinkState = "idle" | "request" | "response" | "skipped";

const SENDER = { x: 90, y: 215 };
const CHAT = { x: 290, y: 215, w: 46 };
const DB = { x: 290, y: 390, w: 40 };
const CHANNEL = { x: 470, y: 215, w: 46 };
const GATEWAY = { x: 650, y: 215, w: 48 };
const DOT_Y = 430;
const DOT_CENTRE = 625;
const DOT_GAP = 48;
const BAR_X = 270;
const BAR_MAX = 440;

/** Two links of the chain, from the right edge of one cube to the left edge of the next. */
function hLink(a: { x: number; y: number; w: number }, b: { x: number; y: number; w: number }) {
  return { from: [a.x + a.w + 10, a.y] as const, to: [b.x - b.w - 10, b.y] as const };
}

function dotX(i: number, count: number): number {
  return Math.round((DOT_CENTRE + (i - (count - 1) / 2) * DOT_GAP) * 100) / 100;
}

/** One message from the sender to many sockets, then an outage and the herd that follows. */
export function SlackFanoutHerdStage({ step, reduced, onLive }: StageProps) {
  const [members, setMembers] = useState(MEMBERS_DEFAULT);
  const [jitter, setJitter] = useState(false);
  const phase = phaseAt(step);
  const s = Math.max(0, Math.min(step, 6));
  const readers = pushes(members);
  const count = dotsShown(members);
  const rateNo = reconnectRate(false);
  const rateJit = reconnectRate(true);

  const label = useBn(
    `A message goes from the sender over HTTP to the chat service, the database, the channel server and the gateways, then to ${readers} readers`,
    `প্রেরক থেকে HTTP দিয়ে chat service, ডেটাবেস, channel server ও gateway হয়ে ${readers} জন পাঠকের কাছে একটা মেসেজ যায়`,
  );
  const group = useBn("Channel size and reconnect delay", "চ্যানেলের আকার ও পুনঃসংযোগের দেরি");
  const sliderLabel = useBn("Members in the channel", "চ্যানেলের সদস্য");
  const jitterLabel = useBn("Jitter on reconnect", "পুনঃসংযোগে জিটার");

  const l1 = hLink({ ...SENDER, w: 80 }, CHAT);
  const l3 = hLink(CHAT, CHANNEL);
  const l4 = hLink(CHANNEL, GATEWAY);
  const l2from = [CHAT.x, CHAT.y + CHAT.w * 1.155 + 10] as const;
  const l2to = [DB.x, DB.y - DB.w * 1.155 - 10] as const;
  const fanFrom = [GATEWAY.x, GATEWAY.y + GATEWAY.w * 1.155 + 8] as const;

  const s1: LinkState = s === 0 ? "request" : s <= 4 ? "response" : "idle";
  const s2: LinkState = s === 1 ? "request" : s === 4 ? "skipped" : s >= 2 && s <= 3 ? "response" : "idle";
  const s3: LinkState = s === 2 ? "request" : s === 3 || s === 4 ? "response" : "idle";
  const fan: LinkState = s === 3 || s === 4 ? "request" : s === 5 ? "skipped" : s === 6 ? "response" : "idle";
  const showDot = (state: LinkState) => !reduced && (state === "request" || (state === "response" && s === 6));

  const dotsLive = s >= 3 && s <= 4;
  const gwDown = s === 5;
  const readersPill =
    s <= 2
      ? { en: `members · ${members}`, bn: `সদস্য · ${members}` }
      : s <= 4
        ? { en: `pushes · ${readers}`, bn: `পুশ · ${readers}` }
        : s === 5
          ? { en: `${HERD_CLIENTS} clients offline`, bn: `${HERD_CLIENTS} ক্লায়েন্ট অফলাইন` }
          : { en: `${HERD_CLIENTS} clients back`, bn: `${HERD_CLIENTS} ক্লায়েন্ট ফেরে` };
  const fanPill =
    s === 3
      ? { en: "WebSocket", bn: "WebSocket" }
      : s === 4
        ? { en: "typing signal", bn: "টাইপিং সিগন্যাল" }
        : s === 5
          ? { en: "dropped", bn: "ছিঁড়েছে" }
          : s === 6
            ? { en: "reconnect", bn: "আবার যুক্ত" }
            : null;
  const gwPill = s === 5 ? { en: "outage", bn: "আউটেজ" } : s === 6 ? { en: "back up", bn: "আবার চালু" } : null;
  const dbPill = s === 4 ? { en: "typing · 0 writes", bn: "টাইপিং · 0 লেখা" } : s >= 1 ? { en: "saved · 1", bn: "সেভ · 1" } : null;

  const bars = [
    { jit: false, rate: rateNo, en: `no jitter · ${WINDOW_NO_JITTER_S} s`, bn: `জিটার ছাড়া · ${WINDOW_NO_JITTER_S} s`, colour: "#d0683a" },
    { jit: true, rate: rateJit, en: `jitter · ${WINDOW_JITTER_S} s`, bn: `জিটারসহ · ${WINDOW_JITTER_S} s`, colour: "#4f9a58" },
  ];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={SENDER.x} y={SENDER.y + 28} w={104} active={s === 0} />
        <Tile x={CHAT.x} y={CHAT.y + CHAT.w * 0.75} w={CHAT.w * 1.55} active={s === 0 || s === 1} />
        <Tile x={DB.x} y={DB.y + DB.w * 0.75} w={DB.w * 1.55} active={s === 1} />
        <Tile x={CHANNEL.x} y={CHANNEL.y + CHANNEL.w * 0.75} w={CHANNEL.w * 1.55} active={s === 2} />
        <Tile x={GATEWAY.x} y={GATEWAY.y + GATEWAY.w * 0.75} w={GATEWAY.w * 1.55} active={s === 2 || dotsLive || s === 6} />

        {/* The chain of links. */}
        <Link id="sfh-link-http" from={l1.from} to={l1.to} state={s1} bend={0} />
        <Link id="sfh-link-save" from={l2from} to={l2to} state={s2} bend={0} />
        <Link id="sfh-link-channel" from={l3.from} to={l3.to} state={s3} bend={0} />
        <Link id="sfh-link-gateway" from={l4.from} to={l4.to} state={s3} bend={0} />
        {showDot(s1) ? <Traveller path={linkPath(l1.from, l1.to, 0)} colour="#d0683a" /> : null}
        {showDot(s2) ? <Traveller path={linkPath(l2from, l2to, 0)} colour="#d0683a" /> : null}
        {showDot(s3) ? <Traveller path={linkPath(l3.from, l3.to, 0)} colour="#d0683a" /> : null}
        {showDot(s3) ? <Traveller path={linkPath(l4.from, l4.to, 0)} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={Math.round((l1.from[0] + l1.to[0]) / 2)} y={SENDER.y - 34} en="HTTP" bn="HTTP" />
        {s >= 1 ? <Pill className="dts-hop" x={DB.x + 62} y={Math.round((l2from[1] + l2to[1]) / 2)} en="save first" bn="আগে সেভ" /> : null}
        {s >= 2 ? <Pill className="dts-hop" x={Math.round((l4.from[0] + l4.to[0]) / 2)} y={CHANNEL.y - 34} en="forward" bn="পাঠায়" /> : null}

        {/* The fan of sockets to the readers. */}
        {Array.from({ length: count }, (_, i) => {
          const x = dotX(i, count);
          const to = [x, DOT_Y - 24] as const;
          return (
            <g key={`fan-${i}`}>
              <Link id={`sfh-fan-${i}`} from={s === 6 ? to : fanFrom} to={s === 6 ? fanFrom : to} state={fan} bend={0} />
              {showDot(fan) ? <Traveller path={linkPath(fanFrom, to, 0)} reverse={s === 6} colour={s === 6 ? "#4f9a58" : "#d0683a"} /> : null}
            </g>
          );
        })}
        {fanPill ? <Pill className="dts-hop" x={GATEWAY.x} y={350} en={fanPill.en} bn={fanPill.bn} tone={s === 6 ? "green" : "paper"} /> : null}

        <IsoLaptop x={SENDER.x} y={SENDER.y} active={s === 0} />
        <Pill x={SENDER.x} y={SENDER.y + 92} en="you · sender" bn="আপনি · প্রেরক" tone="green" />
        {s === 0 ? <Pill className="dts-hop" x={SENDER.x} y={SENDER.y - 90} en="new message" bn="নতুন মেসেজ" /> : null}
        {s === 4 ? <Pill className="dts-hop" x={SENDER.x} y={SENDER.y - 90} en="typing…" bn="টাইপ করছে…" /> : null}

        <IsoCube x={CHAT.x} y={CHAT.y} w={CHAT.w} tone="yellow" icon="server" active={s <= 1} lines={[<SvgT key="a" en="Chat" bn="চ্যাট" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
        <IsoCube x={DB.x} y={DB.y} w={DB.w} tone="green" icon="db" active={s === 1} dim={s === 0 || s === 4} lines={[<SvgT key="a" en="Database" bn="ডেটাবেস" />]} />
        {dbPill ? <Pill className="dts-hop" x={DB.x} y={DB.y + DB.w * 1.155 + 26} en={dbPill.en} bn={dbPill.bn} tone={s === 1 ? "green" : "paper"} /> : null}

        <IsoCube x={CHANNEL.x} y={CHANNEL.y} w={CHANNEL.w} tone="blue" icon="server" active={s === 2} dim={s < 2} lines={[<SvgT key="a" en="Channel" bn="চ্যানেল" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
        {s === 2 ? <Pill className="dts-hop" x={CHANNEL.x} y={CHANNEL.y - CHANNEL.w * 1.155 - 18} en="knows the gateways" bn="গেটওয়ে চেনে" /> : null}

        <IsoCube x={GATEWAY.x} y={GATEWAY.y} w={GATEWAY.w} tone="violet" icon="globe" active={s === 2 || dotsLive} dim={s < 2 || gwDown} lines={[<SvgT key="a" en="Gateway" bn="গেটওয়ে" />, <SvgT key="b" en="servers" bn="সার্ভার" />]} />
        {gwPill ? <Pill className="dts-hop" x={GATEWAY.x} y={GATEWAY.y - GATEWAY.w * 1.155 - 18} en={gwPill.en} bn={gwPill.bn} tone={s === 6 ? "green" : "paper"} /> : null}

        {/* The readers: one socket each. */}
        {Array.from({ length: count }, (_, i) => {
          const x = dotX(i, count);
          const live = s >= 3 && s !== 5;
          return (
            <g key={`dot-${i}`}>
              <Tile x={x} y={DOT_Y + 14} w={22} active={dotsLive} />
              <circle cx={x} cy={DOT_Y} r={18} fill={live ? "#cfe3b2" : "#fffaf2"} stroke={s === 5 ? "#d0683a" : "#46413b"} strokeWidth={dotsLive ? 3 : 2} strokeDasharray={s === 5 ? "4 3" : undefined} opacity={s < 3 ? 0.55 : 1} />
              <Glyph name="user" x={x} y={DOT_Y} size={20} />
              {s === 5 ? (
                <text x={x + 14} y={DOT_Y - 12} textAnchor="middle" fontSize="14" fontWeight="800" fill="#d0683a">
                  ✗
                </text>
              ) : null}
            </g>
          );
        })}
        <Pill className="dts-hop" x={DOT_CENTRE} y={478} en={readersPill.en} bn={readersPill.bn} tone={dotsLive || s === 6 ? "green" : "paper"} />

        {/* The herd: reconnects per second, without and with jitter. */}
        {phase === "herd" ? (
          <g>
            <text x={40} y={22} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="reconnects per second" bn="প্রতি সেকেন্ডে পুনঃসংযোগ" />
            </text>
            {bars.map((b, i) => {
              const y = 32 + i * 30;
              const chosen = b.jit === jitter;
              const len = Math.max(6, Math.round(barFraction(b.rate) * BAR_MAX));
              return (
                <g key={b.en} opacity={chosen ? 1 : 0.35}>
                  <text x={40} y={y + 14} fontSize="12" fontWeight={chosen ? 800 : 500} fill="#1d1b18">
                    <SvgT en={b.en} bn={b.bn} />
                  </text>
                  <rect x={BAR_X} y={y} width={len} height={20} rx={5} fill={b.colour} stroke="#46413b" strokeWidth={chosen ? 2 : 1.2} style={reduced ? undefined : { transition: "width 300ms ease" }} />
                  <text x={BAR_X + BAR_MAX + 10} y={y + 15} fontSize="12" fontWeight="800" fill="#1d1b18">
                    {`${b.rate} / s`}
                  </text>
                </g>
              );
            })}
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <T en="Members" bn="সদস্য" />
          <input
            type="range"
            min={MEMBERS_MIN}
            max={MEMBERS_MAX}
            step={1}
            value={members}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = clampMembers(Number(e.target.value));
              setMembers(next);
              onLive({ members: next, jitter });
            }}
          />
          <output>{members}</output>
        </label>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={jitter}
          aria-label={jitterLabel}
          onClick={() => {
            const next = !jitter;
            setJitter(next);
            onLive({ members, jitter: next });
          }}
        >
          <T en="Jitter" bn="জিটার (jitter)" />
        </button>
      </div>
    </div>
  );
}
