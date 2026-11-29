"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_LIKERS, MAX_LIKERS, clampLikers, handleAt, likeRecords, likesCounted, likesOnScreen, stageOn } from "@/lib/visuals/bluesky-post-to-screen";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const LAPTOP = { x: 105, y: 150 };
const PDS_A = { x: 310, y: 150, w: 52 };
const RELAY = { x: 480, y: 285, w: 52 };
const APP = { x: 700, y: 140, w: 56 };
const PDS_B = { x: 310, y: 390, w: 52 };
const FEED = { x: 700, y: 400, w: 190, h: 100 };
const BEND = 0.12;
const GRID = { x: 50, y: 340, cell: 22, gap: 6, cols: 5 };

/** A point on the edge of a round-ish shape, on the line toward another point. */
function anchor(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

/** The middle of the curved link (where the link-time pill goes). */
function middle(a: Pt, b: Pt): Pt {
  const k = BEND / 2;
  return [Math.round(((a[0] + b[0]) / 2 - (b[1] - a[1]) * k) * 100) / 100, Math.round(((a[1] + b[1]) / 2 + (b[0] - a[0]) * k) * 100) / 100];
}

const C_LAPTOP: Pt = [LAPTOP.x, LAPTOP.y];
const C_A: Pt = [PDS_A.x, PDS_A.y];
const C_R: Pt = [RELAY.x, RELAY.y];
const C_APP: Pt = [APP.x, APP.y];
const C_B: Pt = [PDS_B.x, PDS_B.y];

const L1: readonly [Pt, Pt] = [[LAPTOP.x + 78, LAPTOP.y + 4], anchor(C_A, PDS_A.w + 10, C_LAPTOP)];
const L2: readonly [Pt, Pt] = [anchor(C_A, PDS_A.w + 10, C_R), anchor(C_R, RELAY.w + 10, C_A)];
const L3: readonly [Pt, Pt] = [anchor(C_B, PDS_B.w + 10, C_R), anchor(C_R, RELAY.w + 10, C_B)];
const L4: readonly [Pt, Pt] = [anchor(C_R, RELAY.w + 10, C_APP), anchor(C_APP, APP.w + 10, C_R)];
const L5: readonly [Pt, Pt] = [[APP.x, APP.y + APP.w * 1.155 + 12], [FEED.x, FEED.y - FEED.h / 2 - 16]];

/** The feed card: a post, a handle and the like count. */
function FeedCard({ on, step, likers }: { on: boolean; step: number; likers: number }) {
  const x = FEED.x - FEED.w / 2;
  const y = FEED.y - FEED.h / 2;
  const handle = handleAt(step);
  const shown = likesOnScreen(step, likers);
  const newHandle = stageOn("newHandle", step);
  return (
    <g opacity={on ? 1 : 0.4}>
      <rect x={x + 3} y={y + 4} width={FEED.w} height={FEED.h} rx={12} fill="#1d1b18" opacity={0.18} />
      <rect x={x} y={y} width={FEED.w} height={FEED.h} rx={12} fill="#fffaf2" stroke="#46413b" strokeWidth={on ? 2.6 : 2} strokeDasharray={on ? undefined : "5 6"} />
      <circle cx={x + 24} cy={y + 30} r={13} fill="#eaf4d8" stroke="#46413b" strokeWidth={1.6} />
      <Glyph name="user" x={x + 24} y={y + 30} size={16} />
      <text x={x + 46} y={y + 35} fontSize={12} fontWeight={800} fill={newHandle ? "#4f9a58" : "#1d1b18"}>
        {`@${handle}`}
      </text>
      <text x={x + 16} y={y + 62} fontSize={12} fill="#34302b">
        <SvgT en="your post" bn="আপনার পোস্ট" />
      </text>
      {on ? (
        <text x={x + 16} y={y + 86} fontSize={13} fontWeight={800} fill="#d0683a">
          <SvgT en={`♥ ${shown} likes`} bn={`♥ ${shown}টি লাইক`} />
        </text>
      ) : null}
      {newHandle ? (
        <text x={x + FEED.w - 14} y={y + 86} fontSize={12} fontWeight={700} textAnchor="end" fill="#4f9a58">
          <SvgT en="same DID" bn="একই DID" />
        </text>
      ) : null}
    </g>
  );
}

/** From your post to a stranger's feed: repo, Relay, AppView, with a slider for the number of likers. */
export function BlueskyPostToScreenStage({ step, reduced, onLive }: StageProps) {
  const [likers, setLikers] = useState(DEFAULT_LIKERS);
  const records = likeRecords(step, likers);
  const counted = likesCounted(step, likers);
  const handle = handleAt(step);
  const newHandle = stageOn("newHandle", step);
  const relayOn = stageOn("relay", step);
  const streamOn = stageOn("stream", step);
  const appOn = stageOn("stream", step);
  const likesOn = stageOn("likes", step);
  const countOn = stageOn("count", step);
  const feedOn = stageOn("feed", step);

  const label = useBn(`Bluesky: from your post to the feed, ${likers} likers`, `Bluesky: আপনার পোস্ট থেকে ফিড পর্যন্ত, ${likers} জন লাইকার`);
  const group = useBn("Likers", "লাইকার");
  const sliderLabel = useBn(`Number of likers: ${likers}`, `লাইকারের সংখ্যা: ${likers}`);

  const activeA = step === 0 || step === 7;
  const activeRelay = step === 1 || step === 2;
  const activeApp = step === 3 || step === 5 || step === 6;
  const activeB = step === 4;

  const p1 = linkPath(L1[0], L1[1], BEND);
  const p2 = linkPath(L2[0], L2[1], BEND);
  const p3 = linkPath(L3[0], L3[1], BEND);
  const p4 = linkPath(L4[0], L4[1], BEND);
  const p5 = linkPath(L5[0], L5[1], 0);
  const m1 = middle(L1[0], L1[1]);
  const m2 = middle(L2[0], L2[1]);
  const m3 = middle(L3[0], L3[1]);
  const m4 = middle(L4[0], L4[1]);
  const m5: Pt = [L5[0][0], (L5[0][1] + L5[1][1]) / 2];

  const showDots = !reduced;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={activeA} />
        <Tile x={PDS_A.x} y={PDS_A.y + PDS_A.w * 0.75} w={PDS_A.w * 1.55} active={activeA} />
        <Tile x={RELAY.x} y={RELAY.y + RELAY.w * 0.75} w={RELAY.w * 1.55} active={activeRelay} />
        <Tile x={APP.x} y={APP.y + APP.w * 0.75} w={APP.w * 1.55} active={activeApp} />
        <Tile x={PDS_B.x} y={PDS_B.y + PDS_B.w * 0.75} w={PDS_B.w * 1.55} active={activeB} />
        <Tile x={FEED.x} y={FEED.y + 40} w={92} active={feedOn} />

        <Link id="bsky-link-post" from={L1[0]} to={L1[1]} state="request" bend={BEND} />
        <Link id="bsky-link-pds" from={L2[0]} to={L2[1]} state={relayOn ? "request" : "idle"} bend={BEND} />
        <Link id="bsky-link-likers" from={L3[0]} to={L3[1]} state={relayOn ? "request" : "idle"} bend={BEND} />
        <Link id="bsky-link-stream" from={L4[0]} to={L4[1]} state={streamOn ? "request" : "idle"} bend={BEND} />
        <Link id="bsky-link-feed" from={L5[0]} to={L5[1]} state={feedOn ? "response" : "idle"} bend={0} />
        {showDots && step === 0 ? <Traveller path={p1} colour="#d0683a" /> : null}
        {showDots && step === 1 ? <Traveller path={p2} colour="#d0683a" /> : null}
        {showDots && (step === 1 || (countOn && step === 5 && records > 0)) ? <Traveller path={p3} colour={step === 1 ? "#d0683a" : "#4f9a58"} /> : null}
        {showDots && (step === 2 || step === 5) ? <Traveller path={p4} colour={step === 5 ? "#4f9a58" : "#d0683a"} /> : null}
        {showDots && step === 6 ? <Traveller path={p5} colour="#4f9a58" /> : null}

        <Pill className="dts-hop" x={m1[0]} y={m1[1] - 32} en="post" bn="পোস্ট" />
        {relayOn ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en="websocket" bn="websocket" /> : null}
        {countOn ? <Pill className="dts-hop" x={m3[0]} y={m3[1]} en="likes" bn="লাইক" /> : null}
        {streamOn ? <Pill className="dts-hop" x={m4[0]} y={m4[1]} en="stream" bn="স্ট্রিম" /> : null}
        {feedOn ? <Pill className="dts-hop" x={m5[0]} y={m5[1]} en="post + count" bn="পোস্ট + সংখ্যা" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={activeA} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you" bn="আপনি" tone="green" />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 108} en={`@${handle}`} bn={`@${handle}`} tone={newHandle ? "green" : "paper"} />

        <IsoCube x={PDS_A.x} y={PDS_A.y} w={PDS_A.w} tone="blue" icon="server" active={activeA} lines={[<SvgT key="a" en="PDS" bn="PDS" />, <SvgT key="b" en="your repo" bn="আপনার রিপো" />]} />
        <Pill className="dts-hop" x={PDS_A.x} y={PDS_A.y - PDS_A.w * 1.155 - 18} en={newHandle ? "same DID, posts kept" : "repo · 1 post"} bn={newHandle ? "একই DID, পোস্ট আছে" : "রিপো · 1 পোস্ট"} tone={newHandle ? "green" : "paper"} />

        <IsoCube x={RELAY.x} y={RELAY.y} w={RELAY.w} tone="violet" icon="globe" dim={!relayOn} active={activeRelay} lines={[<SvgT key="a" en="Relay" bn="Relay" />, <SvgT key="b" en="crawler" bn="ক্রলার" />]} />
        {relayOn ? <Pill className="dts-hop" x={RELAY.x + 20} y={RELAY.y + RELAY.w * 1.155 + 30} en={streamOn ? "one stream · no index" : "joins many PDS"} bn={streamOn ? "একটাই স্ট্রিম · ইনডেক্স নয়" : "অনেক PDS জোড়ে"} /> : null}

        <IsoCube x={APP.x} y={APP.y} w={APP.w} tone="yellow" icon="db" dim={!appOn} active={activeApp} lines={[<SvgT key="a" en="AppView" bn="AppView" />, <SvgT key="b" en="index" bn="ইনডেক্স" />]} />
        {stageOn("appview", step) ? (
          <Pill className="dts-hop" x={APP.x} y={APP.y - APP.w * 1.155 - 18} en={countOn ? `likes counted · ${counted}` : "derived data"} bn={countOn ? `গোনা লাইক · ${counted}` : "derived data"} tone={countOn ? "green" : "paper"} />
        ) : null}

        <IsoCube x={PDS_B.x} y={PDS_B.y} w={PDS_B.w} tone="blue" icon="server" dim={!relayOn} active={activeB} lines={[<SvgT key="a" en="PDS" bn="PDS" />, <SvgT key="b" en="likers" bn="লাইকার" />]} />
        {likesOn ? <Pill className="dts-hop" x={PDS_B.x} y={PDS_B.y + PDS_B.w * 1.155 + 22} en="like saved here" bn="লাইক এখানে সেভ" /> : null}

        {/* One small box for each liker: each is a like record in that liker's own repository. */}
        {likesOn ? (
          <g>
            <Pill className="dts-hop" x={GRID.x + 67} y={GRID.y - 18} en="like records" bn="লাইক রেকর্ড" />
            {Array.from({ length: MAX_LIKERS }, (_, i) => {
              const cx = GRID.x + (i % GRID.cols) * (GRID.cell + GRID.gap);
              const cy = GRID.y + Math.floor(i / GRID.cols) * (GRID.cell + GRID.gap);
              const filled = i < records;
              return (
                <g key={i}>
                  <rect x={cx} y={cy} width={GRID.cell} height={GRID.cell} rx={5} fill={filled ? "#d0683a" : "none"} stroke={filled ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={filled ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
                  {filled ? (
                    <text x={cx + GRID.cell / 2} y={cy + 16} textAnchor="middle" fontSize={13} fontWeight={800} fill="#fffaf2">
                      ♥
                    </text>
                  ) : null}
                </g>
              );
            })}
            <Pill className="dts-hop" x={GRID.x + 67} y={GRID.y + 4 * (GRID.cell + GRID.gap) + 14} en="1 per repo" bn="প্রতি রিপোতে 1টি" />
          </g>
        ) : null}

        <FeedCard on={feedOn} step={step} likers={likers} />
        <Pill x={FEED.x} y={FEED.y - FEED.h / 2} en="feed" bn="ফিড" tone={feedOn ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Likers" bn="লাইকার" />: {likers}
          </span>
          <input
            type="range"
            min={0}
            max={MAX_LIKERS}
            step={1}
            value={likers}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampLikers(Number(e.target.value));
              setLikers(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
