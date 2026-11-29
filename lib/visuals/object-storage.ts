/**
 * The data behind the object-storage visual (components/visuals/ObjectStorageStage.tsx).
 *
 * The page says: with many app servers, a file on Server 1 is not on Server 2. With object
 * storage, App Server 1 puts the file in a bucket and saves the key in the database, and
 * App Server 2 reads the key and loads the same file. A presigned URL works until its expiry time.
 * Example numbers (not on the page): 2 servers are the page's Server 1 and Server 2; the 6 page
 * loads that alternate between the servers, and the 300 s expiry, are examples.
 */

export type Mode = "local" | "bucket";

/** App servers behind the load balancer: Server 1 and Server 2, as on the page. */
export const SERVERS = 2;
/** Example: how many times the profile page is loaded, with the requests spread over the servers in turn. */
export const REQUESTS = 6;
/** Example: the life of a presigned URL, in seconds. The page gives no number. */
export const PRESIGN_SECONDS = 300;
/** The key of the uploaded image (example name). */
export const KEY = "profiles/42.jpg";

export function parseMode(live: unknown): Mode {
  return live === "bucket" ? "bucket" : "local";
}

/** Servers that can reach the file once it is saved (step 1 on). A local disk: only Server 1. A bucket: all. */
export function serversWithFile(step: number, mode: Mode, servers: number = SERVERS): number {
  if (step < 1) return 0;
  return mode === "bucket" ? servers : 1;
}

/** The share of page loads that show the image, in percent: 1/N with a local disk, all with a bucket. */
export function showPercent(mode: Mode, servers: number = SERVERS): number {
  return mode === "bucket" ? 100 : Math.round(100 / servers);
}

export type Load = { server: number; ok: boolean };

/** The page loads, spread over the servers in turn. The first load goes to Server 2, as on the page. */
export function loads(mode: Mode, servers: number = SERVERS, count: number = REQUESTS): readonly Load[] {
  return Array.from({ length: count }, (_, i) => {
    const server = ((i + 1) % servers) + 1;
    return { server, ok: mode === "bucket" || server === 1 };
  });
}

export function okLoads(mode: Mode, servers: number = SERVERS, count: number = REQUESTS): number {
  return loads(mode, servers, count).filter((l) => l.ok).length;
}

/** Seconds left of the presigned link. It is made at step 6 and expires at step 7. */
export function linkLeft(step: number): number {
  return step >= 7 ? 0 : PRESIGN_SECONDS;
}

export function linkWorks(step: number): boolean {
  return step >= 6 && step < 7;
}
