/**
 * The data behind the "k6, InfluxDB and Grafana" visual
 * (components/visuals/K6InfluxdbAndGrafanaStage.tsx).
 *
 * From the page: k6 writes with `--out influxdb=http://localhost:8086/k6`; InfluxDB 1.x listens on
 * port 8086; Grafana listens on port 3000; both containers join the Docker network k6net; inside
 * the Grafana container `localhost` is Grafana itself, so the data source URL must be the
 * container name (http://influxdb:8086); the dashboard time picker is "Last 5 minutes" with auto
 * refresh "5s"; community dashboard 2587 is "k6 Load Testing Results".
 *
 * EXAMPLE NUMBERS (not on the page): the run length (25 s: the script has 2 VUs, 50 iterations and
 * a 1 s sleep), the count of 9 metrics written each second (the page lists 9 measurements), the
 * point counts that follow from them, and the shapes of the sample series.
 */

/** The choice of the Grafana data source URL: "localhost" (fails) or "name" (the container name). */
export type UrlChoice = "localhost" | "name";

/** The stage starts with the URL that works. */
export const DEFAULT_URL: UrlChoice = "name";

export const WRITE_PORT = 8086;
export const UI_PORT = 3000;
export const NETWORK = "k6net";
export const CONTAINER = "influxdb";
export const DATABASE = "k6";
/** Grafana auto refresh from the page, in seconds. */
export const REFRESH_S = 5;
export const DASHBOARD_ID = 2587;

/** Example: the page lists 9 measurements (one for each k6 metric). */
export const METRICS = 9;
/** Example: 50 iterations on 2 VUs with a 1 s sleep is about 25 s. */
export const RUN_SECONDS = 25;

export function toChoice(live: unknown): UrlChoice {
  return live === "localhost" ? "localhost" : "name";
}

export function urlText(choice: UrlChoice): string {
  return choice === "name" ? `${CONTAINER}:${WRITE_PORT}` : `localhost:${WRITE_PORT}`;
}

/** Inside the Grafana container only the container name reaches InfluxDB. */
export function grafanaReachesInflux(choice: UrlChoice): boolean {
  return choice === "name";
}

/** Example seconds of the run that have been written at a step (0 to 7). */
export function secondsWritten(step: number): number {
  const bySteps = [0, 0, 10, RUN_SECONDS, RUN_SECONDS, RUN_SECONDS, RUN_SECONDS, RUN_SECONDS];
  return bySteps[Math.max(0, Math.min(step, 7))] ?? RUN_SECONDS;
}

/** Example: points written = metrics x seconds. */
export function pointsWritten(step: number): number {
  return METRICS * secondsWritten(step);
}

/** Ports that are open at a step: InfluxDB from step 1, Grafana from step 3. */
export function portsOpen(step: number): readonly number[] {
  if (step >= 3) return [WRITE_PORT, UI_PORT];
  if (step >= 1) return [WRITE_PORT];
  return [];
}

export type SourceStatus = "none" | "ok" | "error";

/** The result of "Save & test" for the data source (from step 4 on). */
export function dataSourceStatus(step: number, choice: UrlChoice): SourceStatus {
  if (step < 4) return "none";
  return grafanaReachesInflux(choice) ? "ok" : "error";
}

/** How many sample points of each line are drawn (0 = no graph). */
export function graphPoints(step: number, choice: UrlChoice): number {
  if (step < 5 || !grafanaReachesInflux(choice)) return 0;
  return step === 5 ? 8 : SERIES_LENGTH;
}

/** Seconds between two refreshes of the graph, or null when there is no graph. */
export function refreshSeconds(step: number, choice: UrlChoice): number | null {
  return graphPoints(step, choice) > 0 ? REFRESH_S : null;
}

export const SERIES_LENGTH = 12;

/** Example series, 0 to 100, for the sample graphs. */
export const SERIES: Readonly<Record<"http_reqs" | "iteration_duration" | "http_req_duration", readonly number[]>> = {
  http_reqs: [20, 34, 41, 38, 52, 60, 57, 66, 63, 72, 70, 78],
  iteration_duration: [70, 64, 66, 58, 60, 52, 55, 47, 50, 44, 46, 40],
  http_req_duration: [30, 45, 38, 55, 42, 61, 48, 52, 66, 50, 58, 54],
};
