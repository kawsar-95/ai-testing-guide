"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ADJUST, DEFAULT_FEE, FEE_MAX, FEE_MIN, clampFee, fareFor, payeeIn, payeeNet, payerNet, payerOut, uberIn } from "@/lib/visuals/payment-zero-sum-ledger";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { IconName } from "./icons";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];
type Face = readonly [{ en: string; bn: string }, { en: string; bn: string }];
type Place = { x: number; y: number; tone: Tone; icon: IconName; face: Face };

const W = 48;
const H = W * 1.155;
const POS = {
  rider: { x: 120, y: 110, tone: "violet", icon: "user", face: [{ en: "Rider", bn: "রাইডার" }, { en: "app", bn: "অ্যাপ" }] },
  provider: { x: 400, y: 100, tone: "blue", icon: "server", face: [{ en: "Payment", bn: "পেমেন্ট" }, { en: "provider", bn: "প্রোভাইডার" }] },
  payer: { x: 120, y: 330, tone: "yellow", icon: "db", face: [{ en: "Payer", bn: "পেয়ার" }, { en: "escrow", bn: "এসক্রো" }] },
  payee: { x: 670, y: 150, tone: "green", icon: "db", face: [{ en: "Payee", bn: "পেয়ি" }, { en: "escrow", bn: "এসক্রো" }] },
  uber: { x: 670, y: 340, tone: "blue", icon: "db", face: [{ en: "Uber", bn: "Uber" }, { en: "escrow", bn: "এসক্রো" }] },
} as const satisfies Record<string, Place>;
type Id = keyof typeof POS;

const BAR_W = 100;
const SCALE = 5;
const INK = "#1d1b18";
const EDGE = "#46413b";
const REQ = "#d0683a";
const RES = "#4f9a58";

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(id: Id, toward: Pt): Pt {
  const dx = toward[0] - POS[id].x;
  const dy = toward[1] - POS[id].y;
  const len = Math.hypot(dx, dy) || 1;
  const r = W + 10;
  return [POS[id].x + (dx / len) * r, POS[id].y + (dy / len) * r];
}
function ends(from: Id, to: Id): readonly [Pt, Pt] {
  return [anchor(from, [POS[to].x, POS[to].y]), anchor(to, [POS[from].x, POS[from].y])];
}
/** The middle of a curved link (t = 0.5 of the quadratic curve drawn by linkPath). */
function mid(a: Pt, b: Pt, bend: number): Pt {
  return [(a[0] + b[0]) / 2 - ((b[1] - a[1]) * bend) / 2, (a[1] + b[1]) / 2 + ((b[0] - a[0]) * bend) / 2];
}

const BEND = { rp: 0.1, pe: -0.1, pu: 0.04 };

/** A small padlock for a saved order. (x, y) is the middle of the body. */
function Lock({ x, y }: { x: number; y: number }) {
  return (
    <g fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round">
      <path d={`M${x - 3.5} ${y - 4}V${y - 7}a3.5 3.5 0 0 1 7 0V${y - 4}`} />
      <rect x={x - 6} y={y - 4} width={12} height={9} rx={2} fill="#f0c460" />
    </g>
  );
}

/** One order drawn as a card on the order tile. */
function OrderCard({ x, y, title, lines, locked, rust }: { x: number; y: number; title: { en: string; bn: string }; lines: readonly { en: string; bn: string }[]; locked: boolean; rust?: boolean }) {
  return (
    <g>
      <rect x={x + 2.5} y={y + 3.5} width={96} height={58} rx={8} fill={INK} opacity={0.2} />
      <rect x={x} y={y} width={96} height={58} rx={8} fill="#fffaf2" stroke={EDGE} strokeWidth={2.2} />
      <text x={x + 10} y={y + 18} fontSize={12.5} fontWeight={800} fill={INK}>
        <SvgT en={title.en} bn={title.bn} />
      </text>
      {lines.map((line, i) => (
        <text key={i} x={x + 10} y={y + 35 + i * 16} fontSize={11} fontWeight={600} fill={rust && i === lines.length - 1 ? REQ : INK}>
          <SvgT en={line.en} bn={line.bn} />
        </text>
      ))}
      {locked ? <Lock x={x + 82} y={y + 15} /> : null}
    </g>
  );
}

/** A bar of dollars under an escrow cube. Each part is [dollars, colour, dashed]. */
function Bar({ cx, y, parts }: { cx: number; y: number; parts: readonly (readonly [number, string, boolean])[] }) {
  let at = cx - BAR_W / 2;
  return (
    <g>
      <rect x={cx - BAR_W / 2} y={y} width={BAR_W} height={10} rx={5} fill="#f4ece0" stroke="#c6bbac" strokeWidth={1.5} />
      {parts.map(([dollars, colour, dashed], i) => {
        const width = dollars * SCALE;
        const x = at;
        at += width;
        if (width <= 0) return null;
        return dashed ? <rect key={i} x={x} y={y} width={width} height={10} fill="none" stroke={colour} strokeWidth={2} strokeDasharray="3 3" /> : <rect key={i} x={x} y={y} width={width} height={10} fill={colour} stroke={INK} strokeWidth={1.5} />;
      })}
    </g>
  );
}

const PALE = "#e8a98a";

/** A trip becomes four lines that add up to zero; a price fix is a second order. The slider sets the service fee. */
export function PaymentZeroSumLedgerStage({ step, reduced, onLive }: StageProps) {
  const [fee, setFee] = useState(DEFAULT_FEE);
  const f = clampFee(fee);
  const fare = fareFor(f);
  const out = payerOut(f);
  const inn = payeeIn(f);
  const ub = uberIn(f);
  const fixed = step >= 7;
  const label = useBn("Money order for a 20-dollar trip: four lines that add up to zero", "২০ ডলারের ট্রিপের মানি অর্ডার: চারটা লাইন, যোগফল শূন্য");
  const feeGroup = useBn("Service fee", "সার্ভিস ফি");
  const feeInput = useBn("Service fee in dollars", "সার্ভিস ফি, ডলারে");
  const tCard = useBn("card details", "কার্ডের তথ্য");
  const tToken = useBn("token", "টোকেন");

  const rp = ends("rider", "provider");
  const pe = ends("payer", "payee");
  const pu = ends("payer", "uber");
  const rpMid = mid(rp[0], rp[1], BEND.rp);
  const peMid = mid(pe[0], pe[1], BEND.pe);
  const puMid = mid(pu[0], pu[1], BEND.pu);
  const ledger = step >= 3;
  const moneyLinks = step >= 3 && step <= 5;
  const moneyDim = step < 3;

  const riderNote = step === 0 ? { en: "enters card", bn: "কার্ড দেয়" } : step === 1 ? { en: "keeps token", bn: "টোকেন রাখে" } : step === 2 ? { en: "trip ends", bn: "ট্রিপ শেষ" } : null;
  const providerNote = step === 1 ? { en: "token issued", bn: "টোকেন দিল" } : null;
  const card1Lines =
    step < 3 ? [{ en: "no lines yet", bn: "লাইন নেই" }] : step === 3 ? [{ en: "4 lines", bn: "৪ লাইন" }] : step === 4 ? [{ en: "sum = 0", bn: "যোগফল = 0" }, { en: "checking", bn: "চেক চলছে" }] : step === 5 ? [{ en: "sum = 0", bn: "যোগফল = 0" }, { en: "saved · locked", bn: "সেভ · লক" }] : step === 6 ? [{ en: "sum = 0", bn: "যোগফল = 0" }, { en: "can't edit", bn: "বদলানো যায় না" }] : [{ en: "sum = 0", bn: "যোগফল = 0" }, { en: "locked", bn: "লক করা" }];

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {(Object.keys(POS) as Id[]).map((id) => (
          <Tile key={id} x={POS[id].x} y={POS[id].y + W * 0.75} w={W * 1.55} active={(id === "rider" && step <= 2) || (id === "provider" && step <= 1)} />
        ))}
        {step >= 2 ? <Tile x={400} y={440} w={112} active={step >= 2 && step <= 5} /> : null}

        <Link id="pzsl-rp" from={rp[0]} to={rp[1]} state={step === 0 ? "request" : step === 1 ? "response" : "idle"} bend={BEND.rp} />
        <Link id="pzsl-pe" from={pe[0]} to={pe[1]} state={moneyLinks ? "request" : "idle"} bend={BEND.pe} />
        <Link id="pzsl-pu" from={pu[0]} to={pu[1]} state={moneyLinks ? "request" : "idle"} bend={BEND.pu} />
        {fixed ? <Link id="pzsl-back" from={ends("payee", "payer")[0]} to={ends("payee", "payer")[1]} state="response" bend={BEND.pe} /> : null}

        {!reduced && step <= 1 ? <Traveller path={linkPath(rp[0], rp[1], BEND.rp)} reverse={step === 1} colour={step === 1 ? RES : REQ} /> : null}
        {!reduced && step === 3 ? <Traveller path={linkPath(pe[0], pe[1], BEND.pe)} colour={REQ} /> : null}
        {!reduced && step === 3 ? <Traveller path={linkPath(pu[0], pu[1], BEND.pu)} colour={REQ} /> : null}
        {!reduced && fixed ? <Traveller path={linkPath(ends("payee", "payer")[0], ends("payee", "payer")[1], BEND.pe)} colour={RES} /> : null}

        {step <= 1 ? <Pill className="dts-hop" x={rpMid[0]} y={rpMid[1]} en={step === 0 ? "card details" : "token"} bn={step === 0 ? tCard : tToken} /> : null}
        {moneyLinks ? <Pill className="dts-hop" x={peMid[0]} y={peMid[1]} en={`$${fare} fare`} bn={`$${fare} ভাড়া`} /> : null}
        {moneyLinks ? <Pill className="dts-hop" x={puMid[0]} y={puMid[1]} en={`$${f} fee`} bn={`$${f} ফি`} /> : null}
        {fixed ? <Pill className="dts-hop" x={mid(ends("payee", "payer")[0], ends("payee", "payer")[1], BEND.pe)[0]} y={mid(ends("payee", "payer")[0], ends("payee", "payer")[1], BEND.pe)[1]} en={`$${ADJUST} back`} bn={`$${ADJUST} ফেরত`} tone="green" /> : null}
        {step === 4 ? <Pill className="dts-hop" x={395} y={284} en={`−${out} + ${inn} + ${ub} = 0`} bn={`−${out} + ${inn} + ${ub} = 0`} tone="green" /> : null}

        {(Object.keys(POS) as Id[]).map((id) => {
          const p = POS[id];
          const isMoney = id === "payer" || id === "payee" || id === "uber";
          const active = id === "rider" ? step <= 2 : id === "provider" ? step <= 1 : step >= 3 && step <= 5;
          return <IsoCube key={id} x={p.x} y={p.y} w={W} tone={p.tone} icon={p.icon} active={active} dim={isMoney ? moneyDim : false} lines={p.face.map((fc) => <SvgT key={fc.en} en={fc.en} bn={fc.bn} />)} />;
        })}

        {riderNote ? <Pill className="dts-hop" x={POS.rider.x} y={POS.rider.y + H + 22} en={riderNote.en} bn={riderNote.bn} /> : null}
        {providerNote ? <Pill className="dts-hop" x={POS.provider.x} y={POS.provider.y + H + 22} en={providerNote.en} bn={providerNote.bn} tone="green" /> : null}
        {step === 6 ? <Pill className="dts-hop" x={POS.payee.x} y={POS.payee.y - H - 20} en={`fare −$${ADJUST}`} bn={`ভাড়া −$${ADJUST}`} /> : null}

        {ledger ? (
          <g>
            <Bar cx={POS.payer.x} y={POS.payer.y + H + 10} parts={[[fare, REQ, false], [f, PALE, false]]} />
            {fixed ? <rect x={POS.payer.x - BAR_W / 2 + (out - ADJUST) * SCALE} y={POS.payer.y + H + 10} width={ADJUST * SCALE} height={10} fill="#fffaf2" stroke={REQ} strokeWidth={2} strokeDasharray="3 3" /> : null}
            <Pill className="dts-hop" x={POS.payer.x} y={POS.payer.y + H + 38} en={fixed ? `net out $${payerNet(f)}` : `out $${out}`} bn={fixed ? `নিট বের $${payerNet(f)}` : `বের $${out}`} />
            <Bar cx={POS.payee.x} y={POS.payee.y + H + 10} parts={[[inn, RES, false]]} />
            {fixed ? <rect x={POS.payee.x - BAR_W / 2 + (inn - ADJUST) * SCALE} y={POS.payee.y + H + 10} width={ADJUST * SCALE} height={10} fill="#fffaf2" stroke={REQ} strokeWidth={2} strokeDasharray="3 3" /> : null}
            <Pill className="dts-hop" x={POS.payee.x} y={POS.payee.y + H + 38} en={fixed ? `net in $${payeeNet(f)}` : `in $${inn}`} bn={fixed ? `নিট জমা $${payeeNet(f)}` : `জমা $${inn}`} tone="green" />
            <Bar cx={POS.uber.x} y={POS.uber.y + H + 10} parts={[[ub, RES, false]]} />
            <Pill className="dts-hop" x={POS.uber.x} y={POS.uber.y + H + 38} en={`in $${ub}`} bn={`জমা $${ub}`} tone="green" />
          </g>
        ) : null}

        {step >= 2 ? (
          <OrderCard x={292} y={412} title={{ en: "Order 1", bn: "অর্ডার 1" }} lines={card1Lines} locked={step >= 5} rust={step === 6} />
        ) : null}
        {fixed ? <OrderCard x={412} y={412} title={{ en: "Order 2", bn: "অর্ডার 2" }} lines={[{ en: "2 lines", bn: "২ লাইন" }, { en: "sum = 0", bn: "যোগফল = 0" }]} locked /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={feeGroup}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="Service fee" bn="সার্ভিস ফি" />
          </span>
          <input
            type="range"
            min={FEE_MIN}
            max={FEE_MAX}
            step={1}
            value={f}
            aria-label={feeInput}
            aria-valuetext={`$${f}`}
            onChange={(e) => {
              const next = clampFee(Number(e.target.value));
              setFee(next);
              onLive(next);
            }}
          />
          <strong>{`$${f}`}</strong>
        </label>
      </div>
    </div>
  );
}
