"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { NORMAL_MS, SERVICE_IDS, SLOW_PAYMENT_MS, TIMEOUT_MS, sceneFor, type ServiceId, type ServiceStatus } from "@/lib/visuals/architecture-api-gateway";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { y: number; tone: Tone; icon: IconName; name: { en: string; bn: string } };

const SERVICES: Record<ServiceId, Place> = {
  profile: { y: 75, tone: "blue", icon: "user", name: { en: "Profile", bn: "প্রোফাইল" } },
  courses: { y: 190, tone: "violet", icon: "steps", name: { en: "Courses", bn: "কোর্স" } },
  payment: { y: 305, tone: "yellow", icon: "db", name: { en: "Payment", bn: "পেমেন্ট" } },
  classes: { y: 420, tone: "green", icon: "clock", name: { en: "Classes", bn: "ক্লাস" } },
};

const LAPTOP = { x: 100, y: 250 };
const GATEWAY = { x: 330, y: 250, w: 58 };
const SERVICE_X = 620;
const SERVICE_W = 38;
const SECTION_COLOUR: Record<ServiceStatus, string> = { idle: "none", waiting: "none", answered: "#4f9a58", timedOut: "#d0683a" };

/** The dashboard call: the client, the gateway, four services and the sections of the answer. */
export function ArchitectureApiGatewayStage({ step, reduced, onLive }: StageProps) {
  const [timeoutOn, setTimeoutOn] = useState(true);
  const scene = sceneFor(step, timeoutOn);
  const label = useBn(
    `API gateway: one client call, four service calls, ${scene.joined} of 4 answers joined`,
    `API গেটওয়ে: একটা ক্লায়েন্ট কল, চারটা সার্ভিস কল, 4টার মধ্যে ${scene.joined}টা উত্তর জোড়া`,
  );
  const group = useBn("Gateway timeout", "গেটওয়ে টাইমআউট (timeout)");
  const onText = useBn(`Timeout ${TIMEOUT_MS} ms`, `টাইমআউট ${TIMEOUT_MS} ms`);
  const offText = useBn("No timeout", "টাইমআউট নেই");

  const slowNow = scene.slow;
  const inA = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const inB = [GATEWAY.x - GATEWAY.w - 10, GATEWAY.y] as const;
  const inPath = linkPath(inA, inB, 0);
  const returning = scene.responded;
  const sentOnly = step <= 1;

  const sectionState = (id: ServiceId): ServiceStatus => (scene.responded ? scene.status[id] : "idle");

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step <= 1 || returning} />
        <Tile x={GATEWAY.x} y={GATEWAY.y + GATEWAY.w * 0.75} w={GATEWAY.w * 1.55} active={scene.tokenChecked && step <= 3} />
        {SERVICE_IDS.map((id) => (
          <Tile key={id} x={SERVICE_X} y={SERVICES[id].y + SERVICE_W * 0.75} w={SERVICE_W * 1.55} active={scene.status[id] === "answered" || scene.status[id] === "waiting"} />
        ))}

        {/* Client to gateway: one call, then one response. */}
        <Link id="ag-link-in" from={inA} to={inB} state={returning ? "response" : "request"} bend={0} />
        {!reduced && (sentOnly || returning) ? <Traveller path={inPath} reverse={returning} colour={returning ? "#4f9a58" : "#d0683a"} /> : null}
        <Pill className="dts-hop" x={(inA[0] + inB[0]) / 2} y={inA[1] - 26} en={returning ? "1 answer" : "1 call"} bn={returning ? "1 উত্তর" : "1 কল"} tone={returning ? "green" : "paper"} />

        {/* Gateway to the four services. */}
        {SERVICE_IDS.map((id, i) => {
          const status = scene.status[id];
          const sy = SERVICES[id].y;
          const a: readonly [number, number] = [GATEWAY.x + GATEWAY.w + 10, GATEWAY.y + (i - 1.5) * 16];
          const b: readonly [number, number] = [SERVICE_X - SERVICE_W - 10, sy];
          const path = linkPath(a, b, 0);
          const state = status === "idle" ? "idle" : status === "answered" ? "response" : status === "timedOut" ? "skipped" : "request";
          const delay = slowNow && id === "payment" ? SLOW_PAYMENT_MS : NORMAL_MS[id];
          const mx = (a[0] + b[0]) / 2;
          const my = (a[1] + b[1]) / 2;
          const timedOut = status === "timedOut";
          return (
            <g key={id}>
              <Link id={`ag-link-${id}`} from={a} to={b} state={state} bend={0} />
              {!reduced && status !== "idle" && !timedOut ? <Traveller path={path} reverse={status === "answered" && step >= 3} colour={status === "answered" ? "#4f9a58" : "#d0683a"} /> : null}
              {status !== "idle" ? (
                <Pill
                  className="dts-hop"
                  x={mx}
                  y={my}
                  en={timedOut ? `timeout ${TIMEOUT_MS} ms` : `${delay} ms`}
                  bn={timedOut ? `টাইমআউট ${TIMEOUT_MS} ms` : `${delay} ms`}
                  tone={status === "answered" ? "green" : "paper"}
                />
              ) : null}
            </g>
          );
        })}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step <= 1 || returning} />
        <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y - 92} en="/student/dashboard" bn="/student/dashboard" />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="student · app" bn="শিক্ষার্থী · অ্যাপ" tone="green" />

        {/* The four sections of the dashboard, as the student sees them. */}
        {SERVICE_IDS.map((id, i) => {
          const st = sectionState(id);
          const x = 31 + i * 36;
          return (
            <g key={id}>
              <rect x={x} y={372} width={30} height={22} rx={4} fill={SECTION_COLOUR[st]} stroke={st === "idle" || st === "waiting" ? "#c6bbac" : "#46413b"} strokeWidth={1.5} strokeDasharray={st === "idle" || st === "waiting" ? "4 4" : undefined} style={reduced ? undefined : { transition: "fill 300ms ease" }} />
              {st === "answered" ? (
                <text x={x + 15} y={388} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">✓</text>
              ) : st === "timedOut" ? (
                <text x={x + 15} y={388} textAnchor="middle" fontSize="13" fontWeight="800" fill="#fffaf2">–</text>
              ) : null}
            </g>
          );
        })}
        {scene.waiting ? (
          <Pill className="dts-hop" x={LAPTOP.x} y={425} en="waiting for payment…" bn="পেমেন্টের অপেক্ষা…" />
        ) : scene.responded ? (
          <Pill className="dts-hop" x={LAPTOP.x} y={425} en={`${scene.sections} / 4 sections`} bn={`${scene.sections} / 4 সেকশন`} tone={scene.sections === 4 ? "green" : "paper"} />
        ) : null}
        {step >= 4 ? <Pill className="dts-hop" x={LAPTOP.x} y={468} en={`page time · ${scene.pageMs} ms`} bn={`পেজ সময় · ${scene.pageMs} ms`} /> : null}

        <IsoCube x={GATEWAY.x} y={GATEWAY.y} w={GATEWAY.w} tone="yellow" icon="server" active={step <= 3 || returning} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="b" en="gateway" bn="গেটওয়ে" />]} />
        {scene.tokenChecked ? <Pill className="dts-hop" x={GATEWAY.x} y={GATEWAY.y - GATEWAY.w * 1.155 - 18} en="token checked once" bn="টোকেন একবার যাচাই" tone="green" /> : null}
        {scene.fannedOut ? <Pill className="dts-hop" x={GATEWAY.x} y={GATEWAY.y + GATEWAY.w * 1.155 + 22} en={`joined ${scene.joined} / 4`} bn={`জোড়া ${scene.joined} / 4`} tone={scene.joined === 4 ? "green" : "paper"} /> : null}

        {SERVICE_IDS.map((id) => {
          const status = scene.status[id];
          const place = SERVICES[id];
          return (
            <g key={id}>
              <IsoCube x={SERVICE_X} y={place.y} w={SERVICE_W} tone={place.tone} icon={place.icon} active={status === "waiting"} dim={status === "idle" || status === "timedOut"} lines={[<SvgT key="a" en={place.name.en} bn={place.name.bn} />]} />
              {status === "answered" ? <Pill className="dts-hop" x={728} y={place.y} en="answered" bn="উত্তর এল" tone="green" /> : null}
              {status === "waiting" && scene.waiting ? <Pill className="dts-hop" x={728} y={place.y} en="slow…" bn="ধীর…" /> : null}
              {status === "timedOut" ? <Pill className="dts-hop" x={728} y={place.y} en="not available" bn="পাওয়া যায়নি" /> : null}
            </g>
          );
        })}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={timeoutOn} aria-label={onText} onClick={() => { setTimeoutOn(true); onLive(true); }}>
          <T en={`Timeout ${TIMEOUT_MS} ms`} bn={`টাইমআউট ${TIMEOUT_MS} ms`} />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={!timeoutOn} aria-label={offText} onClick={() => { setTimeoutOn(false); onLive(false); }}>
          <T en="No timeout" bn="টাইমআউট নেই" />
        </button>
      </div>
    </div>
  );
}
