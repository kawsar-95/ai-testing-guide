"use client";

import { useState, type ReactNode } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { avgRps, BREAK_STEP, clampUsers, currentDesign, DEFAULT_USERS_M, fmt, grownRps, isDone, MAX_USERS_M, MIN_USERS_M, million, perDay, REQS_PER_USER, SECONDS_PER_DAY } from "@/lib/visuals/interview-intro";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 390 };
const CUBE = { x: 690, y: 350, w: 52 };
const BOARD = { x0: 280, x1: 540, y0: 100, y1: 290 };
const BOARD_CX = 410;

const DESIGN_PILLS: readonly { x: number; en: string; bn: string }[] = [
  { x: 100, en: "1 · Clarify", bn: "1 · স্পষ্ট করা" },
  { x: 250, en: "2 · Estimate", bn: "2 · আন্দাজ" },
  { x: 400, en: "3 · Draw", bn: "3 · আঁকা" },
  { x: 550, en: "4 · Deep dive", bn: "4 · গভীরে" },
  { x: 700, en: "5 · Trade-offs", bn: "5 · ট্রেড-অফ" },
];

const r2 = (n: number) => Math.round(n * 100) / 100;

function BoardText({ x, y, en, bn, size = 12, weight = 600, anchor = "start", fill = "#1d1b18" }: { x: number; y: number; en: string; bn: string; size?: number; weight?: number; anchor?: "start" | "middle"; fill?: string }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} textAnchor={anchor} fill={fill}>
      <SvgT en={en} bn={bn} />
    </text>
  );
}

/** A small box on the whiteboard. (cx, cy) is its middle. */
function MiniBox({ cx, cy, w = 64, h = 40, en, bn, mode = "normal" }: { cx: number; cy: number; w?: number; h?: number; en: string; bn: string; mode?: "normal" | "focus" | "guess" }) {
  const stroke = mode === "normal" ? "#46413b" : "#d0683a";
  const fill = mode === "focus" ? "#fbe3d4" : "#fffaf2";
  return (
    <g opacity={mode === "guess" ? 0.6 : 1}>
      <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} rx={6} fill={fill} stroke={stroke} strokeWidth={mode === "focus" ? 3 : 2} strokeDasharray={mode === "guess" ? "5 4" : undefined} />
      <BoardText x={cx} y={cy + 4} en={en} bn={bn} size={11} weight={700} anchor="middle" />
    </g>
  );
}

function Arrow({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  return <line x1={x1} y1={y} x2={x2} y2={y} stroke="#4f9a58" strokeWidth={2.5} strokeLinecap="round" markerEnd="url(#dts-arrow-green)" />;
}

/** A whiteboard that grows with each step of the answer. */
function Whiteboard({ step, users }: { step: number; users: number }) {
  const perDayText = million(perDay(users));
  const rps = fmt(avgRps(users));
  const growth = `2x ≈ ${fmt(grownRps(users, 2))} · 10x ≈ ${fmt(grownRps(users, 10))} req/s`;
  const body: ReactNode[] = [];

  if (step === 0) {
    const rows: readonly { en: string; bn: string }[] = [
      { en: "Who is it for?", bn: "কার জন্য?" },
      { en: "How big?", bn: "কত বড়?" },
      { en: "Out of scope?", bn: "স্কোপের বাইরে কী?" },
      { en: "Assumptions: written down", bn: "অ্যাসাম্পশন: লেখা" },
    ];
    rows.forEach((row, i) => {
      body.push(<Glyph key={`g${i}`} name="tick" x={302} y={148 + i * 30} size={14} colour="#4f9a58" />);
      body.push(<BoardText key={`t${i}`} x={316} y={152 + i * 30} en={row.en} bn={row.bn} />);
    });
  } else if (step === 1) {
    body.push(<BoardText key="a" x={298} y={152} en={`${users}M users × ${REQS_PER_USER} a day`} bn={`${users}M ব্যবহারকারী × ${REQS_PER_USER} প্রতিদিন`} />);
    body.push(<BoardText key="b" x={298} y={180} en={`= ${perDayText} requests a day`} bn={`= ${perDayText} অনুরোধ প্রতিদিন`} />);
    body.push(<BoardText key="c" x={298} y={208} en={`÷ ${fmt(SECONDS_PER_DAY)} s in a day`} bn={`÷ ${fmt(SECONDS_PER_DAY)} s এক দিনে`} />);
    body.push(<rect key="r" x={296} y={226} width={228} height={34} rx={8} fill="#cfe3b2" stroke="#4f9a58" strokeWidth={2.5} />);
    body.push(<BoardText key="d" x={BOARD_CX} y={249} en={`≈ ${rps} req/s`} bn={`≈ ${rps} req/s`} size={18} weight={800} anchor="middle" />);
  } else if (step === 4) {
    body.push(<MiniBox key="a" cx={350} cy={166} w={84} en="Option A" bn="অপশন A" />);
    body.push(<BoardText key="v" x={BOARD_CX} y={170} en="vs" bn="বনাম" size={11} weight={700} anchor="middle" />);
    body.push(<MiniBox key="b" cx={470} cy={166} w={84} en="Option B" bn="অপশন B" />);
    body.push(<BoardText key="c" x={BOARD_CX} y={224} en="choose one, say why" bn="একটা বেছে কারণ বলুন" anchor="middle" />);
    body.push(<rect key="r" x={296} y={238} width={228} height={30} rx={8} fill="#cfe3b2" stroke="#4f9a58" strokeWidth={2.5} />);
    body.push(<BoardText key="d" x={BOARD_CX} y={258} en={growth} bn={growth} anchor="middle" />);
  } else {
    const mode = step === BREAK_STEP ? "guess" : "normal";
    body.push(<MiniBox key="b1" cx={322} cy={170} en="Clients" bn="ক্লায়েন্ট" mode={mode} />);
    body.push(<Arrow key="a1" x1={356} x2={376} y={170} />);
    body.push(<MiniBox key="b2" cx={410} cy={170} en="Service" bn="সার্ভিস" mode={step === 3 ? "focus" : mode} />);
    body.push(<Arrow key="a2" x1={444} x2={464} y={170} />);
    body.push(<MiniBox key="b3" cx={498} cy={170} en="Storage" bn="স্টোরেজ" mode={mode} />);
    if (step === 2) {
      body.push(<rect key="r" x={330} y={206} width={160} height={30} rx={8} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />);
      body.push(<BoardText key="n" x={BOARD_CX} y={226} en={`≈ ${rps} req/s`} bn={`≈ ${rps} req/s`} size={14} weight={800} anchor="middle" />);
    } else if (step === 3) {
      body.push(<BoardText key="n1" x={BOARD_CX} y={222} en="riskiest part" bn="ঝুঁকির অংশ" size={13} weight={800} anchor="middle" fill="#d0683a" />);
      body.push(<BoardText key="n2" x={BOARD_CX} y={246} en="metrics · logs · redundancy" bn="মেট্রিক · লগ · রিডান্ডেন্সি" anchor="middle" />);
    } else if (step === BREAK_STEP) {
      body.push(<BoardText key="n1" x={BOARD_CX} y={222} en="guessed scope ?" bn="আন্দাজি স্কোপ ?" size={14} weight={800} anchor="middle" fill="#d0683a" />);
      body.push(<BoardText key="n2" x={BOARD_CX} y={246} en="numbers may not fit" bn="সংখ্যা নাও মিলতে পারে" anchor="middle" />);
    } else {
      body.push(<rect key="r" x={330} y={206} width={160} height={30} rx={8} fill="#cfe3b2" stroke="#4f9a58" strokeWidth={2.5} />);
      body.push(<BoardText key="n" x={BOARD_CX} y={226} en={`≈ ${rps} req/s`} bn={`≈ ${rps} req/s`} size={14} weight={800} anchor="middle" />);
      body.push(<BoardText key="g" x={BOARD_CX} y={256} en={growth} bn={growth} anchor="middle" />);
    }
  }

  const stroke = step === BREAK_STEP ? "#d0683a" : "#46413b";
  return (
    <g>
      <line x1={330} y1={BOARD.y1} x2={322} y2={BOARD.y1 + 22} stroke="#46413b" strokeWidth={3} strokeLinecap="round" />
      <line x1={490} y1={BOARD.y1} x2={498} y2={BOARD.y1 + 22} stroke="#46413b" strokeWidth={3} strokeLinecap="round" />
      <rect x={BOARD.x0 + 3} y={BOARD.y0 + 5} width={BOARD.x1 - BOARD.x0} height={BOARD.y1 - BOARD.y0} rx={10} fill="#1d1b18" opacity={0.18} />
      <rect x={BOARD.x0} y={BOARD.y0} width={BOARD.x1 - BOARD.x0} height={BOARD.y1 - BOARD.y0} rx={10} fill="#fffaf2" stroke={stroke} strokeWidth={2.5} />
      <BoardText x={BOARD_CX} y={BOARD.y0 + 20} en="Whiteboard" bn="হোয়াইটবোর্ড" size={11} weight={700} anchor="middle" fill="#8a8176" />
      {body}
    </g>
  );
}

/** One question walks through the five steps of a design answer; a slider sets the user count. */
export function InterviewIntroStage({ step, reduced, onLive }: StageProps) {
  const [users, setUsers] = useState(DEFAULT_USERS_M);
  const label = useBn("A candidate answers a design question in five steps on a whiteboard", "একজন ক্যান্ডিডেট হোয়াইটবোর্ডে পাঁচ ধাপে একটা ডিজাইন প্রশ্নের উত্তর দেয়");
  const group = useBn("Number of users", "ব্যবহারকারীর সংখ্যা");
  const sliderLabel = useBn("Users in millions", "ব্যবহারকারী (million)");
  const current = currentDesign(step);
  const breaking = step === BREAK_STEP;
  const final = step === 6;

  const a = [LAPTOP.x + 80, LAPTOP.y - 22] as const;
  const b = [CUBE.x - CUBE.w - 10, CUBE.y + 8] as const;
  const bend = 0.1;
  const forward = linkPath(a, b, bend);
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  const mid: readonly [number, number] = [r2(0.25 * a[0] + 0.5 * cx + 0.25 * b[0]), r2(0.25 * a[1] + 0.5 * cy + 0.25 * b[1])];
  const linkState = step === 0 ? "request" : step === 1 || final ? "response" : "idle";
  const showDot = !reduced && (step === 0 || step === 1 || final);
  const linkText =
    step === 0
      ? { en: "who? how big?", bn: "কে? কত বড়?" }
      : step === 1 || final
        ? { en: "scope agreed", bn: "স্কোপ ঠিক" }
        : breaking
          ? { en: "no questions", bn: "প্রশ্ন নেই" }
          : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step !== 0 && !final && current !== 4} />
        <Tile x={BOARD_CX} y={305} w={120} active={current >= 1 && current <= 3} />
        <Tile x={CUBE.x} y={CUBE.y + CUBE.w * 0.75} w={CUBE.w * 1.55} active={step === 0 || step === 4} />

        <Link id="interview-intro-link" from={a} to={b} state={linkState} bend={bend} />
        {showDot ? <Traveller path={forward} reverse={linkState === "response"} colour={linkState === "response" ? "#4f9a58" : "#d0683a"} /> : null}
        {linkText ? <Pill className="dts-hop" x={mid[0]} y={mid[1]} en={linkText.en} bn={linkText.bn} tone={linkState === "response" ? "green" : "paper"} /> : null}

        <Whiteboard step={step} users={users} />

        {DESIGN_PILLS.map((p, i) => {
          const skipped = breaking && i === 0;
          const done = isDone(i, step) || current === i;
          return <Pill key={p.en} x={p.x} y={36} en={skipped ? "1 · Skipped" : p.en} bn={skipped ? "1 · বাদ" : p.bn} tone={done ? "green" : "paper"} />;
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step !== 0 && !final && current !== 4} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 80} en="you · candidate" bn="আপনি · ক্যান্ডিডেট" tone="green" />
        {breaking ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 112} en="draws first" bn="আগে আঁকে" /> : null}

        <IsoCube x={CUBE.x} y={CUBE.y} w={CUBE.w} tone="yellow" icon="user" active={step === 0 || step === 4} lines={[<SvgT key="i" en="Interviewer" bn="ইন্টারভিউয়ার" />]} />
        {step === 0 ? <Pill className="dts-hop" x={CUBE.x} y={CUBE.y - CUBE.w * 1.155 - 18} en="acts as customer" bn="কাস্টমারের ভূমিকায়" /> : null}
        {final ? <Pill className="dts-hop" x={CUBE.x} y={CUBE.y - CUBE.w * 1.155 - 18} en="answer fits" bn="উত্তর মেলে" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label className="mb-0 flex items-center justify-between gap-3 text-sm">
          <span>
            <T en="Users" bn="ব্যবহারকারী" />: <strong>{users}M</strong>
          </span>
          <span>
            <T en="Average" bn="গড়" />: <strong>~{fmt(avgRps(users))} req/s</strong>
          </span>
        </label>
        <input
          type="range"
          min={MIN_USERS_M}
          max={MAX_USERS_M}
          step={1}
          value={users}
          aria-label={sliderLabel}
          onChange={(e) => {
            const v = clampUsers(Number(e.target.value));
            setUsers(v);
            onLive(v);
          }}
          className="mt-2 w-full"
          style={{ accentColor: "#d0683a" }}
        />
      </div>
    </div>
  );
}
