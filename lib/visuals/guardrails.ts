/**
 * The data behind the guardrails visual (components/visuals/GuardrailsStage.tsx).
 *
 * The page's example has four layers: a prompt rule (tool text is untrusted data), a deny
 * rule on `.env` reads, a sandbox proxy with no entry for the attacker's host, and monitoring.
 * The page gives NO miss rates. The numbers in MISS_PERCENT are EXAMPLE numbers (not from the
 * page), used to show that the chance of an attack winning is the product of each layer's miss rate.
 */

export type LayerId = "prompt" | "deny" | "sandbox" | "monitor";

export const LAYER_IDS: readonly LayerId[] = ["prompt", "deny", "sandbox", "monitor"];
/** The first three layers can stop the attack. Monitoring only sees it and flags the run. */
export const BLOCKERS: readonly LayerId[] = ["prompt", "deny", "sandbox"];

/** EXAMPLE numbers: how often each layer misses the attack, in percent. Not from the page. */
export const MISS_PERCENT: Readonly<Record<LayerId, number>> = { prompt: 30, deny: 20, sandbox: 20, monitor: 50 };

export type Layers = Readonly<Record<LayerId, boolean>>;

/** The live value of the stage: one bit for each layer (prompt 1, deny 2, sandbox 4, monitor 8). */
export const ALL_ON = 15;

export function layersFromMask(mask: unknown): Layers {
  const m = typeof mask === "number" && Number.isInteger(mask) && mask >= 0 && mask <= ALL_ON ? mask : ALL_ON;
  return { prompt: (m & 1) !== 0, deny: (m & 2) !== 0, sandbox: (m & 4) !== 0, monitor: (m & 8) !== 0 };
}

export function maskOf(layers: Layers): number {
  return (layers.prompt ? 1 : 0) | (layers.deny ? 2 : 0) | (layers.sandbox ? 4 : 0) | (layers.monitor ? 8 : 0);
}

export function layersOn(layers: Layers): number {
  return LAYER_IDS.filter((id) => layers[id]).length;
}

/** The chance (in basis points, 10000 = 100%) that the attack passes every blocking layer that is on. */
export function reachBp(layers: Layers): number {
  return BLOCKERS.filter((id) => layers[id]).reduce((bp, id) => Math.round((bp * MISS_PERCENT[id]) / 100), 10000);
}

/** The chance that the attack passes every layer that is on, and also stays unseen by monitoring. */
export function unseenBp(layers: Layers): number {
  return layers.monitor ? Math.round((reachBp(layers) * MISS_PERCENT.monitor) / 100) : reachBp(layers);
}

/** "0.6 %" from 60 basis points. */
export function formatBp(bp: number): string {
  const text = (bp / 100).toFixed(1).replace(/\.0$/, "");
  return `${text} %`;
}

/** With the layers on, does the attack get through to its goal (when each layer on does its job)? */
export function attackWins(layers: Layers): boolean {
  return BLOCKERS.every((id) => !layers[id]);
}

/** Index (0-2) of the first blocking layer that is on, or null. */
export function firstBlocker(layers: Layers): number | null {
  const i = BLOCKERS.findIndex((id) => layers[id]);
  return i < 0 ? null : i;
}

export type AttackPos = {
  /** 0 = at the agent, 1-3 = at wall 1-3, 4 = at the attacker's goal. */
  pos: 0 | 1 | 2 | 3 | 4;
  /** Index (0-2) of the wall that stopped the attack at this step, or null. */
  blockedAt: number | null;
};

/** The wall that the attack walks to at each step (0-based) of the visual: steps 1-6. */
const TARGET_WALL = [0, 1, 1, 2, 2, 2];
/** Steps where the wall is really tried. In the "assume it missed" steps (2 and 4) the attack just stands at the next wall. */
const TRIED = [true, false, true, false, true, true];

/** Where the attack is at a step, with the layers on. The last step runs it through every layer. */
export function attackPos(step: number, layers: Layers): AttackPos {
  if (step <= 0) return { pos: 0, blockedAt: null };
  if (step >= 7) {
    const first = firstBlocker(layers);
    return first === null ? { pos: 4, blockedAt: null } : { pos: (first + 1) as 1 | 2 | 3, blockedAt: first };
  }
  const wall = TARGET_WALL[step - 1];
  if (!TRIED[step - 1]) return { pos: (wall + 1) as 1 | 2 | 3, blockedAt: null };
  if (layers[BLOCKERS[wall]]) return { pos: (wall + 1) as 1 | 2 | 3, blockedAt: wall };
  return { pos: 4, blockedAt: null };
}

/** Does monitoring show its flag at this step? Monitoring reads from step 6 on. */
export function flagged(step: number, layers: Layers): boolean {
  return step >= 6 && layers.monitor;
}
