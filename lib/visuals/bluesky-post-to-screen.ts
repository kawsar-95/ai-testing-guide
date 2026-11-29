/**
 * The data behind the "post to screen" Bluesky visual (components/visuals/BlueskyPostToScreenStage.tsx).
 *
 * From the page: one data server (PDS) holds 6 million repositories and costs about 150 USD a month.
 * A like is saved only in the repository of the person who liked. The crawler (Relay) forwards the
 * changes as one stream. The index server (AppView) reads the stream, so the like count on screen is
 * a calculation, not a stored fact. The DID never changes; the handle can.
 *
 * EXAMPLE NUMBERS (not on the page): the number of likers (3 at the start, 0 to 20 with the slider),
 * that each liker writes exactly 1 like record, and the handles "you.bsky.social" / "you.example.com".
 */

export const REPOS_PER_PDS = 6_000_000;
export const PDS_COST_USD = 150;
export const DEFAULT_LIKERS = 3;
export const MAX_LIKERS = 20;
/** Example: each liker writes one like record into their own repository. */
export const RECORDS_PER_LIKER = 1;
/** No repository stores the total. */
export const STORED_TOTALS = 0;
export const HANDLE_BEFORE = "you.bsky.social";
export const HANDLE_AFTER = "you.example.com";

export const LAST_STEP = 7;

/** Turn the slider value into a whole number from 0 to 20 (the start is 3). */
export function clampLikers(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_LIKERS;
  return Math.max(0, Math.min(MAX_LIKERS, Math.round(live)));
}

/** Like records that exist in liker repositories at a step (the like is written at step 4). */
export function likeRecords(step: number, likers: number): number {
  return step >= 4 ? clampLikers(likers) * RECORDS_PER_LIKER : 0;
}

/** The count the AppView has calculated from the stream (from step 5). */
export function likesCounted(step: number, likers: number): number {
  return step >= 5 ? likeRecords(step, likers) : 0;
}

/** The count the feed shows (from step 6). */
export function likesOnScreen(step: number, likers: number): number {
  return step >= 6 ? likesCounted(step, likers) : 0;
}

/** Which repositories hold a total: none. The count is derived by the AppView. */
export function reposHoldingTotal(): number {
  return STORED_TOTALS;
}

/** The handle shown next to the post at a step. The DID is the same at every step. */
export function handleAt(step: number): string {
  return step >= 7 ? HANDLE_AFTER : HANDLE_BEFORE;
}

/** True when a part of the stage is on at a step. */
export function stageOn(part: "post" | "relay" | "stream" | "appview" | "likes" | "count" | "feed" | "newHandle", step: number): boolean {
  const from = { post: 0, relay: 1, stream: 2, appview: 3, likes: 4, count: 5, feed: 6, newHandle: 7 } as const;
  return step >= from[part];
}
