"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { countColumn, countStar, CUSTOMERS, defaultMode, joinRows, ORDER_IDS, returnedRows, rowCounts, rowKept, type JoinMode } from "@/lib/visuals/sql-null-and-joins";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const CUSTOMER_CUBE = { x: 160, y: 100, w: 52 };
const ORDER_CUBE = { x: 640, y: 100, w: 52 };
const SLAB = { x: 130, y: 222, w: 540, h: 198 };
const HEADER_Y = 238;
const ROW_Y = (k: number) => 268 + k * 30;
const TOTAL_Y = 396;

/** One small text in a table cell. Data and code read the same in both languages. */
function Cell({ x, y, text, bold = false, colour = "#1d1b18", size = 12 }: { x: number; y: number; text: string; bold?: boolean; colour?: string; size?: number }) {
  return (
    <text x={x} y={y + 4.5} textAnchor="middle" fontSize={size} fontWeight={bold ? 800 : 500} fill={colour}>
      <SvgT en={text} bn={text} />
    </text>
  );
}

/** The query of each step, as the page writes it. */
function queryText(step: number, mode: JoinMode): string {
  if (step === 3) return "WHERE orders.id IS NULL";
  if (step === 4) return "WHERE orders.id = NULL";
  if (step === 5) return "COUNT(*) · COUNT(orders.id)";
  return mode === "left" ? "LEFT JOIN" : "INNER JOIN";
}

/** Two tables, the join result below them, and a switch between INNER JOIN and LEFT JOIN. */
export function SqlNullAndJoinsStage({ step, reduced, onLive }: StageProps) {
  const [pick, setPick] = useState<JoinMode | null>(null);
  const mode: JoinMode = pick ?? defaultMode(step);
  const joined = step >= 1;
  const rows = joinRows(mode);
  const kept = returnedRows(step, mode);
  const showTest = step === 3 || step === 4;
  const showCounts = step >= 5;
  const a: readonly [number, number] = [CUSTOMER_CUBE.x + 62, CUSTOMER_CUBE.y];
  const b: readonly [number, number] = [ORDER_CUBE.x - 62, ORDER_CUBE.y];
  const path = linkPath(a, b, 0);
  const label = useBn("Two tables joined, with the result rows below", "দুটো টেবিলের জয়েন, নিচে ফলাফলের row");
  const joinGroup = useBn("Join type", "জয়েনের ধরন");
  const innerLabel = useBn("INNER JOIN", "INNER JOIN (ইনার)");
  const leftLabel = useBn("LEFT JOIN", "LEFT JOIN (লেফট)");
  const noMatch = mode === "left" ? { en: "Mina: no match → NULL", bn: "Mina: মিল নেই → NULL" } : { en: "Mina: no match, dropped", bn: "Mina: মিল নেই, বাদ" };
  const resultEn = `${kept.length} ${kept.length === 1 ? "row" : "rows"} returned`;
  const resultBn = `${kept.length}টি row ফেরত`;
  const query = queryText(step, mode);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CUSTOMER_CUBE.x} y={CUSTOMER_CUBE.y + CUSTOMER_CUBE.w * 0.75} w={CUSTOMER_CUBE.w * 1.55} active={step === 0} />
        <Tile x={ORDER_CUBE.x} y={ORDER_CUBE.y + ORDER_CUBE.w * 0.75} w={ORDER_CUBE.w * 1.55} active={step === 0} />

        <Link id="sql-join-link" from={a} to={b} state={joined ? "request" : "idle"} bend={0} />
        {joined && !reduced ? <Traveller path={path} colour="#d0683a" /> : null}
        {joined ? <Pill className="dts-hop" x={400} y={100} en="customer_id = id" bn="customer_id = id" /> : null}
        {joined ? <Pill className="dts-hop" x={400} y={150} en={noMatch.en} bn={noMatch.bn} tone={mode === "left" ? "green" : "paper"} /> : null}

        <IsoCube x={CUSTOMER_CUBE.x} y={CUSTOMER_CUBE.y} w={CUSTOMER_CUBE.w} tone="violet" icon="db" active={step === 0} dim={false} lines={[<SvgT key="n" en="customers" bn="customers" />, <SvgT key="c" en={`${CUSTOMERS.length} rows`} bn={`${CUSTOMERS.length}টি row`} />]} />
        <IsoCube x={ORDER_CUBE.x} y={ORDER_CUBE.y} w={ORDER_CUBE.w} tone="yellow" icon="db" active={step === 0} dim={false} lines={[<SvgT key="n" en="orders" bn="orders" />, <SvgT key="c" en={`${ORDER_IDS.length} rows`} bn={`${ORDER_IDS.length}টি row`} />]} />
        <Pill x={CUSTOMER_CUBE.x} y={190} en={CUSTOMERS.join(" · ")} bn={CUSTOMERS.join(" · ")} />
        <Pill x={ORDER_CUBE.x} y={190} en={ORDER_IDS.join(" · ")} bn={ORDER_IDS.join(" · ")} />

        <rect x={SLAB.x + 3} y={SLAB.y + 5} width={SLAB.w} height={SLAB.h} rx="14" fill="#1d1b18" opacity="0.18" />
        <rect x={SLAB.x} y={SLAB.y} width={SLAB.w} height={SLAB.h} rx="14" fill="#f4ece0" stroke="#46413b" strokeWidth={joined ? 2.6 : 2} strokeDasharray={joined ? undefined : "6 6"} />

        {!joined ? <Pill x={400} y={321} en="result appears here" bn="ফলাফল এখানে আসবে" /> : null}

        {joined ? (
          <g>
            <Cell x={190} y={HEADER_Y} text="customers.name" bold size={11} />
            <Cell x={330} y={HEADER_Y} text="orders.id" bold size={11} />
            {showTest ? <Cell x={510} y={HEADER_Y} text={step === 3 ? "orders.id IS NULL" : "orders.id = NULL"} bold size={11} /> : null}
            {showCounts ? <Cell x={470} y={HEADER_Y} text="COUNT(*)" bold size={11} /> : null}
            {showCounts ? <Cell x={590} y={HEADER_Y} text="COUNT(orders.id)" bold size={11} /> : null}

            {rows.map((row, k) => {
              const isNull = row.orderId === null;
              const keep = rowKept(step, row);
              const counts = rowCounts(row);
              const y = ROW_Y(k);
              return (
                <g key={`${row.name}-${row.orderId ?? "null"}`} opacity={keep ? 1 : 0.4}>
                  <rect x={SLAB.x + 14} y={y - 13} width={SLAB.w - 28} height="26" rx="8" fill={isNull ? "#fbe3d3" : "#fffaf2"} stroke={isNull ? "#d0683a" : "#d9cfc0"} strokeWidth={isNull ? 2.4 : 1.5} />
                  <Cell x={190} y={y} text={row.name} bold={isNull} />
                  <Cell x={330} y={y} text={isNull ? "NULL" : `${row.orderId}`} bold={isNull} colour={isNull ? "#d0683a" : "#1d1b18"} />
                  {showTest ? <Cell x={510} y={y} text={step === 4 ? "NULL" : isNull ? "true" : "false"} bold colour={step === 3 && isNull ? "#4f9a58" : "#d0683a"} /> : null}
                  {showCounts ? <Cell x={470} y={y} text={`${counts.star}`} bold /> : null}
                  {showCounts ? <Cell x={590} y={y} text={`${counts.column}`} bold colour={counts.column === 0 ? "#d0683a" : "#1d1b18"} /> : null}
                </g>
              );
            })}

            {showCounts ? (
              <g>
                <rect x={SLAB.x + 14} y={TOTAL_Y - 13} width={SLAB.w - 28} height="26" rx="8" fill="#cfe3b2" stroke="#4f9a58" strokeWidth="2" />
                <text x={190} y={TOTAL_Y + 4.5} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
                  <SvgT en="total" bn="মোট" />
                </text>
                <Cell x={470} y={TOTAL_Y} text={`${countStar(mode)}`} bold size={14} />
                <Cell x={590} y={TOTAL_Y} text={`${countColumn(mode)}`} bold size={14} />
              </g>
            ) : null}
          </g>
        ) : null}

        {joined ? <Pill className="dts-hop" x={250} y={455} en={query} bn={query} /> : null}
        {joined ? <Pill className="dts-hop" x={580} y={455} en={resultEn} bn={resultBn} tone={kept.length > 0 ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={joinGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "inner"} aria-label={innerLabel} onClick={() => { setPick("inner"); onLive("inner"); }}>
          <T en="INNER JOIN" bn="INNER JOIN (ইনার)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "left"} aria-label={leftLabel} onClick={() => { setPick("left"); onLive("left"); }}>
          <T en="LEFT JOIN" bn="LEFT JOIN (লেফট)" />
        </button>
      </div>
    </div>
  );
}
