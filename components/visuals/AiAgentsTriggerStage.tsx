"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { changedCount, firstInputAt, matchCount, sourceAt, startUtc, statusAt, CRON, type Mode, type Source, type Status } from "@/lib/visuals/ai-agents-trigger";
import type { IconName } from "./icons";
import { Glyph, IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Bi = { en: string; bn: string };

const BEND = 0.1;
const AGENT = { x: 650, y: 250, w: 62 };
const ROWS: Record<Exclude<Source, "bot">, { y: number; end: Pt; tone: Tone; icon: IconName; face: readonly [Bi, Bi] | null }> = {
  person: { y: 85, end: [586, 222], tone: "green", icon: "user", face: null },
  event: { y: 215, end: [586, 241], tone: "blue", icon: "globe", face: [{ en: "GitHub", bn: "GitHub" }, { en: "event", bn: "ইভেন্ট" }] },
  schedule: { y: 325, end: [586, 260], tone: "violet", icon: "clock", face: [{ en: "Schedule", bn: "শিডিউল" }, { en: "06:00 UTC", bn: "06:00 UTC" }] },
  parent: { y: 430, end: [586, 279], tone: "green", icon: "steps", face: [{ en: "Parent", bn: "প্যারেন্ট" }, { en: "agent", bn: "এজেন্ট" }] },
};
const ORDER: readonly Exclude<Source, "bot">[] = ["person", "event", "schedule", "parent"];
const SRC_X = 40;
const startPoint = (id: Exclude<Source, "bot">): Pt => (id === "person" ? [205, ROWS.person.y + 8] : [SRC_X + 132, ROWS[id].y]);

/** A point on a link at t (0 to 1), rounded so the server and the browser agree. */
function at(a: Pt, b: Pt, t: number): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * BEND;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * BEND;
  const u = 1 - t;
  const x = u * u * a[0] + 2 * u * t * cx + t * t * b[0];
  const y = u * u * a[1] + 2 * u * t * cy + t * t * b[1];
  return [Math.round(x * 100) / 100, Math.round(y * 100) / 100];
}

type LinkPill = { t: number; en: string; bn: string; tone?: "paper" | "green"; dy?: number };

/** The labels on the link of the source shown at this step. */
function pillsFor(step: number, mode: Mode): readonly LinkPill[] {
  const files = `${matchCount(mode)} / ${changedCount(mode)}`;
  switch (step) {
    case 0:
      return [{ t: 0.5, en: "@claude comment", bn: "@claude comment" }];
    case 1:
      return [{ t: 0.3, en: "@claude comment", bn: "@claude comment" }, { t: 0.7, en: "write access ✓", bn: "write access ✓", tone: "green" }];
    case 2:
      return [{ t: 0.5, en: "pull_request", bn: "pull_request" }];
    case 3:
      return [
        { t: 0.3, en: "pull_request", bn: "pull_request" },
        { t: 0.68, en: "paths: tests/", bn: "paths: tests/", tone: matchCount(mode) > 0 ? "green" : "paper" },
        { t: 0.68, en: `${files} files match`, bn: `${files} ফাইল মেলে`, dy: 32 },
      ];
    case 4:
      return [{ t: 0.3, en: `cron ${CRON}`, bn: `cron ${CRON}` }, { t: 0.72, en: "no author check", bn: "লেখক যাচাই নেই" }];
    case 5:
      return [{ t: 0.3, en: "06:00 UTC", bn: "06:00 UTC" }, { t: 0.72, en: `starts ~${startUtc(5)}`, bn: `শুরু ~${startUtc(5)}`, tone: "green" }];
    case 6:
      return [{ t: 0.3, en: "task", bn: "টাস্ক (task)" }, { t: 0.72, en: "returns a summary", bn: "সারাংশ ফেরত" }];
    default:
      return [{ t: 0.3, en: "@claude comment", bn: "@claude comment" }, { t: 0.62, en: "bot: not allowed", bn: "bot: অনুমতি নেই" }];
  }
}

const STATUS_PILL: Record<Status, { en: string; bn: string; tone: "paper" | "green" }> = {
  pending: { en: "waiting…", bn: "অপেক্ষা…", tone: "paper" },
  started: { en: "run started", bn: "run শুরু", tone: "green" },
  skipped: { en: "no run", bn: "run নেই", tone: "paper" },
  refused: { en: "refused", bn: "বাতিল", tone: "paper" },
};

const INPUT_TEXT: Record<string, Bi> = {
  request: { en: "request", bn: "অনুরোধ" },
  "event facts": { en: "event facts", bn: "event-এর তথ্য" },
  "saved prompt": { en: "saved prompt", bn: "সেভ করা prompt" },
  task: { en: "task", bn: "টাস্ক" },
};

/** A small red cross: "this path is closed". */
function Stop({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill="#fffaf2" stroke="#d0683a" strokeWidth={3} />
      <path d={`M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`} stroke="#d0683a" strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

/** Four sources start one agent. A switch changes the pull request: it touches tests/ or only docs/. */
export function AiAgentsTriggerStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("tests");
  const current = sourceAt(step);
  const status = statusAt(step, mode);
  const input = firstInputAt(step, mode);
  const inputText = input ? INPUT_TEXT[input] : null;
  const row = current === "bot" ? ROWS.person : ROWS[current];
  const rowId: Exclude<Source, "bot"> = current === "bot" ? "person" : current;
  const a = startPoint(rowId);
  const b = row.end;
  const forward = linkPath(a, b, BEND);
  const pills = pillsFor(step, mode);
  const closed = status === "skipped" || status === "refused";
  const stopAt = at(a, b, 0.9);
  const state = closed ? "skipped" : status === "started" ? "response" : "request";
  const showDot = !reduced && !closed;
  const personName: Bi = current === "bot" ? { en: "bot · actor", bn: "bot · অ্যাক্টর" } : { en: "you · person", bn: "আপনি · ব্যক্তি" };
  const sp = STATUS_PILL[status];
  const label = useBn("Four triggers start one agent: a person, an event, a schedule, another agent", "চারটা trigger একটা agent চালু করে: ব্যক্তি, event, schedule, আরেকটা agent");
  const group = useBn("Pull request changes", "pull request-এ কী বদলায়");
  const testsLabel = useBn("Changes tests/", "tests/ বদলায়");
  const docsLabel = useBn("Only docs/", "শুধু docs/");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={AGENT.x} y={AGENT.y + AGENT.w * 0.75} w={AGENT.w * 1.6} active={status === "started"} />
        <Tile x={120} y={ROWS.person.y + 28} w={104} active={rowId === "person"} />
        {ORDER.slice(1).map((id) => (
          <Tile key={id} x={SRC_X + 80} y={ROWS[id].y + 30} w={62} active={rowId === id} />
        ))}

        {ORDER.map((id) => {
          const isCurrent = id === rowId;
          const s = startPoint(id);
          const e = ROWS[id].end;
          return <Link key={id} id={`trigger-link-${id}`} from={s} to={e} bend={BEND} state={isCurrent ? state : "idle"} />;
        })}
        {showDot ? <Traveller path={forward} colour={status === "started" ? "#4f9a58" : "#d0683a"} /> : null}
        {closed ? <Stop x={stopAt[0]} y={stopAt[1]} /> : null}

        <IsoLaptop x={120} y={ROWS.person.y} active={rowId === "person"} />
        <Pill x={120} y={ROWS.person.y + 66} en={personName.en} bn={personName.bn} tone={current === "bot" ? "paper" : "green"} />
        {ORDER.slice(1).map((id) => {
          const r = ROWS[id];
          const face = r.face ?? [];
          return <IsoCube key={id} x={SRC_X + 80} y={r.y} w={40} tone={r.tone} icon={r.icon} active={rowId === id} dim={rowId !== id} lines={face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />;
        })}

        {pills.map((p) => {
          const pt = at(a, b, p.t);
          return <Pill key={`${p.en}-${p.t}-${p.dy ?? 0}`} className="dts-hop" x={pt[0]} y={pt[1] + (p.dy ?? 0)} en={p.en} bn={p.bn} tone={p.tone ?? "paper"} />;
        })}

        <IsoCube x={AGENT.x} y={AGENT.y} w={AGENT.w} tone="yellow" icon="server" active={status === "started"} dim={closed} lines={[<SvgT key="a" en="Agent" bn="এজেন্ট" />]} />
        {inputText ? <Pill className="dts-hop" x={AGENT.x} y={AGENT.y - AGENT.w * 1.155 - 22} en={`input: ${inputText.en}`} bn={`ইনপুট: ${inputText.bn}`} /> : null}
        <Pill className="dts-hop" x={AGENT.x} y={AGENT.y + AGENT.w * 1.155 + 24} en={sp.en} bn={sp.bn} tone={sp.tone} />
        {status === "started" ? <Glyph name="tick" x={AGENT.x + 48} y={AGENT.y - 52} size={20} colour="#4f9a58" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "tests"} aria-label={testsLabel} onClick={() => { setMode("tests"); onLive("tests"); }}>
          <T en="PR changes tests/" bn="PR: tests/ বদলায়" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "docs"} aria-label={docsLabel} onClick={() => { setMode("docs"); onLive("docs"); }}>
          <T en="PR changes only docs/" bn="PR: শুধু docs/" />
        </button>
      </div>
    </div>
  );
}
