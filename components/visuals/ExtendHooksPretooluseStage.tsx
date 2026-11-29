"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_MODE, ENV_ATTEMPT, MATCHER, exitCode, hookAnswered, toolBlocked, toolRuns, type Mode } from "@/lib/visuals/extend-hooks-pretooluse";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Spot = { x: number; y: number; w: number };

const CL: Spot = { x: 95, y: 230, w: 52 };
const HK: Spot = { x: 330, y: 230, w: 56 };
const TL: Spot = { x: 555, y: 230, w: 50 };
const EV: Spot = { x: 715, y: 230, w: 44 };
const BA: Spot = { x: 500, y: 410, w: 40 };

const HEIGHT = 1.155;

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(from: Spot, to: Spot): readonly [number, number] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 10;
  return [Math.round((from.x + (dx / len) * r) * 100) / 100, Math.round((from.y + (dy / len) * r) * 100) / 100];
}

const mid = (a: readonly [number, number], b: readonly [number, number]): readonly [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

const above = (s: Spot) => s.y - s.w * HEIGHT - 18;
const below = (s: Spot) => s.y + s.w * HEIGHT + 22;

function Base({ spot }: { spot: Spot }) {
  return <Tile x={spot.x} y={spot.y + spot.w * 0.75} w={spot.w * 1.55} />;
}

function Face({ en, bn }: { en: string; bn: string }) {
  return <SvgT en={en} bn={bn} />;
}

/** One lookup of the rule "never edit .env", followed for a chosen place of the rule. */
export function ExtendHooksPretooluseStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>(DEFAULT_MODE);
  const noHook = mode === "md";
  const answered = hookAnswered(step, mode);
  const runs = toolRuns(step, mode);
  const blocked = toolBlocked(step, mode);
  const code = exitCode(mode, ENV_ATTEMPT);

  const label = useBn("A PreToolUse hook checks an edit of .env before the Edit tool runs", "Edit টুল চলার আগে একটা PreToolUse হুক .env-এর এডিট যাচাই করে");
  const group = useBn("Where the rule lives", "নিয়মটা কোথায় থাকে");
  const mdLabel = useBn("CLAUDE.md only", "শুধু CLAUDE.md");
  const exit2Label = useBn("Hook exits 2", "হুক exit 2");
  const exit1Label = useBn("Hook exits 1", "হুক exit 1");

  const pick = (next: Mode) => {
    setMode(next);
    onLive(next);
  };

  const a1 = anchor(CL, HK);
  const b1 = anchor(HK, CL);
  const hookIn = anchor(HK, CL);
  const clOut = anchor(CL, HK);
  const reqFrom = clOut;
  const reqTo = b1;
  const replyFrom = hookIn;
  const replyTo = a1;
  const toolIn = anchor(TL, HK);
  const hookOut = anchor(HK, TL);
  const toolOut = anchor(TL, EV);
  const envIn = anchor(EV, TL);
  const bashOut = anchor(BA, EV);
  const envFromBash = anchor(EV, BA);

  const reqPath = linkPath(reqFrom, reqTo, 0.1);
  const reqMid = mid(reqFrom, reqTo);
  const replyMid = mid(replyFrom, replyTo);
  const toolMid = mid(hookOut, toolIn);
  const envPath = linkPath(toolOut, envIn);
  const toolPath = linkPath(hookOut, toolIn);
  const bashPath = linkPath(bashOut, envFromBash);

  const hookNote = step === 1 ? { en: "PreToolUse", bn: "PreToolUse" } : step >= 2 ? { en: `matcher: ${MATCHER}`, bn: `ম্যাচার: ${MATCHER}` } : null;
  const hookBelow =
    step === 2
      ? { en: "tool: Edit ✓", bn: "টুল: Edit ✓" }
      : step === 3
        ? { en: "file_path: .env", bn: "ফাইল: .env" }
        : step >= 4 && noHook
          ? { en: "no hook", bn: "কোনো হুক নেই" }
          : step >= 4 && code === 2
            ? { en: "block", bn: "ব্লক" }
            : step >= 4
              ? { en: "not blocked", bn: "ব্লক নয়" }
              : null;
  const envNote = step >= 6 ? { en: "needs deny rules", bn: "ডিনাই রুল লাগে" } : null;
  const envBelow = blocked ? { en: "untouched", bn: "অপরিবর্তিত" } : runs ? { en: "changed", bn: "বদলেছে" } : null;
  const clBelow = step >= 4 && noHook ? { en: "text, not a block", bn: "শুধু লেখা, ব্লক নয়" } : null;
  const reasonPill = blocked ? { en: "reason", bn: "কারণ" } : { en: `exit ${code ?? 0}`, bn: `এক্সিট ${code ?? 0}` };

  const activeId = step === 0 ? "cl" : step >= 1 && step <= 4 ? "hk" : step === 5 ? (blocked ? "cl" : "tl") : "ba";
  const icons: Record<string, IconName> = { cl: "user", hk: "hops", tl: "change", ev: "steps", ba: "server" };
  const tones: Record<string, Tone> = { cl: "violet", hk: "yellow", tl: "blue", ev: "green", ba: "violet" };

  const reqState = step >= 1 ? "request" : "idle";
  const toolLinkState = step >= 5 ? (blocked ? "skipped" : "request") : "idle";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Base spot={CL} />
        <Base spot={HK} />
        <Base spot={TL} />
        <Base spot={EV} />
        {step >= 6 ? <Base spot={BA} /> : null}

        <Link id="hk-link-request" from={reqFrom} to={reqTo} state={reqState} bend={0.1} />
        {!reduced && (step === 1 || step === 3) ? <Traveller path={reqPath} colour="#d0683a" /> : null}
        {answered ? <Link id="hk-link-reply" from={replyFrom} to={replyTo} state="response" bend={0.1} /> : null}
        {!reduced && step === 4 && !noHook ? <Traveller path={linkPath(replyFrom, replyTo, 0.1)} colour="#4f9a58" /> : null}
        <Link id="hk-link-tool" from={hookOut} to={toolIn} state={toolLinkState} bend={0.1} />
        <Link id="hk-link-file" from={toolOut} to={envIn} state={toolLinkState} bend={0.1} />
        {!reduced && runs ? <Traveller path={toolPath} colour="#d0683a" /> : null}
        {!reduced && runs ? <Traveller path={envPath} colour="#d0683a" /> : null}
        {step >= 6 ? <Link id="hk-link-bash" from={bashOut} to={envFromBash} state="request" /> : null}
        {!reduced && step >= 6 ? <Traveller path={bashPath} colour="#d0683a" /> : null}

        <IsoCube x={CL.x} y={CL.y} w={CL.w} tone={tones.cl as Tone} icon={icons.cl} active={activeId === "cl"} lines={[<Face key="a" en="Claude" bn="Claude" />]} />
        <IsoCube x={HK.x} y={HK.y} w={HK.w} tone={tones.hk as Tone} icon={icons.hk} active={activeId === "hk"} dim={noHook && step >= 1} lines={[<Face key="a" en="PreToolUse" bn="PreToolUse" />, <Face key="b" en="hook" bn="হুক" />]} />
        <IsoCube x={TL.x} y={TL.y} w={TL.w} tone={tones.tl as Tone} icon={icons.tl} active={activeId === "tl"} dim={blocked} lines={[<Face key="a" en="Edit" bn="Edit" />, <Face key="b" en="tool" bn="টুল" />]} />
        <IsoCube x={EV.x} y={EV.y} w={EV.w} tone={tones.ev as Tone} icon={icons.ev} lines={[<Face key="a" en=".env" bn=".env" />]} />
        {step >= 6 ? <IsoCube x={BA.x} y={BA.y} w={BA.w} tone={tones.ba as Tone} icon={icons.ba} active={activeId === "ba"} lines={[<Face key="a" en="Bash" bn="Bash" />]} /> : null}

        <Pill className="dts-hop" x={CL.x} y={above(CL)} en="CLAUDE.md: no .env" bn="CLAUDE.md: .env নয়" />
        {clBelow ? <Pill className="dts-hop" x={CL.x} y={below(CL)} en={clBelow.en} bn={clBelow.bn} /> : null}
        <Pill className="dts-hop" x={reqMid[0]} y={reqMid[1] + 34} en="Edit .env" bn="এডিট .env" />
        {answered ? <Pill className="dts-hop" x={replyMid[0]} y={replyMid[1] - 34} en={reasonPill.en} bn={reasonPill.bn} tone="green" /> : null}
        {hookNote ? <Pill className="dts-hop" x={HK.x} y={above(HK)} en={hookNote.en} bn={hookNote.bn} /> : null}
        {hookBelow ? <Pill className="dts-hop" x={HK.x} y={below(HK)} en={hookBelow.en} bn={hookBelow.bn} tone={code === 2 && step >= 4 ? "green" : "paper"} /> : null}
        {blocked ? <Pill className="dts-hop" x={toolMid[0]} y={toolMid[1]} en="never runs" bn="চলে না" /> : null}
        {envNote ? <Pill className="dts-hop" x={EV.x} y={above(EV)} en={envNote.en} bn={envNote.bn} /> : null}
        {envBelow ? <Pill className="dts-hop" x={EV.x} y={below(EV)} en={envBelow.en} bn={envBelow.bn} tone={blocked ? "green" : "paper"} /> : null}
        {step >= 6 ? <Pill className="dts-hop" x={BA.x} y={below(BA)} en="not seen by hook" bn="হুক দেখে না" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "md"} aria-label={mdLabel} onClick={() => pick("md")}>
          <T en="CLAUDE.md only" bn="শুধু CLAUDE.md" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "exit2"} aria-label={exit2Label} onClick={() => pick("exit2")}>
          <T en="Hook exits 2" bn="হুক exit 2" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={mode === "exit1"} aria-label={exit1Label} onClick={() => pick("exit1")}>
          <T en="Hook exits 1" bn="হুক exit 1" />
        </button>
      </div>
    </div>
  );
}
