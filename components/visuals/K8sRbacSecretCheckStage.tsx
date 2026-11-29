"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { ACCOUNT, ENC_PREFIX, NS_LAB, NS_OTHER, QUESTIONS, ROLE_NAME, SECRET_BASE64, SECRET_NAME, SECRET_PLAIN, allowed, matchingRules, question } from "@/lib/visuals/k8s-rbac-secret-check";
import { IsoCube, IsoDefs, Link, Pill, SvgT, Tile, Traveller, linkPath, type Tone } from "./iso";
import type { StageProps } from "./StepVisual";

type Place = { x: number; y: number; w: number };

const TESTER: Place = { x: 110, y: 330, w: 50 };
const ROLE: Place = { x: 260, y: 105, w: 50 };
const LAB: Place = { x: 600, y: 150, w: 54 };
const OTHER: Place = { x: 400, y: 385, w: 48 };
const SECRET: Place = { x: 650, y: 370, w: 46 };

/** Where a link starts or ends: on the edge of the cube, not in its middle. */
function anchor(from: Place, toward: Place): readonly [number, number] {
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const r = from.w + 12;
  return [Math.round(from.x + (dx / len) * r), Math.round(from.y + (dy / len) * r)];
}
const above = (p: Place, gap = 18) => Math.round(p.y - p.w * 1.155 - gap);
const below = (p: Place, gap = 24) => Math.round(p.y + p.w * 1.155 + gap);

const FACE = (a: string, b: { en: string; bn: string }) => [<SvgT key="a" en={a} bn={a} />, <SvgT key="b" en={b.en} bn={b.bn} />];

/** The path of one access check, then the same Secret read as base64 and decoded. */
export function K8sRbacSecretCheckStage({ step, reduced, onLive }: StageProps) {
  const [pick, setPick] = useState(0);
  const q = question(pick);
  const matches = matchingRules(q);
  const ok = allowed(q);
  const targetLab = q.namespace === NS_LAB;
  const target = targetLab ? LAB : OTHER;
  const other = targetLab ? OTHER : LAB;
  const asking = step >= 2;
  const checking = step === 2 || step === 3;
  const answering = step === 4;
  const secretOn = step >= 5;

  const label = useBn("Access check by a service account, then a Secret read as base64", "একটা service account-এর অ্যাক্সেস যাচাই, তারপর base64-এ Secret পড়া");
  const group = useBn("Question to ask", "যে প্রশ্ন করা হবে");

  const targetLink = linkPath(anchor(TESTER, target), anchor(target, TESTER), 0.1);
  const bindFrom = anchor(ROLE, TESTER);
  const bindTo = anchor(TESTER, ROLE);
  const bindMid: readonly [number, number] = [Math.round((bindFrom[0] + bindTo[0]) / 2 - 11), Math.round((bindFrom[1] + bindTo[1]) / 2 - 7)];
  const targetState = checking ? "request" : answering && ok ? "response" : "idle";
  const showDot = !reduced && (checking || (answering && ok));

  const roleActive = step === 0 || (step === 3 && matches > 0);
  const roleDim = (step === 3 || step === 4) && matches === 0;
  const labDim = asking && step < 5 && !targetLab;
  const otherDim = step < 2 || targetLab || step >= 5;
  const targetTone: Tone = "green";

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={TESTER.x} y={TESTER.y + TESTER.w * 0.75} w={TESTER.w * 1.55} active={step === 1 || checking} />
        <Tile x={ROLE.x} y={ROLE.y + ROLE.w * 0.75} w={ROLE.w * 1.55} active={roleActive} />
        <Tile x={LAB.x} y={LAB.y + LAB.w * 0.75} w={LAB.w * 1.55} active={asking && targetLab && step < 5} />
        <Tile x={OTHER.x} y={OTHER.y + OTHER.w * 0.75} w={OTHER.w * 1.55} active={asking && !targetLab && step < 5} />
        {secretOn ? <Tile x={SECRET.x} y={SECRET.y + SECRET.w * 0.75} w={SECRET.w * 1.55} active /> : null}

        <Link id="k8s-rbac-link-role-scope" from={anchor(ROLE, LAB)} to={anchor(LAB, ROLE)} state="idle" bend={0.12} />
        {step >= 1 ? <Link id="k8s-rbac-link-binding" from={bindFrom} to={bindTo} state="response" /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={bindMid[0]} y={bindMid[1]} en="RoleBinding" bn="RoleBinding" tone="green" /> : null}
        {asking ? <Link id="k8s-rbac-link-other" from={anchor(TESTER, other)} to={anchor(other, TESTER)} state="idle" bend={0.1} /> : null}
        {asking ? <Link id="k8s-rbac-link-target" from={anchor(TESTER, target)} to={anchor(target, TESTER)} state={targetState} bend={0.1} /> : null}
        {showDot ? <Traveller path={targetLink} reverse={answering} colour={answering ? "#4f9a58" : "#d0683a"} /> : null}
        {secretOn ? <Link id="k8s-rbac-link-secret" from={anchor(LAB, SECRET)} to={anchor(SECRET, LAB)} state="idle" bend={0.05} /> : null}

        <IsoCube x={ROLE.x} y={ROLE.y} w={ROLE.w} tone="yellow" icon="steps" active={roleActive} dim={roleDim} lines={FACE(ROLE_NAME, { en: "Role", bn: "Role" })} />
        <IsoCube x={TESTER.x} y={TESTER.y} w={TESTER.w} tone="blue" icon="user" active={step === 1 || checking} dim={step === 0} lines={FACE(ACCOUNT, { en: "account", bn: "অ্যাকাউন্ট" })} />
        <IsoCube x={LAB.x} y={LAB.y} w={LAB.w} tone={targetTone} icon="globe" active={asking && targetLab && step < 5} dim={labDim} lines={FACE(NS_LAB, { en: "namespace", bn: "নেমস্পেস" })} />
        <IsoCube x={OTHER.x} y={OTHER.y} w={OTHER.w} tone="violet" icon="globe" active={asking && !targetLab && step < 5} dim={otherDim} lines={FACE(NS_OTHER, { en: "namespace", bn: "নেমস্পেস" })} />
        {secretOn ? <IsoCube x={SECRET.x} y={SECRET.y} w={SECRET.w} tone="yellow" icon="db" active dim={false} lines={FACE(SECRET_NAME, { en: "Secret", bn: "সিক্রেট" })} /> : null}

        <Pill className="dts-hop" x={ROLE.x} y={above(ROLE)} en="sec-lab: get list watch pods" bn="sec-lab: get list watch pods" />
        <Pill x={TESTER.x} y={TESTER.y + 90} en="service account" bn="সার্ভিস অ্যাকাউন্ট" tone="green" />
        {asking ? <Pill className="dts-hop" x={TESTER.x} y={above(TESTER)} en={`${q.verb} ${q.resource}`} bn={`${q.verb} ${q.resource}`} /> : null}

        {step === 3 || step === 4 ? <Pill className="dts-hop" x={target.x} y={above(target)} en={`rules matching: ${matches}`} bn={`মিলল: ${matches}টা নিয়ম`} tone={matches > 0 ? "green" : "paper"} /> : null}
        {answering ? <Pill className="dts-hop" x={target.x} y={below(target)} en={ok ? "yes · allowed" : "no · denied"} bn={ok ? "yes · অনুমোদিত" : "no · নিষিদ্ধ"} tone={ok ? "green" : "paper"} /> : null}

        {step === 7 ? <Pill className="dts-hop" x={SECRET.x} y={above(SECRET)} en="stored in etcd" bn="etcd-তে রাখা" /> : null}
        {step === 5 || step === 6 ? <Pill className="dts-hop" x={SECRET.x} y={458} en={SECRET_BASE64} bn={SECRET_BASE64} /> : null}
        {step === 6 ? <Pill className="dts-hop" x={SECRET.x} y={490} en={SECRET_PLAIN} bn={SECRET_PLAIN} tone="green" /> : null}
        {step === 7 ? <Pill className="dts-hop" x={SECRET.x} y={458} en={SECRET_PLAIN} bn={SECRET_PLAIN} tone="green" /> : null}
        {step === 7 ? <Pill className="dts-hop" x={SECRET.x} y={490} en={`no ${ENC_PREFIX}`} bn={`নেই ${ENC_PREFIX}`} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {QUESTIONS.map((item, i) => (
          <button key={`${item.verb}-${item.resource}-${item.namespace}`} type="button" className="btn btn-outline" aria-pressed={pick === i} onClick={() => { setPick(i); onLive(i); }}>
            <T en={`${item.verb} ${item.resource} · ${item.namespace}`} bn={`${item.verb} ${item.resource} · ${item.namespace}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
