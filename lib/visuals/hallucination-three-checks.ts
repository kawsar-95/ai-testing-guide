/**
 * The data behind the hallucination visual (components/visuals/HallucinationThreeChecksStage.tsx).
 *
 * The page teaches three detectors: a grounding check (is each claim supported by the context),
 * an external check (cross-reference validation against a source of truth) and self-consistency
 * (sample several times and compare). It also teaches faithfulness (supported claims / all claims),
 * the 5-sample loop with an agreement of at least 0.8, and the temperatures 0.0, 0.7 and 1.0.
 *
 * EXAMPLE NUMBERS (not on the page): the three claims, the values the model says, the values in the
 * context and in the live source, and the sample spread at each temperature. The page says only
 * that a higher temperature gives more varied samples; the exact spread here is a sample model.
 */

export type DetectorId = "grounding" | "external" | "consistency";

export const DETECTORS: readonly DetectorId[] = ["grounding", "external", "consistency"];

/** The temperatures of the page's parametrized test. */
export const TEMPERATURES: readonly number[] = [0, 0.7, 1];
export const DEFAULT_TEMPERATURE = 0.7;

/** The page's self-consistency test samples five times. */
export const N_SAMPLES = 5;
/** The page's self-consistency test passes at an agreement of at least 0.8. */
export const AGREE_AT_LEAST = 0.8;

export type Claim = {
  id: 1 | 2 | 3;
  /** What the answer says. */
  said: number;
  /** What the supplied context says (example). */
  context: number;
  /** What the live source of truth says today (example). */
  live: number;
};

/**
 * Three atomic claims of one answer (example numbers):
 * 1. "30-day returns": the context says 30, but the live policy now says 14 (a stale context).
 * 2. "refund in 9 days": the model says 9 every time; the context and the live source say 5.
 * 3. "fee 10%": the model is unsure; the context and the live source say 0.
 */
export const CLAIMS: readonly Claim[] = [
  { id: 1, said: 30, context: 30, live: 14 },
  { id: 2, said: 9, context: 5, live: 5 },
  { id: 3, said: 10, context: 0, live: 0 },
];

/** Five samples of claim 3 at each temperature (sample model: more spread when hotter). */
const CLAIM3_SAMPLES: Readonly<Record<string, readonly number[]>> = {
  "0": [10, 10, 10, 10, 10],
  "0.7": [10, 10, 15, 10, 5],
  "1": [10, 15, 5, 20, 15],
};

/** The values the model gives for a claim over the five samples. Claims 1 and 2 never change. */
export function samples(claimId: number, temperature: number): readonly number[] {
  const claim = CLAIMS.find((c) => c.id === claimId);
  if (!claim) return [];
  if (claimId !== 3) return Array.from({ length: N_SAMPLES }, () => claim.said);
  return CLAIM3_SAMPLES[String(temperature)] ?? CLAIM3_SAMPLES[String(DEFAULT_TEMPERATURE)] ?? [];
}

/** Distinct answers among the samples. */
export function distinct(values: readonly number[]): number {
  return new Set(values).size;
}

/** The share of samples that give the most common answer (the page's `agreement`). */
export function agreement(values: readonly number[]): number {
  if (values.length === 0) return 1;
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  return Math.max(...counts.values()) / values.length;
}

export function groundingOk(claim: Claim): boolean {
  return claim.said === claim.context;
}

export function externalOk(claim: Claim): boolean {
  return claim.said === claim.live;
}

export function consistencyOk(claim: Claim, temperature: number): boolean {
  return agreement(samples(claim.id, temperature)) >= AGREE_AT_LEAST;
}

/** True when the detector passes the claim. */
export function passes(detector: DetectorId, claim: Claim, temperature: number): boolean {
  if (detector === "grounding") return groundingOk(claim);
  if (detector === "external") return externalOk(claim);
  return consistencyOk(claim, temperature);
}

/** The failures of each detector, counted apart (the page's three numbers). */
export function failures(temperature: number): Readonly<Record<DetectorId, number>> {
  const count = (d: DetectorId) => CLAIMS.filter((c) => !passes(d, c, temperature)).length;
  return { grounding: count("grounding"), external: count("external"), consistency: count("consistency") };
}

/** Faithfulness: supported claims over all claims (Ragas, as the page defines it). */
export function supportedClaims(): number {
  return CLAIMS.filter(groundingOk).length;
}

export const TOTAL_CLAIMS = CLAIMS.length;

/** The claims that are wrong in the live source yet pass self-consistency: the blind spot. */
export function missedByConsistency(temperature: number): readonly number[] {
  return CLAIMS.filter((c) => !externalOk(c) && consistencyOk(c, temperature)).map((c) => c.id);
}

/** The step (0-based) where each part of the stage appears. */
export const STEP_OF = { claims: 0, grounding: 1, external: 2, samples: 3, compare: 4, blindSpot: 5, report: 6 } as const;
