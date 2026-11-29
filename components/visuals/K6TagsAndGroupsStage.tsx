"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { GROUP_TAG, HEADERS_P95, LIMIT_LOOSE, LIMIT_STRICT, MIXED_P95, QUOTES_P95, passes, tagsActive, thresholdsActive } from "@/lib/visuals/k6-tags-and-groups";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const K6 = { x: 130, y: 250, w: 52 };
const QUOTES = { x: 440, y: 120, w: 56 };
const HEADERS = { x: 440, y: 375, w: 56 };
const COL = 670; // the column of metric pills

const GREY = "#8c8274";
const BLUE = "#3f78b5";
const RUST = "#d0683a";

/** A point on the edge of a cube, toward another point. */
function edge(c: { x: number; y: number }, r: number, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c.x;
  const dy = toward[1] - c.y;
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round(c.x + (dx / len) * r), Math.round(c.y + (dy / len) * r)];
}

function mid(a: readonly [number, number], b: readonly [number, number]): readonly [number, number] {
  return [Math.round((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.09), Math.round((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
}

const limitText = (limit: number, ok: boolean) => `p(95)<${limit} · ${ok ? "pass" : "fail"}`;
const limitTextBn = (limit: number, ok: boolean) => `p(95)<${limit} · ${ok ? "সফল" : "ব্যর্থ"}`;

/** Two endpoints, one mixed line; tags split it, a group wraps it, a repeated key loses a limit. */
export function K6TagsAndGroupsStage({ step, reduced, onLive }: StageProps) {
  const [tagsOn, setTagsOn] = useState(true);
  const tagged = tagsActive(step, tagsOn);
  const showSub = tagged && step >= 3;
  const showThresholds = tagged && (step === 4 || step === 5);
  const slowKnown = showSub;
  const dup = step === 6;
  const group = step === 5;

  const label = useBn("Two endpoints, one mixed line, split by tags", "দুটো endpoint, একটা মিশ্র লাইন, tag দিয়ে ভাগ করা");
  const tagsGroup = useBn("Tags", "ট্যাগ");
  const offLabel = useBn("Tags off", "ট্যাগ বন্ধ");
  const onLabel = useBn("Tags on", "ট্যাগ চালু");

  const quotesA = edge(K6, 72, [QUOTES.x, QUOTES.y]);
  const quotesB = edge(QUOTES, 66, [K6.x, K6.y]);
  const headersA = edge(K6, 72, [HEADERS.x, HEADERS.y]);
  const headersB = edge(HEADERS, 66, [K6.x, K6.y]);
  const quotesPath = linkPath(quotesA, quotesB);
  const headersPath = linkPath(headersA, headersB);
  const quotesMid = mid(quotesA, quotesB);
  const headersMid = mid(headersA, headersB);

  const mixedFromQuotes: readonly [number, number] = [QUOTES.x + 60, QUOTES.y + 40];
  const mixedFromHeaders: readonly [number, number] = [HEADERS.x + 60, HEADERS.y - 40];
  const mixedTo: readonly [number, number] = [COL - 84, 250];
  const subQuotesFrom: readonly [number, number] = [QUOTES.x + 60, QUOTES.y + 8];
  const subQuotesTo: readonly [number, number] = [COL - 84, 150];
  const subHeadersFrom: readonly [number, number] = [HEADERS.x + 60, HEADERS.y + 8];
  const subHeadersTo: readonly [number, number] = [COL - 84, 350];

  const quotesColour = tagged ? RUST : GREY;
  const headersColour = tagged ? BLUE : GREY;

  const quotesOk = passes(QUOTES_P95, LIMIT_LOOSE);
  const headersOk = passes(HEADERS_P95, LIMIT_LOOSE);
  const mixedOkLoose = passes(MIXED_P95, LIMIT_LOOSE);
  const mixedOkStrict = passes(MIXED_P95, LIMIT_STRICT);
  const keys = thresholdsActive(step);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={K6.x} y={K6.y + K6.w * 0.75} w={K6.w * 1.55} active={step === 0} />
        <Tile x={QUOTES.x} y={QUOTES.y + QUOTES.w * 0.75} w={QUOTES.w * 1.55} active={step === 3 && showSub} />
        <Tile x={HEADERS.x} y={HEADERS.y + HEADERS.w * 0.75} w={HEADERS.w * 1.55} active={slowKnown} />
        {group ? (
          <polygon points={`${QUOTES.x},${QUOTES.y + 40 - 56} ${QUOTES.x + 112},${QUOTES.y + 40} ${QUOTES.x},${QUOTES.y + 40 + 56} ${QUOTES.x - 112},${QUOTES.y + 40}`} fill="none" stroke="#46413b" strokeWidth="2" strokeDasharray="7 6" strokeLinejoin="round" />
        ) : null}

        <Link id="k6tg-link-quotes" from={quotesA} to={quotesB} state="request" />
        <Link id="k6tg-link-headers" from={headersA} to={headersB} state="request" />
        {!reduced ? <Traveller path={quotesPath} colour={quotesColour} /> : null}
        {!reduced ? <Traveller path={headersPath} colour={headersColour} /> : null}
        {showSub && !group ? <Pill className="dts-hop" x={quotesMid[0]} y={quotesMid[1]} en={`${QUOTES_P95} ms`} bn={`${QUOTES_P95} ms`} /> : null}
        {showSub && !group ? <Pill className="dts-hop" x={headersMid[0]} y={headersMid[1]} en={`${HEADERS_P95} ms`} bn={`${HEADERS_P95} ms`} /> : null}

        <Link id="k6tg-mixed-quotes" from={mixedFromQuotes} to={mixedTo} state={showSub ? "idle" : "response"} />
        <Link id="k6tg-mixed-headers" from={mixedFromHeaders} to={mixedTo} state={showSub ? "idle" : "response"} />
        {showSub ? <Link id="k6tg-sub-quotes" from={subQuotesFrom} to={subQuotesTo} state="response" /> : null}
        {showSub ? <Link id="k6tg-sub-headers" from={subHeadersFrom} to={subHeadersTo} state="response" /> : null}

        <IsoCube x={K6.x} y={K6.y} w={K6.w} tone="yellow" icon="user" active={step === 0} lines={[<SvgT key="a" en="k6" bn="k6" />, <SvgT key="b" en="10 VUs" bn="10 VUs" />]} />
        <IsoCube x={QUOTES.x} y={QUOTES.y} w={QUOTES.w} tone="blue" icon="server" active={showSub && step === 3} lines={[<SvgT key="a" en="quotes" bn="quotes" />, <SvgT key="b" en="endpoint" bn="এন্ডপয়েন্ট" />]} />
        <IsoCube x={HEADERS.x} y={HEADERS.y} w={HEADERS.w} tone="violet" icon="server" active={slowKnown} lines={[<SvgT key="a" en="headers" bn="headers" />, <SvgT key="b" en="endpoint" bn="এন্ডপয়েন্ট" />]} />

        {tagged ? <Pill className="dts-hop" x={QUOTES.x} y={QUOTES.y - 65 - 18} en="endpoint:quotes" bn="endpoint:quotes" /> : null}
        {tagged ? <Pill className="dts-hop" x={HEADERS.x} y={HEADERS.y + 65 + 22} en="endpoint:headers" bn="endpoint:headers" /> : null}
        {!tagged && step >= 1 && step <= 5 ? <Pill className="dts-hop" x={QUOTES.x} y={QUOTES.y - 65 - 18} en="slow?" bn="ধীর?" /> : null}
        {!tagged && step >= 1 && step <= 5 ? <Pill className="dts-hop" x={HEADERS.x} y={HEADERS.y + 65 + 22} en="slow?" bn="ধীর?" /> : null}
        {group ? <Pill className="dts-hop" x={255} y={50} en="group('List quotes')" bn="group('List quotes')" /> : null}

        <Pill x={COL} y={250} en={`all · p95 ${MIXED_P95} ms`} bn={`সব · p95 ${MIXED_P95} ms`} />
        {!tagged && !dup && !(step >= 4 && step <= 5) ? <Pill className="dts-hop" x={COL} y={282} en={limitText(LIMIT_LOOSE, mixedOkLoose)} bn={limitTextBn(LIMIT_LOOSE, mixedOkLoose)} tone={mixedOkLoose ? "green" : "paper"} /> : null}
        {!tagged && step >= 4 && step <= 5 ? <Pill className="dts-hop" x={COL} y={282} en={`${keys} keys · no data`} bn={`${keys} key · ডেটা নেই`} /> : null}
        {dup ? <Pill className="dts-hop" x={COL} y={282} en={limitText(LIMIT_STRICT, mixedOkStrict)} bn={limitTextBn(LIMIT_STRICT, mixedOkStrict)} /> : null}
        {dup ? <Pill className="dts-hop" x={COL} y={316} en={`p(95)<${LIMIT_LOOSE} · lost`} bn={`p(95)<${LIMIT_LOOSE} · বাদ`} /> : null}

        {showSub ? <Pill className="dts-hop" x={COL} y={150} en={`quotes p95 ${QUOTES_P95} ms`} bn={`quotes p95 ${QUOTES_P95} ms`} tone="green" /> : null}
        {showSub ? <Pill className="dts-hop" x={COL} y={350} en={`headers p95 ${HEADERS_P95} ms`} bn={`headers p95 ${HEADERS_P95} ms`} /> : null}
        {showSub ? <Pill className="dts-hop" x={COL} y={318} en="slow" bn="ধীর" /> : null}
        {showThresholds ? <Pill className="dts-hop" x={COL} y={182} en={limitText(LIMIT_LOOSE, quotesOk)} bn={limitTextBn(LIMIT_LOOSE, quotesOk)} tone="green" /> : null}
        {showThresholds ? <Pill className="dts-hop" x={COL} y={382} en={limitText(LIMIT_LOOSE, headersOk)} bn={limitTextBn(LIMIT_LOOSE, headersOk)} tone="green" /> : null}

        {group ? <Pill className="dts-hop" x={COL} y={60} en="group_duration" bn="group_duration" /> : null}
        {group ? <Pill className="dts-hop" x={COL} y={96} en={`group tag ${GROUP_TAG}`} bn={`group ট্যাগ ${GROUP_TAG}`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={tagsGroup}>
        <button type="button" className="btn btn-outline" aria-pressed={!tagsOn} aria-label={offLabel} onClick={() => { setTagsOn(false); onLive(false); }}>
          <T en="Tags off" bn="ট্যাগ বন্ধ" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={tagsOn} aria-label={onLabel} onClick={() => { setTagsOn(true); onLive(true); }}>
          <T en="Tags on" bn="ট্যাগ চালু" />
        </button>
      </div>
    </div>
  );
}
