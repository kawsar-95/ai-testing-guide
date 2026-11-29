/**
 * Rules of the "Server HTML to a live button" visual. Pure data, no JSX.
 * The page (Frontend with React and Next.js) gives no file sizes, so the two sizes below
 * are EXAMPLE numbers, not measured ones.
 */

/** Example number: size of the Client Component file (counter.tsx). */
export const CLIENT_FILE_KB = 40;
/** Example number: size of what counter.tsx imports (it goes into the client bundle too). */
export const IMPORTS_KB = 15;
/** The page has one button (Add to cart). */
export const BUTTONS = 1;
/** Secrets used only in a Server Component never reach the client bundle. */
export const SECRETS_EXPOSED = 0;

/** The step where the JS bundle loads, and where hydration finishes, and where a click is tried. */
export const STEP_BUNDLE = 3;
export const STEP_HYDRATE = 4;
export const STEP_CLICK = 5;
export const STEP_SECRET = 6;

/** The client bundle: a Server Component adds 0, a "use client" file adds itself plus its imports. */
export function bundleKb(client: boolean): number {
  return client ? CLIENT_FILE_KB + IMPORTS_KB : 0;
}

/** What the browser holds at this step: nothing before the bundle loads. */
export function bundleKbAt(step: number, client: boolean): number {
  return step >= STEP_BUNDLE ? bundleKb(client) : 0;
}

/** Hydration attaches the handlers, and only a Client Component has any. */
export function hydratedAt(step: number, client: boolean): boolean {
  return client && step >= STEP_HYDRATE;
}

/** Interactive buttons so far (out of BUTTONS). */
export function interactiveAt(step: number, client: boolean): number {
  return hydratedAt(step, client) ? BUTTONS : 0;
}

/** The "In cart" count after one click: it changes only if the button was hydrated. */
export function cartCountAt(step: number, client: boolean): number {
  return hydratedAt(step, client) && step >= STEP_CLICK ? 1 : 0;
}
