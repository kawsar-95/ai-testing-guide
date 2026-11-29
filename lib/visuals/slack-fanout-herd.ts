/**
 * The data behind the Slack fan-out visual (components/visuals/SlackFanoutHerdStage.tsx).
 *
 * From the page: a client sends a message to the chat service over HTTP; the chat service saves it
 * in the database first; a channel server forwards it to every gateway that follows the channel;
 * each gateway pushes it over open WebSocket lines. A typing signal is a transient event: it is
 * never saved. After an outage a whole company can reconnect at once (a thundering herd), and
 * jitter (a small random delay) spreads the reconnects.
 *
 * EXAMPLE NUMBERS (not on the page): the default member count (50), the "readers = members - 1"
 * rule (the sender's own app already has its message), 10000 clients in the outage, and the two
 * windows (1 s without jitter, 60 s with jitter). The page gives no such figures.
 */

export const MEMBERS_MIN = 2;
export const MEMBERS_MAX = 200;
/** Example: the member count the stage starts with. */
export const MEMBERS_DEFAULT = 50;

/** Example: clients that lose their WebSocket in the outage. */
export const HERD_CLIENTS = 10000;
/** Example: the reconnect window in seconds, without and with jitter. */
export const WINDOW_NO_JITTER_S = 1;
export const WINDOW_JITTER_S = 60;

/** Database writes for one sent message. */
export const DB_WRITES = 1;
/** A typing signal is a transient event: it is not saved. */
export const TYPING_DB_WRITES = 0;

/** How many reader sockets the stage draws at most. */
export const MAX_DOTS = 7;

export type Live = { members: number; jitter: boolean };

export function clampMembers(n: number): number {
  if (!Number.isFinite(n)) return MEMBERS_DEFAULT;
  return Math.max(MEMBERS_MIN, Math.min(MEMBERS_MAX, Math.round(n)));
}

/** Reads the stage's control value; anything else gives the defaults. */
export function parseLive(live: unknown): Live {
  const o = typeof live === "object" && live !== null ? (live as Record<string, unknown>) : {};
  const members = typeof o.members === "number" ? clampMembers(o.members) : MEMBERS_DEFAULT;
  const jitter = typeof o.jitter === "boolean" ? o.jitter : false;
  return { members, jitter };
}

/** Pushes for one message: one to every member except the sender. */
export function pushes(members: number): number {
  return clampMembers(members) - 1;
}

/** Database writes by a step (0-based) of the visual: the save happens at step 1; typing adds none. */
export function dbWritesAt(step: number): number {
  return step >= 1 ? DB_WRITES + TYPING_DB_WRITES : 0;
}

/** Pushes made by a step: they start at step 3. */
export function pushesAt(step: number, members: number): number {
  return step >= 3 ? pushes(members) : 0;
}

export function dotsShown(members: number): number {
  return Math.min(MAX_DOTS, pushes(members));
}

export function windowSeconds(jitter: boolean): number {
  return jitter ? WINDOW_JITTER_S : WINDOW_NO_JITTER_S;
}

/** Reconnects per second = clients / window. */
export function reconnectRate(jitter: boolean): number {
  return Math.round(HERD_CLIENTS / windowSeconds(jitter));
}

/** Bar length of a reconnect rate, from 0 to 1 (the herd without jitter is 1). */
export function barFraction(rate: number): number {
  return Math.max(0, Math.min(1, rate / HERD_CLIENTS));
}

export type Phase = "send" | "saved" | "routed" | "pushed" | "typing" | "outage" | "herd";
const PHASES: readonly Phase[] = ["send", "saved", "routed", "pushed", "typing", "outage", "herd"];
export const STEP_COUNT = PHASES.length;

export function phaseAt(step: number): Phase {
  return PHASES[Math.max(0, Math.min(step, PHASES.length - 1))] ?? "send";
}
