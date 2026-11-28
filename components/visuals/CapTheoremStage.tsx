"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { sceneFor, type Choice } from "@/lib/visuals/cap";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 400, y: 120 };
const NODE_A = { x: 190, y: 320, w: 62 };
const NODE_B = { x: 610, y: 320, w: 62 };

/** The two nodes, the link, the write, and the read of the CAP visual. */
export function CapTheoremStage({ step, reduced, onLive }: StageProps) {
  const [choice, setChoice] = useState<Choice>("C");
  const scene = sceneFor(step, choice);
  const { cluster, read } = scene;
  const choosing = step === 3;
  const refused = read !== null && !read.served;
  const stale = read !== null && read.served && read.value !== cluster.a;
  const bTone: Tone = stale ? "yellow" : "blue";

  const label = useBn(
    `Node A holds ${cluster.a}, node B holds ${cluster.b}, the link is ${cluster.linkUp ? "up" : "cut"}`,
    `নোড A-তে ${cluster.a}, নোড B-তে ${cluster.b}, লিংক ${cluster.linkUp ? "চালু" : "কাটা"}`,
  );
  const group = useBn("Choose consistency or availability", "কনসিসটেন্সি বা অ্যাভেইলেবিলিটি বাছুন");
  const choosePrompt = useBn("During the partition, choose:", "পার্টিশনের সময় বাছুন:");

  const hh = NODE_A.w * 1.155;
  const w1 = [LAPTOP.x - 78, LAPTOP.y + 52] as const;
  const w2 = [NODE_A.x + 10, NODE_A.y - hh - 14] as const;
  const r1 = [LAPTOP.x + 78, LAPTOP.y + 52] as const;
  const r2 = [NODE_B.x - 10, NODE_B.y - hh - 14] as const;
  const ab1 = [NODE_A.x + NODE_A.w + 12, NODE_A.y] as const;
  const ab2 = [NODE_B.x - NODE_B.w - 12, NODE_B.y] as const;
  const writePath = linkPath(w1, w2, 0);
  const readPath = linkPath(r1, r2, 0);
  const copyPath = linkPath(ab1, ab2, 0);
  const midX = (ab1[0] + ab2[0]) / 2;
  const readColour = refused ? "#d0683a" : stale ? "#e0b040" : "#4f9a58";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={scene.writing || read !== null} />
        <Tile x={NODE_A.x} y={NODE_A.y + NODE_A.w * 0.75} w={NODE_A.w * 1.55} active={scene.writing} />
        <Tile x={NODE_B.x} y={NODE_B.y + NODE_B.w * 0.75} w={NODE_B.w * 1.55} active={read !== null} />

        {/* The write goes to A, the read goes to B. */}
        <Link id="cap-write" from={w1} to={w2} state={scene.writing ? "request" : "idle"} bend={0} />
        <Link id="cap-read" from={r1} to={r2} state={read === null ? "idle" : refused ? "skipped" : "response"} bend={0} />
        {/* The link between the nodes. */}
        <Link id="cap-link" from={ab1} to={ab2} state={cluster.linkUp ? "response" : "skipped"} bend={0} />
        {!cluster.linkUp ? (
          <g stroke="#d0683a" strokeWidth="4" strokeLinecap="round">
            <line x1={midX - 10} y1={NODE_A.y - 10} x2={midX + 10} y2={NODE_A.y + 10} />
            <line x1={midX - 10} y1={NODE_A.y + 10} x2={midX + 10} y2={NODE_A.y - 10} />
          </g>
        ) : null}
        {!reduced && scene.writing ? <Traveller path={writePath} colour="#d0683a" /> : null}
        {!reduced && scene.writing && cluster.linkUp ? <Traveller path={copyPath} colour="#4f9a58" /> : null}
        {!reduced && read !== null && read.served ? <Traveller path={readPath} reverse colour={readColour} /> : null}

        <Pill className="dts-hop" x={midX} y={NODE_A.y - 30} en={cluster.linkUp ? "link up" : "link cut"} bn={cluster.linkUp ? "লিংক চালু" : "লিংক কাটা"} tone={cluster.linkUp ? "green" : "paper"} />
        {scene.writing ? <Pill className="dts-hop" x={(w1[0] + w2[0]) / 2 - 24} y={(w1[1] + w2[1]) / 2 - 18} en={`write ${cluster.a}`} bn={`লেখা ${cluster.a}`} /> : null}
        {read !== null ? <Pill className="dts-hop" x={(r1[0] + r2[0]) / 2 + 24} y={(r1[1] + r2[1]) / 2 - 18} en="read" bn="রিড" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={scene.writing || read !== null} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="client" bn="ক্লায়েন্ট" tone="green" />

        <IsoCube x={NODE_A.x} y={NODE_A.y} w={NODE_A.w} tone="green" icon="db" active={scene.writing} lines={[<SvgT key="a" en="Node A" bn="নোড A" />, <SvgT key="b" en={`value ${cluster.a}`} bn={`মান ${cluster.a}`} />]} />
        <Pill x={NODE_A.x} y={NODE_A.y + 108} en="group 1" bn="গ্রুপ ১" />

        <IsoCube x={NODE_B.x} y={NODE_B.y} w={NODE_B.w} tone={bTone} icon="db" dim={refused} active={read !== null} lines={[<SvgT key="a" en="Node B" bn="নোড B" />, <SvgT key="b" en={`value ${cluster.b}`} bn={`মান ${cluster.b}`} />]} />
        {read !== null ? (
          <Pill
            className="dts-hop"
            x={NODE_B.x}
            y={NODE_B.y + 108}
            en={refused ? "try again later" : `answer: ${read.value}`}
            bn={refused ? "পরে আবার চেষ্টা করুন" : `উত্তর: ${read.value}`}
            tone={refused || stale ? "paper" : "green"}
          />
        ) : null}
      </svg>
      {choosing ? (
        <div className="dts-controls" role="group" aria-label={group}>
          <span>{choosePrompt}</span>
          <button type="button" className="btn btn-outline" aria-pressed={choice === "C"} onClick={() => {
              setChoice("C");
              onLive("C");
            }}>
            <T en="Consistency (C)" bn="কনসিসটেন্সি (C)" />
          </button>
          <button type="button" className="btn btn-outline" aria-pressed={choice === "A"} onClick={() => {
              setChoice("A");
              onLive("A");
            }}>
            <T en="Availability (A)" bn="অ্যাভেইলেবিলিটি (A)" />
          </button>
          <p className="m-0 w-full text-center text-sm">
            {choice === "C" ? (
              <T en="B refuses. The read gets no answer, so availability is lost." bn="B প্রত্যাখ্যান করে। রিড উত্তর পায় না, তাই অ্যাভেইলেবিলিটি হারায়।" />
            ) : (
              <T en="B answers 2, but the latest write is 3, so consistency is lost." bn="B 2 দিয়ে উত্তর দেয়, কিন্তু সর্বশেষ লেখা 3, তাই কনসিসটেন্সি হারায়।" />
            )}
          </p>
        </div>
      ) : null}
    </div>
  );
}
