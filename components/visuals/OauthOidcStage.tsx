"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_MODE, LANES, visibleMessages, type Lane, type Mode } from "@/lib/visuals/oauth-oidc";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number };
const POS: Record<Lane, Place> = {
  user: { x: 110, y: 250 },
  app: { x: 330, y: 360 },
  auth: { x: 600, y: 135 },
  api: { x: 700, y: 385 },
};
const W = 54;
const CUBES: Record<Exclude<Lane, "user">, { tone: Tone; icon: IconName; face: readonly [{ en: string; bn: string }, { en: string; bn: string }] }> = {
  app: { tone: "yellow", icon: "server", face: [{ en: "App", bn: "অ্যাপ" }, { en: "client", bn: "ক্লায়েন্ট" }] },
  auth: { tone: "violet", icon: "user", face: [{ en: "Auth", bn: "অথ" }, { en: "server", bn: "সার্ভার" }] },
  api: { tone: "green", icon: "db", face: [{ en: "API", bn: "API" }, { en: "resource", bn: "রিসোর্স" }] },
};
const INDEX: Record<Lane, number> = { user: 0, app: 1, auth: 2, api: 3 };
/** The pairs that talk, with the bend that keeps their labels apart. */
const PAIRS: readonly { a: Lane; b: Lane; bend: number }[] = [
  { a: "user", b: "app", bend: 0.18 },
  { a: "user", b: "auth", bend: -0.18 },
  { a: "app", b: "auth", bend: 0.18 },
  { a: "app", b: "api", bend: 0.18 },
];

const centre = (l: Lane): readonly [number, number] => [POS[l].x, POS[l].y];
function anchor(l: Lane, toward: readonly [number, number]): readonly [number, number] {
  const [cx, cy] = centre(l);
  const r = l === "user" ? 72 : W + 12;
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  return [cx + (dx / len) * r, cy + (dy / len) * r];
}

/** Four places, the messages of the flow up to this step, and an OAuth / OIDC toggle. */
export function OauthOidcStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>(DEFAULT_MODE);
  const shown = visibleMessages(mode, step);
  const arrows = shown.filter((m) => m.kind === "arrow").length;
  const label1 = useBn("Choose OAuth or OpenID Connect", "OAuth বা OpenID Connect বেছে নিন");
  const label2 = useBn(
    `Authorization code flow with ${mode === "oidc" ? "OpenID Connect" : "OAuth"}, ${arrows} messages shown`,
    `${mode === "oidc" ? "OpenID Connect" : "OAuth"} সহ অথরাইজেশন কোড ফ্লো, ${arrows}টি মেসেজ দেখানো হচ্ছে`,
  );

  const pick = (next: Mode) => {
    setMode(next);
    onLive(next);
  };

  const touched = (l: Lane) => l === "user" || shown.some((m) => m.from === l || m.to === l);
  const current = (l: Lane) => shown.some((m) => m.step === step && (m.from === l || m.to === l));
  const noteOf = (l: Lane) => [...shown].reverse().find((m) => m.kind === "note" && m.from === l);

  return (
    <div>
      <svg role="img" aria-label={label2} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={POS.user.x} y={POS.user.y + 28} w={104} active={current("user")} />
        {LANES.filter((l) => l !== "user").map((l) => (
          <Tile key={l} x={POS[l].x} y={POS[l].y + W * 0.75} w={W * 1.55} active={current(l)} />
        ))}

        {PAIRS.map(({ a, b, bend }) => {
          const msgs = shown.filter((m) => m.kind === "arrow" && ((m.from === a && m.to === b) || (m.from === b && m.to === a)));
          if (msgs.length === 0) {
            return <Link key={a + b} id={`oo-link-${a}-${b}`} from={anchor(a, centre(b))} to={anchor(b, centre(a))} state="idle" bend={bend} />;
          }
          const last = msgs[msgs.length - 1];
          const group = msgs.filter((m) => m.step === last.step);
          const forward = last.from === a;
          const from = forward ? a : b;
          const to = forward ? b : a;
          const p = anchor(from, centre(to));
          const q = anchor(to, centre(from));
          const b2 = forward ? bend : -bend;
          const response = last.token !== undefined || INDEX[last.from] > INDEX[last.to];
          const path = linkPath(p, q, b2);
          const cx = (p[0] + q[0]) / 2 - (q[1] - p[1]) * b2;
          const cy = (p[1] + q[1]) / 2 + (q[0] - p[0]) * b2;
          const mx = 0.25 * p[0] + 0.5 * cx + 0.25 * q[0];
          const my = 0.25 * p[1] + 0.5 * cy + 0.25 * q[1];
          return (
            <g key={a + b}>
              <Link id={`oo-link-${a}-${b}`} from={p} to={q} state={response ? "response" : "request"} bend={b2} />
              {!reduced && last.step === step ? <Traveller path={path} colour={response ? "#4f9a58" : "#d0683a"} /> : null}
              <Pill x={mx} y={my} en={group.map((m) => m.label.en).join(" + ")} bn={group.map((m) => m.label.bn).join(" + ")} tone={response ? "green" : "paper"} />
            </g>
          );
        })}

        <IsoLaptop x={POS.user.x} y={POS.user.y} active={current("user")} />
        <Pill x={POS.user.x} y={POS.user.y + 78} en="User" bn="ইউজার" tone="green" />

        {(["app", "auth", "api"] as const).map((l) => {
          const c = CUBES[l];
          const n = noteOf(l);
          const below = l === "app" || l === "api";
          return (
            <g key={l}>
              <IsoCube x={POS[l].x} y={POS[l].y} w={W} tone={c.tone} icon={c.icon} active={current(l)} dim={!touched(l)} lines={c.face.map((f) => <SvgT key={f.en} en={f.en} bn={f.bn} />)} />
              {n ? <Pill x={POS[l].x} y={below ? POS[l].y + W * 1.155 + 24 : POS[l].y - W * 1.155 - 18} en={n.label.en} bn={n.label.bn} /> : null}
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={label1}>
        {(["oauth", "oidc"] as const).map((m) => (
          <button key={m} type="button" className="btn btn-outline" aria-pressed={mode === m} onClick={() => pick(m)}>
            {m === "oauth" ? <T en="OAuth" bn="OAuth" /> : <T en="OpenID Connect" bn="OpenID Connect" />}
          </button>
        ))}
      </div>
    </div>
  );
}
