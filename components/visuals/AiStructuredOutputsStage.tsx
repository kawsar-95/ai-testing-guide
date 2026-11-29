"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { DEFAULT_LIMIT, LIMIT_MAX, LIMIT_MIN, LIMIT_STEP, NEED_TOKENS, REQUIRED_KEYS, barFill, keysAt, parseOk, stopReason, ticketMade, tokensUsed, truncated } from "@/lib/visuals/ai-structured-outputs";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 85, y: 190 };
const MODEL = { x: 300, y: 190, w: 54 };
const PARSER = { x: 520, y: 190, w: 50 };
const TICKET = { x: 715, y: 190, w: 46 };

const BAR = { x: 70, w: 660, y: 452, h: 24 };
const CARD = { x: 70, y: 312, w: 660, h: 118 };

type Line = { en: string; bn: string; fill?: string; note?: { en: string; bn: string; x?: number } };
type Card = { title: { en: string; bn: string }; lines: readonly Line[] };

const code = (s: string, fill?: string, note?: Line["note"]): Line => ({ en: s, bn: s, fill, note });
const RUST = "#b24d22";

/** What the card under the objects shows at this step. */
function cardFor(step: number, cut: boolean): Card {
  if (step === 0) {
    return {
      title: { en: "Plain answer · free text", bn: "সাধারণ উত্তর · ফ্রি টেক্সট" },
      lines: [
        { en: "Login fails on Safari. It is bad, maybe high.", bn: "Safari-তে Login ব্যর্থ। খারাপ, হয়তো high।" },
        { en: "Open the page, then tap Login.", bn: "পেজ খুলুন, তারপর Login চাপুন।" },
        { en: "Written for a person: code cannot read it.", bn: "মানুষের জন্য লেখা: কোড পড়তে পারে না।", fill: RUST },
      ],
    };
  }
  if (step === 1) {
    return {
      title: { en: "Schema · JSON Schema", bn: "স্কিমা · JSON Schema" },
      lines: [
        code("title: string · required"),
        code("severity: enum low | medium | high · required"),
        code("steps: array of string · required"),
        code("additionalProperties: false"),
      ],
    };
  }
  if (step === 6) {
    return {
      title: { en: "Escape the title before display", bn: "দেখানোর আগে title escape" },
      lines: [
        code("title from model:  <script>x</script>", RUST),
        code("shown as text:     &lt;script&gt;x&lt;/script&gt;", "#2f6b38"),
        { en: "Encode output for the place where it is used.", bn: "যেখানে ব্যবহার হবে সেখানকার জন্য এনকোড করুন।" },
      ],
    };
  }
  const sev = step === 4 ? '  "severity": "High",' : '  "severity": "high",';
  const sevLine = step === 4 ? code(sev, RUST, { en: "← “High” for enum “high”", bn: "← enum “high”-এর জায়গায় “High”", x: 330 }) : code(sev);
  const steps = cut ? code('  "steps": ["Open the page", "Tap Lo', undefined, { en: "✂ cut off", bn: "✂ কেটে গেছে", x: 470 }) : code('  "steps": ["Open the page", "Tap Login"]');
  const lines: Line[] = [code("{"), code('  "title": "Login fails on Safari",'), sevLine, steps];
  if (!cut) lines.push(code("}"));
  const title =
    step === 4
      ? { en: "Output · enum case differs", bn: "আউটপুট · enum-এর অক্ষর আলাদা" }
      : cut
        ? { en: "Output · stop_reason max_tokens", bn: "আউটপুট · stop_reason max_tokens" }
        : { en: "Output · matches the schema", bn: "আউটপুট · স্কিমার সাথে মেলে" };
  return { title, lines };
}

/** The model, the parser and the ticket, with a max_tokens slider for one long report. */
export function AiStructuredOutputsStage({ step, reduced, onLive }: StageProps) {
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const cut = step >= 2 && truncated(limit);
  const ok = parseOk(step, limit);
  const ticket = ticketMade(step, limit);
  const keys = keysAt(step, limit);
  const showBar = step >= 2;
  const walled = step >= 5;
  const card = cardFor(step, cut);
  const wallX = BAR.x + (limit / LIMIT_MAX) * BAR.w;
  const needX = BAR.x + (NEED_TOKENS / LIMIT_MAX) * BAR.w;
  const fillW = barFill(limit) * BAR.w;
  const wallPillX = Math.max(150, Math.min(650, wallX));

  const label = useBn(
    `Bug report to model, parser and ticket, max_tokens ${limit}, ${keys} of ${REQUIRED_KEYS.length} keys`,
    `বাগ রিপোর্ট থেকে মডেল, পার্সার ও টিকিট, max_tokens ${limit}, ${keys}/${REQUIRED_KEYS.length}টি কী`,
  );
  const group = useBn("max_tokens limit", "max_tokens সীমা");
  const sliderLabel = useBn("max_tokens limit slider", "max_tokens সীমার স্লাইডার");

  const a1: readonly [number, number] = [LAPTOP.x + 84, LAPTOP.y + 4];
  const b1: readonly [number, number] = [MODEL.x - MODEL.w - 10, MODEL.y];
  const a2: readonly [number, number] = [MODEL.x + MODEL.w + 10, MODEL.y];
  const b2: readonly [number, number] = [PARSER.x - PARSER.w - 10, PARSER.y];
  const a3: readonly [number, number] = [PARSER.x + PARSER.w + 10, PARSER.y];
  const b3: readonly [number, number] = [TICKET.x - TICKET.w - 10, TICKET.y];
  const p1 = linkPath(a1, b1, 0);
  const p2 = linkPath(a2, b2, 0);
  const p3 = linkPath(a3, b3, 0);
  const out2 = step >= 2;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={96} active={step === 0} />
        <Tile x={MODEL.x} y={MODEL.y + MODEL.w * 0.75} w={MODEL.w * 1.55} active={step >= 1 && step <= 2} />
        <Tile x={PARSER.x} y={PARSER.y + PARSER.w * 0.75} w={PARSER.w * 1.55} active={ok} />
        <Tile x={TICKET.x} y={TICKET.y + TICKET.w * 0.75} w={TICKET.w * 1.55} active={ticket} />

        <Link id="so-link-in" from={a1} to={b1} state="request" bend={0} />
        <Link id="so-link-out" from={a2} to={b2} state={!out2 ? "idle" : cut ? "request" : "response"} bend={0} />
        <Link id="so-link-ticket" from={a3} to={b3} state={ticket ? "response" : "skipped"} bend={0} />
        {!reduced ? <Traveller path={p1} colour="#d0683a" /> : null}
        {!reduced && out2 ? <Traveller path={p2} colour={cut ? "#d0683a" : "#4f9a58"} /> : null}
        {!reduced && ticket ? <Traveller path={p3} colour="#4f9a58" /> : null}
        <Pill className="dts-hop" x={(a1[0] + b1[0]) / 2} y={a1[1] - 22} en="report" bn="রিপোর্ট" />
        <Pill className="dts-hop" x={(a2[0] + b2[0]) / 2} y={a2[1] - 22} en={out2 ? "JSON" : "text"} bn={out2 ? "JSON" : "টেক্সট"} tone={out2 && !cut ? "green" : "paper"} />
        {ticket ? <Pill className="dts-hop" x={(a3[0] + b3[0]) / 2} y={a3[1] - 22} en="fields" bn="ফিল্ড" tone="green" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="tester" bn="টেস্টার" tone="green" />

        <IsoCube x={MODEL.x} y={MODEL.y} w={MODEL.w} tone="yellow" icon="server" active={step >= 1 && step <= 2} lines={[<SvgT key="a" en="Model" bn="মডেল" />]} />
        {step >= 1 ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en="schema · 3 keys" bn="স্কিমা · 3 কী" tone="green" /> : <Pill className="dts-hop" x={MODEL.x} y={MODEL.y - MODEL.w * 1.155 - 18} en="no schema" bn="স্কিমা নেই" />}
        {step >= 2 ? <Pill className="dts-hop" x={MODEL.x} y={MODEL.y + MODEL.w * 1.155 + 22} en={`stop_reason · ${stopReason(limit)}`} bn={`stop_reason · ${stopReason(limit)}`} tone={cut ? "paper" : "green"} /> : null}

        <IsoCube x={PARSER.x} y={PARSER.y} w={PARSER.w} tone="blue" icon="tick" dim={step < 2} active={ok} lines={[<SvgT key="a" en="Parser" bn="পার্সার" />]} />
        {step === 0 ? <Pill className="dts-hop" x={PARSER.x} y={PARSER.y + PARSER.w * 1.155 + 22} en="can't read text" bn="টেক্সট পড়ে না" /> : null}
        {step >= 3 ? <Pill className="dts-hop" x={PARSER.x} y={PARSER.y + PARSER.w * 1.155 + 22} en={ok ? "accepts ✓" : "rejects: cut"} bn={ok ? "নেয় ✓" : "নেয় না: কাটা"} tone={ok ? "green" : "paper"} /> : null}

        <IsoCube x={TICKET.x} y={TICKET.y} w={TICKET.w} tone="violet" icon="steps" dim={!ticket} active={ticket} lines={[<SvgT key="a" en="Ticket" bn="টিকিট" />]} />
        {ticket && step >= 6 ? <Pill className="dts-hop" x={TICKET.x} y={TICKET.y + TICKET.w * 1.155 + 22} en="title escaped" bn="title escape" tone="green" /> : null}
        {step >= 3 && !ticket ? <Pill className="dts-hop" x={TICKET.x} y={TICKET.y + TICKET.w * 1.155 + 22} en="not created" bn="তৈরি হয়নি" /> : null}

        {/* The card: what is written at this step. */}
        <rect x={CARD.x + 2} y={CARD.y + 3} width={CARD.w} height={CARD.h} rx={12} fill="#1d1b18" opacity={0.18} />
        <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={12} fill="#fffaf2" stroke="#46413b" strokeWidth={2} />
        <text x={CARD.x + 18} y={CARD.y + 24} fontSize="13" fontWeight="800" fill="#1d1b18">
          <SvgT en={card.title.en} bn={card.title.bn} />
        </text>
        {card.lines.map((line, i) => {
          const y = CARD.y + 48 + i * 17;
          return (
            <g key={i}>
              <text x={CARD.x + 30} y={y} fontSize="12.5" fontFamily="ui-monospace, Menlo, Consolas, monospace" fill={line.fill ?? "#34302b"} xmlSpace="preserve">
                <SvgT en={line.en} bn={line.bn} />
              </text>
              {line.note ? (
                <text x={CARD.x + (line.note.x ?? 430)} y={y} fontSize="12" fontWeight="700" fill={RUST}>
                  <SvgT en={line.note.en} bn={line.note.bn} />
                </text>
              ) : null}
            </g>
          );
        })}

        {/* The token bar: tokens used against the max_tokens wall. */}
        {showBar ? (
          <g>
            <text x={BAR.x} y={BAR.y - 8} fontSize="12" fontWeight="700" fill="#34302b">
              <SvgT en={`tokens · ${tokensUsed(limit)}`} bn={`টোকেন · ${tokensUsed(limit)}`} />
            </text>
            <rect x={BAR.x} y={BAR.y} width={BAR.w} height={BAR.h} rx={6} fill="#fffaf2" stroke="#46413b" strokeWidth={1.5} />
            <rect x={BAR.x} y={BAR.y} width={fillW} height={BAR.h} rx={6} fill={cut ? "#d0683a" : "#4f9a58"} stroke="#46413b" strokeWidth={1.5} />
            <path d={`M${needX} ${BAR.y - 4}V${BAR.y + BAR.h + 4}`} stroke="#46413b" strokeWidth={1.5} strokeDasharray="3 3" />
            <text x={needX + 6} y={BAR.y - 8} fontSize="12" fill="#34302b">
              <SvgT en={`needs ${NEED_TOKENS} (example)`} bn={`লাগে ${NEED_TOKENS} (উদাহরণ)`} />
            </text>
            <path d={`M${wallX} ${BAR.y - 6}V${BAR.y + BAR.h + 6}`} stroke={walled ? "#b24d22" : "#c6bbac"} strokeWidth={walled ? 5 : 3} strokeLinecap="round" strokeDasharray={walled ? undefined : "4 4"} />
            <Pill className="dts-hop" x={wallPillX} y={BAR.y + BAR.h + 28} en={`max_tokens ${limit}`} bn={`max_tokens ${limit}`} tone={walled && !cut ? "green" : "paper"} />
          </g>
        ) : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <label style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>
            <T en="max_tokens" bn="max_tokens (সীমা)" /> · {limit}
          </span>
          <input
            type="range"
            min={LIMIT_MIN}
            max={LIMIT_MAX}
            step={LIMIT_STEP}
            value={limit}
            aria-label={sliderLabel}
            onChange={(e) => {
              const v = Number(e.currentTarget.value);
              setLimit(v);
              onLive(v);
            }}
          />
        </label>
      </div>
    </div>
  );
}
