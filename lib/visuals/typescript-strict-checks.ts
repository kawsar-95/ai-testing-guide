/**
 * The data behind the TypeScript strict-checks visual (components/visuals/TypescriptStrictChecksStage.tsx).
 *
 * It follows the page's "Try it" file users.ts. Two separate tools read the same file: `tsc`
 * (the checker) and `node` (which strips the types and runs the code, with no type check).
 * The page states: a bad Role is reported by tsc but node still runs; deleting the
 * `if (user.email === undefined)` line makes tsc report "possibly 'undefined'" and makes node
 * crash with a TypeError; without strictNullChecks, null/undefined fit any type; `any` is not
 * type-checked. The counts (1 error, 1 crash, 1 problem) are example numbers for these edits,
 * and the last step (`user: any` with the check still missing) is an example, not on the page.
 */

export type Variant = "clean" | "badRole" | "noCheck" | "narrowed" | "any";

/** The code state at each step (0-7) of the visual. */
const VARIANT_BY_STEP: readonly Variant[] = ["clean", "clean", "clean", "clean", "badRole", "noCheck", "narrowed", "any"];

export const LAST_STEP = VARIANT_BY_STEP.length - 1;

export function variantFor(step: number): Variant {
  return VARIANT_BY_STEP[Math.max(0, Math.min(step, LAST_STEP))] ?? "clean";
}

/** tsc and node only run from step 3 on; before that the file is still being described. */
export function hasRun(step: number): boolean {
  return step >= 3;
}

/** Errors that tsc reports. A bad Role is an error either way; the null use needs strictNullChecks; `any` is not checked. */
export function errorsFor(variant: Variant, strict: boolean): number {
  if (variant === "badRole") return 1;
  if (variant === "noCheck") return strict ? 1 : 0;
  return 0;
}

/** Real problems in the code (example numbers): a wrong role, a missing null check, a missing check behind `any`. */
export function problemsFor(variant: Variant): number {
  return variant === "badRole" || variant === "noCheck" || variant === "any" ? 1 : 0;
}

/** Crashes of `node users.ts`. Node does no type check, so the strict flag does not matter. */
export function crashesFor(variant: Variant): number {
  return variant === "noCheck" || variant === "any" ? 1 : 0;
}

export type RunResult = "ok" | "wrong" | "crash";

/** What node does: runs fine, runs and prints the wrong role (Asha (manager)), or throws a TypeError. */
export function runResult(variant: Variant): RunResult {
  if (variant === "badRole") return "wrong";
  return crashesFor(variant) > 0 ? "crash" : "ok";
}

export type Verdict = "none" | "clean" | "caught" | "late" | "unchecked";

/** What the stage says about the problem: caught by tsc before run, found only by the crash, or hidden by any. */
export function verdictFor(step: number, strict: boolean): Verdict {
  if (!hasRun(step)) return "none";
  const variant = variantFor(step);
  if (problemsFor(variant) === 0) return "clean";
  if (variant === "any") return "unchecked";
  return errorsFor(variant, strict) > 0 ? "caught" : "late";
}

export type Scene = {
  variant: Variant;
  ran: boolean;
  errors: number;
  problems: number;
  crashes: number;
  result: RunResult;
  verdict: Verdict;
};

export function sceneFor(step: number, strict: boolean): Scene {
  const variant = variantFor(step);
  const ran = hasRun(step);
  return {
    variant,
    ran,
    errors: ran ? errorsFor(variant, strict) : 0,
    problems: ran ? problemsFor(variant) : 0,
    crashes: ran ? crashesFor(variant) : 0,
    result: runResult(variant),
    verdict: verdictFor(step, strict),
  };
}

/** The code excerpt shown at a step: its lines and the index of the line that matters (-1 for none). */
export function codeFor(step: number): { lines: readonly string[]; hot: number } {
  switch (step) {
    case 0:
      return { lines: ["type Role = ...;", "interface User {", "  name: string;", "  role: Role;", "}"], hot: 0 };
    case 1:
      return { lines: ["type Role =", "  'tester' | 'developer';", "interface User {", "  role: Role;", "}"], hot: 1 };
    case 2:
      return { lines: ["interface User {", "  name: string;", "  role: Role;", "  email?: string;", "}"], hot: 3 };
    case 3:
      return { lines: ["function emailDomain(user) {", "  if (user.email === undefined)", "    return 'none';", "  return user.email.split(..)", "}"], hot: 1 };
    case 4:
      return { lines: ["const users: User[] = [", "  { name: 'Asha',", "    role: 'manager' },", "  { name: 'Rafi', ... },", "];"], hot: 2 };
    case 5:
      return { lines: ["function emailDomain(user) {", "  // check deleted", "", "  return user.email.split(..)", "}"], hot: 3 };
    case 6:
      return { lines: ["function emailDomain(user) {", "  if (user.email === undefined)", "    return 'none';", "  return user.email.split(..)", "}"], hot: 1 };
    default:
      return { lines: ["function emailDomain(", "  user: any) {", "  // check deleted", "  return user.email.split(..)", "}"], hot: 1 };
  }
}
