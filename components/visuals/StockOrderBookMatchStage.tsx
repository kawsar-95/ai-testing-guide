"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_LIMIT, INCOMING_QTY, LIMITS, PRICE_MAX, SELLS, SPREAD_BEFORE, canTrade, cancelResult, match, nextTicket, ticketOf, viewAt } from "@/lib/visuals/stock-order-book-match";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 90, y: 121 };
const GATE = { x: 285, y: 125, w: 52 };
const ENGINE = { x: 470, y: 125, w: 58 };
const TRADES = { x: 665, y: 125, w: 46 };

/** The price ladder: one row for each price, buys grow to the left of the prices, sells to the right. */
const ROW0 = 262;
const ROW_H = 28;
const BUY_EDGE = 372;
const SELL_EDGE = 428;
const PX = 11;
const rowY = (price: number) => ROW0 + (PRICE_MAX - price) * ROW_H;
const ROWS: readonly number[] = [...LIMITS].reverse();

const INK = "#1d1b18";
const EDGE = "#46413b";
const BUY_FILL = "#4f9a58";
const BUY_NEW = "#bfe3b4";
const SELL_FILL = "#d0683a";

const a1 = [LAPTOP.x + 80, LAPTOP.y + 4] as const;
const b1 = [GATE.x - GATE.w - 10, GATE.y] as const;
const a2 = [GATE.x + GATE.w + 10, GATE.y] as const;
const b2 = [ENGINE.x - ENGINE.w - 10, ENGINE.y] as const;
const a3 = [ENGINE.x + ENGINE.w + 10, ENGINE.y] as const;
const b3 = [TRADES.x - TRADES.w - 10, TRADES.y] as const;
const mid = (a: readonly [number, number], b: readonly [number, number]) => (a[0] + b[0]) / 2;

/** One buy order walks from the broker to the order book; a button row sets its limit price. */
export function StockOrderBookMatchStage({ step, reduced, onLive }: StageProps) {
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const m = match(limit);
  const v = viewAt(step, limit);
  const trades = canTrade(limit);
  const bestSellBefore = SELLS[0]?.price ?? 0;
  const gain = m.filled > 0 && step >= 4;
  const cancelled = cancelResult(limit);
  const showSpread = (step === 3 || step >= 5) && v.spread !== null;

  const label = useBn(
    `Order book with a buy limit order at ${limit}, step ${step + 1}`,
    `${limit} দামের একটা কেনার অর্ডার নিয়ে অর্ডার বুক, ধাপ ${step + 1}`,
  );
  const group = useBn("Buy limit price", "কেনার সীমা দাম");

  const a1p = linkPath(a1, b1, 0);
  const a2p = linkPath(a2, b2, 0);
  const a3p = linkPath(a3, b3, 0);

  const ticketText = `#${ticketOf()}`;
  const cancelTicket = `#${nextTicket(5)}`;

  let engineNote: { en: string; bn: string } | null = null;
  if (step === 3) {
    engineNote = trades
      ? { en: `buy ${limit} ≥ sell ${bestSellBefore}`, bn: `কেনা ${limit} ≥ বেচা ${bestSellBefore}` }
      : { en: `buy ${limit} < sell ${bestSellBefore}`, bn: `কেনা ${limit} < বেচা ${bestSellBefore}` };
  } else if (step === 4) {
    engineNote = m.kind === "trades" ? { en: "trade at once", bn: "সঙ্গে সঙ্গে ট্রেড" } : m.kind === "partial" ? { en: "part trades, rest waits", bn: "কিছু ট্রেড, বাকি অপেক্ষা" } : { en: "rests in the book", bn: "বুকে অপেক্ষা করে" };
  } else if (step === 6) {
    engineNote = cancelled === "removed" ? { en: "waiting part removed", bn: "অপেক্ষারত অংশ বাদ" } : { en: "already filled", bn: "আগেই ফিল হয়েছে" };
  }
  const fillText = m.fills.map((f) => `${f.qty} @ ${f.price}`).join(" + ");

  const spreadEn = step === 5 ? `spread ${SPREAD_BEFORE} → ${v.spread}` : `spread ${v.spread}`;
  const spreadBn = step === 5 ? `স্প্রেড ${SPREAD_BEFORE} → ${v.spread}` : `স্প্রেড ${v.spread}`;
  const ySell = v.bestSell !== null ? rowY(v.bestSell) : 0;
  const yBuy = v.bestBuy !== null ? rowY(v.bestBuy) : 0;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={82} active={step === 0} />
        <Tile x={GATE.x} y={GATE.y + GATE.w * 0.75} w={GATE.w * 1.55} active={step === 1 || step === 2} />
        <Tile x={ENGINE.x} y={ENGINE.y + ENGINE.w * 0.75} w={ENGINE.w * 1.55} active={step >= 3} />
        <Tile x={TRADES.x} y={TRADES.y + TRADES.w * 0.75} w={TRADES.w * 1.55} active={gain && step <= 5} />

        <Link id="sob-link-1" from={a1} to={b1} state={step === 0 || step === 6 ? "request" : "response"} bend={0} />
        <Link id="sob-link-2" from={a2} to={b2} state={step < 2 ? "idle" : step === 2 || step === 6 ? "request" : "response"} bend={0} />
        <Link id="sob-link-3" from={a3} to={b3} state={gain ? "response" : "idle"} bend={0} />
        {!reduced && (step === 0 || step === 6) ? <Traveller path={a1p} colour="#d0683a" /> : null}
        {!reduced && (step === 2 || step === 6) ? <Traveller path={a2p} colour="#d0683a" /> : null}
        {!reduced && gain && step <= 5 ? <Traveller path={a3p} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={mid(a1, b1)} y={a1[1] - 22} en="FIX" bn="FIX" />
        {step >= 2 ? <Pill className="dts-hop" x={mid(a2, b2)} y={a2[1] - 22} en="seq" bn="ক্রম" /> : null}
        {gain ? <Pill className="dts-hop" x={mid(a3, b3)} y={a3[1] - 22} en="trade" bn="ট্রেড" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="broker" bn="ব্রোকার" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x} y={34} en={`buy ${INCOMING_QTY} @ ${limit}`} bn={`কেনা ${INCOMING_QTY} @ ${limit}`} />

        <IsoCube x={GATE.x} y={GATE.y} w={GATE.w} tone="violet" icon="server" active={step === 1 || step === 2} dim={step === 0} lines={[<SvgT key="a" en="Gateway" bn="গেটওয়ে" />]} />
        {step === 1 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y - GATE.w * 1.155 - 18} en="funds checked ✓" bn="ফান্ড দেখা হয়েছে ✓" tone="green" /> : null}
        {step >= 2 && step <= 5 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y - GATE.w * 1.155 - 18} en={`ticket ${ticketText}`} bn={`টিকিট ${ticketText}`} /> : null}
        {step === 6 ? <Pill className="dts-hop" x={GATE.x} y={GATE.y - GATE.w * 1.155 - 18} en={`cancel ${cancelTicket}`} bn={`ক্যানসেল ${cancelTicket}`} /> : null}

        <IsoCube x={ENGINE.x} y={ENGINE.y} w={ENGINE.w} tone="yellow" icon="level" active={step >= 3} dim={step < 3} lines={[<SvgT key="a" en="Matching" bn="ম্যাচিং" />, <SvgT key="b" en="engine" bn="ইঞ্জিন" />]} />
        {engineNote ? <Pill className="dts-hop" x={ENGINE.x} y={ENGINE.y - ENGINE.w * 1.155 - 18} en={engineNote.en} bn={engineNote.bn} tone={step === 4 && m.filled > 0 ? "green" : "paper"} /> : null}

        <IsoCube x={TRADES.x} y={TRADES.y} w={TRADES.w} tone="green" icon="db" active={gain && step <= 5} dim={!gain} lines={[<SvgT key="a" en="Trade" bn="ট্রেড" />, <SvgT key="b" en="history" bn="ইতিহাস" />]} />
        {gain ? <Pill className="dts-hop" x={TRADES.x} y={TRADES.y - TRADES.w * 1.155 - 18} en={`filled ${m.filled}`} bn={`ফিল ${m.filled}`} tone="green" /> : null}
        {gain ? <Pill className="dts-hop" x={TRADES.x} y={TRADES.y + TRADES.w * 1.155 + 22} en={fillText} bn={fillText} /> : null}

        {/* The order book: price rows, buys left, sells right. */}
        <text x={BUY_EDGE} y={238} textAnchor="end" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="buy · highest first" bn="কেনা · বেশি দাম আগে" />
        </text>
        <text x={SELL_EDGE} y={238} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="sell · lowest first" bn="বেচা · কম দাম আগে" />
        </text>
        {ROWS.map((p) => {
          const y = rowY(p);
          const base = v.buys.find((l) => l.price === p)?.qty ?? 0;
          const added = v.added && v.added.price === p ? v.added.qty : 0;
          const incoming = step === 3 && p === limit ? INCOMING_QTY : 0;
          const sell = v.sells.find((l) => l.price === p)?.qty ?? 0;
          const eaten = v.ghost.find((l) => l.price === p)?.qty ?? 0;
          const isBest = p === v.bestBuy || p === v.bestSell;
          const newQty = added || incoming;
          return (
            <g key={p}>
              <line x1={110} x2={690} y1={y + 14} y2={y + 14} stroke="#e3d8c8" strokeWidth="1" strokeDasharray="3 5" />
              <text x={400} y={y + 4} textAnchor="middle" fontSize="13" fontWeight={isBest ? 800 : 500} fill={INK}>
                {p}
              </text>
              {base > 0 ? (
                <g>
                  <rect x={BUY_EDGE - base * PX} y={y - 10} width={base * PX} height={20} rx={4} fill={BUY_FILL} stroke={EDGE} strokeWidth={p === v.bestBuy ? 2.5 : 1.5} />
                  <text x={BUY_EDGE - (base * PX) / 2} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fffaf2">
                    {base}
                  </text>
                </g>
              ) : null}
              {newQty > 0 ? (
                <g>
                  <rect x={BUY_EDGE - (base + newQty) * PX} y={y - 10} width={newQty * PX} height={20} rx={4} fill={added ? BUY_NEW : "none"} stroke={INK} strokeWidth={2.5} strokeDasharray={added ? undefined : "5 4"} />
                  <text x={BUY_EDGE - (base + newQty) * PX + (newQty * PX) / 2} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>
                    {newQty}
                  </text>
                </g>
              ) : null}
              {sell > 0 ? (
                <g>
                  <rect x={SELL_EDGE} y={y - 10} width={sell * PX} height={20} rx={4} fill={SELL_FILL} stroke={EDGE} strokeWidth={p === v.bestSell ? 2.5 : 1.5} />
                  <text x={SELL_EDGE + (sell * PX) / 2} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#fffaf2">
                    {sell}
                  </text>
                </g>
              ) : null}
              {eaten > 0 ? (
                <g>
                  <rect x={SELL_EDGE + sell * PX} y={y - 10} width={eaten * PX} height={20} rx={4} fill="none" stroke={SELL_FILL} strokeWidth={2} strokeDasharray="4 4" />
                  <text x={SELL_EDGE + sell * PX + (eaten * PX) / 2} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#a8503a">
                    {`−${eaten}`}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {showSpread ? (
          <g>
            <path d={`M604 ${ySell}H612V${yBuy}H604`} fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            <Pill className="dts-hop" x={712} y={(ySell + yBuy) / 2} en={spreadEn} bn={spreadBn} tone={step === 5 ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <span>
          <T en="Buy limit price" bn="কেনার সীমা দাম" />
        </span>
        {LIMITS.map((p) => (
          <button
            key={p}
            type="button"
            className="btn btn-outline"
            aria-pressed={p === limit}
            onClick={() => {
              setLimit(p);
              onLive(p);
            }}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
