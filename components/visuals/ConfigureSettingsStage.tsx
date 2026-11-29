"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ALLOW_STEP, ALL_ON, ENV_MODEL, ENV_STEP, LEVELS, MODEL, allowFrom, allowTotal, fileWinner, setsModel, winner, type Enabled, type LevelId } from "@/lib/visuals/configure-settings";
import { IsoCube, IsoDefs, Glyph, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type SlabTone = "yellow" | "blue" | "violet" | "green" | "paper";

const NAME: Record<LevelId, { en: string; bn: string }> = {
  managed: { en: "Managed", bn: "ম্যানেজড" },
  cli: { en: "--settings", bn: "কমান্ড লাইন" },
  local: { en: "Project local", bn: "প্রজেক্ট লোকাল" },
  shared: { en: "Shared project", bn: "শেয়ার্ড প্রজেক্ট" },
  user: { en: "User", bn: "ব্যবহারকারী" },
};
const TONE: Record<LevelId, SlabTone> = { managed: "violet", cli: "yellow", local: "green", shared: "blue", user: "paper" };

const CX = 300;
const Y0 = 70;
const DY = 76;
const HW = 110;
const HH = 26;
const TH = 12;
const PILL_X = 100;
const RESULT = { x: 650, y: 178, w: 52 };
const ALLOW_CUBE = { x: 650, y: 365, w: 52 };
const ENV_PILL = { x: 650, y: 34 };
const INK = "#1d1b18";
const EDGE = "#46413b";

const levelY = (i: number) => Y0 + DY * i;
const cubeHalf = (w: number) => w * 1.155;

/** A flat slab with a thickness: one level of the stack. */
function Slab({ cx, cy, tone, filled, win, dim, name, rules }: { cx: number; cy: number; tone: SlabTone; filled: boolean; win: boolean; dim: boolean; name: { en: string; bn: string }; rules: number }) {
  const top = `${cx},${cy - HH} ${cx + HW},${cy} ${cx},${cy + HH} ${cx - HW},${cy}`;
  const left = `${cx - HW},${cy} ${cx},${cy + HH} ${cx},${cy + HH + TH} ${cx - HW},${cy + TH}`;
  const right = `${cx},${cy + HH} ${cx + HW},${cy} ${cx + HW},${cy + TH} ${cx},${cy + HH + TH}`;
  const fill = !filled ? "#fffaf2" : tone === "paper" ? "#ece2d4" : `url(#dts-${tone})`;
  return (
    <g opacity={dim ? 0.4 : 1}>
      <polygon points={top} transform="translate(2.5 5)" fill={INK} opacity="0.18" />
      <polygon points={left} fill="#e3d8c8" stroke={EDGE} strokeWidth="2" strokeLinejoin="round" />
      <polygon points={right} fill="#d8cbb9" stroke={EDGE} strokeWidth="2" strokeLinejoin="round" />
      <polygon points={top} fill={fill} fillOpacity={filled ? 1 : 0.7} stroke={win ? "#4f9a58" : EDGE} strokeWidth={win ? 3.6 : 2.2} strokeDasharray={filled ? undefined : "5 5"} strokeLinejoin="round" />
      <text x={cx - 14} y={cy + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill={INK}>
        <SvgT en={name.en} bn={name.bn} />
      </text>
      {Array.from({ length: rules }, (_, k) => (
        <circle key={k} cx={cx + 58 + k * 17} cy={cy} r="5" fill="#4f9a58" stroke={INK} strokeWidth="1.5" />
      ))}
    </g>
  );
}

/** The five levels of the settings stack, with a switch for each, and the model that wins. */
export function ConfigureSettingsStage({ step, reduced, onLive }: StageProps) {
  const [on, setOn] = useState<Enabled>(ALL_ON);
  const label = useBn("Settings levels stacked from managed (top) to user (bottom), and the model Claude Code uses", "settings লেভেলগুলো উপর থেকে নিচে সাজানো (managed থেকে user), আর Claude Code যে model ব্যবহার করে");
  const groupLabel = useBn("Switch each level on or off", "প্রতিটা লেভেল চালু বা বন্ধ করুন");

  const won = winner(step, on);
  const fileWin = fileWinner(step, on);
  const envShows = step >= ENV_STEP;
  const showAllow = step >= ALLOW_STEP;
  const total = allowTotal(step, on);
  const wonSource = won.source;
  const sourceName = wonSource === null ? null : wonSource === "env" ? { en: "from the env var", bn: "env var থেকে" } : { en: `from ${NAME[wonSource].en}`, bn: `${NAME[wonSource].bn} থেকে` };
  const valueEn = won.value ?? "unset";
  const valueBn = won.value ?? "সেট নেই";
  const rulesLabel = { en: `${total} rule${total === 1 ? "" : "s"}`, bn: `${total} রুল` };

  const target: readonly [number, number] = [RESULT.x - RESULT.w - 4, RESULT.y];
  const allowTarget: readonly [number, number] = [ALLOW_CUBE.x - ALLOW_CUBE.w - 4, ALLOW_CUBE.y];
  const start = (i: number): readonly [number, number] => [CX + HW + 6, levelY(i)];
  const envFrom: readonly [number, number] = [ENV_PILL.x, ENV_PILL.y + 18];
  const envTo: readonly [number, number] = [RESULT.x, RESULT.y - cubeHalf(RESULT.w) - 8];

  const toggle = (id: LevelId) => {
    const next: Enabled = { ...on, [id]: !on[id] };
    setOn(next);
    onLive(next);
  };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={CX} y={levelY(4) + 18} w={150} />
        <Tile x={RESULT.x} y={RESULT.y + RESULT.w * 0.75} w={RESULT.w * 1.55} active={won.value !== null} />
        {showAllow ? <Tile x={ALLOW_CUBE.x} y={ALLOW_CUBE.y + ALLOW_CUBE.w * 0.75} w={ALLOW_CUBE.w * 1.55} active /> : null}

        {LEVELS.slice(0, -1).map((id, i) => (
          <g key={`rod-${id}`} stroke="#c6bbac" strokeWidth="1.5" strokeDasharray="3 5">
            <line x1={CX - HW} y1={levelY(i) + TH} x2={CX - HW} y2={levelY(i + 1)} />
            <line x1={CX + HW} y1={levelY(i) + TH} x2={CX + HW} y2={levelY(i + 1)} />
          </g>
        ))}

        {LEVELS.map((id, i) => {
          const has = setsModel(id, step, on);
          const isWin = fileWin === id && !envShows;
          const cy = levelY(i);
          const valueText = !on[id] ? { en: "off", bn: "বন্ধ" } : has ? { en: `model: ${MODEL[id]}`, bn: `মডেল: ${MODEL[id]}` } : { en: "not set", bn: "সেট নেই" };
          return (
            <g key={id}>
              <Slab cx={CX} cy={cy} tone={TONE[id]} filled={has} win={isWin} dim={!on[id]} name={NAME[id]} rules={allowFrom(id, step, on)} />
              <Pill x={PILL_X} y={cy} en={valueText.en} bn={valueText.bn} tone={isWin ? "green" : "paper"} />
              {isWin ? <Glyph name="tick" x={CX - HW + 22} y={cy} size={18} colour="#4f9a58" /> : null}
            </g>
          );
        })}

        {LEVELS.map((id, i) => {
          if (fileWin !== id || won.value === null) return null;
          const a = start(i);
          const state = envShows ? "skipped" : "request";
          const path = linkPath(a, target, 0.08);
          return (
            <g key={`model-${id}`}>
              <Link id={`cs-model-${id}`} from={a} to={target} state={state} bend={0.08} />
              {!reduced && !envShows ? <Traveller path={path} colour="#d0683a" /> : null}
            </g>
          );
        })}
        {showAllow
          ? LEVELS.map((id, i) => {
              if (allowFrom(id, step, on) === 0) return null;
              const a = start(i);
              const path = linkPath(a, allowTarget, 0.06);
              return (
                <g key={`allow-${id}`}>
                  <Link id={`cs-allow-${id}`} from={a} to={allowTarget} state="response" bend={0.06} />
                  {!reduced ? <Traveller path={path} colour="#4f9a58" /> : null}
                </g>
              );
            })
          : null}
        {envShows ? (
          <g>
            <Link id="cs-env" from={envFrom} to={envTo} state="request" bend={0} />
            {!reduced ? <Traveller path={linkPath(envFrom, envTo, 0)} colour="#d0683a" /> : null}
            <Pill x={ENV_PILL.x} y={ENV_PILL.y} en={`ANTHROPIC_MODEL=${ENV_MODEL}`} bn={`ANTHROPIC_MODEL=${ENV_MODEL}`} />
          </g>
        ) : null}

        <IsoCube x={RESULT.x} y={RESULT.y} w={RESULT.w} tone="green" icon="server" active={won.value !== null} dim={won.value === null} lines={[<SvgT key="a" en="model" bn="মডেল" />, <SvgT key="b" en={valueEn} bn={valueBn} />]} />
        <Pill className="dts-hop" x={RESULT.x} y={RESULT.y + cubeHalf(RESULT.w) + 26} en={sourceName ? sourceName.en : "no level sets it"} bn={sourceName ? sourceName.bn : "কোনো লেভেল দেয়নি"} tone={won.value === null ? "paper" : "green"} />

        {showAllow ? (
          <g>
            <IsoCube x={ALLOW_CUBE.x} y={ALLOW_CUBE.y} w={ALLOW_CUBE.w} tone="blue" icon="steps" active lines={[<SvgT key="a" en="allow" bn="allow" />, <SvgT key="b" en={rulesLabel.en} bn={rulesLabel.bn} />]} />
            <Pill className="dts-hop" x={ALLOW_CUBE.x} y={ALLOW_CUBE.y + cubeHalf(ALLOW_CUBE.w) + 26} en="lists add up" bn="লিস্ট যোগ হয়" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={groupLabel}>
        {LEVELS.map((id) => (
          <button key={id} type="button" className="btn btn-outline" aria-pressed={on[id]} onClick={() => toggle(id)}>
            <T en={NAME[id].en} bn={NAME[id].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
