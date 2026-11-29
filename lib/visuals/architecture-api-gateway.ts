/**
 * The data behind the API gateway visual (components/visuals/ArchitectureApiGatewayStage.tsx).
 *
 * The page's example: a student opens the LMS dashboard. It shows four things (profile, enrolled
 * courses, payment status, upcoming classes), each from a different service. Without a gateway
 * the mobile app makes four calls. With a gateway it makes one call to /student/dashboard, the
 * gateway checks the login token one time, calls the four services, joins the answers and sends
 * back one response. When the payment service is slow, a gateway with a timeout still returns
 * the other three parts and marks payment as "not available right now".
 *
 * The page gives NO numbers for times. These are EXAMPLE numbers: the service delays (80, 120,
 * 100, 90 ms), the slow payment delay (3000 ms) and the timeout (1000 ms). The calls run in
 * parallel, so the page waits for the slowest service, not for the sum.
 */

export type ServiceId = "profile" | "courses" | "payment" | "classes";

export const SERVICE_IDS: readonly ServiceId[] = ["profile", "courses", "payment", "classes"];

/** Example delay of each service when all is well, in ms. */
export const NORMAL_MS: Readonly<Record<ServiceId, number>> = {
  profile: 80,
  courses: 120,
  payment: 100,
  classes: 90,
};

/** Example delay of the payment service when it is slow, in ms. */
export const SLOW_PAYMENT_MS = 3000;

/** Example gateway timeout for each call, in ms. */
export const TIMEOUT_MS = 1000;

/** Client calls to build the dashboard. */
export const CALLS_WITH_GATEWAY = 1;
export const CALLS_WITHOUT_GATEWAY = SERVICE_IDS.length;

/** The step (0-based) where the payment service becomes slow. */
export const SLOW_FROM_STEP = 5;

export type ServiceStatus = "idle" | "waiting" | "answered" | "timedOut";

export function delaysFor(slow: boolean): Readonly<Record<ServiceId, number>> {
  return slow ? { ...NORMAL_MS, payment: SLOW_PAYMENT_MS } : NORMAL_MS;
}

/** The calls run in parallel: the page waits for the slowest answer, cut at the timeout if on. */
export function pageMs(slow: boolean, timeoutOn: boolean): number {
  const slowest = Math.max(...SERVICE_IDS.map((id) => delaysFor(slow)[id]));
  return timeoutOn ? Math.min(slowest, TIMEOUT_MS) : slowest;
}

/** Sections in the answer: a service counts if it answers before the timeout (when on). */
export function sectionsAnswered(slow: boolean, timeoutOn: boolean): number {
  const delays = delaysFor(slow);
  return SERVICE_IDS.filter((id) => !timeoutOn || delays[id] <= TIMEOUT_MS).length;
}

export type Scene = {
  slow: boolean;
  status: Readonly<Record<ServiceId, ServiceStatus>>;
  /** The request has left the client. */
  sent: boolean;
  tokenChecked: boolean;
  /** The gateway has called the services. */
  fannedOut: boolean;
  /** How many answers the gateway has joined so far. */
  joined: number;
  /** One response has returned to the client. */
  responded: boolean;
  /** Time until the response (or the wait so far), in ms. 0 before the response. */
  pageMs: number;
  /** Sections in the response, 0 before it. */
  sections: number;
  /** The client still waits (no timeout, slow service). */
  waiting: boolean;
};

export function sceneFor(step: number, timeoutOn: boolean): Scene {
  const s = Math.max(0, Math.min(step, 6));
  const slow = s >= SLOW_FROM_STEP;
  const delays = delaysFor(slow);
  const status = {} as Record<ServiceId, ServiceStatus>;
  for (const id of SERVICE_IDS) {
    if (s < 2) status[id] = "idle";
    else if (s === 2) status[id] = "waiting";
    else if (timeoutOn && delays[id] > TIMEOUT_MS) status[id] = "timedOut";
    else if (!timeoutOn && delays[id] > TIMEOUT_MS) status[id] = "waiting";
    else status[id] = "answered";
  }
  const joined = SERVICE_IDS.filter((id) => status[id] === "answered").length;
  const responded = s >= 4 && SERVICE_IDS.every((id) => status[id] !== "waiting");
  return {
    slow,
    status,
    sent: true,
    tokenChecked: s >= 1,
    fannedOut: s >= 2,
    joined,
    responded,
    pageMs: s >= 4 ? pageMs(slow, timeoutOn) : 0,
    sections: responded ? sectionsAnswered(slow, timeoutOn) : 0,
    waiting: s >= 4 && !responded,
  };
}
