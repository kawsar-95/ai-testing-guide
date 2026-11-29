"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  AGENT_IDS,
  FAKE_ID,
  MULTI,
  SINGLE,
  SOURCES,
  badClaimLive,
  missingSources,
  planted,
  reachedAgent,
  receivedByWriter,
  researcherList,
  verdict,
  writerCites,
  type AgentId,
} from "@/lib/visuals/multi-agent-cascade";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text = { en: string; bn: string };

const CUBES: Record<AgentId, { x: number; tone: Tone; icon: IconName; name: Text; role: Text }> = {
  researcher: { x: 85, tone: "blue", icon: "db", name: { en: "Researcher", bn: "রিসার্চার" }, role: { en: "gathers", bn: "সংগ্রহ করে" } },
  writer: { x: 285, tone: "violet", icon: "steps", name: { en: "Writer", bn: "রাইটার" }, role: { en: "drafts", bn: "খসড়া লেখে" } },
  reviewer: { x: 485, tone: "yellow", icon: "tick", name: { en: "Reviewer", bn: "রিভিউয়ার" }, role: { en: "checks", bn: "যাচাই করে" } },
  publisher: { x: 685, tone: "green", icon: "globe", name: { en: "Publisher", bn: "পাবলিশার" }, role: { en: "posts", bn: "প্রকাশ করে" } },
};
const Y = 190;
const W = 46;
const H = Math.round(W * 1.155);
/** The step at which each link first carries something, and the link a dot runs on at each step. */
const LINK_START = [1, 2, 5] as const;
const DOT_LINK = [-1, 0, 1, 0, 1, 2, 2, -1] as const;
const BAD_FILL = "#f6d2c0";
const BAD_STROKE = "#d0683a";

/** A pill for the planted source: same shape as Pill, in the request colour. */
function BadPill({ x, y, en, bn, className }: { x: number; y: number; en: string; bn: string; className?: string }) {
  const width = Math.max(en.length, bn.length) * 7.4 + 24;
  return (
    <g className={className}>
      <rect x={x - width / 2 + 1.5} y={y - 13 + 2.5} width={width} height="26" rx="13" fill="#1d1b18" />
      <rect x={x - width / 2} y={y - 13} width={width} height="26" rx="13" fill={BAD_FILL} stroke={BAD_STROKE} strokeWidth="2" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** One cell of the trace: the agent and what went in or out of it. */
function TraceCell({ x, name, en, bn, bad }: { x: number; name: Text; en: string; bn: string; bad: boolean }) {
  return (
    <g>
      <rect x={x - 80} y={382} width={160} height={46} rx={8} fill={bad ? BAD_FILL : "#eaf4d8"} stroke={bad ? BAD_STROKE : "#7fc278"} strokeWidth={2} />
      <text x={x} y={400} textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d1b18">
        <SvgT en={name.en} bn={name.bn} />
      </text>
      <text x={x} y={418} textAnchor="middle" fontSize="11" fill="#1d1b18">
        <SvgT en={en} bn={bn} />
      </text>
    </g>
  );
}

/** The pipeline of four agents, with a switch for the reviewer's source check. */
export function MultiAgentCascadeStage({ step, reduced, onLive }: StageProps) {
  const [checkOn, setCheckOn] = useState(true);
  const list = researcherList(step);
  const cites = writerCites(step);
  const given = verdict(step, checkOn);
  const reached = reachedAgent(step, checkOn);
  const live = badClaimLive(step, checkOn);
  const blocked = step >= 6 && !live && given === "reject";
  const bad = planted(step);
  const current: number = DOT_LINK[Math.max(0, Math.min(step, 7))] ?? -1;
  const activeAgent = [0, 1, 1, 0, 1, 2, 3, -1][Math.max(0, Math.min(step, 7))] ?? -1;
  const realIds = list.filter((id) => SOURCES.includes(id)).join(" ");
  const citedIds = cites.join(" ");
  const missing = missingSources(cites);
  const linkBad = [bad, missing.length > 0, given === "pass" && missing.length > 0] as const;

  const label = useBn(
    `Four agents in a row: researcher, writer, reviewer, publisher. Reviewer check ${checkOn ? "on" : "off"}`,
    `চারটা agent পরপর: রিসার্চার, রাইটার, রিভিউয়ার, পাবলিশার। রিভিউয়ারের চেক ${checkOn ? "চালু" : "বন্ধ"}`,
  );
  const group = useBn("Reviewer source check", "রিভিউয়ারের সোর্স চেক");
  const onText = useBn("Check on", "চেক চালু");
  const offText = useBn("Check off", "চেক বন্ধ");
  const nFindings = list.length;
  const received = receivedByWriter(step);

  const noteResearcher: { text: Text; bad: boolean } = {
    text: { en: `${nFindings} findings${bad ? " · 1 fake" : ""}`, bn: `${nFindings}টা finding${bad ? " · ১টা ভুয়া" : ""}` },
    bad,
  };
  const noteWriter: { text: Text; bad: boolean } | null =
    step >= 4
      ? { text: { en: `cites ${FAKE_ID} · sure`, bn: `${FAKE_ID} উদ্ধৃত · নিশ্চিত` }, bad: true }
      : step === 2
        ? { text: { en: `cites ${citedIds}`, bn: `উদ্ধৃত ${citedIds}` }, bad: false }
        : step >= 1
          ? { text: { en: `got ${received} of ${nFindings} · ids ok`, bn: `পেল ${received}/${nFindings} · id ঠিক` }, bad: false }
          : null;
  const noteReviewer: { text: Text; bad: boolean } | null =
    given === null
      ? null
      : given === "reject"
        ? { text: { en: `${FAKE_ID} not in list`, bn: `${FAKE_ID} তালিকায় নেই` }, bad: false }
        : { text: { en: "ids not checked", bn: "id মেলানো হয়নি" }, bad: missing.length > 0 };
  const notePublisher: { text: Text; bad: boolean } | null =
    step < 6 ? null : live ? { text: { en: `${FAKE_ID} posted live`, bn: `${FAKE_ID} চালু হলো` }, bad: true } : { text: { en: "nothing posted", bn: "কিছু প্রকাশ হয়নি" }, bad: false };
  const notes: Record<AgentId, { text: Text; bad: boolean } | null> = { researcher: noteResearcher, writer: noteWriter, reviewer: noteReviewer, publisher: notePublisher };

  const outside: Text = live
    ? { en: "Seen from outside: the final post looks fine", bn: "বাইরে থেকে: শেষ পোস্ট ঠিকই দেখায়" }
    : { en: "Seen from outside: nothing was posted", bn: "বাইরে থেকে: কিছুই প্রকাশ হয়নি" };
  const tokensText: Text = {
    en: `chain ${MULTI.tokens} tokens · one agent ${SINGLE.tokens} (illustrative)`,
    bn: `চেইন ${MULTI.tokens} টোকেন · একটা agent ${SINGLE.tokens} (উদাহরণ)`,
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {AGENT_IDS.map((id, k) => (
          <Tile key={id} x={CUBES[id].x} y={Y + Math.round(W * 0.75)} w={Math.round(W * 1.55)} active={k === activeAgent} />
        ))}

        {[0, 1, 2].map((i) => {
          const from = CUBES[AGENT_IDS[i] as AgentId].x + W + 10;
          const to = CUBES[AGENT_IDS[i + 1] as AgentId].x - W - 10;
          const isReached = step >= (LINK_START[i] ?? 99);
          const a = [from, Y] as const;
          const b = [to, Y] as const;
          const path = linkPath(a, b, 0);
          const state = !isReached ? "idle" : linkBad[i] ? "request" : "response";
          const mid = Math.round((from + to) / 2);
          const pillText: Text | null =
            i === 0 ? { en: realIds, bn: realIds } : i === 1 ? { en: SOURCES.join(" "), bn: SOURCES.join(" ") } : given === "reject" ? { en: "reject", bn: "বাতিল" } : { en: "pass", bn: "পাস" };
          return (
            <g key={i}>
              <Link id={`mac-link-${i}`} from={a} to={b} state={state} bend={0} />
              {!reduced && current === i ? <Traveller path={path} colour={linkBad[i] ? "#d0683a" : "#4f9a58"} /> : null}
              {isReached && pillText ? <Pill className="dts-hop" x={mid} y={Y - 24} en={pillText.en} bn={pillText.bn} tone={i === 2 && given === "reject" ? "green" : "paper"} /> : null}
              {isReached && ((i === 0 && bad) || (i === 1 && missing.length > 0)) ? <BadPill className="dts-hop" x={mid} y={Y + 24} en={`+ ${FAKE_ID}`} bn={`+ ${FAKE_ID}`} /> : null}
            </g>
          );
        })}

        {AGENT_IDS.map((id, k) => {
          const c = CUBES[id];
          const note = notes[id];
          const second: Text = id === "reviewer" ? (checkOn ? { en: "check on", bn: "চেক চালু" } : { en: "check off", bn: "চেক বন্ধ" }) : c.role;
          const dimmed = k > reached || (id === "publisher" && blocked);
          return (
            <g key={id}>
              <IsoCube x={c.x} y={Y} w={W} tone={c.tone} icon={c.icon} active={k === activeAgent} dim={dimmed} lines={[<SvgT key="a" en={c.name.en} bn={c.name.bn} />, <SvgT key="b" en={second.en} bn={second.bn} />]} />
              {note && (id !== "reviewer" || step >= 5) ? (
                note.bad ? (
                  <BadPill className="dts-hop" x={c.x} y={Y - H - 18} en={note.text.en} bn={note.text.bn} />
                ) : (
                  <Pill className="dts-hop" x={c.x} y={Y - H - 18} en={note.text.en} bn={note.text.bn} tone={id === "reviewer" || id === "publisher" ? "green" : "paper"} />
                )
              ) : null}
            </g>
          );
        })}
        {given !== null ? (
          <Pill className="dts-hop" x={CUBES.reviewer.x} y={Y + H + 22} en={given === "reject" ? "rejected" : "passed"} bn={given === "reject" ? "বাতিল" : "পাস"} tone={given === "reject" ? "green" : "paper"} />
        ) : null}

        {step >= 6 ? (
          <g>
            <rect x={190} y={300} width={420} height={40} rx={10} fill={live ? "#fffaf2" : "#eaf4d8"} stroke="#46413b" strokeWidth={2} />
            <text x={400} y={325} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1d1b18">
              <SvgT en={outside.en} bn={outside.bn} />
            </text>
          </g>
        ) : null}

        {step >= 7 ? (
          <g>
            <text x={10} y={370} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="trace: what went in and out" bn="trace: কী ঢুকল আর কী বের হলো" />
            </text>
            <TraceCell x={CUBES.researcher.x} name={CUBES.researcher.name} en={`out: ${list.join(" ")}`} bn={`আউট: ${list.join(" ")}`} bad={bad} />
            <TraceCell x={CUBES.writer.x} name={CUBES.writer.name} en={`cites: ${citedIds}`} bn={`উদ্ধৃত: ${citedIds}`} bad={missing.length > 0} />
            <TraceCell
              x={CUBES.reviewer.x}
              name={CUBES.reviewer.name}
              en={given === "reject" ? `rejects ${FAKE_ID}` : "no source check"}
              bn={given === "reject" ? `${FAKE_ID} বাতিল` : "সোর্স চেক নেই"}
              bad={given !== "reject"}
            />
            <TraceCell x={CUBES.publisher.x} name={CUBES.publisher.name} en={live ? `posted ${FAKE_ID}` : "posted nothing"} bn={live ? `${FAKE_ID} প্রকাশ` : "কিছু প্রকাশ হয়নি"} bad={live} />
            <text x={400} y={458} textAnchor="middle" fontSize="12" fill="#34302b">
              <SvgT en={tokensText.en} bn={tokensText.bn} />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={checkOn} aria-label={onText} onClick={() => { setCheckOn(true); onLive(true); }}>
          <T en="Check on" bn="চেক চালু" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!checkOn} aria-label={offText} onClick={() => { setCheckOn(false); onLive(false); }}>
          <T en="Check off" bn="চেক বন্ধ" />
        </button>
      </div>
    </div>
  );
}
