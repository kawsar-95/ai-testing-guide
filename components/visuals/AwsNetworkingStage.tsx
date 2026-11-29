"use client";

import { useState } from "react";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { blockedAt, blockSize, delivered, EXAMPLE_CIDR, EXAMPLE_PREFIX, gateState, PREFIX_MAX, PREFIX_MIN, RESERVED, SCENARIOS, usableAddresses, type Gate, type Scenario } from "@/lib/visuals/aws-networking";
import { IsoCube, IsoDefs, IsoLaptop, Link, Pill, SvgT, Tile, Traveller, linkPath } from "./iso";
import type { StageProps } from "./StepVisual";

const LAPTOP = { x: 100, y: 380 };
const IGW = { x: 260, y: 290, w: 50 };
const INST = { x: 600, y: 310, w: 48 };
const SUBNET = { x: 600, y: 340, w: 190 };

const NAME: Record<Gate, { en: string; bn: string }> = {
  route: { en: "route table", bn: "রুট টেবিল" },
  ip: { en: "public IP", bn: "পাবলিক IP" },
  nacl: { en: "network ACL", bn: "নেটওয়ার্ক ACL" },
  sg: { en: "security group", bn: "সিকিউরিটি গ্রুপ" },
};

const BUTTON: Record<Scenario, { en: string; bn: string }> = {
  open: { en: "All gates open", bn: "সব গেট খোলা" },
  route: { en: "No route", bn: "রুট নেই" },
  ip: { en: "No public IP", bn: "পাবলিক IP নেই" },
  nacl: { en: "NACL denies", bn: "NACL আটকায়" },
  sg: { en: "SG closed", bn: "SG বন্ধ" },
};

/** Where a link starts or ends: on the edge of the shape, not in its middle. */
function edge(from: readonly [number, number], toward: readonly [number, number], r: number): readonly [number, number] {
  const dx = toward[0] - from[0];
  const dy = toward[1] - from[1];
  const len = Math.hypot(dx, dy) || 1;
  return [Math.round((from[0] + (dx / len) * r) * 100) / 100, Math.round((from[1] + (dy / len) * r) * 100) / 100];
}

/** One packet, four gates: close one and watch where the packet stops. */
export function AwsNetworkingStage({ step, reduced, onLive }: StageProps) {
  const [scenario, setScenario] = useState<Scenario>("open");
  const label = useBn("A packet from the internet to an instance, through four gates", "ইন্টারনেট থেকে একটা ইনস্ট্যান্স পর্যন্ত প্যাকেট, চারটা গেটের ভেতর দিয়ে");
  const group = useBn("Which gate is closed", "কোন গেট বন্ধ");
  const ariaOpen = useBn(BUTTON.open.en, BUTTON.open.bn);
  const ariaRoute = useBn(BUTTON.route.en, BUTTON.route.bn);
  const ariaIp = useBn(BUTTON.ip.en, BUTTON.ip.bn);
  const ariaNacl = useBn(BUTTON.nacl.en, BUTTON.nacl.bn);
  const ariaSg = useBn(BUTTON.sg.en, BUTTON.sg.bn);
  const aria: Record<Scenario, string> = { open: ariaOpen, route: ariaRoute, ip: ariaIp, nacl: ariaNacl, sg: ariaSg };

  const state = (g: Gate) => gateState(step, scenario, g);
  const blocked = blockedAt(step, scenario);
  const arrived = delivered(step, scenario);
  const routeOpen = scenario !== "route";
  const isPublic = step < 3 || routeOpen;

  const laptopC: readonly [number, number] = [LAPTOP.x, LAPTOP.y - 20];
  const igwC: readonly [number, number] = [IGW.x, IGW.y];
  const instC: readonly [number, number] = [INST.x, INST.y];
  const aA = edge(laptopC, igwC, 62);
  const bA = edge(igwC, laptopC, IGW.w + 10);
  const aB = edge(igwC, instC, IGW.w + 10);
  const bB = edge(instC, igwC, INST.w + 10);
  const pathA = linkPath(aA, bA, 0.1);
  const pathB = linkPath(aB, bB, 0);
  const midB: readonly [number, number] = [(aB[0] + bB[0]) / 2, (aB[1] + bB[1]) / 2];

  const stateA = arrived ? "response" : "request";
  const stateB = step < 3 ? "idle" : !routeOpen ? "skipped" : arrived ? "response" : "request";
  const dotA = !reduced && (step <= 2 || arrived);
  const dotB = !reduced && step >= 3 && routeOpen && (step < 6 || arrived);

  const badge = (g: Gate, x: number, y: number, short: { en: string; bn: string }) => {
    const s = state(g);
    if (s === "pending" || s === "skipped") return null;
    const ok = s === "open";
    return <Pill key={g} className="dts-hop" x={x} y={y} en={`${short.en} ${ok ? "✓" : "✗"}`} bn={`${short.bn} ${ok ? "✓" : "✗"}`} tone={ok ? "green" : "paper"} />;
  };

  const subnetName = step < 3 ? { en: "subnet", bn: "সাবনেট" } : isPublic ? { en: "public subnet", bn: "পাবলিক সাবনেট" } : { en: "private subnet", bn: "প্রাইভেট সাবনেট" };
  const stopText = blocked ? { en: `stops at ${NAME[blocked].en}`, bn: `থামে: ${NAME[blocked].bn}` } : arrived ? { en: "packet reaches the instance", bn: "প্যাকেট ইনস্ট্যান্সে পৌঁছায়" } : null;

  return (
    <div>
      <svg role="img" aria-label={label} viewBox="0 0 800 510" fontFamily="inherit">
        <IsoDefs />
        <Tile x={LAPTOP.x} y={LAPTOP.y + 28} w={104} active={step === 0} />
        <Tile x={IGW.x} y={IGW.y + IGW.w * 0.75} w={IGW.w * 1.55} active={step === 2} />
        <Tile x={SUBNET.x} y={SUBNET.y} w={SUBNET.w} active={step >= 1 && step < 3} />

        <Link id="awsnet-link-a" from={aA} to={bA} state={stateA} bend={0.1} />
        {dotA ? <Traveller path={pathA} reverse={arrived} colour={arrived ? "#4f9a58" : "#d0683a"} /> : null}
        <Link id="awsnet-link-b" from={aB} to={bB} state={stateB} bend={0} />
        {dotB ? <Traveller path={pathB} reverse={arrived} colour={arrived ? "#4f9a58" : "#d0683a"} /> : null}

        <IsoLaptop x={LAPTOP.x} y={LAPTOP.y} active={step === 0} />
        <Pill x={LAPTOP.x} y={LAPTOP.y + 78} en="you · internet" bn="আপনি · ইন্টারনেট" tone="green" />
        {step === 0 ? <Pill className="dts-hop" x={110} y={250} en="packet" bn="প্যাকেট" /> : null}

        <IsoCube x={IGW.x} y={IGW.y} w={IGW.w} tone="blue" icon="globe" active={step === 2} lines={[<SvgT key="a" en="Internet" bn="ইন্টারনেট" />, <SvgT key="b" en="gateway" bn="গেটওয়ে" />]} />
        {step === 2 ? <Pill className="dts-hop" x={IGW.x} y={IGW.y - 80} en="attached only" bn="শুধু attach" /> : null}

        <Pill x={SUBNET.x} y={215} en={subnetName.en} bn={subnetName.bn} tone={step >= 3 && isPublic ? "green" : "paper"} />
        <IsoCube x={INST.x} y={INST.y} w={INST.w} tone="yellow" icon="server" active={arrived} dim={blocked !== null} lines={[<SvgT key="a" en="Instance" bn="ইনস্ট্যান্স" />]} />

        {step === 3 ? <Pill className="dts-hop" x={midB[0]} y={midB[1] - 52} en={routeOpen ? "0.0.0.0/0 → igw" : "no route to igw"} bn={routeOpen ? "0.0.0.0/0 → igw" : "igw-এর রুট নেই"} tone={routeOpen ? "green" : "paper"} /> : null}
        {badge("route", midB[0], midB[1], { en: "route", bn: "রুট" })}
        {badge("ip", 712, 255, { en: "public IP", bn: "পাবলিক IP" })}
        {badge("nacl", 440, 345, { en: "NACL", bn: "NACL" })}
        {badge("sg", INST.x, 395, { en: "security group", bn: "সিকিউরিটি গ্রুপ" })}

        {step >= 1 ? <Pill className="dts-hop" x={SUBNET.x} y={462} en={`${EXAMPLE_CIDR} · ${blockSize(EXAMPLE_PREFIX)}`} bn={`${EXAMPLE_CIDR} · ${blockSize(EXAMPLE_PREFIX)}`} /> : null}
        {step >= 1 ? <Pill className="dts-hop" x={SUBNET.x} y={490} en={`${RESERVED} reserved · ${usableAddresses(EXAMPLE_PREFIX)} usable`} bn={`${RESERVED} রিজার্ভ · ${usableAddresses(EXAMPLE_PREFIX)} ব্যবহারযোগ্য`} tone="green" /> : null}
        {step === 1 ? <Pill className="dts-hop" x={SUBNET.x} y={170} en={`/${PREFIX_MIN} = ${blockSize(PREFIX_MIN).toLocaleString("en-US")} · /${PREFIX_MAX} = ${blockSize(PREFIX_MAX)}`} bn={`/${PREFIX_MIN} = ${blockSize(PREFIX_MIN).toLocaleString("en-US")} · /${PREFIX_MAX} = ${blockSize(PREFIX_MAX)}`} /> : null}

        {stopText ? <Pill className="dts-hop" x={400} y={60} en={stopText.en} bn={stopText.bn} tone={arrived ? "green" : "paper"} /> : null}
      </svg>
      <div className="dts-controls" role="group" aria-label={group}>
        {SCENARIOS.map((s) => (
          <button
            key={s}
            type="button"
            className="btn btn-outline"
            aria-pressed={scenario === s}
            aria-label={aria[s]}
            onClick={() => {
              setScenario(s);
              onLive(s);
            }}
          >
            <T en={BUTTON[s].en} bn={BUTTON[s].bn} />
          </button>
        ))}
      </div>
    </div>
  );
}
