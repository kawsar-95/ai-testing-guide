/**
 * The data behind the network scan and hardening visual
 * (components/visuals/NetworkScanHardeningStage.tsx).
 *
 * From the page: Nmap scans the 1,000 most common ports by default; `-sV` asks the open ports
 * what runs there; `ss -tulpn` lists what listens; `PasswordAuthentication` is `yes` by default;
 * `ufw default deny incoming` sets the default rule for incoming traffic; ufw starts turned off;
 * a `limit` rule blocks an address after 6 connections in 30 seconds.
 *
 * EXAMPLE NUMBERS (not on the page): the server listens on four ports (22 ssh, 80 http,
 * 3306 MySQL, 6379 Redis), and the firewall allows only 22 and 80. The port list is a sample
 * server, not a measured one.
 */

export type Service = { port: number; name: string };

/** Example: the four services that listen on the sample server. */
export const LISTENING: readonly Service[] = [
  { port: 22, name: "ssh" },
  { port: 80, name: "http" },
  { port: 3306, name: "MySQL" },
  { port: 6379, name: "Redis" },
];

/** Example: the ports that the firewall rules allow. */
export const ALLOWED_PORTS: readonly number[] = [22, 80];

/** The page: by default Nmap scans the most common 1,000 ports of each protocol. */
export const SCAN_DEFAULT_PORTS = 1000;

/** The page: a `limit` rule blocks an address with 6 or more connections in 30 seconds. */
export const RATE_LIMIT = { attempts: 6, seconds: 30 } as const;

export type PortState = "unknown" | "open" | "blocked";

/** The step (0-based) where the scan is first answered, and where ufw is turned on. */
export const SCAN_STEP = 2;
export const FIREWALL_STEP = 6;
export const KEYS_STEP = 5;
export const RESCAN_STEP = 7;

/** Is the firewall turned on at this step? `ufw` is the switch (true = default deny incoming). */
export function firewallOn(step: number, ufw: boolean): boolean {
  return ufw && step >= FIREWALL_STEP;
}

/** A port as the outside sees it: unknown before the scan answers, then open or blocked. */
export function portState(port: number, step: number, ufw: boolean): PortState {
  if (step < SCAN_STEP) return "unknown";
  if (firewallOn(step, ufw) && !ALLOWED_PORTS.includes(port)) return "blocked";
  return "open";
}

/** How many listening ports are open to the outside; null before the first scan answers. */
export function openCount(step: number, ufw: boolean): number | null {
  if (step < SCAN_STEP) return null;
  return LISTENING.filter((s) => portState(s.port, step, ufw) === "open").length;
}

/** How many ports a scan has been asked to probe so far; null before the scan starts. */
export function scannedPorts(step: number): number | null {
  return step >= 1 ? SCAN_DEFAULT_PORTS : null;
}

/** `PasswordAuthentication`: `yes` by default (page), `no` once keys are required. */
export function passwordLogins(step: number): "yes" | "no" {
  return step >= KEYS_STEP ? "no" : "yes";
}

export function formatCount(n: number): string {
  return n >= 1000 ? `${Math.floor(n / 1000)},${String(n % 1000).padStart(3, "0")}` : `${n}`;
}
