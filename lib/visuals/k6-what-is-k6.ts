/**
 * The data behind the "What Is k6?" visual (components/visuals/K6WhatIsK6Stage.tsx).
 *
 * The page teaches: a k6 test is one short JavaScript file; k6 runs it in an embedded JavaScript
 * engine (it is not Node.js and not a browser); `k6/http` comes with k6, Node.js modules such as
 * `fs` and `os` do not work, and npm packages need a bundler first. Out of the box k6 speaks
 * 4 protocols, a failed threshold fails the test, and the built-in InfluxDB output is for v1 only.
 * There are no invented numbers: the page's own script sends 1 request, and the lists below are
 * counted from the page.
 */

export type ImportChoice = "http" | "fs" | "npm";

export const IMPORT_CHOICES: readonly ImportChoice[] = ["http", "fs", "npm"];

export const IMPORTS: Readonly<Record<ImportChoice, { name: string; works: boolean; needsBundler: boolean }>> = {
  http: { name: "k6/http", works: true, needsBundler: false },
  fs: { name: "fs", works: false, needsBundler: false },
  npm: { name: "npm + bundler", works: true, needsBundler: true },
};

/** Protocols that work out of the box (page: "Many protocols"). */
export const PROTOCOLS: readonly string[] = ["HTTP/1.1", "HTTP/2", "WebSockets", "gRPC"];

/** The 4 types of k6 extension (page: "What k6 can test and how you extend it"). */
export const EXTENSION_TYPES: readonly string[] = ["JavaScript", "output", "secret source", "subcommand"];

/** The page's example script sends one request with http.get. */
export const REQUESTS_IN_SCRIPT = 1;

/** The first step (0-based) at which the script runs its import and its request. */
export const FIRST_RUN_STEP = 2;

/** The script files in a test. */
export const SCRIPT_FILES = 1;

export function asChoice(live: unknown): ImportChoice {
  return live === "fs" || live === "npm" || live === "http" ? live : "http";
}

/** Does this import work inside k6? */
export function importWorks(choice: ImportChoice): boolean {
  return IMPORTS[choice].works;
}

/** Requests that reach the server at a step (0 before the script runs, or if the import fails). */
export function requestsSent(step: number, choice: ImportChoice): number {
  return step >= FIRST_RUN_STEP && importWorks(choice) ? REQUESTS_IN_SCRIPT : 0;
}

/** Has the lookup of this thing happened yet at this step? */
export const engineLoaded = (step: number): boolean => step >= 1;
export const protocolsShown = (step: number): boolean => step >= 4;
export const thresholdShown = (step: number): boolean => step >= 5;
export const outputShown = (step: number): boolean => step >= 6;

/** Does the run reach the server and the output? Only if the import works. */
export function runReaches(step: number, choice: ImportChoice): boolean {
  return requestsSent(step, choice) > 0;
}
