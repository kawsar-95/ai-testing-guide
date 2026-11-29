/**
 * The data behind the voice-and-avatars-consent visual
 * (components/visuals/VoiceAndAvatarsConsentStage.tsx).
 *
 * The page says: a Professional Voice Clone needs a verification step (the voice belongs to
 * you), HeyGen needs a consent video, TTS returns mp3 by default and also offers mu-law at
 * 8 kHz for telephony, and deep fakes must be labelled (EU AI Act).
 * The "3 checks" count (verified, consent, label) is a simple model of that advice made for
 * this visual: example numbers, not a vendor's exact flow. The flow order is a teaching model.
 */

export type NodeId = "request" | "verify" | "consent" | "model" | "publish";

export const NODE_IDS: readonly NodeId[] = ["request", "verify", "consent", "model", "publish"];

/** Index of the last step of the visual (7 steps: 0 to 6). */
export const LAST_STEP = 6;

/** Checks that must pass before anything is published (example model). */
export const GATE_TOTAL = 3;

/** The format the page names as the default, and the one it names for phone systems. */
export const DEFAULT_FORMAT = "mp3";
export const PHONE_FORMAT = "μ-law";
export const PHONE_HZ = 8000;

export type Gates = { verified: boolean; consent: boolean; label: boolean };

/** Which checks have passed at a step. Without consent, the consent and label checks never pass. */
export function gatesAt(step: number, consent: boolean): Gates {
  const s = Math.max(0, Math.min(step, LAST_STEP));
  return { verified: s >= 1, consent: consent && s >= 2, label: consent && s >= 5 };
}

export function gatesPassed(step: number, consent: boolean): number {
  const g = gatesAt(step, consent);
  return Number(g.verified) + Number(g.consent) + Number(g.label);
}

/** How many nodes of the flow the request has reached at a step (1 to 5). Consent off stops at the consent node. */
export function reachedCount(step: number, consent: boolean): number {
  const byStep = [1, 2, 3, 4, 4, 4, 5];
  const n = byStep[Math.max(0, Math.min(step, LAST_STEP))] ?? 5;
  return consent ? n : Math.min(n, 3);
}

/** True when the flow is stopped at the consent check. */
export function isBlocked(step: number, consent: boolean): boolean {
  return !consent && step >= 2;
}

/** Audio files the model has made: generation starts only after consent. */
export function audioFiles(step: number, consent: boolean): number {
  return consent && step >= 3 ? 1 : 0;
}

/** The format chosen from step 4 on, or null before that (or when nothing is made). */
export function formatAt(step: number, consent: boolean): string | null {
  return consent && step >= 4 ? DEFAULT_FORMAT : null;
}

export function isPublished(step: number, consent: boolean): boolean {
  return gatesPassed(step, consent) === GATE_TOTAL && step >= LAST_STEP;
}

/** Public outputs without the AI label. The rule keeps this at 0 at every step. */
export function unlabelledPublic(step: number, consent: boolean): number {
  return isPublished(step, consent) && !gatesAt(step, consent).label ? 1 : 0;
}
