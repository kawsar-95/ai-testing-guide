/**
 * The data behind the monolith / modular monolith / microservices visual
 * (components/visuals/ArchitectureMonolithMicroservicesStage.tsx).
 *
 * The page names four LMS modules (user, course, payment, notification) and the order in which
 * the team moves them out (Strangler Fig): notification first, then payment. The course catalog
 * and the student profile stay in the modular monolith. The page gives NO numbers for calls or
 * units. All counts here are EXAMPLE numbers from a simple model: one checkout starts in the
 * course module, and each module that lives in another deploy unit costs one network call.
 */

export type ModuleId = "user" | "course" | "payment" | "notification";

export const MODULE_IDS: readonly ModuleId[] = ["user", "course", "payment", "notification"];

/** The split level, set by the slider. 0 = monolith ... 4 = every module in its own service. */
export const MIN_LEVEL = 0;
export const MAX_LEVEL = 4;

export const LEVEL_NAMES: readonly { en: string; bn: string }[] = [
  { en: "Monolith", bn: "মনোলিথ" },
  { en: "Modular monolith", bn: "মডিউলার মনোলিথ" },
  { en: "Notification out", bn: "নোটিফিকেশন বাইরে" },
  { en: "Payment out too", bn: "পেমেন্টও বাইরে" },
  { en: "Every module out", bn: "সব মডিউল বাইরে" },
];

/** The modules that live in their own service at each level, in the order they move out. */
const MOVED_ORDER: readonly ModuleId[] = ["notification", "payment", "user"];

export function clampLevel(level: number): number {
  return Math.max(MIN_LEVEL, Math.min(MAX_LEVEL, Math.round(level)));
}

/** The level the stage shows at a step, until the reader moves the slider. */
export function defaultLevel(step: number): number {
  const byStep = [0, 1, 2, 3, 3, 3, 3];
  return byStep[Math.max(0, Math.min(step, byStep.length - 1))] ?? 3;
}

/** The level in use: the slider value when there is one, else the level of the step. */
export function levelFor(step: number, live: unknown): number {
  return typeof live === "number" && Number.isFinite(live) ? clampLevel(live) : defaultLevel(step);
}

/** Modules that run in their own service (outside the main application) at a level. */
export function movedOut(level: number): readonly ModuleId[] {
  const l = clampLevel(level);
  return l <= 1 ? [] : MOVED_ORDER.slice(0, l - 1);
}

/** Deploy units: the main application (monolith, or the modules left in it) plus each service. */
export function deployUnits(level: number): number {
  return 1 + movedOut(level).length;
}

/** Example: network calls in one checkout. The course module calls each module that is outside. */
export function networkCalls(level: number): number {
  return movedOut(level).length;
}

/** Things to log and trace: one for each deploy unit. */
export function thingsToMonitor(level: number): number {
  return deployUnits(level);
}

/** Does payment live in its own service? Then payment-then-enroll is no single transaction. */
export function paymentIsSeparate(level: number): boolean {
  return movedOut(level).includes("payment");
}

/** Undo steps (a saga) needed when the payment worked and the enrollment fails. */
export function undoSteps(level: number): number {
  return paymentIsSeparate(level) ? 1 : 0;
}

/** Is a module in a deploy unit of its own (a service) at this level? */
export function isOut(id: ModuleId, level: number): boolean {
  return movedOut(level).includes(id);
}

/** Does the call from the course module to this module cross the network? */
export function crossesNetwork(id: ModuleId, level: number): boolean {
  return id !== "course" && isOut(id, level);
}
