/**
 * The data behind the Netflix Open Connect visual (components/visuals/NetflixOpenConnectStage.tsx).
 *
 * The page says: OCAs report health, routes and stored files to the control plane (AWS). The device
 * asks the playback services to play. They check rights and licences and pick the files. The
 * steering service picks OCAs by file availability, health and network distance, and makes their
 * URLs. The device gets the URLs and an OCA sends the video.
 *
 * EXAMPLE NUMBERS (not on the page, not measured): two OCAs, A at 10 ms and B at 30 ms from the
 * device; the bitrate ladder 0.3 / 1 / 3 / 5 / 8 Mbps; the starting bandwidth of 6 Mbps. The page
 * does not name the stream format or the ladder of Netflix. The "nearest OCA fails" story is the
 * tutorial's own simplification of the page's tester advice (block one cache host).
 */

export type OcaId = "a" | "b";

export const OCA_IDS: readonly OcaId[] = ["a", "b"];
export const OCA_NAME: Readonly<Record<OcaId, string>> = { a: "OCA A", b: "OCA B" };
/** Example network distance, in ms, from the device to each OCA. */
export const DISTANCE_MS: Readonly<Record<OcaId, number>> = { a: 10, b: 30 };
export const TOTAL_OCAS = OCA_IDS.length;

/** Example bitrate ladder in Mbps, from the lowest quality to the highest. */
export const LADDER: readonly number[] = [0.3, 1, 3, 5, 8];
export const MIN_BANDWIDTH = 1;
export const MAX_BANDWIDTH = 25;
export const DEFAULT_BANDWIDTH = 6;

/** The step (0-based) at which each thing happens in the visual. */
export const STEP = { report: 0, ask: 1, rights: 2, steer: 3, urls: 4, play: 5, fail: 6, next: 7 } as const;

export type Live = { bandwidth: number; down: boolean };

/** Read the value the stage sends. Anything else gives the starting state. */
export function parseLive(live: unknown): Live {
  const out: Live = { bandwidth: DEFAULT_BANDWIDTH, down: false };
  if (live && typeof live === "object") {
    const v = live as { bandwidth?: unknown; down?: unknown };
    if (typeof v.bandwidth === "number" && Number.isFinite(v.bandwidth)) {
      out.bandwidth = Math.max(MIN_BANDWIDTH, Math.min(MAX_BANDWIDTH, Math.round(v.bandwidth)));
    }
    if (typeof v.down === "boolean") out.down = v.down;
  }
  return out;
}

/** The highest rung of the ladder that is not above the bandwidth (the lowest rung if none is). */
export function levelFor(bandwidth: number): number {
  let best = LADDER[0] ?? 0;
  for (const rung of LADDER) if (rung <= bandwidth) best = rung;
  return best;
}

export function levelIndex(bandwidth: number): number {
  return LADDER.indexOf(levelFor(bandwidth));
}

/** Is the nearest OCA (A) down at this step? The switch sets it; steps 6 and 7 force it. */
export function nearestDown(step: number, toggled: boolean): boolean {
  return toggled || step >= STEP.fail;
}

/** The healthy OCA with the lowest distance, or null when none is healthy. */
export function pickOca(aDown: boolean): OcaId | null {
  const healthy = OCA_IDS.filter((id) => !(id === "a" && aDown));
  let best: OcaId | null = null;
  for (const id of healthy) if (best === null || DISTANCE_MS[id] < DISTANCE_MS[best]) best = id;
  return best;
}

export function healthyCount(step: number, toggled: boolean): number {
  return nearestDown(step, toggled) ? TOTAL_OCAS - 1 : TOTAL_OCAS;
}

/** The OCA the steering service has picked at this step, or null before the pick. */
export function pickedAt(step: number, toggled: boolean): OcaId | null {
  if (step < STEP.steer) return null;
  return step >= STEP.next ? pickOca(true) : pickOca(toggled);
}

/** The OCA that is sending video at this step, or null (not yet, or a stall at step 6). */
export function servingAt(step: number, toggled: boolean): OcaId | null {
  if (step < STEP.play) return null;
  if (step >= STEP.next) return pickOca(true);
  if (step === STEP.fail) return toggled ? pickOca(true) : null;
  return pickOca(toggled);
}

/** The distance in ms shown at this step: the pick before the video, the sender after. */
export function distanceAt(step: number, toggled: boolean): number | null {
  const id = step < STEP.play ? pickedAt(step, toggled) : servingAt(step, toggled);
  return id ? DISTANCE_MS[id] : null;
}
