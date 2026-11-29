"use client";

import { useState, type ReactNode } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CALLER_LIST, CALLERS, ENDPOINT_PAGES, ENDPOINTS, MAX_DEPTH, PAGES, callersAt, endpointsAt, itemsAt, pagesAt, scenariosAt, sharedShown, shownDepth, untracedShown } from "@/lib/visuals/blast-radius";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const ROOT = { x: 105, y: 240, w: 58 };
const CALLER_X = 300;
const CALLER_W = 46;
const ROWS = [100, 240, 380];
const ENDPOINT_X = 490;
const PAGE_X = 700;
const PAGE_Y = [75, 160, 245, 330, 415];
const SHARED = { x: 105, y: 410, w: 44 };
const DYNAMIC = { x: 105, y: 75, w: 40 };

const CALLER_FACE = [
  { en: "Send Money", bn: "টাকা পাঠান" },
  { en: "Payment", bn: "পেমেন্ট" },
  { en: "Withdraw", bn: "উইথড্র" },
] as const;
const ENDPOINT_NAME = ["/sendmoney", "/payment", "/withdraw"] as const;

/** A red diamond under a thing that the change reaches. */
function HitTile({ x, y, w, hit }: { x: number; y: number; w: number; hit: boolean }) {
  if (!hit) return <Tile x={x} y={y} w={w} />;
  const h = w / 2;
  return <polygon points={`${x},${y - h} ${x + w},${y} ${x},${y + h} ${x - w},${y}`} fill="#f3c9b5" fillOpacity={0.8} stroke="#d0683a" strokeWidth={2} strokeLinejoin="round" />;
}

function Ghost({ lit, children }: { lit: boolean; children: ReactNode }) {
  return <g opacity={lit ? 1 : 0.3}>{children}</g>;
}

/** One changed function and how far it reaches. The slider sets how many hops are traced. */
export function BlastRadiusStage({ step, reduced, onLive }: StageProps) {
  const [depth, setDepth] = useState(MAX_DEPTH);
  const d = shownDepth(step, depth);
  const items = itemsAt(step, d);
  const tests = scenariosAt(step, d);
  const shared = sharedShown(step);
  const untraced = untracedShown(step);
  const label = useBn(`Blast radius of checkCustomerLimits: ${items} affected items`, `checkCustomerLimits-এর ব্লাস্ট র‍্যাডিয়াস: ${items}টা আইটেম প্রভাবিত`);
  const group = useBn("Trace depth", "ট্রেসের গভীরতা");
  const sliderLabel = useBn(`Trace depth, ${d} hops`, `ট্রেসের গভীরতা, ${d} হপ`);
  const rootNote = step === 0 ? { en: "in the diff", bn: "ডিফে আছে" } : { en: "ring 1 · changed", bn: "রিং 1 · পরিবর্তিত" };

  const rootA = [ROOT.x + ROOT.w + 8, ROOT.y] as const;
  const callerLinks = CALLER_LIST.map((_, i) => ({ a: rootA, b: [CALLER_X - CALLER_W - 8, ROWS[i]] as const }));

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <HitTile x={ROOT.x} y={ROOT.y + ROOT.w * 0.75} w={ROOT.w * 1.55} hit={step >= 1} />
        {CALLER_LIST.map((c, i) => (
          <HitTile key={c.id} x={CALLER_X} y={ROWS[i] + CALLER_W * 0.75} w={CALLER_W * 1.55} hit={d >= 1} />
        ))}
        <HitTile x={SHARED.x} y={SHARED.y + SHARED.w * 0.75} w={SHARED.w * 1.55} hit={shared} />

        {/* links: root to callers, callers to endpoints, endpoints to pages */}
        {callerLinks.map((l, i) => {
          const lit = d >= 1;
          const path = linkPath(l.a, l.b, 0.1);
          return (
            <g key={`cl${i}`}>
              <Link id={`br-root-${i}`} from={l.a} to={l.b} state={lit ? "request" : "idle"} bend={0.1} />
              {!reduced && lit && d === 1 ? <Traveller path={path} /> : null}
            </g>
          );
        })}
        {CALLER_LIST.map((_, i) => {
          const lit = d >= 2;
          const a = [CALLER_X + CALLER_W + 8, ROWS[i]] as const;
          const b = [ENDPOINT_X - 50, ROWS[i]] as const;
          return (
            <g key={`el${i}`}>
              <Link id={`br-ep-${i}`} from={a} to={b} state={lit ? "request" : "idle"} bend={0} />
              {!reduced && lit && d === 2 ? <Traveller path={linkPath(a, b, 0)} /> : null}
            </g>
          );
        })}
        {ENDPOINT_PAGES.flatMap((pages, i) =>
          pages.map((p) => {
            const lit = d >= 3;
            const a = [ENDPOINT_X + 50, ROWS[i]] as const;
            const b = [PAGE_X - 38, PAGE_Y[p]] as const;
            return (
              <g key={`pl${i}-${p}`}>
                <Link id={`br-pg-${p}`} from={a} to={b} state={lit ? "request" : "idle"} bend={0.05} />
                {!reduced && lit && d === 3 ? <Traveller path={linkPath(a, b, 0.05)} /> : null}
              </g>
            );
          }),
        )}
        {shared ? <Link id="br-shared" from={[ROOT.x, ROOT.y + ROOT.w * 1.155 + 6]} to={[SHARED.x, SHARED.y - SHARED.w * 1.155 - 8]} state="skipped" bend={0} /> : null}

        {/* ring 1: the changed symbol */}
        <IsoCube x={ROOT.x} y={ROOT.y} w={ROOT.w} tone="yellow" icon="level" active lines={[<SvgT key="a" en="check" bn="check" />, <SvgT key="b" en="CustomerLimits" bn="CustomerLimits" />]} />
        <Pill className="dts-hop" x={ROOT.x} y={ROOT.y - ROOT.w * 1.155 - 18} en={rootNote.en} bn={rootNote.bn} tone={step >= 1 ? "paper" : "green"} />

        {/* ring 2: callers */}
        {CALLER_LIST.map((c, i) => (
          <g key={c.id}>
            <IsoCube x={CALLER_X} y={ROWS[i]} w={CALLER_W} tone="blue" icon="server" active={d === 1} dim={d < 1} lines={[<SvgT key="a" en={CALLER_FACE[i].en} bn={CALLER_FACE[i].bn} />]} />
            {d >= 1 && c.unchanged ? <Pill className="dts-hop" x={CALLER_X} y={ROWS[i] + CALLER_W * 1.155 + 20} en="code unchanged" bn="কোড অপরিবর্তিত" tone="green" /> : null}
          </g>
        ))}
        <Ghost lit={d >= 1}>
          <Pill x={CALLER_X} y={25} en={`callers · ${callersAt(d)} / ${CALLERS}`} bn={`কলার · ${callersAt(d)} / ${CALLERS}`} />
        </Ghost>

        {/* endpoints */}
        {ENDPOINT_NAME.map((n, i) => (
          <Ghost key={n} lit={d >= 2}>
            <Pill x={ENDPOINT_X} y={ROWS[i]} en={n} bn={n} tone={d >= 2 ? "green" : "paper"} />
          </Ghost>
        ))}
        <Ghost lit={d >= 2}>
          <Pill x={ENDPOINT_X} y={25} en={`endpoints · ${endpointsAt(d)} / ${ENDPOINTS}`} bn={`এন্ডপয়েন্ট · ${endpointsAt(d)} / ${ENDPOINTS}`} />
        </Ghost>

        {/* pages */}
        {PAGE_Y.map((y, p) => (
          <Ghost key={p} lit={d >= 3}>
            <Pill x={PAGE_X} y={y} en={`page ${p + 1}`} bn={`পেজ ${p + 1}`} tone={d >= 3 ? "green" : "paper"} />
          </Ghost>
        ))}
        <Ghost lit={d >= 3}>
          <Pill x={PAGE_X} y={25} en={`pages · ${pagesAt(d)} / ${PAGES}`} bn={`পেজ · ${pagesAt(d)} / ${PAGES}`} />
        </Ghost>

        {/* ring 3: shared data or config */}
        {shared ? (
          <g>
            <IsoCube x={SHARED.x} y={SHARED.y} w={SHARED.w} tone="violet" icon="db" lines={[<SvgT key="a" en="shared" bn="শেয়ার্ড" />, <SvgT key="b" en="data / config" bn="ডেটা / কনফিগ" />]} />
            <Pill className="dts-hop" x={SHARED.x} y={SHARED.y + SHARED.w * 1.155 + 20} en="no traced call" bn="ট্রেস কল নেই" />
          </g>
        ) : null}

        {/* a dynamic call that no trace follows */}
        {untraced ? (
          <g>
            <IsoCube x={DYNAMIC.x} y={DYNAMIC.y} w={DYNAMIC.w} tone="blue" dim lines={[<SvgT key="a" en="dynamic" bn="ডায়নামিক" />, <SvgT key="b" en="? untraced" bn="? ট্রেস-হীন" />]} />
          </g>
        ) : null}

        {step >= 6 ? <Pill className="dts-hop" x={590} y={470} en={`${items} items × 6 = ${tests}`} bn={`${items} আইটেম × 6 = ${tests}`} tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Trace depth" bn="ট্রেসের গভীরতা" /> · {d}
          </span>
          <input
            type="range"
            min={0}
            max={MAX_DEPTH}
            step={1}
            value={depth}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.target.value);
              setDepth(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
