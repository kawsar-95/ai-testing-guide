"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BROWSER_LAUNCHES, contextsFor, cookiesA, cookiesSeenByB, pagesFor, testBPasses } from "@/lib/visuals/playwright-with-claude";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 385 };
const BROWSER = { x: 400, y: 385, w: 58 };
const CTX_A = { x: 230, y: 170, w: 58 };
const CTX_B = { x: 570, y: 170, w: 58 };

/** Where a link starts or ends: on the edge of a cube, toward another point. */
function anchor(c: { x: number; y: number; w: number }, toward: readonly [number, number]): readonly [number, number] {
  const dx = toward[0] - c.x;
  const dy = toward[1] - c.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = c.w + 10;
  return [Math.round((c.x + (dx / len) * r) * 100) / 100, Math.round((c.y + (dy / len) * r) * 100) / 100];
}

/** One shared browser, a context for each test, and a switch that shares the context. */
export function PlaywrightWithClaudeStage({ step, reduced, onLive }: StageProps) {
  const [shared, setShared] = useState(false);
  const hasContexts = step >= 1;
  const hasPages = pagesFor(step) > 0;
  const loggedIn = cookiesA(step) > 0;
  const seen = cookiesSeenByB(step, shared);
  const bPasses = testBPasses(step, shared);
  const leaking = shared && hasContexts && seen > 0;
  const twoRoles = step >= 6;
  const fixture = step >= 5;
  const contexts = contextsFor(step, shared);

  const label = useBn(`Playwright: one browser, ${contexts} contexts, test B sees ${seen} cookies`, `Playwright: একটা browser, ${contexts}টি context, test B দেখে ${seen}টি cookie`);
  const group = useBn("Contexts", "কনটেক্সট");
  const isolatedText = useBn("Isolated", "আলাদা (isolated)");
  const sharedText = useBn("Shared", "ভাগ করা (shared)");

  const laptopOut: readonly [number, number] = [LAPTOP.x + 90, LAPTOP.y + 10];
  const browserIn: readonly [number, number] = [BROWSER.x - BROWSER.w - 14, BROWSER.y];
  const launchPath = linkPath(laptopOut, browserIn, 0);
  const toA = anchor(BROWSER, [CTX_A.x, CTX_A.y]);
  const fromA = anchor(CTX_A, [BROWSER.x, BROWSER.y]);
  const toB = anchor(BROWSER, [CTX_B.x, CTX_B.y]);
  const fromB = anchor(CTX_B, [BROWSER.x, BROWSER.y]);
  const leakFrom: readonly [number, number] = [CTX_A.x + CTX_A.w + 10, CTX_A.y];
  const leakTo: readonly [number, number] = [CTX_B.x - CTX_B.w - 10, CTX_B.y];
  const leakPath = linkPath(leakFrom, leakTo, 0);
  const pagePillB = fixture ? "page + loginPage" : "page";
  const pagePillBn = fixture ? "page + loginPage" : "page";
  const nameA = twoRoles ? { en: "admin", bn: "অ্যাডমিন" } : { en: "Test A", bn: "টেস্ট A" };
  const nameB = twoRoles ? { en: "user", bn: "ব্যবহারকারী" } : { en: "Test B", bn: "টেস্ট B" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={BROWSER.x} y={BROWSER.y + BROWSER.w * 0.75} w={BROWSER.w * 1.55} active={step <= 1} />
        <Tile x={CTX_A.x} y={CTX_A.y + CTX_A.w * 0.75} w={CTX_A.w * 1.55} active={hasContexts && step >= 3 && loggedIn} />
        <Tile x={CTX_B.x} y={CTX_B.y + CTX_B.w * 0.75} w={CTX_B.w * 1.55} active={hasContexts && step >= 4 && !leaking} />

        <Link id="pw-link-launch" from={laptopOut} to={browserIn} state={step === 0 ? "request" : "idle"} bend={0} />
        {!reduced && step === 0 ? <Traveller path={launchPath} colour="#d0683a" /> : null}
        <Pill className="dts-hop" x={(laptopOut[0] + browserIn[0]) / 2} y={laptopOut[1] - 24} en={`launch · ${BROWSER_LAUNCHES}`} bn={`চালু · ${BROWSER_LAUNCHES}`} />

        {hasContexts ? <Link id="pw-link-a" from={toA} to={fromA} state="request" bend={0} /> : null}
        {hasContexts && !shared ? <Link id="pw-link-b" from={toB} to={fromB} state="request" bend={0} /> : null}
        {hasContexts && shared ? <Link id="pw-link-b" from={toB} to={fromB} state="skipped" bend={0} /> : null}
        {leaking ? <Link id="pw-link-leak" from={leakFrom} to={leakTo} state="request" bend={0} /> : null}
        {leaking && !reduced ? <Traveller path={leakPath} colour="#d0683a" /> : null}
        {leaking ? <Pill className="dts-hop" x={(leakFrom[0] + leakTo[0]) / 2} y={leakFrom[1] - 24} en="A's cookie leaks" bn="A-র cookie ফাঁস" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="tester" bn="টেস্টার" tone="green" />

        <IsoCube x={BROWSER.x} y={BROWSER.y} w={BROWSER.w} tone="blue" icon="globe" active={step <= 1} lines={[<SvgT key="a" en="Browser" bn="ব্রাউজার" />, <SvgT key="b" en="shared" bn="ভাগ করা" />]} />
        <Pill className="dts-hop" x={BROWSER.x} y={BROWSER.y + BROWSER.w * 1.155 + 22} en="one launch for all tests" bn="সব test-এ একবার চালু" />

        <IsoCube x={CTX_A.x} y={CTX_A.y} w={CTX_A.w} tone="violet" icon="user" dim={!hasContexts} active={hasContexts && step >= 3} lines={[<SvgT key="a" en={nameA.en} bn={nameA.bn} />, <SvgT key="b" en="context" bn="কনটেক্সট" />]} />
        <IsoCube x={CTX_B.x} y={CTX_B.y} w={CTX_B.w} tone={leaking ? "yellow" : "green"} icon="user" dim={!hasContexts || shared} active={hasContexts && step >= 4} lines={[<SvgT key="a" en={nameB.en} bn={nameB.bn} />, <SvgT key="b" en={shared ? "same context" : "context"} bn={shared ? "একই কনটেক্সট" : "কনটেক্সট"} />]} />

        {hasContexts ? <Pill className="dts-hop" x={CTX_A.x} y={CTX_A.y - CTX_A.w * 1.155 - 18} en={`own cookies ${cookiesA(step)}`} bn={`নিজের cookie ${cookiesA(step)}`} tone={loggedIn ? "green" : "paper"} /> : null}
        {hasContexts ? <Pill className="dts-hop" x={CTX_B.x} y={CTX_B.y - CTX_B.w * 1.155 - 18} en={`sees cookies ${seen}`} bn={`দেখে cookie ${seen}`} tone={seen === 0 ? "green" : "paper"} /> : null}

        {hasPages ? <Pill className="dts-hop" x={CTX_A.x} y={CTX_A.y + CTX_A.w * 1.155 + 22} en={fixture ? "page + loginPage" : "page"} bn={fixture ? "page + loginPage" : "page"} /> : null}
        {hasPages ? <Pill className="dts-hop" x={CTX_B.x} y={CTX_B.y + CTX_B.w * 1.155 + 22} en={pagePillB} bn={pagePillBn} /> : null}
        {step >= 4 && !twoRoles ? <Pill className="dts-hop" x={CTX_B.x} y={CTX_B.y + CTX_B.w * 1.155 + 56} en={bPasses ? "starts clean · passes" : "sees A's login · fails"} bn={bPasses ? "পরিষ্কার শুরু · pass" : "A-র login দেখে · ব্যর্থ"} tone={bPasses ? "green" : "paper"} /> : null}
        {twoRoles ? <Pill className="dts-hop" x={400} y={44} en="one test · two contexts" bn="এক test · দুটো কনটেক্সট" tone="green" /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={!shared} aria-label={isolatedText} onClick={() => { setShared(false); onLive(false); }}>
          <T en="Isolated" bn="আলাদা (isolated)" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={shared} aria-label={sharedText} onClick={() => { setShared(true); onLive(true); }}>
          <T en="Shared" bn="ভাগ করা (shared)" />
        </button>
      </div>
    </div>
  );
}
