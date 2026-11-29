"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ADDRESS, CALLS, DEFAULT_NEEDED, MAX_NEEDED, MIN_NEEDED, RESOURCES, clampNeeded, fieldsNeeded, fieldsReturned, restCallsDone, returnedSoFar, styleFor, type Resource, type Style } from "@/lib/visuals/rest-graphql-grpc";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 120, y: 240 };
const CUBE_W = 44;
const CUBES: Record<Resource, { x: number; y: number; tone: Tone; icon: IconName; en: string; bn: string }> = {
  exam: { x: 640, y: 100, tone: "blue", icon: "steps", en: "exam", bn: "পরীক্ষা" },
  teacher: { x: 640, y: 240, tone: "violet", icon: "user", en: "teacher", bn: "শিক্ষক" },
  score: { x: 640, y: 380, tone: "green", icon: "level", en: "score", bn: "স্কোর" },
};
const MID = { x: 390, y: 240, w: 50 };
const GRADING = { x: 150, y: 240, w: 52 };
const SCORING = { x: 650, y: 240, w: 52 };
const COLS: Record<Style, { x: number; tone: Tone; icon: IconName; en: string; bn: string; wireEn: string; wireBn: string }> = {
  rest: { x: 150, tone: "blue", icon: "globe", en: "REST", bn: "REST", wireEn: "media type", wireBn: "মিডিয়া টাইপ" },
  graphql: { x: 400, tone: "violet", icon: "steps", en: "GraphQL", bn: "GraphQL", wireEn: "JSON", wireBn: "JSON" },
  grpc: { x: 650, tone: "green", icon: "server", en: "gRPC", bn: "gRPC", wireEn: "Protobuf", wireBn: "Protobuf" },
};
const COL_Y = 150;
const COL_W = 50;
const ORDER: readonly Style[] = ["rest", "graphql", "grpc"];

const BAR_CELLS = MAX_NEEDED;

/** One cell for each field: green = returned and needed, orange = returned but not needed, dashed = not returned. */
function cellFill(i: number, returned: number, needed: number): { fill: string; stroke: string; dash?: string } {
  if (i < returned) return i < needed ? { fill: "#4f9a58", stroke: "#46413b" } : { fill: "#e3a98a", stroke: "#46413b" };
  return { fill: "none", stroke: i < needed ? "#4f9a58" : "#c6bbac", dash: "3 3" };
}

function Bar({ x, y, cw, gap, h, returned, needed }: { x: number; y: number; cw: number; gap: number; h: number; returned: number; needed: number }) {
  return (
    <g>
      {Array.from({ length: BAR_CELLS }, (_, i) => {
        const c = cellFill(i, returned, needed);
        return <rect key={i} x={x + i * (cw + gap)} y={y} width={cw} height={h} rx={2} fill={c.fill} stroke={c.stroke} strokeWidth={1.2} strokeDasharray={c.dash} />;
      })}
    </g>
  );
}

/** One app screen, loaded through three API styles, with a slider for the fields the screen needs. */
export function RestGraphqlGrpcStage({ step, reduced, onLive }: StageProps) {
  const [needed, setNeeded] = useState(DEFAULT_NEEDED);
  const style = styleFor(step);
  const compare = style === null;
  const rest = style === "rest";
  const graphql = style === "graphql";
  const grpc = style === "grpc";
  const done = restCallsDone(step);

  const label = useBn(
    compare ? "Three API styles compared: calls, fields back and errors" : `One screen loaded through ${grpc ? "gRPC" : graphql ? "GraphQL" : "REST"}, ${needed} fields needed`,
    compare ? "তিন রকম API স্টাইলের তুলনা: কল, ফেরত ফিল্ড ও এরর" : `${grpc ? "gRPC" : graphql ? "GraphQL" : "REST"}-এ একটা স্ক্রিন লোড, ${needed}টি ফিল্ড দরকার`,
  );
  const group = useBn("Fields the screen needs", "স্ক্রিনের যত ফিল্ড দরকার");
  const sliderLabel = useBn("Fields the screen needs (1 to 30)", "স্ক্রিনের যত ফিল্ড দরকার (১ থেকে ৩০)");

  const barStyle: Style = style ?? "rest";
  const barReturned = returnedSoFar(step, needed);
  const barNeeded = fieldsNeeded(barStyle, needed);
  const showBar = step >= 1 && step <= 4;
  const backEn = `${barReturned} back · ${barNeeded} needed`;
  const backBn = `${barReturned} ফেরত · ${barNeeded} দরকার`;

  const laptopOut = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const gqlA = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const gqlB = [MID.x - MID.w - 10, MID.y] as const;
  const gqlPath = linkPath(gqlA, gqlB, 0);
  const grpcA = [GRADING.x + GRADING.w + 10, GRADING.y] as const;
  const grpcB = [SCORING.x - SCORING.w - 10, SCORING.y] as const;
  const grpcPath = linkPath(grpcA, grpcB, 0);

  const needsEn = `needs ${needed} fields`;
  const needsBn = `${needed}টি ফিল্ড দরকার`;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />

        {rest || graphql ? (
          <g>
            <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step >= 1} />
            {RESOURCES.map((r, i) => (
              <Tile key={r} x={CUBES[r].x} y={CUBES[r].y + CUBE_W * 0.75} w={CUBE_W * 1.55} active={graphql || (rest && i < done)} />
            ))}
            {graphql ? <Tile x={MID.x} y={MID.y + MID.w * 0.75} w={MID.w * 1.55} active /> : null}
          </g>
        ) : null}
        {grpc ? (
          <g>
            <Tile x={GRADING.x} y={GRADING.y + GRADING.w * 0.75} w={GRADING.w * 1.55} active />
            <Tile x={SCORING.x} y={SCORING.y + SCORING.w * 0.75} w={SCORING.w * 1.55} active />
          </g>
        ) : null}
        {compare
          ? ORDER.map((s) => <Tile key={s} x={COLS[s].x} y={COL_Y + COL_W * 0.75} w={COL_W * 1.55} active />)
          : null}

        {/* REST: one link and one call for each resource. */}
        {rest
          ? RESOURCES.map((r, i) => {
              const c = CUBES[r];
              const a = laptopOut;
              const b = [c.x - CUBE_W - 10, c.y] as const;
              const isDone = i < done;
              const state = !isDone ? "idle" : step === 1 ? "request" : "response";
              const p = linkPath(a, b, 0);
              return (
                <g key={r}>
                  <Link id={`rgg-rest-${r}`} from={a} to={b} state={state} bend={0} />
                  {!reduced && isDone ? <Traveller path={p} reverse={step >= 2} colour={step >= 2 ? "#4f9a58" : "#d0683a"} /> : null}
                  {isDone ? <Pill className="dts-hop" x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} en={`${i + 1} · ${ADDRESS[r]}`} bn={`${i + 1} · ${ADDRESS[r]}`} /> : null}
                </g>
              );
            })
          : null}

        {/* GraphQL: one query to one endpoint, which reads the three. */}
        {graphql ? (
          <g>
            <Link id="rgg-gql-in" from={gqlA} to={gqlB} state="request" bend={0} />
            {!reduced ? <Traveller path={gqlPath} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={(gqlA[0] + gqlB[0]) / 2} y={(gqlA[1] + gqlB[1]) / 2 - 26} en="POST /graphql" bn="POST /graphql" />
            {RESOURCES.map((r) => (
              <Link key={r} id={`rgg-gql-${r}`} from={[MID.x + MID.w + 10, MID.y]} to={[CUBES[r].x - CUBE_W - 10, CUBES[r].y]} state="response" bend={0} />
            ))}
          </g>
        ) : null}

        {/* gRPC: the grading service calls a method on the scoring service. */}
        {grpc ? (
          <g>
            <Link id="rgg-grpc" from={grpcA} to={grpcB} state="response" bend={0} />
            {!reduced ? <Traveller path={grpcPath} colour="#d0683a" /> : null}
            {!reduced ? <Traveller path={grpcPath} reverse colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={(grpcA[0] + grpcB[0]) / 2} y={GRADING.y - 30} en="GetScore() · unary" bn="GetScore() · ইউনারি" />
            <Pill className="dts-hop" x={(grpcA[0] + grpcB[0]) / 2} y={GRADING.y + 32} en="Protobuf message" bn="Protobuf মেসেজ" tone="green" />
          </g>
        ) : null}

        {/* The app (REST and GraphQL). */}
        {rest || graphql ? (
          <g>
            <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 1} />
            <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="you · app" bn="আপনি · অ্যাপ" tone="green" />
            <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 90} en={needsEn} bn={needsBn} />
            {RESOURCES.map((r, i) => {
              const c = CUBES[r];
              const got = rest ? i < done : graphql;
              return (
                <g key={r}>
                  <IsoCube x={c.x} y={c.y} w={CUBE_W} tone={c.tone} icon={c.icon} active={rest && i === done - 1 && step === 1} dim={!got && step >= 1} lines={[<SvgT key="n" en={c.en} bn={c.bn} />]} />
                  {rest && step >= 2 && i < 2 ? (
                    <Pill className="dts-hop" x={c.x} y={c.y - CUBE_W * 1.155 - 18} en="cache may keep" bn="ক্যাশে থাকতে পারে" tone="green" />
                  ) : null}
                </g>
              );
            })}
            {graphql ? (
              <g>
                <IsoCube x={MID.x} y={MID.y} w={MID.w} tone="yellow" icon="server" active lines={[<SvgT key="a" en="GraphQL" bn="GraphQL" />, <SvgT key="b" en="server" bn="সার্ভার" />]} />
                <Pill className="dts-hop" x={MID.x} y={MID.y - MID.w * 1.155 - 18} en="one endpoint" bn="একটাই এন্ডপয়েন্ট" tone="green" />
                <Pill className="dts-hop" x={MID.x} y={MID.y + MID.w * 1.155 + 38} en="no URL per entity" bn="এন্টিটির URL নেই" />
              </g>
            ) : null}
          </g>
        ) : null}

        {grpc ? (
          <g>
            <IsoCube x={GRADING.x} y={GRADING.y} w={GRADING.w} tone="violet" icon="server" active lines={[<SvgT key="a" en="Grading" bn="গ্রেডিং" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
            <Pill className="dts-hop" x={GRADING.x} y={GRADING.y - GRADING.w * 1.155 - 18} en="calls on a stub" bn="স্টাবে কল" tone="green" />
            <IsoCube x={SCORING.x} y={SCORING.y} w={SCORING.w} tone="green" icon="db" active lines={[<SvgT key="a" en="Scoring" bn="স্কোরিং" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
            <Pill className="dts-hop" x={SCORING.x} y={SCORING.y - SCORING.w * 1.155 - 18} en=".proto service" bn=".proto সার্ভিস" tone="green" />
            <Pill className="dts-hop" x={GRADING.x} y={GRADING.y + GRADING.w * 1.155 + 38} en="the app is not here" bn="অ্যাপ সরাসরি নয়" />
          </g>
        ) : null}

        {/* Steps 5 and 6: the three styles side by side. */}
        {compare
          ? ORDER.map((s) => {
              const c = COLS[s];
              const ret = fieldsReturned(s, needed);
              const need = fieldsNeeded(s, needed);
              const calls = CALLS[s];
              const cache = s === "rest" ? { en: "cache by URL", bn: "URL দিয়ে ক্যাশ" } : s === "graphql" ? { en: "ids for cache", bn: "ক্যাশের জন্য id" } : { en: "check the design", bn: "ডিজাইন দেখে নিন" };
              const err1 = s === "rest" ? { en: "HTTP status", bn: "HTTP স্ট্যাটাস" } : s === "graphql" ? { en: "2xx + errors", bn: "2xx + errors" } : { en: "status + message", bn: "স্ট্যাটাস + মেসেজ" };
              const err2 = s === "rest" ? { en: "depends on protocol", bn: "প্রোটোকল ভেদে" } : s === "graphql" ? { en: "read errors key", bn: "errors কী পড়ুন" } : { en: "DEADLINE_EXCEEDED", bn: "DEADLINE_EXCEEDED" };
              return (
                <g key={s}>
                  <IsoCube x={c.x} y={COL_Y} w={COL_W} tone={c.tone} icon={c.icon} active lines={[<SvgT key="a" en={c.en} bn={c.bn} />, <SvgT key="b" en={c.wireEn} bn={c.wireBn} />]} />
                  {step === 5 ? (
                    <g>
                      <Pill className="dts-hop" x={c.x} y={262} en={err1.en} bn={err1.bn} tone="green" />
                      <Pill className="dts-hop" x={c.x} y={300} en={err2.en} bn={err2.bn} />
                    </g>
                  ) : (
                    <g>
                      <Pill className="dts-hop" x={c.x} y={262} en={calls === 1 ? "1 call" : `${calls} calls`} bn={`${calls}টি কল`} tone={calls === 1 ? "green" : "paper"} />
                      <Pill className="dts-hop" x={c.x} y={300} en={cache.en} bn={cache.bn} tone={s === "rest" ? "green" : "paper"} />
                      <Bar x={c.x - 90} y={345} cw={5} gap={1} h={14} returned={ret} needed={need} />
                      <Pill className="dts-hop" x={c.x} y={394} en={`${ret} back · ${need} needed`} bn={`${ret} ফেরত · ${need} দরকার`} tone={ret === need ? "green" : "paper"} />
                    </g>
                  )}
                </g>
              );
            })
          : null}

        {/* The fields bar: how many fields came back, and how many of them the screen needs. */}
        {showBar ? (
          <g>
            <text x={24} y={475} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en="fields back" bn="ফিল্ড ফেরত" />
            </text>
            <Bar x={120} y={462} cw={14} gap={2} h={16} returned={barReturned} needed={barNeeded} />
            <text x={612} y={475} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={backEn} bn={backBn} />
            </text>
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Fields the screen needs" bn="স্ক্রিনের যত ফিল্ড দরকার" />
          </span>
          <input
            type="range"
            min={MIN_NEEDED}
            max={MAX_NEEDED}
            step={1}
            value={needed}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = clampNeeded(Number(e.target.value));
              setNeeded(v);
              onLive(v);
            }}
          />
          <strong>{needed}</strong>
        </label>
      </div>
    </div>
  );
}
