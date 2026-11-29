/**
 * The data behind the single sign-on visual (components/visuals/SsoStage.tsx).
 *
 * The page names the flow: the user asks App A for a page and has no session, App A sends the
 * browser to the IdP, the IdP asks for credentials, a signed assertion goes back to the app, the
 * app checks it (signature, issuer, time window, audience, nonce, replay), creates its own session
 * and opens the page. With the IdP session still alive, a second app needs no password. An
 * assertion made for another app fails the audience check.
 *
 * Numbers NOT on the page (example numbers): the validity window of 300 s and the assertion ages
 * below. The page only says that a short validity window lowers the risk of theft or replay.
 * The chips and the stage take every number from these rules.
 */

export type AppId = "A" | "B";
export type Place = "user" | "idp" | "A" | "B";
export type CheckState = "pending" | "pass" | "fail";

/** The checks of the page, in the order of its list. */
export const CHECKS = ["signature", "issuer", "time window", "audience", "nonce", "replay"] as const;
export type CheckName = (typeof CHECKS)[number];
export const CHECK_COUNT = CHECKS.length;
export const AUDIENCE_INDEX = CHECKS.indexOf("audience");

/** Example number: how long an assertion stays valid, in seconds. */
export const VALIDITY_SECONDS = 300;
/** Example number: the age, in seconds, of the assertion made for App A when it reaches App B. */
export const STALE_AGE_SECONDS = 45;

/** The number of steps of the visual. */
export const STEP_COUNT = 8;

function clampStep(step: number): number {
  return Math.max(0, Math.min(step, STEP_COUNT - 1));
}

/** Passwords typed: one, at the IdP, from step 2 on. The second app adds none. */
export function passwordsTyped(step: number): number {
  return clampStep(step) >= 2 ? 1 : 0;
}

/** The app an assertion is made for (its audience) at a step, or null before one exists. */
export function audienceOf(step: number, wrongAudience: boolean): AppId | null {
  const s = clampStep(step);
  if (s < 3) return null;
  if (s <= 5) return "A";
  if (s === 6) return "B";
  return wrongAudience ? "A" : "B";
}

/** The app that runs the checks at a step, or null when none does. */
export function checkOwner(step: number): AppId | null {
  const s = clampStep(step);
  if (s === 4 || s === 5) return "A";
  if (s >= 6) return "B";
  return null;
}

/** The state of each of the six checks at a step. In the last step, the audience decides. */
export function checkStates(step: number, wrongAudience: boolean): readonly CheckState[] {
  const s = clampStep(step);
  if (s < 4) return CHECKS.map(() => "pending" as const);
  return CHECKS.map((_, i) => (s === 7 && wrongAudience && i === AUDIENCE_INDEX ? "fail" : "pass"));
}

export function checksPassed(step: number, wrongAudience: boolean): number {
  return checkStates(step, wrongAudience).filter((c) => c === "pass").length;
}

/** Does the app accept the assertion at this step? null while no check has run. */
export function accepted(step: number, wrongAudience: boolean): boolean | null {
  const s = clampStep(step);
  if (s < 4) return null;
  return checksPassed(s, wrongAudience) === CHECK_COUNT;
}

/** Seconds since the assertion was issued (example numbers), or null before it exists. */
export function ageSeconds(step: number, wrongAudience: boolean): number | null {
  const s = clampStep(step);
  if (s < 3) return null;
  if (s === 3) return 0;
  if (s === 4) return 1;
  if (s === 5) return 2;
  if (s === 6) return 1;
  return wrongAudience ? STALE_AGE_SECONDS : 1;
}

/** Which sessions are open at a step. Step 7 is a fresh try at App B, so App B has a session only if it accepted. */
export function sessions(step: number, wrongAudience: boolean): { idp: boolean; a: boolean; b: boolean } {
  const s = clampStep(step);
  return {
    idp: s >= 3,
    a: s >= 5,
    b: s === 6 || (s === 7 && !wrongAudience),
  };
}

export function sessionsOpen(step: number, wrongAudience: boolean): number {
  const x = sessions(step, wrongAudience);
  return Number(x.idp) + Number(x.a) + Number(x.b);
}

export type LinkKind = "get" | "redirect" | "login" | "assertion" | "post" | "open" | "noPassword";
export type LinkState = "idle" | "request" | "response";
export type LinkInfo = { state: LinkState; kind: LinkKind | null; aud?: AppId };
export type Scene = { A: LinkInfo; I: LinkInfo; B: LinkInfo; active: Place };

const IDLE: LinkInfo = { state: "idle", kind: null };

/** What each of the three links (browser to App A, to the IdP, to App B) shows at a step. */
export function sceneFor(step: number, wrongAudience: boolean): Scene {
  const s = clampStep(step);
  const aud = audienceOf(s, wrongAudience) ?? undefined;
  switch (s) {
    case 0:
      return { A: { state: "request", kind: "get" }, I: IDLE, B: IDLE, active: "A" };
    case 1:
      return { A: IDLE, I: { state: "request", kind: "redirect" }, B: IDLE, active: "idp" };
    case 2:
      return { A: IDLE, I: { state: "response", kind: "login" }, B: IDLE, active: "idp" };
    case 3:
      return { A: { state: "request", kind: "post", aud: "A" }, I: { state: "response", kind: "assertion", aud: "A" }, B: IDLE, active: "idp" };
    case 4:
      return { A: { state: "request", kind: "assertion", aud: "A" }, I: IDLE, B: IDLE, active: "A" };
    case 5:
      return { A: { state: "response", kind: "open" }, I: IDLE, B: IDLE, active: "A" };
    case 6:
      return { A: IDLE, I: { state: "response", kind: "noPassword", aud: "B" }, B: { state: "request", kind: "assertion", aud: "B" }, active: "B" };
    default:
      return { A: IDLE, I: IDLE, B: { state: "request", kind: "assertion", aud }, active: "B" };
  }
}
