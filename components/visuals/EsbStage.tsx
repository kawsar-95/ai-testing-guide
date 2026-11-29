"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ADAPTER_STEP, BUS_STEP, CENTRE, MAX_APPS, MIN_APPS, DEFAULT_APPS, SOURCE_APP, busLinks, directLinks, layoutAt, newApp, newAppDirectLinks, pairs, ringPoint, targetApp } from "@/lib/visuals/esb";
import { Glyph, IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const TONES: readonly Tone[] = ["yellow", "blue", "violet"];
const APP_W = 26;
const HUB_W = 50;
const HUB: Pt = [CENTRE.x, CENTRE.y];
const round2 = (v: number) => Math.round(v * 100) / 100;

/** A point on the edge of a round area of radius r around `from`, toward `to`. */
function anchor(from: Pt, to: Pt, r: number): Pt {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [round2(from[0] + (dx / len) * r), round2(from[1] + (dy / len) * r)];
}

type Say = { en: string; bn: string };

function bottomNote(step: number, n: number): Say {
  const d = directLinks(n);
  switch (step) {
    case 0: return { en: "each app has its own format", bn: "প্রতিটি অ্যাপের নিজস্ব ফরম্যাট" };
    case 1: return { en: `${d} links for ${n} apps`, bn: `${n}টি অ্যাপে ${d}টি লিংক` };
    case 2: return { en: `new app: +${newAppDirectLinks(n)} links`, bn: `নতুন অ্যাপ: +${newAppDirectLinks(n)}টি লিংক` };
    case 3: return { en: `${busLinks(n)} links for ${n} apps`, bn: `${n}টি অ্যাপে ${busLinks(n)}টি লিংক` };
    case 4: return { en: "an adapter on each link", bn: "প্রতি লিংকে অ্যাডাপ্টার" };
    case 5: return { en: "the message reaches the target", bn: "মেসেজ টার্গেটে পৌঁছায়" };
    case 6: return { en: `direct would add ${newAppDirectLinks(n)}`, bn: `সরাসরি হলে যোগ হতো ${newAppDirectLinks(n)}টি` };
    default: return { en: `${n} apps depend on the bus`, bn: `${n}টি অ্যাপ বাসের ওপর নির্ভর` };
  }
}

function hubNote(step: number): Say | null {
  if (step === ADAPTER_STEP) return { en: "transformation", bn: "ট্রান্সফরমেশন" };
  if (step === 5) return { en: "routing + protocol conversion", bn: "রাউটিং + প্রোটোকল বদল" };
  if (step === 7) return { en: "one change hits all", bn: "একটি বদল সবাইকে ছোঁয়" };
  return null;
}

/** Apps in a ring, wired in pairs or through one bus, with a slider for the number of apps. */
export function EsbStage({ step, reduced, onLive }: StageProps) {
  const [n, setN] = useState(DEFAULT_APPS);
  const layout = layoutAt(step);
  const hasBus = step >= BUS_STEP;
  const showAdapters = step >= ADAPTER_STEP;
  const last = newApp(n);
  const target = targetApp(n);
  const points = Array.from({ length: n }, (_, i) => ringPoint(i, n));
  const bottom = bottomNote(step, n);
  const hub = hubNote(step);
  const label = useBn("Apps wired in pairs or through one enterprise service bus", "অ্যাপগুলো জোড়ায় জোড়ায় বা একটি enterprise service bus দিয়ে যুক্ত");
  const group = useBn("Number of apps", "অ্যাপের সংখ্যা");
  const sliderLabel = useBn("Number of apps", "অ্যাপের সংখ্যা");

  const centreOf = (i: number): Pt => [points[i]?.x ?? 0, points[i]?.y ?? 0];
  const isNewStep = step === 2 || step === 6;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {hasBus ? <Tile x={HUB[0]} y={HUB[1] + HUB_W * 0.75} w={HUB_W * 1.55} active={step === 7} /> : null}
        {points.map((p, i) => (
          <Tile key={`t${i}`} x={p.x} y={p.y + APP_W * 0.75} w={APP_W * 1.55} active={i === SOURCE_APP && (step === 4 || step === 5)} />
        ))}

        {layout === "direct"
          ? pairs(n).map(([i, j]) => {
              const a = anchor(centreOf(i), centreOf(j), 28);
              const b = anchor(centreOf(j), centreOf(i), 28);
              const fresh = step === 2 && (i === last || j === last);
              return <path key={`d${i}-${j}`} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} fill="none" stroke={fresh ? "#d0683a" : "#c6bbac"} strokeWidth={fresh ? 3 : 1.8} strokeLinecap="round" />;
            })
          : null}

        {hasBus
          ? points.map((p, i) => {
              const app: Pt = [p.x, p.y];
              const toHub = i === target && step === 5;
              const a = anchor(app, HUB, 32);
              const b = anchor(HUB, app, 66);
              const from = toHub ? b : a;
              const to = toHub ? a : b;
              const state = step === 7 ? "request" : step === 6 && i === last ? "request" : (step === ADAPTER_STEP || step === 5) && i === SOURCE_APP ? "request" : step === 5 && i === target ? "response" : "idle";
              const dot = !reduced && ((step === ADAPTER_STEP && i === SOURCE_APP) || (step === 5 && (i === SOURCE_APP || i === target)));
              const mid: Pt = [round2((a[0] + b[0]) / 2), round2((a[1] + b[1]) / 2)];
              const adapter: Pt = [round2(a[0] + (b[0] - a[0]) * 0.3), round2(a[1] + (b[1] - a[1]) * 0.3)];
              return (
                <g key={`s${i}`}>
                  <Link id={`esb-link-${i}`} from={from} to={to} state={state} bend={0} />
                  {dot ? <Traveller path={linkPath(from, to, 0)} colour={toHub ? "#4f9a58" : "#d0683a"} /> : null}
                  {showAdapters ? (
                    <g>
                      <circle cx={adapter[0]} cy={adapter[1]} r="11" fill="#fffaf2" stroke="#1d1b18" strokeWidth="1.6" />
                      <Glyph name="change" x={adapter[0]} y={adapter[1]} size={14} />
                    </g>
                  ) : null}
                  {step === 6 && i === last ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en="1 new link" bn="1টি নতুন লিংক" tone="green" /> : null}
                </g>
              );
            })
          : null}

        {hasBus ? (
          <g>
            <IsoCube x={HUB[0]} y={HUB[1]} w={HUB_W} tone="green" icon="server" active={step === 7} lines={[<SvgT key="e" en="ESB" bn="ESB" />]} />
            {step === 7 ? <polygon points={`${HUB[0]},${HUB[1] - 70} ${HUB[0] + 61},${HUB[1] - 35} ${HUB[0] + 61},${HUB[1] + 35} ${HUB[0]},${HUB[1] + 70} ${HUB[0] - 61},${HUB[1] + 35} ${HUB[0] - 61},${HUB[1] - 35}`} fill="none" stroke="#d0683a" strokeWidth="2.5" strokeDasharray="6 5" strokeLinejoin="round" /> : null}
            {hub ? <Pill className="dts-hop" x={HUB[0]} y={HUB[1] - 90} en={hub.en} bn={hub.bn} tone={step === 7 ? "paper" : "green"} /> : null}
          </g>
        ) : layout === "direct" ? (
          <Pill className="dts-hop" x={CENTRE.x} y={CENTRE.y} en={`${directLinks(n)} links`} bn={`${directLinks(n)}টি লিংক`} />
        ) : null}

        {points.map((p, i) => {
          const letter = String.fromCharCode(65 + i);
          const fresh = isNewStep && i === last;
          return (
            <g key={`a${i}`}>
              <IsoCube x={p.x} y={p.y} w={APP_W} tone={TONES[i % TONES.length] ?? "yellow"} active={fresh || (i === SOURCE_APP && (step === 4 || step === 5)) || (i === target && step === 5)} lines={[<SvgT key={letter} en={letter} bn={letter} />]} />
              {fresh ? <Pill className="dts-hop" x={p.x} y={p.y <= CENTRE.y ? p.y - 52 : p.y + 52} en="new app" bn="নতুন অ্যাপ" tone="green" /> : null}
            </g>
          );
        })}

        <Pill className="dts-hop" x={400} y={476} en={bottom.en} bn={bottom.bn} tone={step >= BUS_STEP ? "green" : "paper"} />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label>
          <T en="Apps" bn="অ্যাপ" />: <strong>{n}</strong>{" "}
          <input
            type="range"
            min={MIN_APPS}
            max={MAX_APPS}
            step={1}
            value={n}
            aria-label={sliderLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setN(next);
              onLive(next);
            }}
          />
        </label>
      </div>
    </div>
  );
}
