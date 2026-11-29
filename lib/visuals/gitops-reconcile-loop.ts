/**
 * Rules of the GitOps reconcile loop (content/devops/gitops.mdx).
 * From the page: Argo CD compares the live state with the desired state in Git; a difference is
 * OutOfSync. Automated sync, self-heal and prune are all off by default. Self-heal starts an
 * automated sync when the live cluster deviates from Git. Prune deletes resources no longer in Git.
 * EXAMPLE NUMBERS (not on the page): three resources (Deployment, ConfigMap, Service) and
 * the version labels v1 / v2.
 */

export type Settings = { auto: boolean; heal: boolean; prune: boolean };
export const DEFAULT_SETTINGS: Settings = { auto: false, heal: false, prune: false };

export type ResId = "deploy" | "config" | "svc";
export const RES_IDS: readonly ResId[] = ["deploy", "config", "svc"];
export const RESOURCE_NAME: Record<ResId, string> = { deploy: "Deployment", config: "ConfigMap", svc: "Service" };
/** Example number: how many resources the application has. */
export const TOTAL = RES_IDS.length;

/** 1 = first version, 2 = the new commit, 9 = changed by hand in the cluster, null = absent. */
export type Version = number | null;
export const V_NEW = 2;
export const V_HAND = 9;

export type World = { git: Record<ResId, Version>; live: Record<ResId, Version>; pruned: number };

/** Steps: 0 synced, 1 CI commit, 2 automated sync, 3 delete in Git, 4 prune, 5 hand edit, 6 self-heal. */
export const LAST_STEP = 6;
export const COMMIT_STEPS: readonly number[] = [1, 3];

/** Reads the control's value; anything else means all three off (the default). */
export function readSettings(live: unknown): Settings {
  if (typeof live !== "object" || live === null) return DEFAULT_SETTINGS;
  const v = live as Partial<Settings>;
  return { auto: v.auto === true, heal: v.heal === true, prune: v.prune === true };
}

function sync(w: World, prune: boolean): void {
  for (const id of RES_IDS) {
    const g = w.git[id];
    if (g !== null) w.live[id] = g;
    else if (prune && w.live[id] !== null) {
      w.live[id] = null;
      w.pruned += 1;
    }
  }
}

/** Does Argo CD run a sync at this step? Self-heal and prune only matter when automated sync is on. */
export function syncRan(step: number, s: Settings): boolean {
  if (step === 2 || step === 4) return s.auto;
  if (step === 6) return s.auto && s.heal;
  return false;
}

export function worldAt(step: number, s: Settings): World {
  const w: World = { git: { deploy: 1, config: 1, svc: 1 }, live: { deploy: 1, config: 1, svc: 1 }, pruned: 0 };
  if (step >= 1) w.git.deploy = V_NEW;
  if (step >= 2 && s.auto) sync(w, s.prune);
  if (step >= 3) w.git.svc = null;
  if (step >= 4 && s.auto) sync(w, s.prune);
  if (step >= 5) w.live.config = V_HAND;
  if (step >= 6 && s.auto && s.heal) sync(w, s.prune);
  return w;
}

export function differs(w: World, id: ResId): boolean {
  return w.git[id] !== w.live[id];
}

/** Resources where live is not what Git says (including a resource in the cluster but not in Git). */
export function diffCount(step: number, s: Settings): number {
  const w = worldAt(step, s);
  return RES_IDS.filter((id) => differs(w, id)).length;
}

export type Status = "Synced" | "OutOfSync";
export function statusAt(step: number, s: Settings): Status {
  return diffCount(step, s) === 0 ? "Synced" : "OutOfSync";
}

export function prunedCount(step: number, s: Settings): number {
  return worldAt(step, s).pruned;
}

export type WaitNote = "manual" | "prune-off" | "heal-off" | null;
/** Why the cluster was not changed at a step where a sync was expected. */
export function waitNote(step: number, s: Settings): WaitNote {
  if (step !== 2 && step !== 4 && step !== 6) return null;
  if (!s.auto) return "manual";
  if (step === 6 && !s.heal) return "heal-off";
  if (step >= 4 && !s.prune && worldAt(step, s).live.svc !== null) return "prune-off";
  return null;
}
