"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { BUCKETS, EXTRA_DENY, sceneFor, type Bucket, type Result } from "@/lib/visuals/aws-identity-security";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

type Text2 = { en: string; bn: string };

const LAPTOP = { x: 100, y: 210 };
const DENY = { x: 290, y: 170, w: 52 };
const ALLOW = { x: 490, y: 170, w: 52 };
const BUCKET = { x: 695, y: 170, w: 52 };
const DEFAULT = { x: 490, y: 390, w: 44 };

const BUCKET_NAME: Record<Bucket, Text2> = {
  own: { en: "own bucket", bn: "নিজের বাকেট" },
  logs: { en: "logs bucket", bn: "লগ বাকেট" },
  other: { en: "other bucket", bn: "অন্য বাকেট" },
};

const RESULT_TEXT: Record<Result, Text2> = {
  allow: { en: "Allow · saved", bn: "Allow · সেভ হলো" },
  "explicit-deny": { en: "Deny (explicit)", bn: "Deny (স্পষ্ট)" },
  "implicit-deny": { en: "Deny (implicit)", bn: "Deny (ডিফল্ট)" },
};

const A_IN = [LAPTOP.x + 74, LAPTOP.y + 4] as const;
const B_IN = [DENY.x - DENY.w - 10, DENY.y] as const;
const A_MID = [DENY.x + DENY.w + 10, DENY.y] as const;
const B_MID = [ALLOW.x - ALLOW.w - 10, ALLOW.y] as const;
const A_OK = [ALLOW.x + ALLOW.w + 10, ALLOW.y] as const;
const B_OK = [BUCKET.x - BUCKET.w - 10, BUCKET.y] as const;
const A_NO = [ALLOW.x, ALLOW.y + ALLOW.w * 1.155 + 8] as const;
const B_NO = [DEFAULT.x, DEFAULT.y - DEFAULT.w * 1.155 - 8] as const;

/** One request of Carlos through the checks: Deny first, then Allow, else the default deny. */
export function AwsIdentitySecurityStage({ step, reduced, onLive }: StageProps) {
  const [bucket, setBucket] = useState<Bucket>("own");
  const scene = sceneFor(step, bucket);
  const stopped = scene.denyChecked && scene.denyHits > 0;
  const bucketName = BUCKET_NAME[bucket];
  const shownText = RESULT_TEXT[scene.shown];

  const label = useBn(
    `AWS decides one request: Carlos saves a file in the ${bucketName.en}. ${shownText.en}.`,
    `AWS একটা অনুরোধের সিদ্ধান্ত নেয়: Carlos ${bucketName.bn}-এ ফাইল সেভ করে। ${shownText.bn}।`,
  );
  const group = useBn("Bucket Carlos saves to", "Carlos যে বাকেটে সেভ করে");
  const ownLabel = useBn("Own bucket", "নিজের বাকেট");
  const logsLabel = useBn("Logs bucket", "লগ বাকেট");
  const otherLabel = useBn("Other bucket", "অন্য বাকেট");

  const pathIn = linkPath(A_IN, B_IN, 0);
  const pathMid = linkPath(A_MID, B_MID, 0);
  const pathOk = linkPath(A_OK, B_OK, 0);
  const pathNo = linkPath(A_NO, B_NO, 0);
  const frontPath = scene.front === "mid" ? pathMid : scene.front === "ok" ? pathOk : scene.front === "no" ? pathNo : pathIn;
  const frontColour = scene.front === "ok" ? "#4f9a58" : "#d0683a";
  const showDot = !reduced && !scene.simulated && scene.front !== null;

  const denyDim = !scene.denyChecked;
  const allowDim = !scene.allowChecked || stopped;
  const bucketOn = scene.decided && scene.result === "allow";
  const defaultOn = step === 0 || (scene.decided && scene.result === "implicit-deny");

  const denyNote: Text2 | null = scene.denyChecked
    ? scene.denyHits > 0
      ? { en: `found: ${scene.denyName}`, bn: `পেয়েছে: ${scene.denyName}` }
      : { en: "no Deny found", bn: "কোনো Deny নেই" }
    : null;
  const allowNote: Text2 | null = !scene.allowChecked
    ? null
    : stopped
      ? scene.allowIgnored
        ? { en: `Allow · ${scene.allowMatches} · ignored`, bn: `Allow · ${scene.allowMatches} · বাদ` }
        : { en: "not reached", bn: "পৌঁছায়নি" }
      : scene.allowMatches > 0
        ? { en: `Allow found · ${scene.allowMatches}`, bn: `Allow পেয়েছে · ${scene.allowMatches}` }
        : { en: "no Allow found", bn: "কোনো Allow নেই" };

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={!scene.decided} />
        <Tile x={DENY.x} y={DENY.y + DENY.w * 0.75} w={DENY.w * 1.55} active={scene.denyChecked && step <= 2} />
        <Tile x={ALLOW.x} y={ALLOW.y + ALLOW.w * 0.75} w={ALLOW.w * 1.55} active={scene.allowChecked && !stopped && step <= 2} />
        <Tile x={BUCKET.x} y={BUCKET.y + BUCKET.w * 0.75} w={BUCKET.w * 1.55} active={bucketOn} />
        <Tile x={DEFAULT.x} y={DEFAULT.y + DEFAULT.w * 0.75} w={DEFAULT.w * 1.55} active={defaultOn} />

        <Link id="aws-link-in" from={A_IN} to={B_IN} state="request" bend={0} />
        <Link id="aws-link-mid" from={A_MID} to={B_MID} state={scene.links.mid ? "request" : stopped && scene.allowChecked ? "skipped" : "idle"} bend={0} />
        <Link id="aws-link-ok" from={A_OK} to={B_OK} state={scene.links.ok ? "response" : scene.decided ? "skipped" : "idle"} bend={0} />
        <Link id="aws-link-no" from={A_NO} to={B_NO} state={scene.links.no ? "request" : scene.decided ? "skipped" : "idle"} bend={0} />
        {showDot ? <Traveller path={frontPath} colour={frontColour} /> : null}
        {scene.links.mid ? <Pill className="dts-hop" x={(A_MID[0] + B_MID[0]) / 2} y={A_MID[1]} en="no Deny" bn="Deny নেই" /> : null}
        {scene.links.ok ? <Pill className="dts-hop" x={(A_OK[0] + B_OK[0]) / 2} y={A_OK[1]} en="Allow" bn="Allow" tone="green" /> : null}
        {scene.links.no ? <Pill className="dts-hop" x={(A_NO[0] + B_NO[0]) / 2} y={(A_NO[1] + B_NO[1]) / 2} en="no Allow" bn="Allow নেই" /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={!scene.decided} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="Carlos" bn="Carlos" tone="green" />
        <Pill className="dts-hop" x={LAPTOP.x + 8} y={110} en={`save · ${bucketName.en}`} bn={`সেভ · ${bucketName.bn}`} />

        <IsoCube x={DENY.x} y={DENY.y} w={DENY.w} tone="yellow" icon="level" active={scene.denyChecked && step <= 2} dim={denyDim} lines={[<SvgT key="a" en="Deny" bn="Deny" />, <SvgT key="b" en="check" bn="যাচাই" />]} />
        {scene.extraDeny ? <Pill className="dts-hop" x={DENY.x} y={DENY.y - DENY.w * 1.155 - 18} en="+ bucket policy Deny" bn="+ বাকেট পলিসি Deny" /> : null}
        {denyNote ? <Pill className="dts-hop" x={DENY.x} y={DENY.y + DENY.w * 1.155 + 22} en={denyNote.en} bn={denyNote.bn} tone={scene.denyHits > 0 ? "paper" : "green"} /> : null}

        <IsoCube x={ALLOW.x} y={ALLOW.y} w={ALLOW.w} tone="green" icon="tick" active={scene.allowChecked && !stopped && step <= 2} dim={allowDim} lines={[<SvgT key="a" en="Allow" bn="Allow" />, <SvgT key="b" en="check" bn="যাচাই" />]} />
        {allowNote ? <Pill className="dts-hop" x={ALLOW.x} y={ALLOW.y - ALLOW.w * 1.155 - 18} en={allowNote.en} bn={allowNote.bn} tone={!stopped && scene.allowMatches > 0 ? "green" : "paper"} /> : null}

        <IsoCube x={BUCKET.x} y={BUCKET.y} w={BUCKET.w} tone="violet" icon="db" active={bucketOn} dim={!bucketOn} lines={[<SvgT key="a" en="S3" bn="S3" />, <SvgT key="b" en="bucket" bn="বাকেট" />]} />
        {scene.simulated ? <Pill className="dts-hop" x={BUCKET.x} y={BUCKET.y - BUCKET.w * 1.155 - 18} en="simulator · no real call" bn="সিমুলেটর · আসল কল নয়" /> : null}
        <Pill className="dts-hop" x={BUCKET.x} y={BUCKET.y + BUCKET.w * 1.155 + 22} en={shownText.en} bn={shownText.bn} tone={scene.shown === "allow" ? "green" : "paper"} />

        <IsoCube x={DEFAULT.x} y={DEFAULT.y} w={DEFAULT.w} tone="blue" icon="user" active={defaultOn} dim={!defaultOn} lines={[<SvgT key="a" en="Default" bn="ডিফল্ট" />, <SvgT key="b" en="deny" bn="আটকানো" />]} />
        <Pill x={DEFAULT.x} y={DEFAULT.y + DEFAULT.w * 1.155 + 22} en="starts as Deny" bn="শুরু: Deny" />

        <text x={130} y={350} textAnchor="middle" fontSize="12" fontWeight="700" fill="#34302b">
          <SvgT en="Carlos's policies" bn="Carlos-এর পলিসি" />
        </text>
        <Pill x={130} y={376} en="AllowS3Self" bn="AllowS3Self" tone="green" />
        <Pill x={130} y={408} en="bucket policy: Allow" bn="বাকেট পলিসি: Allow" tone="green" />
        <Pill x={130} y={440} en="DenyS3Logs" bn="DenyS3Logs" />
        {scene.extraDeny ? <Pill className="dts-hop" x={130} y={472} en={`${EXTRA_DENY} (bucket)`} bn={`${EXTRA_DENY} (বাকেট)`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {BUCKETS.map((id) => (
          <button
            key={id}
            type="button"
            className="btn btn-outline"
            aria-pressed={bucket === id}
            aria-label={id === "own" ? ownLabel : id === "logs" ? logsLabel : otherLabel}
            onClick={() => {
              setBucket(id);
              onLive(id);
            }}
          >
            <T en={BUCKET_NAME[id].en.replace(/^./, (c) => c.toUpperCase())} bn={BUCKET_NAME[id].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
