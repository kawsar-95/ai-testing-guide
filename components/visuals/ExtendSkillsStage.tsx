"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import {
  ALLOWED_TOOLS,
  CONTEXT_CAPACITY_LINES,
  DESC_LINES,
  SKILLS,
  STEP,
  USED_SKILL,
  bodiesLoaded,
  descriptionCount,
  descriptionInContext,
  preApproved,
  usedBodyLines,
  type SkillId,
} from "@/lib/visuals/extend-skills";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 110, y: 200 };
const CTX = { x: 390, y: 200, w: 62 };
const SKILL_X = 680;
const SKILL_W = 38;
const SKILL_Y: Record<SkillId, number> = { "find-bug": 85, "test-design": 205, "analyze-security": 325 };

const BAR = { x: 160, y: 440, h: 22, perLine: 12 };

/** The context cube (Claude), the three skills, and a bar that shows what each costs in context. */
export function ExtendSkillsStage({ step, reduced, onLive }: StageProps) {
  const [hidden, setHidden] = useState(false);
  const descs = descriptionCount(hidden);
  const loaded = bodiesLoaded(step);
  const bodyLines = usedBodyLines();
  const tools = preApproved(step);
  const asked = step >= STEP.ask;
  const picked = step >= STEP.pick;
  const loading = step === STEP.load;

  const label = useBn(
    `Skills in context: ${descs} descriptions, ${loaded} full body loaded`,
    `কনটেক্সটে স্কিল: ${descs}টি বিবরণ, ${loaded}টি পুরো বডি লোড`,
  );
  const group = useBn("disable-model-invocation for find-bug", "find-bug-এর জন্য disable-model-invocation");
  const offText = useBn("Default: Claude can start it", "ডিফল্ট: Claude চালাতে পারে");
  const onText = useBn("disable-model-invocation: true (you only)", "disable-model-invocation: true (শুধু আপনি)");

  const reqA = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const reqB = [CTX.x - CTX.w - 10, CTX.y] as const;
  const reqPath = linkPath(reqA, reqB, 0.18);
  const resPath = linkPath(reqB, reqA, 0.18);
  const reqMid = [(reqA[0] + reqB[0]) / 2, reqA[1] - 26] as const;

  const skillEnd = [CTX.x + CTX.w + 10, CTX.y] as const;
  const skillStart = (id: SkillId) => [SKILL_X - SKILL_W - 10, SKILL_Y[id]] as const;

  const askEn = hidden ? "/find-bug checkout.js" : "find bugs in checkout.js";
  const askBn = hidden ? "চালান /find-bug" : "checkout.js-এ বাগ খুঁজুন";

  const slivers = SKILLS.filter((s) => descriptionInContext(s.id, hidden));
  const bodyX = BAR.x + descs * DESC_LINES * BAR.perLine;
  const trans = reduced ? undefined : { transition: "width 300ms ease, x 300ms ease" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === STEP.ask || step === STEP.end} />
        <Tile x={CTX.x} y={CTX.y + CTX.w * 0.75} w={CTX.w * 1.55} active />
        {SKILLS.map((s) => (
          <Tile key={s.id} x={SKILL_X} y={SKILL_Y[s.id] + SKILL_W * 0.75} w={SKILL_W * 1.55} active={picked && s.id === USED_SKILL} />
        ))}

        {/* You and Claude: the request goes in, the result comes back. */}
        <Link id="skills-req" from={reqA} to={reqB} state={step === STEP.ask ? "request" : "idle"} bend={0.18} />
        <Link id="skills-res" from={reqB} to={reqA} state={step === STEP.run ? "response" : "idle"} bend={0.18} />
        {!reduced && step === STEP.ask ? <Traveller path={reqPath} colour="#d0683a" /> : null}
        {!reduced && step === STEP.run ? <Traveller path={resPath} colour="#4f9a58" /> : null}
        {step === STEP.ask ? <Pill className="dts-hop" x={reqMid[0]} y={reqMid[1]} en="request" bn="অনুরোধ" /> : null}
        {step === STEP.run ? <Pill className="dts-hop" x={reqMid[0]} y={reqMid[1]} en="result" bn="ফলাফল" tone="green" /> : null}

        {/* The skills flow into context: a description at the start, the body on use. */}
        {SKILLS.map((s) => {
          const a = skillStart(s.id);
          const inCtx = descriptionInContext(s.id, hidden);
          const isUsed = s.id === USED_SKILL;
          const descFlow = step === STEP.start && inCtx;
          const bodyFlow = loading && isUsed;
          const state = descFlow || bodyFlow ? "response" : "idle";
          const path = linkPath(a, skillEnd, 0);
          const midY = (a[1] + skillEnd[1]) / 2;
          return (
            <g key={s.id}>
              <Link id={`skills-link-${s.id}`} from={a} to={skillEnd} state={inCtx || bodyFlow ? state : "skipped"} bend={0} />
              {!reduced && (descFlow || bodyFlow) ? <Traveller path={path} colour="#4f9a58" /> : null}
              {descFlow ? <Pill className="dts-hop" x={(a[0] + skillEnd[0]) / 2} y={midY} en={`${DESC_LINES} line`} bn={`${DESC_LINES} লাইন`} /> : null}
              {bodyFlow ? <Pill className="dts-hop" x={(a[0] + skillEnd[0]) / 2} y={midY} en={`${bodyLines} lines`} bn={`${bodyLines} লাইন`} tone="green" /> : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={asked} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="you" bn="আপনি" tone="green" />
        {asked ? <Pill className="dts-hop" x={LAPTOP.x + 8} y={88} en={askEn} bn={askBn} /> : null}

        <IsoCube x={CTX.x} y={CTX.y} w={CTX.w} tone="yellow" icon="level" active={step === STEP.load || step === STEP.run} lines={[<SvgT key="a" en="Claude" bn="Claude" />, <SvgT key="b" en="context" bn="কনটেক্সট" />]} />
        <Pill className="dts-hop" x={CTX.x} y={CTX.y - CTX.w * 1.155 - 18} en={`${descs} descriptions`} bn={`${descs}টি বিবরণ`} />
        {step === STEP.pick ? <Pill className="dts-hop" x={CTX.x} y={CTX.y + CTX.w * 1.155 + 18} en={hidden ? "you typed /find-bug" : "matches a description"} bn={hidden ? "আপনি /find-bug দিলেন" : "বিবরণ মিলে গেছে"} tone="green" /> : null}
        {step === STEP.load ? <Pill className="dts-hop" x={CTX.x} y={CTX.y + CTX.w * 1.155 + 18} en="SKILL.md loaded" bn="SKILL.md লোড হলো" tone="green" /> : null}
        {step === STEP.approve ? <Pill className="dts-hop" x={CTX.x} y={CTX.y + CTX.w * 1.155 + 18} en="no permission prompts" bn="অনুমতির প্রম্পট নেই" tone="green" /> : null}
        {step === STEP.run ? <Pill className="dts-hop" x={CTX.x} y={CTX.y + CTX.w * 1.155 + 18} en="follows the SKILL.md" bn="SKILL.md মেনে চলে" /> : null}
        {step === STEP.end ? <Pill className="dts-hop" x={CTX.x} y={CTX.y + CTX.w * 1.155 + 18} en="next message: grant ends" bn="পরের বার্তায় অনুমতি শেষ" /> : null}
        {tools > 0
          ? ALLOWED_TOOLS.map((t, i) => <Pill key={t} className="dts-hop" x={324 + i * 66} y={338} en={t} bn={t} tone="green" />)
          : null}

        {SKILLS.map((s) => {
          const isUsed = s.id === USED_SKILL;
          const inCtx = descriptionInContext(s.id, hidden);
          return (
            <g key={s.id}>
              <IsoCube x={SKILL_X} y={SKILL_Y[s.id]} w={SKILL_W} tone="violet" icon="steps" active={picked && isUsed} dim={!inCtx && !loaded} lines={[]} />
              <Pill x={SKILL_X} y={SKILL_Y[s.id] + 60} en={s.id} bn={s.id} tone={picked && isUsed ? "green" : "paper"} />
            </g>
          );
        })}
        {hidden ? <Pill className="dts-hop" x={SKILL_X} y={SKILL_Y["find-bug"] - SKILL_W * 1.155 - 18} en="not in context" bn="কনটেক্সটে নেই" /> : null}

        {/* The cost in context: one sliver for each description, one block for a loaded body. */}
        <text x={BAR.x} y={BAR.y - 10} fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="Claude context (example lines)" bn="Claude কনটেক্সট (নমুনা লাইন)" />
        </text>
        <rect x={BAR.x} y={BAR.y} width={CONTEXT_CAPACITY_LINES * BAR.perLine} height={BAR.h} rx={4} fill="none" stroke="#c6bbac" strokeWidth={1.5} strokeDasharray="4 4" />
        {slivers.map((s, i) => (
          <rect key={s.id} x={BAR.x + i * DESC_LINES * BAR.perLine} y={BAR.y} width={DESC_LINES * BAR.perLine} height={BAR.h} fill="#c7b5e6" stroke="#46413b" strokeWidth={1.2} />
        ))}
        {loaded > 0 ? (
          <g>
            <rect x={bodyX} y={BAR.y} width={bodyLines * BAR.perLine} height={BAR.h} fill="#f0c460" stroke="#46413b" strokeWidth={1.5} style={trans} />
            <text x={bodyX + (bodyLines * BAR.perLine) / 2} y={BAR.y + 15} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1d1b18">
              <SvgT en={`SKILL.md body · ${bodyLines}`} bn={`SKILL.md বডি · ${bodyLines}`} />
            </text>
          </g>
        ) : null}
        <rect x={BAR.x} y={477} width={12} height={12} fill="#c7b5e6" stroke="#46413b" strokeWidth={1.2} />
        <text x={BAR.x + 18} y={488} fontSize="12" fill="#34302b">
          <SvgT en="description, 1 line each" bn="বিবরণ, প্রতিটা 1 লাইন" />
        </text>
        <rect x={BAR.x + 250} y={477} width={12} height={12} fill="#f0c460" stroke="#46413b" strokeWidth={1.2} />
        <text x={BAR.x + 268} y={488} fontSize="12" fill="#34302b">
          <SvgT en="full body, loaded on use" bn="পুরো বডি, ব্যবহারে লোড" />
        </text>
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!hidden} aria-label={offText} onClick={() => { setHidden(false); onLive(false); }}>
          <T en="Default: Claude can start it" bn="ডিফল্ট: Claude চালাতে পারে" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={hidden} aria-label={onText} onClick={() => { setHidden(true); onLive(true); }}>
          <T en="disable-model-invocation: true (you only)" bn="disable-model-invocation: true (শুধু আপনি)" />
        </button>
      </div>
    </div>
  );
}
