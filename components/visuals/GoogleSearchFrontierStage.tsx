"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { crawlRate, DELAY_DEFAULT, DELAY_MAX, DELAY_MIN, fmtSeconds, heapTop, HOST_NAMES, HOSTS, nextIn, PRIORITIES, QUEUE_SIZES, SELECT_WEIGHTS, singleRate, clampDelay, type Priority } from "@/lib/visuals/google-search-frontier";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const W = 46;
const FRONT = { x: 110, y: 140 };
const BACK = { x: 270, y: 290 };
const HEAP = { x: 450, y: 140 };
const CRAWL = { x: 610, y: 290 };
const SITE = { x: 715, y: 150 };
type Pt = { x: number; y: number };

const ICON: Record<"front" | "back" | "heap" | "crawl" | "site", IconName> = { front: "level", back: "steps", heap: "clock", crawl: "download", site: "globe" };

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(from: Pt, toward: Pt): readonly [number, number] {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = W + 12;
  return [Math.round(from.x + (dx / len) * r), Math.round(from.y + (dy / len) * r)];
}
function mid(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [Math.round((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.18), Math.round((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.18)];
}

const BAR_COLOUR: Record<Priority, string> = { high: "#f0c460", med: "#9dbde4", low: "#c7b5e6" };
const PRIORITY_NAME: Record<Priority, { en: string; bn: string }> = {
  high: { en: "high", bn: "উঁচু" },
  med: { en: "med", bn: "মাঝারি" },
  low: { en: "low", bn: "নিচু" },
};

function heapNote(step: number): { en: string; bn: string } | null {
  if (step < 4) return null;
  if (step >= 7) return { en: `next: ${HOST_NAMES[heapTop(step)]}`, bn: `পরে: ${HOST_NAMES[heapTop(step)]}` };
  if (step >= 5) return { en: `took ${HOST_NAMES[0]}`, bn: `${HOST_NAMES[0]} নেওয়া হলো` };
  return { en: `earliest: ${HOST_NAMES[0]}`, bn: `সবচেয়ে আগে: ${HOST_NAMES[0]}` };
}

/** The frontier: front queues by priority, back queues by host, a heap of times, a crawler and a site, with a delay slider. */
export function GoogleSearchFrontierStage({ step, reduced, onLive }: StageProps) {
  const [delay, setDelay] = useState(DELAY_DEFAULT);
  const label = useBn("The URL frontier: front queues, back queues per host, a heap of times, the crawler and a site", "URL frontier: front queue, হোস্ট প্রতি back queue, সময়ের heap, ক্রলার আর একটা সাইট");
  const group = useBn("Politeness delay", "ভদ্রতার বিলম্ব (delay)");
  const sliderLabel = useBn("Delay per host in seconds", "হোস্ট প্রতি বিলম্ব, সেকেন্ডে");

  const rate = crawlRate(step, delay);
  const single = singleRate(delay);
  const waits = nextIn(step, delay);
  const top = heapTop(step);
  const note = heapNote(step);

  const aF = anchor(FRONT, BACK);
  const aB1 = anchor(BACK, FRONT);
  const aB2 = anchor(BACK, HEAP);
  const aH1 = anchor(HEAP, BACK);
  const aH2 = anchor(HEAP, CRAWL);
  const aC1 = anchor(CRAWL, HEAP);
  const aC2 = anchor(CRAWL, SITE);
  const aS = anchor(SITE, CRAWL);
  const l1 = { from: aF, to: aB1 };
  const l2 = { from: aB2, to: aH1 };
  const l3 = { from: aH2, to: aC1 };
  const l4 = { from: aC2, to: aS };
  const m1 = mid(l1.from, l1.to);
  const m4 = mid(l4.from, l4.to);

  const barMax = 3;
  const barW = (r: number) => Math.max(4, Math.round((r / barMax) * 120));
  const hostsOn = step >= 3;
  const dotLink1 = !reduced && step === 2;
  const dotLink2 = !reduced && step === 4;
  const dotLink3 = !reduced && (step === 5 || step === 7);
  const dotLink4 = !reduced && (step === 5 || step === 6);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={FRONT.x} y={FRONT.y + W * 0.75} w={W * 1.55} active={step <= 2} />
        <Tile x={BACK.x} y={BACK.y + W * 0.75} w={W * 1.55} active={step === 3} />
        <Tile x={HEAP.x} y={HEAP.y + W * 0.75} w={W * 1.55} active={step === 4} />
        <Tile x={CRAWL.x} y={CRAWL.y + W * 0.75} w={W * 1.55} active={step >= 5} />
        <Tile x={SITE.x} y={SITE.y + W * 0.75} w={W * 1.55} active={step === 5 || step === 6} />

        <Link id="gsf-link-select" from={l1.from} to={l1.to} state={step >= 2 ? "request" : "idle"} />
        <Link id="gsf-link-heap" from={l2.from} to={l2.to} state={step >= 4 ? "request" : "idle"} />
        <Link id="gsf-link-crawl" from={l3.from} to={l3.to} state={step >= 5 ? "request" : "idle"} />
        <Link id="gsf-link-site" from={l4.from} to={l4.to} state={step === 6 ? "response" : step === 5 ? "request" : "idle"} />
        {dotLink1 ? <Traveller path={linkPath(l1.from, l1.to)} /> : null}
        {dotLink2 ? <Traveller path={linkPath(l2.from, l2.to)} /> : null}
        {dotLink3 ? <Traveller path={linkPath(l3.from, l3.to)} /> : null}
        {dotLink4 ? <Traveller path={linkPath(l4.from, l4.to)} reverse={step === 6} colour={step === 6 ? "#d0683a" : "#4f9a58"} /> : null}

        <IsoCube x={FRONT.x} y={FRONT.y} w={W} tone="blue" icon={ICON.front} active={step <= 2} lines={[<SvgT key="a" en="Front" bn="ফ্রন্ট" />, <SvgT key="b" en="queues" bn="কিউ" />]} />
        <IsoCube x={BACK.x} y={BACK.y} w={W} tone="yellow" icon={ICON.back} active={step === 3} dim={step < 2} lines={[<SvgT key="a" en="Back" bn="ব্যাক" />, <SvgT key="b" en="queues" bn="কিউ" />]} />
        <IsoCube x={HEAP.x} y={HEAP.y} w={W} tone="violet" icon={ICON.heap} active={step === 4} dim={step < 4} lines={[<SvgT key="a" en="Heap" bn="হিপ" />, <SvgT key="b" en="of times" bn="সময়ের" />]} />
        <IsoCube x={CRAWL.x} y={CRAWL.y} w={W} tone="green" icon={ICON.crawl} active={step >= 5 && step !== 6} dim={step < 5} lines={[<SvgT key="a" en="Crawler" bn="ক্রলার" />]} />
        <IsoCube x={SITE.x} y={SITE.y} w={W} tone="blue" icon={ICON.site} active={step === 5 || step === 6} dim={step < 5} lines={[<SvgT key="a" en="Site" bn="সাইট" />, <SvgT key="b" en={HOST_NAMES[0]} bn={HOST_NAMES[0]} />]} />

        {/* Front queues: one bar per priority, as long as the queue. */}
        {step >= 1
          ? PRIORITIES.map((p, i) => {
              const y = 255 + i * 28;
              const w = QUEUE_SIZES[p] * 26;
              const picked = step === 2 && p === "high";
              return (
                <g key={p}>
                  <rect x={36} y={y - 10} width={w} height={20} rx={6} fill={BAR_COLOUR[p]} stroke={picked ? "#d0683a" : "#46413b"} strokeWidth={picked ? 3 : 1.8} />
                  <text x={44} y={y + 4.5} fontSize="12" fontWeight="700" fill="#1d1b18">
                    <SvgT en={PRIORITY_NAME[p].en} bn={PRIORITY_NAME[p].bn} />
                  </text>
                  {step === 2 ? (
                    <text x={36 + w + 8} y={y + 4.5} fontSize="12" fontWeight="800" fill={picked ? "#d0683a" : "#34302b"}>
                      <SvgT en={`${SELECT_WEIGHTS[p]}/10`} bn={`${SELECT_WEIGHTS[p]}/10`} />
                    </text>
                  ) : null}
                </g>
              );
            })
          : null}
        {step === 0 ? <Pill className="dts-hop" x={FRONT.x} y={FRONT.y - W * 1.155 - 18} en="seed URLs" bn="সিড URL" tone="green" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={FRONT.x} y={FRONT.y - W * 1.155 - 18} en="priority" bn="অগ্রাধিকার" /> : null}
        {step === 2 ? <Pill className="dts-hop" x={m1[0]} y={m1[1] - 6} en="picks" bn="বাছাই" tone="green" /> : null}

        {/* Back queues: one lane per host, with the time until its next visit. */}
        {hostsOn
          ? HOST_NAMES.map((host, i) => {
              const y = 388 + i * 32;
              const isTop = step >= 4 && i === top;
              const slowed = step >= 7 && i === 0;
              const v = waits[i] ?? 0;
              return (
                <g key={host}>
                  <rect x={BACK.x - 72} y={y - 13} width={144} height={26} rx={8} fill={isTop ? "#cfe3b2" : "#fffaf2"} stroke={slowed ? "#d0683a" : isTop ? "#4f9a58" : "#46413b"} strokeWidth={slowed || isTop ? 2.6 : 1.8} />
                  <text x={BACK.x - 62} y={y + 4.5} fontSize="12" fontWeight="700" fill="#1d1b18">
                    <SvgT en={host} bn={host} />
                  </text>
                  {step >= 4 ? (
                    <text x={BACK.x + 62} y={y + 4.5} fontSize="12" fontWeight="800" textAnchor="end" fill={slowed ? "#d0683a" : "#1d1b18"}>
                      {v === 0 ? <SvgT en="now" bn="এখন" /> : <SvgT en={fmtSeconds(v)} bn={fmtSeconds(v)} />}
                    </text>
                  ) : null}
                </g>
              );
            })
          : null}

        {note ? <Pill className="dts-hop" x={HEAP.x} y={HEAP.y - W * 1.155 - 18} en={note.en} bn={note.bn} tone={step === 4 ? "green" : "paper"} /> : null}

        {step >= 5 ? <Pill className="dts-hop" x={SITE.x} y={SITE.y - W * 1.155 - 18} en={step >= 6 ? `${HOST_NAMES[0]} · 429` : HOST_NAMES[0]} bn={step >= 6 ? `${HOST_NAMES[0]} · 429` : HOST_NAMES[0]} tone={step >= 6 ? "paper" : "green"} /> : null}
        {step === 5 ? <Pill className="dts-hop" x={m4[0]} y={m4[1]} en="page" bn="পেজ" tone="green" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={m4[0]} y={m4[1]} en="429" bn="429 কোড" /> : null}

        {/* Crawl rate: all hosts together, against one host alone. */}
        {step >= 4 ? (
          <g>
            <Pill className="dts-hop" x={CRAWL.x} y={388} en={`${HOSTS} hosts: ${rate} /s`} bn={`${HOSTS} হোস্ট: ${rate} /s`} tone="green" />
            <rect x={CRAWL.x - 60} y={402} width={barW(rate)} height={8} rx={4} fill="#4f9a58" stroke="#46413b" strokeWidth={1.2} />
            <Pill className="dts-hop" x={CRAWL.x} y={430} en={`1 host: ${single} /s`} bn={`1 হোস্ট: ${single} /s`} />
            <rect x={CRAWL.x - 60} y={444} width={barW(single)} height={8} rx={4} fill="#f0c460" stroke="#46413b" strokeWidth={1.2} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="mb-0 flex items-center justify-between gap-3 text-sm" style={{ width: "100%" }}>
          <span>
            <T en="Delay per host" bn="হোস্ট প্রতি বিলম্ব" />: <strong>{fmtSeconds(delay)}</strong>
          </span>
          <span>
            <T en="Crawl rate" bn="ক্রল হার" />: <strong>{rate} /s</strong>
          </span>
        </label>
        <input
          type="range"
          min={DELAY_MIN}
          max={DELAY_MAX}
          step={1}
          value={delay}
          aria-label={sliderLabel}
          onChange={(e) => {
            const v = clampDelay(Number(e.target.value));
            setDelay(v);
            onLive(v);
          }}
          className="mt-2 w-full"
          style={{ accentColor: "#d0683a" }}
        />
      </div>
    </div>
  );
}
