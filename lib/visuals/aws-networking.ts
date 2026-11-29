/**
 * The data behind the AWS networking visual (components/visuals/AwsNetworkingStage.tsx).
 *
 * The page names four things a packet from the internet needs to reach an instance:
 * a route to the internet gateway in the subnet's route table, a public IP address on the
 * instance, a network ACL at the subnet edge that does not deny it, and a security group that
 * allows it. Each one is a separate gate; the packet stops at the first closed gate.
 * Page numbers: a /16 block has 65,536 addresses, a /28 block has 16, and AWS reserves the
 * first four addresses and the last one of each subnet (5 in all). The 10.0.0.0/24 subnet is
 * the page's own example. "251 usable" is plain arithmetic (256 - 5). No timings are shown.
 */

export type Gate = "route" | "ip" | "nacl" | "sg";

/** The gates in the order the packet meets them. */
export const GATES: readonly Gate[] = ["route", "ip", "nacl", "sg"];

/** What the reader can flip: everything open, or one gate closed. */
export type Scenario = "open" | Gate;

export const SCENARIOS: readonly Scenario[] = ["open", "route", "ip", "nacl", "sg"];

/** The step of the visual (0-based) where each gate is checked. */
export const GATE_STEP: Readonly<Record<Gate, number>> = { route: 3, ip: 4, nacl: 5, sg: 6 };

export const LAST_STEP = 6;

/** The page's block sizes: from a /16 netmask to a /28 netmask. */
export const PREFIX_MIN = 16;
export const PREFIX_MAX = 28;
/** The first four addresses and the last one of each subnet. */
export const RESERVED = 5;
/** The page's example subnet, 10.0.0.0/24. */
export const EXAMPLE_PREFIX = 24;
export const EXAMPLE_CIDR = "10.0.0.0/24";

/** Number of addresses in an IPv4 block: 2^(32 - prefix). */
export function blockSize(prefix: number): number {
  return 2 ** (32 - prefix);
}

/** Addresses you can use in a subnet: the block minus the 5 reserved ones. */
export function usableAddresses(prefix: number): number {
  return blockSize(prefix) - RESERVED;
}

/** Index in GATES of the closed gate, or GATES.length when all are open. */
export function closedIndex(scenario: Scenario): number {
  return scenario === "open" ? GATES.length : GATES.indexOf(scenario);
}

export type GateState = "pending" | "open" | "closed" | "skipped";

/** What one gate shows at a step. `skipped`: an earlier gate already stopped the packet. */
export function gateState(step: number, scenario: Scenario, gate: Gate): GateState {
  if (step < GATE_STEP[gate]) return "pending";
  const i = GATES.indexOf(gate);
  const closed = closedIndex(scenario);
  if (i < closed) return "open";
  return i === closed ? "closed" : "skipped";
}

/** How many gates the packet has passed at a step (0 to 4). */
export function gatesPassed(step: number, scenario: Scenario): number {
  return GATES.filter((g) => gateState(step, scenario, g) === "open").length;
}

/** The gate that has stopped the packet at a step, if any. */
export function blockedAt(step: number, scenario: Scenario): Gate | null {
  return GATES.find((g) => gateState(step, scenario, g) === "closed") ?? null;
}

/** True when the packet has passed all four gates, which is known at the last step. */
export function delivered(step: number, scenario: Scenario): boolean {
  return step >= LAST_STEP && scenario === "open";
}
