"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  CHECKLIST_TOKENS,
  DEFAULT_PCT,
  DEFAULT_PLACE,
  MAX_TOKENS,
  RULES_TOKENS,
  SESSIONS,
  avgTokens,
  checklistLoaded,
  effectivePlace,
  hasChecklist,
  isRelease,
  sessionTokens,
  type Place,
} from "@/lib/visuals/procedural-memory";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 95, y: 190 };
const CLAUDE = { x: 330, y: 105, w: 46 };
const SKILL = { x: 330, y: 265, w: 46 };
const CONTEXT = { x: 600, y: 185, w: 58 };

const BASE_Y = 455;
const COL_W = 34;
const COL_GAP = 14;
const COL_X0 = 230;
const SCALE = 90 / MAX_TOKENS;
const COL_RULES = "#f0c460";
const COL_CHECK = "#d0683a";

/** The rules, the skill and the 10 sessions of the procedural-memory visual. */
export function ProceduralMemoryStage({ step, reduced, onLive }: StageProps) {
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [pct, setPct] = useState(DEFAULT_PCT);
  const eff = effectivePlace(step, place);
  const inSkill = hasChecklist(step) && eff === "skill";
  const inClaude = hasChecklist(step) && eff === "claude";
  const released = step >= 6 && inSkill;
  const avg = avgTokens(step, place, pct);
  const controlsOn = step >= 5;

  const label = useBn(
    `Rules and a skill loading into ten sessions, ${avg} tokens per session on average`,
    `দশটা সেশনে রুল আর স্কিল লোড হচ্ছে, গড়ে সেশনপ্রতি ${avg} টোকেন`,
  );
  const group = useBn("Checklist place and release share", "চেকলিস্টের জায়গা আর রিলিজের ভাগ");
  const claudeLabel = useBn("Checklist in CLAUDE.md", "চেকলিস্ট CLAUDE.md-এ");
  const skillLabel = useBn("Checklist in a skill", "চেকলিস্ট স্কিলে");
  const sliderLabel = useBn("Share of release sessions", "রিলিজ সেশনের ভাগ");

  const chooseClaude = () => { setPlace("claude"); onLive({ place: "claude", pct }); };
  const chooseSkill = () => { setPlace("skill"); onLive({ place: "skill", pct }); };
  const changePct = (value: number) => { setPct(value); onLive({ place, pct: value }); };

  const toContextA = [CLAUDE.x + CLAUDE.w + 10, CLAUDE.y + 5] as const;
  const toContextB = [CONTEXT.x - CONTEXT.w - 12, CONTEXT.y - 10] as const;
  const skillA = [SKILL.x + SKILL.w + 10, SKILL.y - 3] as const;
  const skillB = [CONTEXT.x - CONTEXT.w - 12, CONTEXT.y + 12] as const;
  const lapA1 = [LAPTOP.x + 80, LAPTOP.y - 15] as const;
  const lapB1 = [CLAUDE.x - CLAUDE.w - 10, CLAUDE.y + 10] as const;
  const lapA2 = [LAPTOP.x + 80, LAPTOP.y + 15] as const;
  const lapB2 = [SKILL.x - SKILL.w - 10, SKILL.y - 5] as const;
  const mid = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;
  const m1 = mid(lapA1, lapB1);
  const m2 = mid(lapA2, lapB2);
  const m3 = mid(toContextA, toContextB);
  const m4 = mid(skillA, skillB);
  const claudeLinkOn = step >= 1;
  const skillLinkOn = released;

  const avgY = Math.round((BASE_Y - avg * SCALE) * 100) / 100;
  const colsEnd = COL_X0 + SESSIONS * COL_W + (SESSIONS - 1) * COL_GAP;

  const claudeNote = inClaude ? { en: "3 rules + checklist", bn: "3 রুল + চেকলিস্ট" } : { en: "3 rules", bn: "3টি রুল" };
  const ctxTokens = inClaude ? `${RULES_TOKENS + CHECKLIST_TOKENS}` : inSkill ? `${RULES_TOKENS} (${RULES_TOKENS + CHECKLIST_TOKENS} on release)` : `${RULES_TOKENS}`;
  const ctxTokensBn = inSkill ? `${RULES_TOKENS} (রিলিজে ${RULES_TOKENS + CHECKLIST_TOKENS})` : ctxTokens;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step >= 1} />
        <Tile x={CLAUDE.x} y={CLAUDE.y + CLAUDE.w * 0.75} w={CLAUDE.w * 1.55} active={step <= 4} />
        <Tile x={SKILL.x} y={SKILL.y + SKILL.w * 0.75} w={SKILL.w * 1.55} active={inSkill} />
        <Tile x={CONTEXT.x} y={CONTEXT.y + CONTEXT.w * 0.75} w={CONTEXT.w * 1.55} active={step >= 1} />

        <Link id="pm-link-start" from={lapA1} to={lapB1} state={claudeLinkOn ? "request" : "idle"} bend={0} />
        <Link id="pm-link-release" from={lapA2} to={lapB2} state={skillLinkOn ? "request" : "skipped"} bend={0} />
        <Link id="pm-link-rules" from={toContextA} to={toContextB} state={claudeLinkOn ? "response" : "idle"} bend={0} />
        <Link id="pm-link-skill" from={skillA} to={skillB} state={skillLinkOn ? "response" : "skipped"} bend={0} />
        {!reduced && claudeLinkOn ? <Traveller path={linkPath(toContextA, toContextB, 0)} colour="#4f9a58" /> : null}
        {!reduced && skillLinkOn ? <Traveller path={linkPath(lapA2, lapB2, 0)} colour="#d0683a" /> : null}
        {!reduced && skillLinkOn ? <Traveller path={linkPath(skillA, skillB, 0)} colour="#4f9a58" /> : null}
        {claudeLinkOn ? <Pill className="dts-hop" x={m1[0]} y={m1[1]} en="session" bn="সেশন" /> : null}
        {claudeLinkOn ? <Pill className="dts-hop" x={m3[0]} y={m3[1]} en="every session" bn="প্রতি সেশনে" tone="green" /> : null}
        {skillLinkOn ? <Pill className="dts-hop" x={m2[0]} y={m2[1]} en="release" bn="রিলিজ" /> : null}
        {skillLinkOn ? <Pill className="dts-hop" x={m4[0]} y={m4[1]} en="only on release" bn="শুধু রিলিজে" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 1} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · session" bn="আপনি · সেশন" tone="green" />

        <IsoCube x={CLAUDE.x} y={CLAUDE.y} w={CLAUDE.w} tone="yellow" icon="steps" active={step <= 4} lines={[<SvgT key="a" en="CLAUDE.md" bn="CLAUDE.md" />]} />
        <Pill className="dts-hop" x={CLAUDE.x} y={CLAUDE.y - CLAUDE.w * 1.155 - 18} en={claudeNote.en} bn={claudeNote.bn} />

        <IsoCube x={SKILL.x} y={SKILL.y} w={SKILL.w} tone="violet" icon="plus" active={inSkill} dim={!inSkill} lines={[<SvgT key="a" en="Skill" bn="স্কিল" />]} />
        {inSkill ? <Pill className="dts-hop" x={SKILL.x} y={SKILL.y - SKILL.w * 1.155 - 18} en={`checklist · ${CHECKLIST_TOKENS}`} bn={`চেকলিস্ট · ${CHECKLIST_TOKENS}`} tone={released ? "green" : "paper"} /> : null}

        <IsoCube x={CONTEXT.x} y={CONTEXT.y} w={CONTEXT.w} tone="blue" icon="db" active={step >= 1} dim={step < 1} lines={[<SvgT key="a" en="Session" bn="সেশন" />, <SvgT key="b" en="context" bn="কনটেক্সট" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={CONTEXT.x} y={CONTEXT.y - CONTEXT.w * 1.155 - 18} en={`${ctxTokens} tokens`} bn={`${ctxTokensBn} টোকেন`} /> : null}
        {step === 2 ? <Pill className="dts-hop" x={CONTEXT.x} y={CONTEXT.y + CONTEXT.w * 1.155 + 22} en="edit not blocked" bn="বদল আটকায়নি" /> : null}
        {step === 3 ? <Pill className="dts-hop" x={CONTEXT.x} y={CONTEXT.y + CONTEXT.w * 1.155 + 22} en="hook blocks edit" bn="হুক আটকায়" tone="green" /> : null}
        {step === 3 ? <Glyph3 x={CONTEXT.x + CONTEXT.w + 30} y={CONTEXT.y} /> : null}

        <Pill x={110} y={385} en={`rules · ${RULES_TOKENS}`} bn={`রুল · ${RULES_TOKENS}`} />
        <rect x={20} y={379} width={12} height={12} fill={COL_RULES} stroke="#46413b" strokeWidth={1.5} />
        {hasChecklist(step) ? <Pill x={110} y={420} en={`checklist · ${CHECKLIST_TOKENS}`} bn={`চেকলিস্ট · ${CHECKLIST_TOKENS}`} /> : null}
        {hasChecklist(step) ? <rect x={20} y={414} width={12} height={12} fill={COL_CHECK} stroke="#46413b" strokeWidth={1.5} /> : null}

        <path d={`M${COL_X0 - 10} ${BASE_Y}H${colsEnd + 10}`} stroke="#46413b" strokeWidth={2} strokeLinecap="round" />
        {Array.from({ length: SESSIONS }, (_, i) => {
          const release = isRelease(i, pct);
          const x = COL_X0 + i * (COL_W + COL_GAP);
          const rulesH = RULES_TOKENS * SCALE;
          const checkH = checklistLoaded(step, place, release) ? CHECKLIST_TOKENS * SCALE : 0;
          const total = sessionTokens(step, place, release) * SCALE;
          return (
            <g key={i}>
              <rect x={x} y={BASE_Y - rulesH} width={COL_W} height={rulesH} fill={COL_RULES} stroke="#46413b" strokeWidth={1.5} />
              {checkH > 0 ? <rect x={x} y={BASE_Y - total} width={COL_W} height={checkH} fill={COL_CHECK} stroke="#46413b" strokeWidth={1.5} /> : null}
              {step >= 5 && release ? <circle cx={x + COL_W / 2} cy={BASE_Y + 16} r={5} fill="#4f9a58" stroke="#1d1b18" strokeWidth={1.5} /> : null}
            </g>
          );
        })}
        {hasChecklist(step) ? (
          <>
            <path d={`M${COL_X0 - 10} ${avgY}H${colsEnd + 10}`} stroke="#1d1b18" strokeWidth={1.5} strokeDasharray="5 5" fill="none" />
            <Pill x={colsEnd + 48} y={avgY} en={`avg ${avg}`} bn={`গড় ${avg}`} tone="green" />
          </>
        ) : null}
        <Pill x={COL_X0 + 100} y={340} en="10 sessions" bn="১০টা সেশন" />
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={place === "claude"} aria-label={claudeLabel} disabled={!controlsOn} onClick={chooseClaude}>
          <T en="In CLAUDE.md" bn="CLAUDE.md-এ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={place === "skill"} aria-label={skillLabel} disabled={!controlsOn} onClick={chooseSkill}>
          <T en="In a skill" bn="স্কিলে" />
        </button>
        <label>
          <T en="Release sessions" bn="রিলিজ সেশন" /> {pct}%{" "}
          <input type="range" min={0} max={100} step={10} value={pct} aria-label={sliderLabel} disabled={!controlsOn} onChange={(e) => changePct(Number(e.target.value))} />
        </label>
      </div>
    </div>
  );
}

/** A small shield beside the context cube: the hook. */
function Glyph3({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x} ${y - 20}L${x + 18} ${y - 12}V${y + 4}Q${x + 18} ${y + 18} ${x} ${y + 24}Q${x - 18} ${y + 18} ${x - 18} ${y + 4}V${y - 12}Z`} fill="#cfe3b2" stroke="#1d1b18" strokeWidth={2} strokeLinejoin="round" />
      <path d={`M${x - 7} ${y + 3}L${x - 2} ${y + 9}L${x + 8} ${y - 5}`} fill="none" stroke="#1d1b18" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}
