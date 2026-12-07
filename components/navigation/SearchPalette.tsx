"use client";

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { T } from "@/components/i18n/T";
import { useBn } from "@/components/i18n/useBn";
import { SHELL_BN } from "@/lib/bn/shell";
import { lockScroll } from "@/lib/scroll-lock";
import type { SearchHit } from "@/lib/search";
import type { SearchReply, SearchRequest } from "@/lib/search.worker";
import {
  partLabel,
  search,
  searchAll,
  searchClose,
  searchLoading,
  searchNone,
  searchResults,
  searchType,
  searchUnavailable,
} from "@/lib/ui";

const FOCUSABLE = 'input, button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const noopSubscribe = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform);

type Status = "idle" | "loading" | "ready" | "error";

/**
 * The search button for the header and the Ctrl/Cmd+K dialog.
 * A Web Worker loads /search-index.json on the first open (or when the pointer or the focus reaches the
 * button), builds the index one time, and answers the queries. The main thread does none of that work
 * (QA-009), so typing and scrolling stay smooth while the index loads.
 */
export function SearchPalette() {
  const router = useRouter();
  // The server renders "Ctrl K". On Apple devices the client shows "⌘ K" after
  // hydration. useSyncExternalStore uses the server value for the first render.
  const apple = useSyncExternalStore(noopSubscribe, isApplePlatform, () => false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const workerRef = useRef<Worker | null>(null);
  const requestId = useRef(0);
  const statusRef = useRef<Status>("idle");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchLabel = useBn(search, SHELL_BN.search);
  const searchAllLabel = useBn(searchAll, SHELL_BN.searchAll);
  const resultsLabel = useBn(searchResults, SHELL_BN.searchResults);
  const listId = useId();
  const titleId = useId();

  const load = useCallback(async () => {
    if (statusRef.current === "loading" || statusRef.current === "ready") return;
    statusRef.current = "loading";
    setStatus("loading");
    try {
      const worker = new Worker(new URL("../../lib/search.worker.ts", import.meta.url));
      workerRef.current = worker;
      worker.onmessage = (event: MessageEvent<SearchReply>) => {
        const reply = event.data;
        if (reply.type === "ready") {
          statusRef.current = "ready";
          setStatus("ready");
        } else if (reply.type === "error") {
          statusRef.current = "error";
          setStatus("error");
        } else if (reply.id === requestId.current) {
          setHits(reply.hits);
        }
      };
      worker.onerror = () => {
        statusRef.current = "error";
        setStatus("error");
      };
      // fetch() does not add basePath the way next/link does. The worker needs an absolute URL.
      const url = `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/search-index.json`;
      worker.postMessage({ type: "load", url } satisfies SearchRequest);
    } catch {
      statusRef.current = "error";
      setStatus("error");
    }
  }, []);

  // Stop the worker when the palette goes away.
  useEffect(() => () => workerRef.current?.terminate(), []);

  const openPalette = useCallback(() => {
    setQuery("");
    setSelected(0);
    setOpen(true);
    void load();
  }, [load]);

  // Ctrl+K and Cmd+K open the dialog from anywhere on the page.
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openPalette]);

  // While the dialog is open: focus the input, lock the page scroll, and on
  // close give the focus back to the element that had it before. If the
  // drawer was open, that element is in the drawer, so the focus stays there.
  // If it is gone or hidden, the focus goes to the search button.
  useEffect(() => {
    if (!open) return;
    const button = buttonRef.current;
    const previous = document.activeElement;
    const unlock = lockScroll();
    inputRef.current?.focus();
    return () => {
      unlock();
      if (previous instanceof HTMLElement && previous !== document.body && previous.isConnected) {
        previous.focus();
      }
      if (!document.activeElement || document.activeElement === document.body) button?.focus();
    };
  }, [open]);

  // Ask the worker. A reply for an older query is dropped (requestId).
  useEffect(() => {
    const id = ++requestId.current;
    if (query.trim() === "" || status !== "ready" || !workerRef.current) {
      setHits([]);
      return;
    }
    workerRef.current.postMessage({ type: "search", id, query } satisfies SearchRequest);
  }, [query, status]);
  const active = Math.min(selected, Math.max(hits.length - 1, 0));
  const optionId = (i: number) => `${listId}-option-${i}`;

  // Keep the selected row in view when the arrow keys move it.
  useEffect(() => {
    if (!open || hits.length === 0) return;
    document.getElementById(`${listId}-option-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, hits, active, listId]);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  function onDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      // React listens on the document, as the mobile drawer does. Stop the
      // native event there, so the drawer does not also close.
      event.preventDefault();
      event.nativeEvent.stopImmediatePropagation();
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (hits.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setSelected((active + step + hits.length) % hits.length);
      return;
    }
    if (event.key === "Enter") {
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      const hit = hits[active];
      if (hit) go(hit.href);
      return;
    }
    if (event.key === "Tab" && dialogRef.current) {
      // Keep the focus inside the dialog.
      const nodes = dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  let message: { en: string; bn: string } | null = null;
  if (status === "error") message = { en: searchUnavailable, bn: SHELL_BN.searchUnavailable };
  else if (query.trim() === "") message = { en: searchType, bn: SHELL_BN.searchType };
  else if (status !== "ready") message = { en: searchLoading, bn: SHELL_BN.searchLoading };
  else if (hits.length === 0) message = { en: searchNone, bn: SHELL_BN.searchNone };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        // The name holds the whole visible text ("Search Ctrl K"), as WCAG 2.5.3 (Label in Name) asks.
        aria-label={`${searchLabel} ${apple ? "⌘ K" : "Ctrl K"}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-keyshortcuts="Control+K Meta+K"
        onClick={openPalette}
        onPointerEnter={() => void load()}
        onFocus={() => void load()}
        className="flex h-9 pointer-coarse:h-11 items-center gap-2 rounded-lg border border-border bg-bg-raised px-3 text-sm text-text-dim transition-colors hover:border-border-strong hover:bg-bg-raised-2 hover:text-text md:min-w-52 nav:min-w-0 wide:min-w-52"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0" fill="none">
          <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13.2 13.2L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <span aria-hidden="true" className="hidden flex-1 text-left sm:inline nav:hidden wide:inline">
          <T en={search} bn={SHELL_BN.search} />
        </span>
        {/* A real space between the label and the shortcut: the visible text is then "Search Ctrl K", which the
            accessible name contains (axe joins the text nodes without adding a space). Flex layout drops it. */}
        {" "}
        <kbd
          aria-hidden="true"
          className="hidden rounded border border-border-strong px-1.5 py-0.5 font-mono text-[12px] leading-none text-text-faint sm:inline nav:hidden wide:inline"
        >
          {apple ? "⌘ K" : "Ctrl K"}
        </kbd>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh]">
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="backdrop-in absolute inset-0 bg-black/60"
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={onDialogKeyDown}
            className="dialog-in relative flex max-h-[min(34rem,80vh)] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-border-strong bg-bg-raised shadow-2xl shadow-black/60"
          >
            <h2 id={titleId} className="sr-only">
              <T en={searchAll} bn={SHELL_BN.searchAll} />
            </h2>
            <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 focus-within:border-accent focus-within:shadow-[inset_0_-2px_0_var(--accent)]">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 shrink-0 text-text-faint" fill="none">
                <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
                <path d="M13.2 13.2L17 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label={searchAllLabel}
                aria-expanded={hits.length > 0}
                aria-controls={listId}
                aria-activedescendant={hits.length > 0 ? optionId(active) : undefined}
                aria-autocomplete="list"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                placeholder={searchAllLabel}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelected(0);
                }}
                // The global :focus-visible rule is not in a layer, so it beats
                // the outline utilities. The inline style wins over it.
                style={{ outline: "none" }}
                className="h-12 min-w-0 flex-1 bg-transparent text-base text-text placeholder:text-text-faint"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded border border-border-strong px-1.5 py-1 font-mono text-[12px] leading-none text-text-faint transition-colors hover:text-text"
              >
                <span aria-hidden="true">Esc</span>
                <span className="sr-only">
                  <T en={searchClose} bn={SHELL_BN.searchClose} />
                </span>
              </button>
            </div>

            <div
              id={listId}
              role="listbox"
              aria-label={resultsLabel}
              hidden={hits.length === 0}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
            >
              {hits.map((hit, i) => (
                <div
                  key={hit.id}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setSelected(i)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => go(hit.href)}
                  className={
                    "cursor-pointer rounded-md px-3 py-2 transition-colors duration-[150ms] " +
                    (i === active
                      ? "bg-bg-raised-2 shadow-[inset_2px_0_0_var(--accent)]"
                      : "")
                  }
                >
                  {/* A hit with no part (linux, fundamentals): its label is the group and the page.
                      An intro hit has the page title as its title: the label
                      line then shows only the part, so the title shows once. */}
                  <div className="font-mono text-[12px] tracking-normal text-text-faint">
                    {hit.part === null ? (
                      `${hit.group} · ${hit.page}`
                    ) : (
                      <>
                        <T en={partLabel(hit.part)} bn={SHELL_BN.partLabel(hit.part)} />
                        {hit.title !== hit.page && ` · ${hit.page}`}
                      </>
                    )}
                  </div>
                  <div className={"mt-0.5 text-[15px] " + (i === active ? "text-text" : "text-text-dim")}>
                    {hit.title}
                  </div>
                </div>
              ))}
            </div>

            <p
              role="status"
              hidden={message === null}
              className="px-4 py-6 text-center text-sm text-text-dim"
            >
              {message && <T en={message.en} bn={message.bn} />}
            </p>

            {/* While the index loads, a few empty rows shimmer in its place.
                The rows are decoration: they are hidden from a screen
                reader, and the message above says what is happening. */}
            {status === "loading" ? (
              <div aria-hidden="true" className="space-y-2 px-2 pb-2">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="shimmer h-11 rounded-md" />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
