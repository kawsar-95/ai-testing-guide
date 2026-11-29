"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { CLAIM, CLUSTER_IP, POD_COUNT, POD_IPS, POD_LABEL, SELECTOR_OK, SELECTOR_TYPO, claimState, endpointCount, isStorageStep, matchingPods, requestRefused, typoFor } from "@/lib/visuals/k8s-service-and-pvc";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 90, y: 250 };
const SERVICE = { x: 350, y: 250, w: 52 };
const POD_X = 640;
const POD_W = 42;
const POD_Y = [110, 250, 390] as const;

const POD = { x: 110, y: 250, w: 42 };
const PVC = { x: 330, y: 250, w: 52 };
const PV = { x: 600, y: 250, w: 52 };
const SC_Y = 120;

const CUBE_K = 1.155;

/** One Service with its Pods, then a claim with its volume; the control sets the selector. */
export function K8sServiceAndPvcStage({ step, reduced, onLive }: StageProps) {
  const [picked, setPicked] = useState<boolean | null>(null);
  const typo = typoFor(step, picked ?? undefined);
  const storage = isStorageStep(step);
  const state = claimState(step);
  const matches = matchingPods(typo);
  const endpoints = endpointCount(typo);
  const refused = requestRefused(typo);
  const selector = typo ? SELECTOR_TYPO : SELECTOR_OK;

  const label = useBn(
    storage ? `A claim of ${CLAIM.size}, state ${state ?? "Pending"}` : `A Service with ${endpoints} of ${POD_COUNT} Pods as endpoints`,
    storage ? `${CLAIM.size}-এর একটা ক্লেম, স্টেট ${state ?? "Pending"}` : `একটা Service, ${POD_COUNT}টির মধ্যে ${endpoints}টি পড এন্ডপয়েন্ট`,
  );
  const group = useBn("Selector of the Service", "Service-এর সিলেক্টর");
  const okLabel = useBn(`Selector ${SELECTOR_OK}`, `সিলেক্টর ${SELECTOR_OK}`);
  const typoLabel = useBn(`Selector with a typo ${SELECTOR_TYPO}`, `টাইপো-সহ সিলেক্টর ${SELECTOR_TYPO}`);

  // Service side
  const laptopA = [LAPTOP.x + 92, LAPTOP.y + 4] as const;
  const laptopB = [SERVICE.x - SERVICE.w - 10, SERVICE.y] as const;
  const laptopPath = linkPath(laptopA, laptopB, 0);
  const svcA = [SERVICE.x + SERVICE.w + 10, SERVICE.y] as const;
  const podPoint = (i: number) => [POD_X - POD_W - 10, POD_Y[i] ?? 250] as const;

  // Storage side
  const mountA = [POD.x + POD.w + 10, POD.y] as const;
  const mountB = [PVC.x - PVC.w - 10, PVC.y] as const;
  const bindA = [PVC.x + PVC.w + 10, PVC.y] as const;
  const bindB = [PV.x - PV.w - 10, PV.y] as const;
  const scA = [PV.x, SC_Y + 16] as const;
  const scB = [PV.x, PV.y - PV.w * CUBE_K - 8] as const;
  const bound = state === "Bound";
  const podShown = step === 6;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 500" fontFamily="inherit">
        <IsoDefs />
        {!storage ? (
          <g>
            <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step >= 3} />
            <Tile x={SERVICE.x} y={SERVICE.y + SERVICE.w * 0.75} w={SERVICE.w * 1.55} active />
            {POD_Y.map((y, i) => (
              <Tile key={i} x={POD_X} y={y + POD_W * 0.75} w={POD_W * 1.55} active={step >= 3 && i < endpoints} />
            ))}

            <Link id="k8s-link-client" from={laptopA} to={laptopB} state={step >= 3 ? (refused ? "skipped" : "request") : "idle"} bend={0} />
            {!reduced && step >= 3 ? <Traveller path={laptopPath} colour="#d0683a" /> : null}
            {step >= 3 ? <Pill className="dts-hop" x={(laptopA[0] + laptopB[0]) / 2} y={laptopA[1] - 26} en={refused ? "refused" : "to cluster IP"} bn={refused ? "প্রত্যাখ্যাত" : "cluster IP-তে"} tone={refused ? "paper" : "green"} /> : null}

            {POD_Y.map((y, i) => {
              if (step < 1) return null;
              const isEndpoint = i < endpoints;
              const b = podPoint(i);
              const path = linkPath(svcA, b, 0);
              const live = step >= 3 && isEndpoint;
              return (
                <g key={i}>
                  <Link id={`k8s-link-pod-${i}`} from={svcA} to={b} state={live ? "request" : isEndpoint ? "idle" : "skipped"} bend={0} />
                  {!reduced && live ? <Traveller path={path} colour="#d0683a" /> : null}
                </g>
              );
            })}

            <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step >= 3} />
            <Pill x={LAPTOP.x} y={LAPTOP.y + 92} en="client" bn="ক্লায়েন্ট" tone="green" />

            <IsoCube x={SERVICE.x} y={SERVICE.y} w={SERVICE.w} tone="yellow" icon="globe" active lines={[<SvgT key="a" en="Service" bn="Service" />, <SvgT key="b" en="web" bn="web" />]} />
            <Pill className="dts-hop" x={SERVICE.x} y={SERVICE.y - SERVICE.w * CUBE_K - 18} en={`cluster IP ${CLUSTER_IP}`} bn={`cluster IP ${CLUSTER_IP}`} tone="green" />
            {step >= 1 ? <Pill className="dts-hop" x={SERVICE.x} y={SERVICE.y + SERVICE.w * CUBE_K + 28} en={`selector ${selector}`} bn={`সিলেক্টর ${selector}`} tone={typo ? "paper" : "green"} /> : null}
            {step === 1 ? <Pill className="dts-hop" x={SERVICE.x} y={SERVICE.y + SERVICE.w * CUBE_K + 62} en={`matches ${matches} Pods`} bn={`মেলে ${matches}টা পড`} /> : null}
            {step >= 2 ? <Pill className="dts-hop" x={SERVICE.x} y={SERVICE.y + SERVICE.w * CUBE_K + 62} en={`EndpointSlice · ${endpoints} IPs`} bn={`EndpointSlice · ${endpoints}টা IP`} /> : null}

            {POD_Y.map((y, i) => {
              const dim = step >= 1 && i >= matches;
              return (
                <g key={i}>
                  <IsoCube x={POD_X} y={y} w={POD_W} tone="violet" icon="server" dim={dim} active={step >= 3 && i < endpoints} lines={[<SvgT key="a" en="Pod" bn="Pod" />, <SvgT key="b" en={POD_LABEL} bn={POD_LABEL} />]} />
                  {step >= 2 && i < endpoints ? <Pill className="dts-hop" x={POD_X} y={y + POD_W * CUBE_K + 22} en={POD_IPS[i] ?? ""} bn={POD_IPS[i] ?? ""} /> : null}
                </g>
              );
            })}
          </g>
        ) : (
          <g>
            {podShown ? <Tile x={POD.x} y={POD.y + POD.w * 0.75} w={POD.w * 1.55} active /> : null}
            <Tile x={PVC.x} y={PVC.y + PVC.w * 0.75} w={PVC.w * 1.55} active />
            <Tile x={PV.x} y={PV.y + PV.w * 0.75} w={PV.w * 1.55} active={bound} />

            {podShown ? <Link id="k8s-link-mount" from={mountA} to={mountB} state="request" bend={0} /> : null}
            {!reduced && podShown ? <Traveller path={linkPath(mountA, mountB, 0)} colour="#d0683a" /> : null}
            {podShown ? <Pill className="dts-hop" x={(mountA[0] + mountB[0]) / 2} y={mountA[1] - 26} en="uses claim" bn="ক্লেম ব্যবহার" /> : null}

            <Link id="k8s-link-bind" from={bindA} to={bindB} state={bound ? "response" : "skipped"} bend={0} />
            {!reduced && bound ? <Traveller path={linkPath(bindA, bindB, 0)} colour="#4f9a58" /> : null}
            <Pill className="dts-hop" x={(bindA[0] + bindB[0]) / 2} y={bindA[1] - 26} en={bound ? "bound 1 : 1" : "no match"} bn={bound ? "বাঁধা ১ : ১" : "মেলে না"} tone={bound ? "green" : "paper"} />

            <Pill className="dts-hop" x={PV.x} y={SC_Y} en={`StorageClass · ${CLAIM.className}`} bn={`StorageClass · ${CLAIM.className}`} />
            <Link id="k8s-link-class" from={scA} to={scB} state={bound ? "response" : "idle"} bend={0} />

            {podShown ? (
              <g>
                <IsoCube x={POD.x} y={POD.y} w={POD.w} tone="violet" icon="server" active lines={[<SvgT key="a" en="Pod" bn="Pod" />, <SvgT key="b" en="writer" bn="writer" />]} />
              </g>
            ) : null}

            <IsoCube x={PVC.x} y={PVC.y} w={PVC.w} tone={bound ? "green" : "yellow"} icon="download" active lines={[<SvgT key="a" en="PVC" bn="PVC" />, <SvgT key="b" en="data" bn="data" />]} />
            <Pill className="dts-hop" x={PVC.x} y={PVC.y - PVC.w * CUBE_K - 18} en={`${CLAIM.size} · ${CLAIM.mode}`} bn={`${CLAIM.size} · ${CLAIM.mode}`} />
            <Pill className="dts-hop" x={PVC.x} y={PVC.y + PVC.w * CUBE_K + 28} en={state ?? "Pending"} bn={state ?? "Pending"} tone={bound ? "green" : "paper"} />
            {step === 5 ? <Pill className="dts-hop" x={PVC.x} y={PVC.y + PVC.w * CUBE_K + 62} en={CLAIM.binding} bn={`অপেক্ষা: ${CLAIM.binding}`} /> : null}
            {step === 7 ? <Pill className="dts-hop" x={PVC.x} y={PVC.y + PVC.w * CUBE_K + 62} en="read the Events" bn="Events পড়ুন" /> : null}

            <IsoCube x={PV.x} y={PV.y} w={PV.w} tone="green" icon="db" dim={!bound} active={bound} lines={[<SvgT key="a" en="PV" bn="PV" />, <SvgT key="b" en={bound ? "bound" : "none yet"} bn={bound ? "বাঁধা" : "এখনো নেই"} />]} />
            {bound ? <Pill className="dts-hop" x={PV.x} y={PV.y + PV.w * CUBE_K + 28} en={`${CLAIM.size} · ${CLAIM.mode}`} bn={`${CLAIM.size} · ${CLAIM.mode}`} tone="green" /> : null}
          </g>
        )}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={!typo}
          aria-label={okLabel}
          onClick={() => {
            setPicked(false);
            onLive(false);
          }}
        >
          <T en={`Selector ${SELECTOR_OK}`} bn={`সিলেক্টর ${SELECTOR_OK}`} />
        </button>
        <button
          type="button"
          className="btn btn-outline"
          aria-pressed={typo}
          aria-label={typoLabel}
          onClick={() => {
            setPicked(true);
            onLive(true);
          }}
        >
          <T en={`Typo ${SELECTOR_TYPO}`} bn={`টাইপো ${SELECTOR_TYPO}`} />
        </button>
      </div>
    </div>
  );
}
