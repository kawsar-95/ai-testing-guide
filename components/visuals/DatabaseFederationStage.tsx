"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { AREAS, DEFAULT_PAGE, DOWN_AREA, areasFor, isSplit, pageWorks, type AreaId, type PageId } from "@/lib/visuals/database-federation";
import type { IconName } from "./icons";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number; tone: Tone; icon: IconName };

const POS: Record<AreaId, Place> = {
  payments: { x: 330, y: 130, w: 50, tone: "violet", icon: "db" },
  courses: { x: 600, y: 210, w: 50, tone: "blue", icon: "db" },
  students: { x: 640, y: 395, w: 50, tone: "yellow", icon: "db" },
};
const BIG: Place = { x: 520, y: 245, w: 66, tone: "green", icon: "db" };
const APP = { x: 130, y: 350 };
const APP_CENTRE: readonly [number, number] = [APP.x, APP.y - 20];
const APP_NOTE = { x: 120, y: 225 };

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function edge(from: readonly [number, number], toward: readonly [number, number], r: number): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [r2(from[0] + (dx / len) * r), r2(from[1] + (dy / len) * r)];
}

type LinkState = "idle" | "request" | "response" | "skipped";

type Note = { en: string; bn: string; green?: boolean };

/** What each database says at this step. */
function areaNote(area: AreaId, step: number, page: PageId): Note | null {
  const [first, second] = areasFor(page);
  if (step === 3 && area === first) return page === "invoices" ? { en: "key: course id", bn: "কী: course id" } : { en: "result back", bn: "ফল ফেরত" };
  if (step === 4 && area === second) return { en: "title for the key", bn: "কী-র টাইটেল" };
  if (step === 6 && area === "payments") return { en: "committed", bn: "কমিট হয়েছে", green: true };
  if (step === 6 && area === "courses") return { en: "no commit", bn: "কমিট হয়নি" };
  if (step >= 7) {
    return area === DOWN_AREA ? { en: "down", bn: "বন্ধ" } : { en: "up", bn: "চালু", green: true };
  }
  return null;
}

/** What the app says at this step. */
function appNote(step: number, page: PageId): Note | null {
  if (step === 4 && page === "course") return { en: "1 query, done", bn: "1 কুয়েরি, শেষ", green: true };
  if (step === 5) return page === "invoices" ? { en: "join in the app", bn: "অ্যাপে জয়েন" } : { en: "no join needed", bn: "জয়েন লাগে না", green: true };
  if (step === 6) return { en: "half the data", bn: "অর্ধেক ডেটা" };
  if (step >= 7) return pageWorks(page, DOWN_AREA) ? { en: "page works", bn: "পাতা চলে", green: true } : { en: "page fails", bn: "পাতা ব্যর্থ" };
  return null;
}

/** The state of the link from the app to a database at a step. */
function linkState(area: AreaId, step: number, page: PageId): LinkState {
  const [first, second] = areasFor(page);
  if (step === 6) return area === "payments" || area === "courses" ? "request" : "idle";
  if (step >= 7) {
    if (area === DOWN_AREA) return "skipped";
    return area === "courses" && page === "course" ? "response" : "idle";
  }
  if (step === 2) return area === first ? "request" : "idle";
  if (step === 3) return area === first ? "response" : "idle";
  if (step === 4) return area === first ? "response" : area === second ? "request" : "idle";
  if (step === 5) return area === first || area === second ? "response" : "idle";
  return "idle";
}

/** The label on a link: the query number, or "write" in step 6. */
function linkLabel(area: AreaId, step: number, page: PageId): { en: string; bn: string } | null {
  const [first, second] = areasFor(page);
  if (step === 6) return area === "payments" || area === "courses" ? { en: "write", bn: "লেখা" } : null;
  if (step >= 2 && step <= 5) {
    if (area === first) return { en: "query 1", bn: "কুয়েরি 1" };
    if (step >= 4 && area === second) return { en: "query 2", bn: "কুয়েরি 2" };
  }
  return null;
}

/** One database for each area, one app. A switch picks the page the app builds. */
export function DatabaseFederationStage({ step, reduced, onLive }: StageProps) {
  const [page, setPage] = useState<PageId>(DEFAULT_PAGE);
  const split = isSplit(step);
  const down = step >= 7;
  const label = useBn("One database split into one for each area, with an app that queries them", "একটি ডেটাবেস এলাকা ধরে ভাগ হয়েছে, আর একটি অ্যাপ সেগুলোতে কুয়েরি চালায়");
  const group = useBn("Page", "পাতা");
  const courseLabel = useBn("Course page", "কোর্স পাতা");
  const invoicesLabel = useBn("My invoices", "my invoices পাতা");
  const appNoteNow = appNote(step, page);

  const centre = (area: AreaId): readonly [number, number] => [POS[area].x, POS[area].y];
  const bigCentre: readonly [number, number] = [BIG.x, BIG.y];

  /** The two ends of the link between the app and a place, and the middle for its pill. */
  function ends(to: readonly [number, number], r: number) {
    const a = edge(APP_CENTRE, to, 62);
    const b = edge(to, APP_CENTRE, r);
    const mid: readonly [number, number] = [r2((a[0] + b[0]) / 2 + (b[1] - a[1]) * -0.09), r2((a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.09)];
    return { a, b, mid };
  }

  const bigEnds = ends(bigCentre, BIG.w + 10);

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={APP.x} y={APP.y + 28} w={104} active={step >= 2 && step <= 6} />
        {split ? null : <Tile x={BIG.x} y={BIG.y + BIG.w * 0.75} w={BIG.w * 1.55} active />}
        {split
          ? AREAS.map((area) => {
              const p = POS[area];
              return <Tile key={area} x={p.x} y={p.y + p.w * 0.75} w={p.w * 1.55} active={areasFor(page).includes(area) && step >= 2 && step <= 5} />;
            })
          : null}

        {split ? (
          AREAS.map((area) => {
            const e = ends(centre(area), POS[area].w + 10);
            const state = linkState(area, step, page);
            const text = linkLabel(area, step, page);
            const active = state === "request" || state === "response";
            const showDot = !reduced && active && (step === 2 || step === 3 || step === 4 || step === 6 || (step >= 7 && state === "response")) && !(step === 4 && state === "response");
            return (
              <g key={area}>
                <Link id={`dbf-link-${area}`} from={e.a} to={e.b} state={state} />
                {showDot ? <Traveller path={linkPath(e.a, e.b)} reverse={state === "response"} colour={state === "response" ? "#4f9a58" : "#d0683a"} /> : null}
                {text ? <Pill className="dts-hop" x={e.mid[0]} y={e.mid[1]} en={text.en} bn={text.bn} /> : null}
              </g>
            );
          })
        ) : (
          <g>
            <Link id="dbf-link-big" from={bigEnds.a} to={bigEnds.b} state="request" />
            {reduced ? null : <Traveller path={linkPath(bigEnds.a, bigEnds.b)} colour="#d0683a" />}
            <Pill className="dts-hop" x={bigEnds.mid[0]} y={bigEnds.mid[1]} en="1 query" bn="1 কুয়েরি" />
          </g>
        )}

        <IsoLaptop x={APP.x} y={APP.y} active={step >= 2 && step <= 6} />
        <Pill x={APP.x} y={APP.y + 78} en="your app" bn="আপনার অ্যাপ" tone="green" />
        {appNoteNow ? <Pill className="dts-hop" x={APP_NOTE.x} y={APP_NOTE.y} en={appNoteNow.en} bn={appNoteNow.bn} tone={appNoteNow.green ? "green" : "paper"} /> : null}

        {split ? (
          AREAS.map((area) => {
            const p = POS[area];
            const note = areaNote(area, step, page);
            const used = areasFor(page).includes(area);
            const isDown = down && area === DOWN_AREA;
            return (
              <g key={area}>
                <IsoCube
                  x={p.x}
                  y={p.y}
                  w={p.w}
                  tone={p.tone}
                  icon={p.icon}
                  active={step >= 2 && step <= 5 && used}
                  dim={isDown || (step >= 2 && step <= 5 && !used)}
                  lines={[<SvgT key="n" en={area} bn={area} />, <SvgT key="d" en="database" bn="ডেটাবেস" />]}
                />
                {isDown ? (
                  <path d={`M${p.x - 24} ${p.y - 24}L${p.x + 24} ${p.y + 24}M${p.x + 24} ${p.y - 24}L${p.x - 24} ${p.y + 24}`} stroke="#d0683a" strokeWidth="6" strokeLinecap="round" />
                ) : null}
                {note ? <Pill className="dts-hop" x={p.x} y={r2(p.y - p.w * 1.155 - 18)} en={note.en} bn={note.bn} tone={note.green ? "green" : "paper"} /> : null}
              </g>
            );
          })
        ) : (
          <g>
            <IsoCube x={BIG.x} y={BIG.y} w={BIG.w} tone={BIG.tone} icon={BIG.icon} active lines={[<SvgT key="a" en="one big" bn="একটি বড়" />, <SvgT key="b" en="database" bn="ডেটাবেস" />]} />
            <Pill className="dts-hop" x={BIG.x} y={r2(BIG.y + BIG.w * 1.155 + 24)} en="SQL join" bn="SQL জয়েন" tone="green" />
          </g>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button type="button" className="btn btn-outline" aria-pressed={page === "course"} aria-label={courseLabel} onClick={() => { setPage("course"); onLive("course"); }}>
          <T en="Course page" bn="কোর্স পাতা" />
        </button>
        <button type="button" className="btn btn-outline" aria-pressed={page === "invoices"} aria-label={invoicesLabel} onClick={() => { setPage("invoices"); onLive("invoices"); }}>
          <T en="My invoices" bn="my invoices পাতা" />
        </button>
      </div>
    </div>
  );
}
