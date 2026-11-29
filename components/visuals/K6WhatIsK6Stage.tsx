"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { IMPORTS, IMPORT_CHOICES, PROTOCOLS, asChoice, engineLoaded, outputShown, protocolsShown, requestsSent, runReaches, thresholdShown, type ImportChoice } from "@/lib/visuals/k6-what-is-k6";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 105, y: 200 };
const K6 = { x: 400, y: 190, w: 62 };
const SERVER = { x: 690, y: 190, w: 52 };
const INFLUX = { x: 400, y: 402, w: 46 };

const CHOICE_LABEL: Record<ImportChoice, { en: string; bn: string }> = {
  http: { en: "k6/http", bn: "k6/http" },
  fs: { en: "fs module", bn: "fs মডিউল" },
  npm: { en: "npm + bundler", bn: "npm + বান্ডলার" },
};

type Note = { en: string; bn: string };

/** The note above the k6 cube at a step. */
function topNote(step: number, choice: ImportChoice): Note | null {
  if (step >= 2 && !IMPORTS[choice].works) return { en: "fs: does not work", bn: "fs কাজ করে না" };
  if (step === 1) return { en: "Go + embedded JS", bn: "Go + এমবেডেড JS" };
  if (step === 2) return choice === "npm" ? { en: "bundled npm package", bn: "বান্ডল করা npm প্যাকেজ" } : { en: "k6/http comes with k6", bn: "k6/http k6-এর সাথে আসে" };
  if (step === 3) return choice === "npm" ? { en: "bundle first, then run", bn: "আগে বান্ডল, তারপর চালান" } : { en: "not Node.js, not a browser", bn: "Node.js নয়, browser নয়" };
  if (step === 4) return { en: "HTTP/1.1, then HTTP/2", bn: "HTTP/1.1, পরে HTTP/2" };
  if (thresholdShown(step) && step === 5) return { en: "threshold fails: test fails", bn: "threshold ব্যর্থ: টেস্ট ব্যর্থ" };
  return null;
}

/** One script, the k6 engine, a server and an output, with a choice of import. */
export function K6WhatIsK6Stage({ step, reduced, onLive }: StageProps) {
  const [choice, setChoice] = useState<ImportChoice>("http");
  const current = asChoice(choice);
  const reaches = runReaches(step, current);
  const sent = requestsSent(step, current);
  const blocked = step >= 2 && !reaches;
  const note = topNote(step, current);
  const showOutput = outputShown(step);

  const label = useBn(
    `k6 runs script.js, import ${IMPORTS[current].name}, ${sent} request sent`,
    `k6 script.js চালায়, ইমপোর্ট ${IMPORTS[current].name}, ${sent}টি অনুরোধ পাঠানো`,
  );
  const group = useBn("Import", "ইমপোর্ট");
  const choiceNames = {
    http: useBn(CHOICE_LABEL.http.en, CHOICE_LABEL.http.bn),
    fs: useBn(CHOICE_LABEL.fs.en, CHOICE_LABEL.fs.bn),
    npm: useBn(CHOICE_LABEL.npm.en, CHOICE_LABEL.npm.bn),
  };

  const a1 = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const b1 = [K6.x - K6.w - 10, K6.y] as const;
  const a2 = [K6.x + K6.w + 10, K6.y] as const;
  const b2 = [SERVER.x - SERVER.w - 10, SERVER.y] as const;
  const a3 = [K6.x, K6.y + 92] as const;
  const b3 = [INFLUX.x, INFLUX.y - 62] as const;
  const path1 = linkPath(a1, b1, 0);
  const path2 = linkPath(a2, b2, 0);
  const path3 = linkPath(a3, b3, 0);
  const server2 = step >= 2 && reaches;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={K6.x} y={K6.y + K6.w * 0.75} w={K6.w * 1.55} active={engineLoaded(step) && step < 6} />
        <Tile x={SERVER.x} y={SERVER.y + SERVER.w * 0.75} w={SERVER.w * 1.55} active={server2 && step < 4} />
        {showOutput ? <Tile x={INFLUX.x} y={INFLUX.y + INFLUX.w * 0.75} w={INFLUX.w * 1.55} active={reaches} /> : null}

        <Link id="k6w-link-script" from={a1} to={b1} state={engineLoaded(step) ? "request" : "idle"} bend={0} />
        <Link id="k6w-link-server" from={a2} to={b2} state={server2 ? (step >= 5 ? "response" : "request") : "skipped"} bend={0} />
        {showOutput ? <Link id="k6w-link-out" from={a3} to={b3} state={reaches ? "request" : "skipped"} bend={0} /> : null}
        {!reduced && engineLoaded(step) && step < 3 ? <Traveller path={path1} colour="#d0683a" /> : null}
        {!reduced && server2 && step >= 2 && step < 5 ? <Traveller path={path2} colour="#d0683a" /> : null}
        {!reduced && server2 && step === 5 ? <Traveller path={path2} reverse colour="#4f9a58" /> : null}
        {!reduced && showOutput && reaches ? <Traveller path={path3} colour="#d0683a" /> : null}
        {engineLoaded(step) ? <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en="k6 run" bn="k6 run" /> : null}
        {step >= 2 ? <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en={reaches ? "http.get" : "no request"} bn={reaches ? "http.get" : "অনুরোধ নেই"} tone={reaches ? "green" : "paper"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y - 95} en="script.js" bn="script.js" tone="green" />
        {step >= 2 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 100} en={`import · ${IMPORTS[current].name}`} bn={`import · ${IMPORTS[current].name}`} tone={reaches ? "green" : "paper"} /> : null}
        {step === 0 ? <Pill className="dts-hop" x={LAPTOP.x} y={LAPTOP.y + 100} en="1 short file" bn="1টা ছোট ফাইল" /> : null}

        <IsoCube x={K6.x} y={K6.y} w={K6.w} tone="yellow" icon="play" active={engineLoaded(step) && step < 6} dim={!engineLoaded(step)} lines={[<SvgT key="a" en="k6" bn="k6" />, <SvgT key="b" en="engine" bn="ইঞ্জিন" />]} />
        {note ? <Pill className="dts-hop" x={K6.x} y={K6.y - K6.w * 1.155 - 18} en={note.en} bn={note.bn} tone={blocked ? "paper" : "green"} /> : null}
        {step === 5 ? <Pill className="dts-hop" x={K6.x} y={K6.y + 104} en="failed check: test goes on" bn="check ব্যর্থ: টেস্ট চলে" /> : null}

        <IsoCube x={SERVER.x} y={SERVER.y} w={SERVER.w} tone="violet" icon="globe" dim={!server2} lines={[<SvgT key="a" en="QuickPizza" bn="QuickPizza" />, <SvgT key="b" en="demo site" bn="ডেমো সাইট" />]} />
        {step >= 2 ? <Pill className="dts-hop" x={SERVER.x} y={SERVER.y - SERVER.w * 1.155 - 18} en={`requests · ${sent}`} bn={`অনুরোধ · ${sent}`} tone={reaches ? "green" : "paper"} /> : null}
        {protocolsShown(step) ? (
          <g>
            <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + 90} en={`${PROTOCOLS[0]} · ${PROTOCOLS[1]}`} bn={`${PROTOCOLS[0]} · ${PROTOCOLS[1]}`} />
            <Pill className="dts-hop" x={SERVER.x} y={SERVER.y + 124} en={`${PROTOCOLS[2]} · ${PROTOCOLS[3]}`} bn={`${PROTOCOLS[2]} · ${PROTOCOLS[3]}`} />
          </g>
        ) : null}

        {showOutput ? (
          <g>
            <IsoCube x={INFLUX.x} y={INFLUX.y} w={INFLUX.w} tone="green" icon="db" active={reaches} dim={!reaches} lines={[<SvgT key="a" en="InfluxDB" bn="InfluxDB" />, <SvgT key="b" en="v1" bn="v1" />]} />
            <Pill className="dts-hop" x={K6.x + 105} y={(a3[1] + b3[1]) / 2} en="built in · v1" bn="বিল্ট-ইন · v1" tone="green" />
            <Pill className="dts-hop" x={INFLUX.x + 170} y={INFLUX.y} en="v2: needs an extension" bn="v2: extension লাগে" />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {IMPORT_CHOICES.map((c) => (
          <button
            key={c}
            type="button"
            className="btn btn-outline"
            aria-pressed={choice === c}
            aria-label={choiceNames[c]}
            onClick={() => {
              setChoice(c);
              onLive(c);
            }}
          >
            <T en={CHOICE_LABEL[c].en} bn={CHOICE_LABEL[c].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}

