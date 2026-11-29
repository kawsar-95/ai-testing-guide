/**
 * The data behind the AWS identity visual (components/visuals/AwsIdentitySecurityStage.tsx).
 *
 * The page names the order: by default all requests are implicitly denied; AWS looks for an explicit
 * Deny first (one match = Deny); if there is none it looks for at least one Allow; an explicit deny
 * overrides an explicit allow. The cases and the match counts are those of the page's own policy
 * model (Carlos, DenyS3Logs, AllowS3Self, a bucket policy, and the DenyCarlos bucket-policy
 * statement of its last case). There are no invented numbers.
 */

export type Bucket = "own" | "logs" | "other";
export const BUCKETS: readonly Bucket[] = ["own", "logs", "other"];

export type Result = "allow" | "explicit-deny" | "implicit-deny";

/** Statements that match the request s3:PutObject, in the page's model. */
export const MATCHES: Readonly<Record<Bucket, { deny: number; allow: number; denyName: string }>> = {
  // own bucket: AllowS3Self (identity policy) + the bucket policy Allow; no Deny matches.
  own: { deny: 0, allow: 2, denyName: "" },
  // logs bucket: DenyS3Logs matches (*log*); no Allow covers this bucket.
  logs: { deny: 1, allow: 0, denyName: "DenyS3Logs" },
  // another bucket: nothing matches, so the default applies.
  other: { deny: 0, allow: 0, denyName: "" },
};

/** The Deny that the tutorial's last case adds to the bucket policy of Carlos's own bucket. */
export const EXTRA_DENY = "DenyCarlos";
export const EXTRA_DENY_STEP = 4;
export const SIMULATOR_STEP = 5;
export const LAST_STEP = 5;

export function parseBucket(live: unknown): Bucket {
  return live === "logs" || live === "other" || live === "own" ? live : "own";
}

export type Scene = {
  denyChecked: boolean;
  denyHits: number;
  denyName: string;
  extraDeny: boolean;
  allowMatches: number;
  allowChecked: boolean;
  /** An Allow exists but AWS ignores it, because a Deny was found first. */
  allowIgnored: boolean;
  decided: boolean;
  result: Result;
  /** The result shown at this step: the default until the decision is made. */
  shown: Result;
  links: { in: boolean; mid: boolean; ok: boolean; no: boolean };
  front: "in" | "mid" | "ok" | "no" | null;
  simulated: boolean;
};

/** Order: any explicit Deny -> Deny; else any Allow -> Allow; else implicit Deny. */
export function decide(denyHits: number, allowMatches: number): Result {
  if (denyHits > 0) return "explicit-deny";
  return allowMatches > 0 ? "allow" : "implicit-deny";
}

export function sceneFor(step: number, bucket: Bucket): Scene {
  const s = Math.max(0, Math.min(step, LAST_STEP));
  const m = MATCHES[bucket];
  const extraDeny = s >= EXTRA_DENY_STEP && bucket === "own";
  const denyHitsAll = m.deny + (extraDeny ? 1 : 0);
  const denyName = extraDeny ? EXTRA_DENY : m.denyName;
  const denyChecked = s >= 1;
  const denyHits = denyChecked ? denyHitsAll : 0;
  const allowChecked = s >= 2;
  const result = decide(denyHitsAll, m.allow);
  const decided = s >= 3;
  const stopped = denyChecked && denyHitsAll > 0;
  const links = {
    in: true,
    mid: allowChecked && !stopped,
    ok: decided && result === "allow",
    no: decided && result === "implicit-deny",
  };
  let front: Scene["front"] = "in";
  if (s >= 3) front = result === "allow" ? "ok" : result === "implicit-deny" ? "no" : "in";
  else if (s === 2 && !stopped) front = "mid";
  return {
    denyChecked,
    denyHits,
    denyName,
    extraDeny,
    allowMatches: allowChecked ? m.allow : 0,
    allowChecked,
    allowIgnored: allowChecked && stopped && m.allow > 0,
    decided,
    result,
    shown: decided ? result : "implicit-deny",
    links,
    front,
    simulated: s >= SIMULATOR_STEP,
  };
}
