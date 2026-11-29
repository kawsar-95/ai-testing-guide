"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_LIVE, HOST, JSON_STEP, READ_STEP, RESPONSE_STEP, STATUSES, TOBEOK_STEP, isOk, statusText, throwsOnStatus, type Live } from "@/lib/visuals/playwright-api-request";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Pt = readonly [number, number];

const TEST = { x: 130, y: 300 };
const TEST_C: Pt = [TEST.x, TEST.y - 20];
const CONFIG = { x: 130, y: 110, w: 50 };
const API = { x: 660, y: 230, w: 58 };
const RESP = { x: 430, y: 350, w: 56 };

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function anchor(c: Pt, r: number, toward: Pt): Pt {
  const dx = toward[0] - c[0];
  const dy = toward[1] - c[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((c[0] + (dx / len) * r) * 100) / 100, Math.round((c[1] + (dy / len) * r) * 100) / 100];
}

/** The middle of the curve that linkPath draws. */
function curveMid(a: Pt, b: Pt, bend: number): Pt {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend;
  const cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend;
  return [Math.round((0.25 * a[0] + 0.5 * cx + 0.25 * b[0]) * 100) / 100, Math.round((0.25 * a[1] + 0.5 * cy + 0.25 * b[1]) * 100) / 100];
}

const API_C: Pt = [API.x, API.y];
const CONFIG_C: Pt = [CONFIG.x, CONFIG.y];
const RESP_C: Pt = [RESP.x, RESP.y];

const REQ_BEND = -0.12;
const RESP_BEND = -0.15;

/** A test sends one request, gets one response, and reads it; a control picks the status and failOnStatusCode. */
export function PlaywrightApiRequestStage({ step, reduced, onLive }: StageProps) {
  const [live, setLive] = useState<Live>(DEFAULT_LIVE);
  const { status, fail } = live;
  const throws = throwsOnStatus(status, fail);
  const ok = isOk(status);
  const answered = step >= RESPONSE_STEP;
  const gotResponse = answered && !throws;
  const label = useBn("A Playwright test sends a request to an API and reads the response", "একটা Playwright টেস্ট API-তে request পাঠায় আর response পড়ে");
  const controlLabel = useBn("Status code and failOnStatusCode", "স্ট্যাটাস কোড আর failOnStatusCode");
  const text = statusText(status);

  const reqFrom = anchor(TEST_C, 62, API_C);
  const reqTo = anchor(API_C, API.w + 10, TEST_C);
  const reqMid = curveMid(reqFrom, reqTo, REQ_BEND);
  const reqPath = linkPath(reqFrom, reqTo, REQ_BEND);
  const respFrom = anchor(API_C, API.w + 10, RESP_C);
  const respTo = anchor(RESP_C, RESP.w + 10, API_C);
  const respMid = curveMid(respFrom, respTo, RESP_BEND);
  const respPath = linkPath(respFrom, respTo, RESP_BEND);
  const cfgFrom = anchor(CONFIG_C, CONFIG.w + 10, TEST_C);
  const cfgTo = anchor(TEST_C, 62, CONFIG_C);
  const cfgPath = linkPath(cfgFrom, cfgTo, 0);

  const reqState = step >= 2 ? "request" : "idle";
  const respState = !answered ? "idle" : throws ? "skipped" : "response";
  const cfgState = step >= 1 ? "request" : "idle";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={TEST.x} y={TEST.y + 28} w={104} active={step === 0} />
        <Tile x={CONFIG.x} y={CONFIG.y + CONFIG.w * 0.75} w={CONFIG.w * 1.55} active={step === 1} />
        <Tile x={API.x} y={API.y + API.w * 0.75} w={API.w * 1.55} active={step === 2} />
        <Tile x={RESP.x} y={RESP.y + RESP.w * 0.75} w={RESP.w * 1.55} active={step >= RESPONSE_STEP && step <= JSON_STEP && gotResponse} />

        <Link id="pw-link-config" from={cfgFrom} to={cfgTo} state={cfgState} bend={0} />
        {!reduced && step === 1 ? <Traveller path={cfgPath} colour="#d0683a" /> : null}
        <Link id="pw-link-request" from={reqFrom} to={reqTo} state={reqState} bend={REQ_BEND} />
        {!reduced && step === 2 ? <Traveller path={reqPath} colour="#d0683a" /> : null}
        <Link id="pw-link-response" from={respFrom} to={respTo} state={respState} bend={RESP_BEND} />
        {!reduced && step === RESPONSE_STEP && gotResponse ? <Traveller path={respPath} colour="#4f9a58" /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={reqMid[0]} y={reqMid[1]} en="POST /post · JSON" bn="POST /post · JSON" /> : null}
        {gotResponse ? <Pill className="dts-hop" x={respMid[0]} y={respMid[1]} en={text.en} bn={text.bn} tone={ok ? "green" : "paper"} /> : null}

        <IsoLaptop x={TEST.x} y={TEST.y} active={step === 0 || step === 7} />
        <Pill x={TEST.x} y={TEST.y + 78} en="test({ request })" bn="test({ request })" tone="green" />

        <IsoCube x={CONFIG.x} y={CONFIG.y} w={CONFIG.w} tone="violet" icon="steps" dim={step < 1} active={step === 1} lines={[<SvgT key="c" en="Config" bn="কনফিগ" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={270} y={88} en="baseURL" bn="baseURL" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={270} y={122} en="extraHTTPHeaders" bn="extraHTTPHeaders" /> : null}

        <IsoCube x={API.x} y={API.y} w={API.w} tone="blue" icon="server" dim={step < 2} active={step === 2} lines={[<SvgT key="a" en="API" bn="API" />, <SvgT key="s" en="server" bn="সার্ভার" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={API.x} y={API.y - API.w * 1.155 - 18} en={HOST} bn={HOST} /> : null}

        <IsoCube x={RESP.x} y={RESP.y} w={RESP.w} tone={gotResponse && ok ? "green" : "yellow"} icon="download" dim={!gotResponse} active={gotResponse && step <= JSON_STEP} lines={[<SvgT key="r" en="API" bn="API" />, <SvgT key="p" en="Response" bn="রেসপন্স" />]} />

        {answered && throws ? <Pill className="dts-hop" x={275} y={335} en="call throws" bn="call error ছোড়ে" /> : null}
        {step === 7 && !throws ? <Pill className="dts-hop" x={275} y={335} en="no throw" bn="error নেই" tone="green" /> : null}

        {step >= READ_STEP && gotResponse ? <Pill className="dts-hop" x={290} y={448} en={`status() = ${status}`} bn={`status() = ${status}`} /> : null}
        {step >= READ_STEP && gotResponse ? <Pill className="dts-hop" x={430} y={448} en={`ok() = ${ok}`} bn={`ok() = ${ok}`} tone={ok ? "green" : "paper"} /> : null}
        {step >= JSON_STEP && gotResponse ? <Pill className="dts-hop" x={575} y={448} en="json() = body" bn="json() = body" /> : null}
        {step >= READ_STEP && throws ? <Pill className="dts-hop" x={430} y={448} en="no response" bn="রেসপন্স নেই" /> : null}
        {step === TOBEOK_STEP && gotResponse ? <Pill className="dts-hop" x={RESP.x} y={267} en={ok ? "toBeOK: passes" : "toBeOK: fails"} bn={ok ? "toBeOK: পাস" : "toBeOK: ব্যর্থ"} tone={ok ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={controlLabel}>
        {STATUSES.map((code) => (
          <button
            key={code}
            type="button"
            className="btn btn-outline"
            aria-pressed={status === code}
            onClick={() => {
              const next: Live = { status: code, fail };
              setLive(next);
              onLive(next);
            }}
          >
            {code}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={fail}
          onClick={() => {
            const next: Live = { status, fail: !fail };
            setLive(next);
            onLive(next);
          }}
        >
          <T en={`failOnStatusCode: ${fail ? "on" : "off"}`} bn={`failOnStatusCode: ${fail ? "চালু" : "বন্ধ"}`} />
        </button>
      </div>
    </div>
  );
}
