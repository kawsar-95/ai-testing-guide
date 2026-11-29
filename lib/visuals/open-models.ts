/**
 * The data behind the Open Models visual (components/visuals/OpenModelsStage.tsx).
 *
 * The page says: a local Ollama API is at http://localhost:11434/api (and /v1 for the OpenAI-like
 * API), local requests need no API key, and after you sign in to Ollama the local server can also
 * send requests to cloud models. Then the data leaves the machine.
 *
 * EXAMPLE NUMBERS (not from the page's rules): EVAL_CASES = 20 comes from the page's "run 20 of
 * your real eval cases" step; we use it as the sample count of requests that leave the machine
 * when the model is a cloud model. The "3 fake names" is the page's own curl example.
 */

export const LOCAL_URL = "localhost:11434";
export const LOCAL_API = "http://localhost:11434/api";
export const LOCAL_OPENAI_API = "http://localhost:11434/v1";
export const PORT = 11434;

/** Example number of requests (eval cases) that a test run sends. */
export const EVAL_CASES = 20;
/** Fake customer names the page's example asks for. */
export const FAKE_NAMES = 3;

/** The step (0-based) at which the user signs in to Ollama. */
export const SIGN_IN_STEP = 5;
/** The step at which the run happens through the cloud and the data crosses the border. */
export const LEAVE_STEP = 6;

/** True when the requests are served by a cloud model at this step. `cloud` is the switch. */
export function usesCloud(step: number, cloud: boolean): boolean {
  return cloud && step >= SIGN_IN_STEP;
}

/** Requests that leave the machine in one test run: 0 with weights on disk, else all of them. */
export function leaving(cloud: boolean): number {
  return cloud ? EVAL_CASES : 0;
}

/** Requests that have left the machine at a step. */
export function leavingSoFar(step: number, cloud: boolean): number {
  return cloud && step >= LEAVE_STEP ? EVAL_CASES : 0;
}

/** Cloud links in use at a step (the link from Ollama to a cloud model). */
export function cloudLinks(step: number, cloud: boolean): number {
  return usesCloud(step, cloud) ? 1 : 0;
}

/** Does the weights cube do the work at this step? */
export function weightsInUse(step: number, cloud: boolean): boolean {
  return step >= 1 && !(cloud && step >= LEAVE_STEP);
}
