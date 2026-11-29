import type { Chip } from "./chips.ts";
import { parseBucket, sceneFor, type Result } from "./aws-identity-security.ts";

const RESULT_VALUE: Record<Result, string> = {
  allow: "Allow",
  "explicit-deny": "Deny",
  "implicit-deny": "Deny (implicit)",
};

/** The live numbers of each step. `live` is the bucket Carlos saves to: "own", "logs" or "other". */
export function awsIdentitySecurityChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, parseBucket(live));
  return [
    { label: { en: "Deny matches", bn: "Deny মিল" }, value: `${scene.denyHits}`, icon: "server" },
    { label: { en: "Allow matches", bn: "Allow মিল" }, value: `${scene.allowMatches}`, icon: "download" },
    { label: { en: "Result", bn: "ফলাফল" }, value: RESULT_VALUE[scene.shown], icon: "globe" },
  ];
}
