/**
 * The data behind the disaster recovery visual (components/visuals/DisasterRecoveryStage.tsx).
 *
 * From the page: RTO is the longest acceptable delay between the stop and the return of the
 * service; RPO is the longest acceptable time since the last recovery point (it sets the data
 * loss). AWS names four strategies, from the lowest to the highest cost and complexity:
 * backup and restore, pilot light, warm standby, multi-site active/active. The page's own
 * example: RPO target 15 minutes, RTO target 1 hour, a backup every 4 hours.
 *
 * The page gives only the ORDER of recovery speed and cost, not recovery times. The recovery
 * times and the replication lag below are EXAMPLE NUMBERS (8 h is the "eight hours of downtime"
 * unit Azure uses as an example). The chips and the stage take every number from here.
 */

export type StrategyId = "backup-restore" | "pilot-light" | "warm-standby" | "active-active";

/** In order of cost and complexity, lowest first (the order of the page's table). */
export const STRATEGY_IDS: readonly StrategyId[] = ["backup-restore", "pilot-light", "warm-standby", "active-active"];

/** The page's example: the tool saves a backup once every 4 hours (240 minutes). */
export const BACKUP_INTERVAL_MIN = 240;
/** The page's example targets: RPO of 15 minutes, RTO of 1 hour. */
export const TARGET_RPO_MIN = 15;
export const TARGET_RTO_MIN = 60;

/** EXAMPLE NUMBER: how far a continuously replicated copy lags behind, in minutes. */
export const REPLICATION_LAG_MIN = 1;

/** EXAMPLE NUMBERS: detect + switch + restore or scale up, in minutes. Only the order is on the page. */
export const RTO_MIN: Readonly<Record<StrategyId, number>> = {
  "backup-restore": 480,
  "pilot-light": 120,
  "warm-standby": 30,
  "active-active": 1,
};

/** Cost and complexity rank from the page: 1 = lowest, 4 = highest. */
export const COST_RANK: Readonly<Record<StrategyId, number>> = {
  "backup-restore": 1,
  "pilot-light": 2,
  "warm-standby": 3,
  "active-active": 4,
};

/** How many of the three application servers of the second Region run before a failover. */
export const SERVERS_ON: Readonly<Record<StrategyId, number>> = {
  "backup-restore": 0,
  "pilot-light": 0,
  "warm-standby": 1,
  "active-active": 3,
};

/** A live value of the control (the index of the chosen strategy, 0 to 3). */
export function strategyFromLive(live: unknown): StrategyId {
  const i = typeof live === "number" && Number.isInteger(live) ? Math.max(0, Math.min(3, live)) : 0;
  return STRATEGY_IDS[i] ?? "backup-restore";
}

/** Worst-case data loss. Backup and restore loses up to one backup interval; the others replicate data. */
export function rpoMin(s: StrategyId): number {
  return s === "backup-restore" ? BACKUP_INTERVAL_MIN : REPLICATION_LAG_MIN;
}

export function rtoMin(s: StrategyId): number {
  return RTO_MIN[s];
}

export function costRank(s: StrategyId): number {
  return COST_RANK[s];
}

export function meetsRpo(s: StrategyId): boolean {
  return rpoMin(s) <= TARGET_RPO_MIN;
}

export function meetsRto(s: StrategyId): boolean {
  return rtoMin(s) <= TARGET_RTO_MIN;
}

export function targetsMet(s: StrategyId): number {
  return (meetsRpo(s) ? 1 : 0) + (meetsRto(s) ? 1 : 0);
}

/** Minutes as short text: "1 min", "30 min", "2 h", "8 h". */
export function fmtMinutes(min: number): string {
  if (min >= 60 && min % 60 === 0) return `${min / 60} h`;
  return `${min} min`;
}

/** What the visual shows at each step. */
export function showRpo(step: number): boolean {
  return step >= 1;
}
export function showRto(step: number): boolean {
  return step >= 2;
}
export function showCost(step: number): boolean {
  return step >= 3;
}
export function showTargets(step: number): boolean {
  return step === 4;
}
/** The last step: a copy that mirrors every change also mirrors a deletion. */
export function showDelete(step: number): boolean {
  return step >= 5;
}

/** Pixels per hour on the timeline of the stage, and the width of a bar for a span in minutes. */
export const PX_PER_HOUR = 45;
export function barWidth(min: number): number {
  return Math.max(3, Math.round((min / 60) * PX_PER_HOUR * 100) / 100);
}
