"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { codeFor, sceneFor, type Verdict } from "@/lib/visuals/typescript-strict-checks";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 130, y: 250 };
const TSC = { x: 420, y: 140, w: 52 };
const NODE = { x: 420, y: 370, w: 52 };
const PANEL = { x: 570, y: 95, w: 220, lineH: 20 };

/** What the laptop is doing at each step, as a short label above it. */
const EDIT: readonly ({ en: string; bn: string } | null)[] = [
  { en: "type alias", bn: "type alias" },
  { en: "union type", bn: "union type" },
  { en: "optional ?", bn: "optional ?" },
  null,
  { en: "role: 'manager'", bn: "ভুল role" },
  { en: "check deleted", bn: "check মোছা" },
  { en: "check back", bn: "check ফিরেছে" },
  { en: "user: any", bn: "টাইপ: any" },
];

const VERDICT: Record<Exclude<Verdict, "none">, { en: string; bn: string; glyph: string; fill: string; green: boolean }> = {
  clean: { en: "no problem found", bn: "সমস্যা পাওয়া যায়নি", glyph: "✓", fill: "#4f9a58", green: true },
  caught: { en: "caught at compile time", bn: "কম্পাইলেই ধরা পড়ল", glyph: "✓", fill: "#4f9a58", green: true },
  late: { en: "found only at run time", bn: "ধরা পড়ল চলার সময়", glyph: "✗", fill: "#d0683a", green: false },
  unchecked: { en: "any: not checked", bn: "any: চেক হয় না", glyph: "?", fill: "#e0b040", green: false },
};

/** One file, two tools: tsc checks it, node runs it. A switch turns strict on or off. */
export function TypescriptStrictChecksStage({ step, reduced, onLive }: StageProps) {
  const [strict, setStrict] = useState(true);
  const scene = sceneFor(step, strict);
  const code = codeFor(step);
  const edit = EDIT[Math.max(0, Math.min(step, EDIT.length - 1))] ?? null;
  const verdict = scene.verdict === "none" ? null : VERDICT[scene.verdict];
  const ran = scene.ran;

  const label = useBn(
    `users.ts checked by tsc and run by node, strict ${strict ? "on" : "off"}, ${scene.errors} errors, ${scene.crashes} crashes`,
    `users.ts: tsc চেক করে, node চালায়, strict ${strict ? "চালু" : "বন্ধ"}, ${scene.errors}টি এরর, ${scene.crashes}টি ক্র্যাশ`,
  );
  const group = useBn("Strict checks", "strict চেক");
  const onText = useBn("Strict on", "strict চালু");
  const offText = useBn("Strict off", "strict বন্ধ");

  const a1 = [LAPTOP.x + 82, LAPTOP.y - 25] as const;
  const b1 = [TSC.x - TSC.w - 10, TSC.y + 10] as const;
  const a2 = [LAPTOP.x + 82, LAPTOP.y + 25] as const;
  const b2 = [NODE.x - NODE.w - 10, NODE.y - 10] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const tscBad = scene.errors > 0;
  const nodeBad = scene.result !== "ok";
  const mid1 = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2] as const;
  const mid2 = [(a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2] as const;

  const tscNote =
    scene.variant === "badRole"
      ? { en: "not assignable to Role", bn: "Role-এ বসে না", green: false }
      : tscBad
        ? { en: "possibly 'undefined'", bn: "হয়তো 'undefined'", green: false }
        : { en: "0 errors", bn: "০ এরর", green: true };
  const nodeNote =
    scene.result === "crash"
      ? { en: "TypeError at run time", bn: "চলার সময় TypeError", green: false }
      : scene.result === "wrong"
        ? { en: "prints Asha (manager)", bn: "ছাপে Asha (manager)", green: false }
        : { en: "runs · prints names", bn: "চলে · নাম ছাপে", green: true };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={!ran} />
        <Tile x={TSC.x} y={TSC.y + TSC.w * 0.75} w={TSC.w * 1.55} active={ran} />
        <Tile x={NODE.x} y={NODE.y + NODE.w * 0.75} w={NODE.w * 1.55} active={ran} />

        <Link id="ts-link-tsc" from={a1} to={b1} state={!ran ? "idle" : tscBad ? "request" : "response"} bend={0} />
        <Link id="ts-link-node" from={a2} to={b2} state={!ran ? "idle" : nodeBad ? "request" : "response"} bend={0} />
        {!reduced && ran ? <Traveller path={path1} colour={tscBad ? "#d0683a" : "#4f9a58"} /> : null}
        {!reduced && ran ? <Traveller path={path2} colour={nodeBad ? "#d0683a" : "#4f9a58"} /> : null}
        <Pill className="dts-hop" x={mid1[0]} y={mid1[1] - 18} en="tsc check" bn="tsc চেক" />
        <Pill className="dts-hop" x={mid2[0]} y={mid2[1] + 18} en="node run" bn="node চালান" />

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={!ran} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="users.ts" bn="ফাইল users.ts" tone="green" />
        {edit ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 100} en={edit.en} bn={edit.bn} /> : null}

        <IsoCube
          x={TSC.x}
          y={TSC.y}
          w={TSC.w}
          tone="yellow"
          icon="tick"
          active={ran}
          dim={!ran}
          lines={[<SvgT key="a" en="tsc" bn="tsc" />, <SvgT key="b" en={strict ? "strict on" : "strict off"} bn={strict ? "strict চালু" : "strict বন্ধ"} />]}
        />
        {ran ? <Pill className="dts-hop" x={TSC.x} y={TSC.y + TSC.w * 1.155 + 22} en={tscNote.en} bn={tscNote.bn} tone={tscNote.green ? "green" : "paper"} /> : null}

        <IsoCube
          x={NODE.x}
          y={NODE.y}
          w={NODE.w}
          tone="blue"
          icon="server"
          active={ran}
          dim={!ran}
          lines={[<SvgT key="a" en="node" bn="node" />, <SvgT key="b" en="no type check" bn="টাইপ চেক নেই" />]}
        />
        {ran ? <Pill className="dts-hop" x={NODE.x} y={NODE.y - NODE.w * 1.155 - 18} en={nodeNote.en} bn={nodeNote.bn} tone={nodeNote.green ? "green" : "paper"} /> : null}

        {/* The code excerpt of this step. */}
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={code.lines.length * PANEL.lineH + 20} rx={10} fill="#fffaf2" stroke="#1d1b18" strokeWidth={2} />
        {code.hot >= 0 ? <rect x={PANEL.x + 6} y={PANEL.y + 10 + code.hot * PANEL.lineH} width={PANEL.w - 12} height={PANEL.lineH} rx={4} fill="#cfe3b2" /> : null}
        {code.lines.map((line, i) => (
          <text key={i} x={PANEL.x + 12} y={PANEL.y + 25 + i * PANEL.lineH} fontSize={11} fontFamily="ui-monospace, Menlo, Consolas, monospace" fill="#1d1b18">
            <SvgT en={line} bn={line} />
          </text>
        ))}

        {verdict ? (
          <g>
            <Pill className="dts-hop" x={PANEL.x + PANEL.w / 2} y={285} en={verdict.en} bn={verdict.bn} tone={verdict.green ? "green" : "paper"} />
            <circle cx={PANEL.x + PANEL.w / 2 + 1.5} cy={366.5} r={36} fill="#1d1b18" />
            <circle cx={PANEL.x + PANEL.w / 2} cy={364} r={36} fill={verdict.fill} stroke="#1d1b18" strokeWidth={2} />
            <text x={PANEL.x + PANEL.w / 2} y={376} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fffaf2">
              {verdict.glyph}
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={strict}
          aria-label={onText}
          onClick={() => {
            setStrict(true);
            onLive(true);
          }}
        >
          <T en="Strict on" bn="strict চালু" />
        </button>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={!strict}
          aria-label={offText}
          onClick={() => {
            setStrict(false);
            onLive(false);
          }}
        >
          <T en="Strict off" bn="strict বন্ধ" />
        </button>
      </div>
    </div>
  );
}
