import type { Chip } from "./chips.ts";
import { TOTAL_MIDDLEWARE, bodyValue, sceneFor } from "./node-express-request.ts";

/** The live numbers of each step. `live` is { callsNext, typeMatches } from the two switches. */
export function nodeExpressRequestChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, live);
  const status = scene.status !== null ? `${scene.status}` : scene.hung ? "…" : "—";
  return [
    { label: { en: "req.body", bn: "বডি req.body" }, value: bodyValue(scene.body), icon: "download" },
    { label: { en: "Middleware reached", bn: "মিডলওয়্যার পৌঁছেছে" }, value: `${scene.reached} / ${TOTAL_MIDDLEWARE}`, icon: "hops" },
    { label: { en: "Status", bn: "স্ট্যাটাস" }, value: status, icon: "server" },
  ];
}
