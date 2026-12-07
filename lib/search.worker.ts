// The search worker. It fetches /search-index.json, builds the MiniSearch index and answers the queries
// of the palette, so that none of this work runs on the main thread (QA-009: the page froze for 2.7 s on a
// desktop and about 8 s on a phone at the first search). Do not import node:fs or lib/outline.ts here.

import type MiniSearch from "minisearch";
import { createIndex, runSearch } from "./search.ts";
import type { SearchDoc, SearchHit } from "./search.ts";

export type SearchRequest = { type: "load"; url: string } | { type: "search"; id: number; query: string };
export type SearchReply =
  | { type: "ready" }
  | { type: "error"; message: string }
  | { type: "hits"; id: number; hits: SearchHit[] };

const scope = self as unknown as {
  postMessage(message: SearchReply): void;
  addEventListener(type: "message", handler: (event: MessageEvent<SearchRequest>) => void): void;
};

let index: MiniSearch<SearchDoc> | null = null;
let loading = false;

scope.addEventListener("message", async (event) => {
  const request = event.data;
  if (request.type === "load") {
    if (loading || index) return;
    loading = true;
    try {
      const response = await fetch(request.url);
      if (!response.ok) throw new Error(`Search index: HTTP ${response.status}`);
      index = createIndex((await response.json()) as SearchDoc[]);
      scope.postMessage({ type: "ready" });
    } catch (error) {
      loading = false;
      scope.postMessage({ type: "error", message: error instanceof Error ? error.message : String(error) });
    }
    return;
  }
  if (request.type === "search" && index) {
    scope.postMessage({ type: "hits", id: request.id, hits: runSearch(index, request.query) });
  }
});
