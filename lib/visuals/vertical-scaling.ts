/**
 * The data behind the vertical-scaling visual (components/visuals/VerticalScalingStage.tsx).
 *
 * From the page: the LMS server (a VPS) has CPU at 95% and RAM almost full at 2 CPU and 4 GB RAM.
 * The team upgrades to 8 CPU and 16 GB RAM. The resize can need a restart. The server is still a
 * single point of failure. If the real cause is one slow database query, a bigger server only
 * hides it. Every resource has an upper scale limit. The page picture shows a third size,
 * 16 CPU and 64 GB RAM (a high memory server), which this visual uses as the top size.
 *
 * EXAMPLE NUMBERS (not on the page, a sample model): the load of 1.9 CPU units (that is 95% of
 * 2 CPUs), 3.8 GB of RAM in use, 1200 ms of app work shared by the CPUs, a database time of 100 ms
 * (400 ms with a slow query), and a 5 minute restart. The chips and the stage take every number
 * from here.
 */

export type SizeCpus = 2 | 8 | 16;

export type ServerSize = { cpus: SizeCpus; ramGb: number };

/** The three sizes of the page: 2 CPU / 4 GB, 8 CPU / 16 GB, 16 CPU / 64 GB (the top size here). */
export const SIZES: readonly ServerSize[] = [
  { cpus: 2, ramGb: 4 },
  { cpus: 8, ramGb: 16 },
  { cpus: 16, ramGb: 64 },
];

export const BASE_CPUS: SizeCpus = 2;
/** The size after the page's upgrade. The stage starts here. */
export const UPGRADE_CPUS: SizeCpus = 8;
/** The biggest size in this example: the ceiling. */
export const MAX_CPUS: SizeCpus = 16;

/** Example: load in CPU units (95% of 2 CPUs). */
export const LOAD_UNITS = 1.9;
/** Example: RAM in use, in GB (almost full at 4 GB). */
export const RAM_USED_GB = 3.8;
/** Example: app work in ms that the CPUs share. */
export const APP_WORK_MS = 1200;
/** Example: database time per request, in ms. */
export const DB_MS = 100;
/** Example: database time per request with one slow query, in ms. */
export const DB_SLOW_MS = 400;
/** Example: how long the restart of a resize takes, in minutes. */
export const DOWNTIME_MIN = 5;

export function sizeOf(cpus: number): ServerSize {
  return SIZES.find((s) => s.cpus === cpus) ?? SIZES[1]!;
}

/** What the control sends: the size picked and the slow-query switch. */
export type Live = { cpus: SizeCpus; slow: boolean };

export const DEFAULT_LIVE: Live = { cpus: UPGRADE_CPUS, slow: true };

export function toLive(value: unknown): Live {
  const v = value as Partial<Live> | null | undefined;
  const cpus = SIZES.some((s) => s.cpus === v?.cpus) ? (v!.cpus as SizeCpus) : DEFAULT_LIVE.cpus;
  const slow = typeof v?.slow === "boolean" ? v.slow : DEFAULT_LIVE.slow;
  return { cpus, slow };
}

/** The server is not answering: during the restart (step 1) and after the crash (step 7). */
export function isDown(step: number): boolean {
  return step === 1 || step === 7;
}

/** The size on the stage at a step: small before the upgrade, the picked size, the top size at the ceiling. */
export function cpusAt(step: number, picked: SizeCpus): SizeCpus {
  if (step < 2) return BASE_CPUS;
  if (step === 6) return MAX_CPUS;
  return picked;
}

/** The slow query counts from the step that names it. */
export function slowAt(step: number, slow: boolean): boolean {
  return step >= 5 && slow;
}

/** CPU use in percent: load divided by CPUs. 95% at 2 CPU, 24% at 8 CPU. */
export function cpuPct(cpus: number): number {
  return Math.min(100, Math.round((LOAD_UNITS / cpus) * 100));
}

export function ramPct(ramGb: number): number {
  return Math.min(100, Math.round((RAM_USED_GB / ramGb) * 100));
}

/** Capacity compared with the small server: 4x at 8 CPU and 16 GB (the page's upgrade). */
export function capacityX(cpus: number): number {
  return cpus / BASE_CPUS;
}

export function appMs(cpus: number): number {
  return Math.round(APP_WORK_MS / cpus);
}

export function dbMs(slow: boolean): number {
  return slow ? DB_SLOW_MS : DB_MS;
}

/** Response time: app time (shrinks with CPUs) plus database time (does not). */
export function responseMs(cpus: number, slow: boolean): number {
  return appMs(cpus) + dbMs(slow);
}

/** Everything the stage and the chips show at a step. */
export function sceneFor(step: number, live: Live) {
  const cpus = cpusAt(step, live.cpus);
  const size = sizeOf(cpus);
  const slow = slowAt(step, live.slow);
  const down = isDown(step);
  return {
    cpus,
    ramGb: size.ramGb,
    slow,
    down,
    cpuPct: cpuPct(cpus),
    ramPct: ramPct(size.ramGb),
    capacityX: capacityX(cpus),
    responseMs: responseMs(cpus, slow),
    dbMs: dbMs(slow),
    appMs: appMs(cpus),
    atCeiling: step === 6,
  };
}
