"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CONSUMERS, EMAILS_FOR_DOUBLE_EVENT, EVENTS_BEFORE_JOIN, producerCalls, replayedByLate, type ConsumerId, type Mode } from "@/lib/visuals/event-driven-architecture";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Text2 = { en: string; bn: string };
type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName; name: Text2 };

const PROD = { x: 95, y: 190, w: 44 };
const ROUTER = { x: 300, y: 190, w: 44 };
const CONSUMER_X = 560;
const CW = 34;
const PLACES: Record<ConsumerId | "certificate", Place> = {
  grading: { x: CONSUMER_X, y: 55, w: CW, tone: "violet", icon: "tick", name: { en: "Grading", bn: "গ্রেডিং" } },
  email: { x: CONSUMER_X, y: 145, w: CW, tone: "blue", icon: "download", name: { en: "Email", bn: "ইমেইল" } },
  report: { x: CONSUMER_X, y: 235, w: CW, tone: "yellow", icon: "steps", name: { en: "Report", bn: "রিপোর্ট" } },
  certificate: { x: CONSUMER_X, y: 325, w: CW, tone: "green", icon: "user", name: { en: "Certificate", bn: "সার্টিফিকেট" } },
};

/** Log strip: one cell for each of the events before the late consumer joins. */
const CELL_W = 44;
const CELL_GAP = 6;
const STRIP_X = 130;
const STRIP_Y = 398;
const STRIP_END = STRIP_X + EVENTS_BEFORE_JOIN * (CELL_W + CELL_GAP) - CELL_GAP;

type Pt = readonly [number, number];

/** A point on the edge of a cube of half width `w` centred on (cx, cy), facing `toward`. */
function edge(cx: number, cy: number, w: number, toward: Pt): Pt {
  const dx = toward[0] - cx;
  const dy = toward[1] - cy;
  const len = Math.hypot(dx, dy) || 1;
  const r = w + 10;
  return [Math.round((cx + (dx / len) * r) * 100) / 100, Math.round((cy + (dy / len) * r) * 100) / 100];
}

function pillWidth(t: Text2): number {
  return Math.max(t.en.length, t.bn.length) * 7.4 + 24;
}

/** What a consumer says at this step. */
function noteFor(id: ConsumerId, step: number): { text: Text2; tone: "paper" | "green" } | null {
  if (step === 0) {
    const n = CONSUMERS.indexOf(id) + 1;
    return { text: { en: `call ${n}`, bn: `কল ${n}` }, tone: "paper" };
  }
  if (step === 2) return { text: { en: "got a copy", bn: "কপি পেয়েছে" }, tone: "paper" };
  if (step < 3) return null;
  if (id === "email" && step === 4) return { text: { en: "down", bn: "বন্ধ" }, tone: "paper" };
  if (step >= 6) {
    if (id === "email") return { text: { en: `${EMAILS_FOR_DOUBLE_EVENT} emails ✗`, bn: `${EMAILS_FOR_DOUBLE_EVENT}টা ইমেইল ✗` }, tone: "paper" };
    return { text: { en: "same result ✓", bn: "ফল একই ✓" }, tone: "green" };
  }
  if (id === "grading") return { text: { en: "graded", bn: "গ্রেড হয়েছে" }, tone: "green" };
  if (id === "email") return { text: { en: "email sent", bn: "ইমেইল গেছে" }, tone: "green" };
  return { text: { en: "report built", bn: "রিপোর্ট তৈরি" }, tone: "green" };
}

/** Producer, router and consumers, with a log strip and a switch between pub/sub and an event stream. */
export function EventDrivenArchitectureStage({ step, reduced, onLive }: StageProps) {
  const [mode, setMode] = useState<Mode>("pubsub");
  const stream = mode === "stream";
  const label = useBn(`Event-driven flow, step ${step + 1}`, `ইভেন্ট-ড্রিভেন ফ্লো, ধাপ ${step + 1}`);
  const group = useBn("Model", "মডেল");
  const pubsubText = useBn("Pub/sub", "পাব/সাব (pub/sub)");
  const streamText = useBn("Event stream", "ইভেন্ট স্ট্রিম");
  const showRouter = step >= 1;
  const showLate = step >= 5;
  const down = step === 4;
  const missedText = stream ? { en: "durable log · read again", bn: "টেকসই লগ · আবার পড়া" } : { en: "not kept after delivery", bn: "পৌঁছানোর পর রাখা হয় না" };
  const seen = replayedByLate(mode);

  const prodPt: Pt = [PROD.x, PROD.y];
  const routerPt: Pt = [ROUTER.x, ROUTER.y];
  const certA = [STRIP_END + 8, STRIP_Y + 17] as const;
  const certPt: Pt = [PLACES.certificate.x, PLACES.certificate.y];
  const certB = edge(certPt[0], certPt[1], CW, certA);
  const logToCert = linkPath(certA, certB, 0.1);
  const routerToCertA = edge(routerPt[0], routerPt[1], ROUTER.w, certPt);
  const routerToCertB = edge(certPt[0], certPt[1], CW, routerPt);
  const routerToCert = linkPath(routerToCertA, routerToCertB, 0);
  const prodToRouterA = edge(prodPt[0], prodPt[1], PROD.w, routerPt);
  const prodToRouterB = edge(routerPt[0], routerPt[1], ROUTER.w, prodPt);
  const prodToRouter = linkPath(prodToRouterA, prodToRouterB, 0);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={PROD.x} y={PROD.y + PROD.w * 0.75} w={PROD.w * 1.55} active={step <= 1} />
        <Tile x={ROUTER.x} y={ROUTER.y + ROUTER.w * 0.75} w={ROUTER.w * 1.55} active={step >= 1 && step <= 2} />
        {CONSUMERS.map((id) => (
          <Tile key={id} x={PLACES[id].x} y={PLACES[id].y + CW * 0.75} w={CW * 1.5} active={step === 0 || step === 2 || (step >= 3 && !(down && id === "email"))} />
        ))}
        {showLate ? <Tile x={PLACES.certificate.x} y={PLACES.certificate.y + CW * 0.75} w={CW * 1.5} active /> : null}

        {/* Step 0: the producer calls each consumer itself. */}
        {step === 0
          ? CONSUMERS.map((id) => {
              const c: Pt = [PLACES[id].x, PLACES[id].y];
              const a = edge(prodPt[0], prodPt[1], PROD.w, c);
              const b = edge(c[0], c[1], CW, prodPt);
              return (
                <g key={id}>
                  <Link id={`eda-call-${id}`} from={a} to={b} state="request" bend={0} />
                  {!reduced ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
                </g>
              );
            })
          : null}

        {/* From step 1: one event to the router, then a copy to each consumer. */}
        {showRouter ? (
          <g>
            <Link id="eda-link-in" from={prodToRouterA} to={prodToRouterB} state={step <= 2 ? "request" : "response"} bend={0} />
            {!reduced && step === 1 ? <Traveller path={prodToRouter} colour="#d0683a" /> : null}
            <Pill className="dts-hop" x={(prodToRouterA[0] + prodToRouterB[0]) / 2} y={prodToRouterA[1] - 22} en={`${producerCalls(step)} event`} bn={`${producerCalls(step)}টা ইভেন্ট`} />
            {CONSUMERS.map((id) => {
              const c: Pt = [PLACES[id].x, PLACES[id].y];
              const a = edge(routerPt[0], routerPt[1], ROUTER.w, c);
              const b = edge(c[0], c[1], CW, routerPt);
              const skipped = down && id === "email";
              const state = skipped ? "skipped" : step === 1 ? "idle" : step === 2 ? "request" : "response";
              return (
                <g key={id}>
                  <Link id={`eda-link-${id}`} from={a} to={b} state={state} bend={0} />
                  {!reduced && step === 2 ? <Traveller path={linkPath(a, b, 0)} colour="#d0683a" /> : null}
                </g>
              );
            })}
          </g>
        ) : null}

        {/* From step 5: the late consumer, and the log strip. */}
        {showLate && !stream ? (
          <g>
            <Link id="eda-link-cert" from={routerToCertA} to={routerToCertB} state="request" bend={0} />
            {!reduced ? <Traveller path={routerToCert} colour="#d0683a" /> : null}
          </g>
        ) : null}
        {showLate && stream ? (
          <g>
            <Link id="eda-link-log" from={certA} to={certB} state="response" bend={0.1} />
            {!reduced ? <Traveller path={logToCert} colour="#4f9a58" /> : null}
          </g>
        ) : null}
        {showLate ? (
          <g>
            <Pill className="dts-hop" x={(STRIP_X + STRIP_END) / 2} y={STRIP_Y - 30} en={`joins after ${EVENTS_BEFORE_JOIN} events`} bn={`${EVENTS_BEFORE_JOIN}টা ইভেন্টের পর যোগ`} />
            {Array.from({ length: EVENTS_BEFORE_JOIN }, (_, i) => {
              const x = STRIP_X + i * (CELL_W + CELL_GAP);
              return (
                <g key={i}>
                  <rect x={x} y={STRIP_Y} width={CELL_W} height={34} rx={5} fill={stream ? "#4f9a58" : "none"} fillOpacity={stream ? 0.9 : 0} stroke={stream ? "#46413b" : "#c6bbac"} strokeWidth={1.5} strokeDasharray={stream ? undefined : "4 4"} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
                  <text x={x + CELL_W / 2} y={STRIP_Y + 21} textAnchor="middle" fontSize="13" fontWeight="800" fill={stream ? "#fffaf2" : "#9a8f80"}>
                    <SvgT en={`e${i + 1}`} bn={`e${i + 1}`} />
                  </text>
                </g>
              );
            })}
            <text x={STRIP_X} y={STRIP_Y + 58} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={missedText.en} bn={missedText.bn} />
            </text>
          </g>
        ) : null}

        {/* The objects. */}
        <IsoCube x={PROD.x} y={PROD.y} w={PROD.w} tone="green" icon="server" active={step <= 1} lines={[<SvgT key="a" en="Exam" bn="পরীক্ষা" />, <SvgT key="b" en="service" bn="সার্ভিস" />]} />
        {step === 0 ? <Pill className="dts-hop" x={PROD.x} y={PROD.y + PROD.w * 1.155 + 22} en="3 calls in turn" bn="3টা কল পরপর" /> : null}
        {step === 1 ? <Pill className="dts-hop" x={PROD.x} y={PROD.y + PROD.w * 1.155 + 22} en="knows no listeners" bn="শ্রোতা জানে না" /> : null}

        {showRouter ? (
          <g>
            <IsoCube x={ROUTER.x} y={ROUTER.y} w={ROUTER.w} tone="yellow" icon="globe" active={step <= 2} lines={[<SvgT key="a" en="Event" bn="ইভেন্ট" />, <SvgT key="b" en="router" bn="রাউটার" />]} />
            {step === 2 ? <Pill className="dts-hop" x={ROUTER.x} y={ROUTER.y + ROUTER.w * 1.155 + 22} en="3 copies" bn="3টা কপি" tone="green" /> : null}
            {showLate ? <Pill className="dts-hop" x={ROUTER.x} y={ROUTER.y + ROUTER.w * 1.155 + 22} en={stream ? "stream · log" : "pub/sub · no log"} bn={stream ? "স্ট্রিম · লগ" : "pub/sub · লগ নেই"} /> : null}
            {step >= 6 ? <Pill className="dts-hop" x={ROUTER.x} y={ROUTER.y - ROUTER.w * 1.155 - 18} en="delivered twice" bn="দুবার এসেছে" /> : null}
          </g>
        ) : null}

        {CONSUMERS.map((id) => {
          const p = PLACES[id];
          const isDown = down && id === "email";
          const note = noteFor(id, step);
          const px = p.x + p.w + 12;
          const nameW = pillWidth(p.name);
          const noteW = note ? pillWidth(note.text) : 0;
          return (
            <g key={id}>
              <IsoCube x={p.x} y={p.y} w={p.w} tone={p.tone} icon={p.icon} active={step === 0 || step === 2 || (step >= 3 && !isDown)} dim={step === 1 || isDown} lines={[]} />
              <Pill x={px + nameW / 2} y={p.y - 15} en={p.name.en} bn={p.name.bn} />
              {note ? <Pill className="dts-hop" x={px + noteW / 2} y={p.y + 17} en={note.text.en} bn={note.text.bn} tone={note.tone} /> : null}
            </g>
          );
        })}

        {showLate ? (
          <g>
            <IsoCube x={PLACES.certificate.x} y={PLACES.certificate.y} w={CW} tone="green" icon="user" active lines={[]} />
            <Pill x={PLACES.certificate.x + CW + 12 + pillWidth(PLACES.certificate.name) / 2} y={PLACES.certificate.y - 15} en={PLACES.certificate.name.en} bn={PLACES.certificate.name.bn} />
            <Pill className="dts-hop" x={PLACES.certificate.x + CW + 12 + pillWidth({ en: `saw ${seen} of ${EVENTS_BEFORE_JOIN}`, bn: `দেখেছে ${seen}/${EVENTS_BEFORE_JOIN}` }) / 2} y={PLACES.certificate.y + 17} en={`saw ${seen} of ${EVENTS_BEFORE_JOIN}`} bn={`দেখেছে ${seen}/${EVENTS_BEFORE_JOIN}`} tone={stream ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!stream} aria-label={pubsubText} onClick={() => { setMode("pubsub"); onLive("pubsub"); }}>
          <T en="Pub/sub" bn="পাব/সাব (pub/sub)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={stream} aria-label={streamText} onClick={() => { setMode("stream"); onLive("stream"); }}>
          <T en="Event stream" bn="ইভেন্ট স্ট্রিম" />
        </button>
      </div>
    </div>
  );
}
