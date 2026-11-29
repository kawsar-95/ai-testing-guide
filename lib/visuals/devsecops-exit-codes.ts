/**
 * Rules of the "Which scan fails the build?" visual (page: devsecops-automation).
 *
 * From the page: Semgrep and Trivy return 0 even when they find issues, until you add
 * `--error` / `--exit-code 1`. Gitleaks returns 1 when it finds leaks. The ZAP baseline
 * returns 1 for a FAIL and 2 for warnings only. A failed step fails the job unless the
 * step has `continue-on-error: true`. `actions/checkout` fetches one commit by default;
 * `fetch-depth: 0` fetches the whole history.
 *
 * EXAMPLE NUMBERS (not on the page): the repository has 40 commits; every scanner finds
 * one issue; ZAP finds warnings only, so it exits 2.
 */

export const TOOLS = ["semgrep", "trivy", "gitleaks", "zap"] as const;
export type ToolId = (typeof TOOLS)[number];

/** Example: the history has 40 commits. */
export const TOTAL_COMMITS = 40;

/** Scanners shown at a step: one more each step from step 1 to step 4. */
export function visibleTools(step: number): readonly ToolId[] {
  return TOOLS.slice(0, Math.max(0, Math.min(step, TOOLS.length)));
}

/** From step 6 the checkout is shallow (one commit, the default). Before it: `fetch-depth: 0`. */
export function isShallow(step: number): boolean {
  return step >= 6;
}

/** Step 5 puts `continue-on-error: true` on the scanner steps. */
export function continueOnError(step: number): boolean {
  return step === 5;
}

/** Commits Gitleaks reads; 0 before it runs (step 3). */
export function commitsScanned(step: number): number {
  if (step < 3) return 0;
  return isShallow(step) ? 1 : TOTAL_COMMITS;
}

/** Exit code of one scanner that found something. `strict` adds `--error` and `--exit-code 1`. */
export function exitCode(tool: ToolId, strict: boolean, shallow: boolean): number {
  switch (tool) {
    case "semgrep":
      return strict ? 1 : 0;
    case "trivy":
      return strict ? 1 : 0;
    case "gitleaks":
      return shallow ? 0 : 1; // a shallow clone misses the deleted secret
    case "zap":
      return 2; // warnings only (example)
  }
}

/** The flag that set the exit code, when there is one. */
export function flagFor(tool: ToolId, strict: boolean): string | null {
  if (!strict) return null;
  if (tool === "semgrep") return "--error";
  if (tool === "trivy") return "--exit-code 1";
  return null;
}

export function toolExit(step: number, tool: ToolId, strict: boolean): number {
  return exitCode(tool, strict, isShallow(step));
}

/** Scanners that are visible and exit non-zero. */
export function failingTools(step: number, strict: boolean): readonly ToolId[] {
  return visibleTools(step).filter((t) => toolExit(step, t, strict) !== 0);
}

export type Gate = "waiting" | "pass" | "fail";

/** The job fails when a step exits non-zero and has no `continue-on-error`. */
export function gate(step: number, strict: boolean): Gate {
  if (step < 1) return "waiting";
  if (continueOnError(step)) return "pass";
  return failingTools(step, strict).length > 0 ? "fail" : "pass";
}

/** Findings that are still there while the job is green (every visible scanner found one). */
export function hiddenFindings(step: number, strict: boolean): number {
  return gate(step, strict) === "pass" ? visibleTools(step).length : 0;
}
