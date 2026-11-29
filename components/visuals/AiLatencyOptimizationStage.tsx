"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ALL_ON, READ_CACHED_S, SCREEN_S, STEP, cacheState, cachedTokens, effective, firstTextSeconds, fmtS, isFlagged, segments, totalSeconds, wastedSeconds, type Flags, type SegmentId } from "@/lib/visuals/ai-latency-optimization";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 150 };
const CACHE = { x: 400, y: 150, w: 52 };
const MODEL = { x: 690, y: 150, w: 52 };

const X0 = 160;
const PER_S = 64.4;
const ROW_Y: Record<SegmentId | "report", number> = { screen: 322, read: 356, write: 390, report: 424 };
const ROW_H = 26;
const FILL: Record<SegmentId, string> = { screen: "#9dbde4", read: "#f0c460", write: "#a9d08a" };
const NAME: Record<SegmentId | "report", { en: string; bn: string }> = {
  screen: { en: "Screen check", bn: "স্ক্রিন চেক" },
  read: { en: "Read prompt", bn: "প্রম্পট পড়া" },
  write: { en: "Write answer", bn: "উত্তর লেখা" },
  report: { en: "Weekly report", bn: "সাপ্তাহিক রিপোর্ট" },
};

const px = (s: number) => Math.round((X0 + s * PER_S) * 100) / 100;

/** The time bar of one request, and the three switches that change it. */
export function AiLatencyOptimizationStage({ step, reduced, onLive }: StageProps) {
  const [flags, setFlags] = useState<Flags>(ALL_ON);
  const flagged = isFlagged(step);
  const f = effective(step, flags);
  const segs = segments(step, flags);
  const total = totalSeconds(step, flags);
  const first = firstTextSeconds(step, flags);
  const cache = cacheState(step, flags);
  const wasted = wastedSeconds(step, flags);
  const single = first === total;

  const label = useBn(
    `Time bar of one request: first text at ${fmtS(first)} s, whole answer at ${fmtS(total)} s`,
    `একটা অনুরোধের সময়রেখা: প্রথম লেখা ${fmtS(first)} s-এ, পুরো উত্তর ${fmtS(total)} s-এ`,
  );
  const group = useBn("Switches", "সুইচ");
  const streamName = useBn("Streaming", "স্ট্রিমিং");
  const cacheName = useBn("Caching", "ক্যাশিং");
  const parallelName = useBn("Parallel", "প্যারালাল");

  const set = (next: Flags) => {
    setFlags(next);
    onLive(next);
  };

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [CACHE.x - CACHE.w - 10, CACHE.y] as const;
  const a2 = [CACHE.x + CACHE.w + 10, CACHE.y] as const;
  const b2 = [MODEL.x - MODEL.w - 10, MODEL.y] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);

  const cx = LAPTOP.x - 10.5;
  const cy = LAPTOP.y - 27;
  const showText = f.stream && !flagged;
  const laptopNote = flagged
    ? { en: `blocked · ${fmtS(first)} s`, bn: `আটকানো · ${fmtS(first)} s` }
    : f.stream
      ? { en: `text at ${fmtS(first)} s`, bn: `লেখা ${fmtS(first)} s-এ` }
      : { en: `spinner · ${fmtS(total)} s`, bn: `স্পিনার · ${fmtS(total)} s` };

  const cacheNote =
    cache === "hit"
      ? { en: `hit · ${cachedTokens(step, flags).toLocaleString("en-US")} tokens`, bn: `হিট · ${cachedTokens(step, flags).toLocaleString("en-US")} টোকেন` }
      : cache === "miss"
        ? { en: "miss · 0 tokens", bn: "মিস · 0 টোকেন" }
        : cache === "off"
          ? { en: "cache off", bn: "ক্যাশ বন্ধ" }
          : null;

  const firstLabel = single
    ? flagged
      ? { en: `block shown · ${fmtS(first)} s`, bn: `ব্লক দেখা যায় · ${fmtS(first)} s` }
      : { en: `all text · ${fmtS(first)} s`, bn: `সব লেখা · ${fmtS(first)} s` }
    : { en: `first text · ${fmtS(first)} s`, bn: `প্রথম লেখা · ${fmtS(first)} s` };

  const rows: readonly SegmentId[] = ["screen", "read", "write"];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active />
        <Tile x={CACHE.x} y={CACHE.y + CACHE.w * 0.75} w={CACHE.w * 1.55} active={cache === "hit"} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={!flagged} />

        <Link id="ali-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="ali-link-out" from={a2} to={b2} state={flagged ? "skipped" : "response"} bend={0} />
        {!reduced ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && !flagged ? <Traveller path={path2} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 24} en="6,000 tokens" bn="6,000 টোকেন" />
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 24} en={flagged ? "cancelled" : "answer"} bn={flagged ? "বাতিল" : "উত্তর"} tone={flagged ? "paper" : "green"} />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active />
        {showText ? (
          <g stroke="#6b3fa0" strokeWidth="3" strokeLinecap="round">
            <path d={`M${cx - 15} ${cy - 15}L${cx + 11} ${cy - 27}`} />
            <path d={`M${cx - 15} ${cy - 5}L${cx + 11} ${cy - 17}`} />
            <path d={`M${cx - 15} ${cy + 5}L${cx - 2} ${cy - 1}`} />
          </g>
        ) : flagged ? (
          <g stroke="#d0683a" strokeWidth="4" strokeLinecap="round">
            <path d={`M${cx - 10} ${cy - 10}L${cx + 8} ${cy + 8}M${cx + 8} ${cy - 10}L${cx - 10} ${cy + 8}`} />
          </g>
        ) : (
          <circle cx={cx} cy={cy} r="10" fill="none" stroke="#46413b" strokeWidth="4" strokeLinecap="round" strokeDasharray="22 42">
            {!reduced ? <animateTransform attributeName="transform" type="rotate" from={`0 ${cx} ${cy}`} to={`360 ${cx} ${cy}`} dur="1.2s" repeatCount="indefinite" /> : null}
          </circle>
        )}
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en={laptopNote.en} bn={laptopNote.bn} tone={f.stream && !flagged ? "green" : "paper"} />

        <IsoCube x={CACHE.x} y={CACHE.y} w={CACHE.w} tone="blue" icon="db" dim={cache === "none" || cache === "off"} active={cache === "hit"} lines={[<SvgT key="a" en="Cache" bn="ক্যাশ" />]} />
        {cache === "miss" ? <Pill className="dts-hop" x={CACHE.x} y={CACHE.y - CACHE.w * 1.155 - 18} en="question first" bn="আগে প্রশ্ন" /> : cache === "hit" ? <Pill className="dts-hop" x={CACHE.x} y={CACHE.y - CACHE.w * 1.155 - 18} en="same prefix" bn="একই প্রিফিক্স" /> : null}
        {cacheNote ? <Pill className="dts-hop" x={CACHE.x} y={CACHE.y + CACHE.w * 1.155 + 22} en={cacheNote.en} bn={cacheNote.bn} tone={cache === "hit" ? "green" : "paper"} /> : null}

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="violet" icon="server" dim={flagged} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        {flagged ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 22} en={`thrown away · ${fmtS(wasted)} s`} bn={`ফেলা হলো · ${fmtS(wasted)} s`} /> : null}

        {/* The time bar: one row for each segment, drawn against the seconds. */}
        {rows.map((id) => {
          const s = segs.find((x) => x.id === id);
          if (!s) return null;
          const x1 = px(s.start);
          const w = Math.round((s.end - s.start) * PER_S * 100) / 100;
          const doneW = Math.round((s.doneEnd - s.start) * PER_S * 100) / 100;
          const cancelled = flagged && s.doneEnd < s.end;
          const missRead = id === "read" && cache === "miss";
          const seconds = s.end - s.start;
          return (
            <g key={id}>
              <text x={24} y={ROW_Y[id] + 4} fontSize="12" fontWeight="700" fill="#1d1b18">
                <SvgT en={NAME[id].en} bn={NAME[id].bn} />
              </text>
              <rect x={x1} y={ROW_Y[id] - ROW_H / 2} width={w} height={ROW_H} rx="6" fill="none" stroke={cancelled ? "#c6bbac" : "#46413b"} strokeWidth="1.5" strokeDasharray={cancelled ? "5 5" : undefined} />
              {doneW > 0 ? <rect x={x1} y={ROW_Y[id] - ROW_H / 2} width={doneW} height={ROW_H} rx="6" fill={missRead ? "#d0683a" : id === "read" && cache === "hit" ? "#cfe3b2" : FILL[id]} stroke="#46413b" strokeWidth="1.5" /> : null}
              <text x={x1 + w / 2} y={ROW_Y[id] + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
                {cancelled ? w >= 100 ? <SvgT en="cancelled" bn="বাতিল" /> : <SvgT en="×" bn="×" /> : <SvgT en={`${fmtS(seconds)} s`} bn={`${fmtS(seconds)} s`} />}
              </text>
            </g>
          );
        })}
        {step === STEP.batch ? (
          <g>
            <text x={24} y={ROW_Y.report + 4} fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={NAME.report.en} bn={NAME.report.bn} />
            </text>
            <rect x={X0} y={ROW_Y.report - ROW_H / 2} width={580} height={ROW_H} rx="6" fill="#e8f1fb" stroke="#46413b" strokeWidth="1.5" strokeDasharray="6 5" />
            <text x={X0 + 290} y={ROW_Y.report + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en="Batch API · 50 % lower · up to 24 h →" bn="Batch API · 50 % কম · 24 h পর্যন্ত →" />
            </text>
          </g>
        ) : null}

        {/* The two markers: when text first shows, and when the answer ends. */}
        <line x1={px(first)} y1={309} x2={px(first)} y2={436} stroke="#4f9a58" strokeWidth="2.5" />
        <Pill x={px(first)} y={296} en={firstLabel.en} bn={firstLabel.bn} tone="green" />
        {!single ? (
          <g>
            <line x1={px(total)} y1={309} x2={px(total)} y2={436} stroke="#46413b" strokeWidth="2" strokeDasharray="5 5" />
            <Pill x={Math.min(px(total), 690)} y={296} en={`whole answer · ${fmtS(total)} s`} bn={`পুরো উত্তর · ${fmtS(total)} s`} />
          </g>
        ) : null}

        {Array.from({ length: 10 }, (_, s) => (
          <text key={s} x={px(s)} y={466} textAnchor="middle" fontSize="11" fill="#34302b">
            {s}
          </text>
        ))}
        <text x={24} y={466} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="time (s) →" bn="সময় (s) →" />
        </text>
        {cache === "hit" ? (
          <text x={X0} y={488} fontSize="11" fill="#34302b">
            <SvgT en={`Example numbers. Cached read: ${fmtS(READ_CACHED_S)} s. Screen: ${fmtS(SCREEN_S)} s.`} bn={`উদাহরণের সংখ্যা। ক্যাশ করা পড়া: ${fmtS(READ_CACHED_S)} s। স্ক্রিন: ${fmtS(SCREEN_S)} s।`} />
          </text>
        ) : (
          <text x={X0} y={488} fontSize="11" fill="#34302b">
            <SvgT en="Example numbers: screen 1 s, read 3 s, write 5 s." bn="উদাহরণের সংখ্যা: স্ক্রিন 1 s, পড়া 3 s, লেখা 5 s।" />
          </text>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={flags.stream} aria-label={streamName} onClick={() => set({ ...flags, stream: !flags.stream })}>
          <T en="Streaming" bn="স্ট্রিমিং" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={flags.cache} aria-label={cacheName} onClick={() => set({ ...flags, cache: !flags.cache })}>
          <T en="Caching" bn="ক্যাশিং" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={flags.parallel} aria-label={parallelName} onClick={() => set({ ...flags, parallel: !flags.parallel })}>
          <T en="Parallel" bn="প্যারালাল" />
        </button>
      </div>
    </div>
  );
}
