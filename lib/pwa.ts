/**
 * The installable app: the web manifest and the service worker. Every URL
 * starts with the basePath ("" locally, "/<repo-name>" on GitHub Pages).
 */
import type { MetadataRoute } from "next";
import { CONTENTS_ROUTES } from "./contents.ts";
import { DASHBOARD_ROUTES } from "./dashboard.ts";
import { INTERVIEW_ROUTES } from "./interview.ts";

const ICONS = [
  { file: "icon-192.png", sizes: "192x192", purpose: "any" },
  { file: "icon-512.png", sizes: "512x512", purpose: "any" },
  { file: "icon-maskable-512.png", sizes: "512x512", purpose: "maskable" },
] as const;

/** The colors of the dark theme (globals.css): the splash screen and the title bar. */
const BACKGROUND = "#0e1115";

export function webManifest(
  basePath: string,
  site: { name: string; shortName: string; description: string },
): MetadataRoute.Manifest {
  return {
    id: `${basePath}/`,
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    start_url: `${basePath}/`,
    scope: `${basePath}/`,
    display: "standalone",
    background_color: BACKGROUND,
    theme_color: BACKGROUND,
    icons: ICONS.map((icon) => ({
      src: `${basePath}/icons/${icon.file}`,
      sizes: icon.sizes,
      type: "image/png",
      purpose: icon.purpose,
    })),
  };
}

/**
 * The offline page (app/(site)/offline/page.tsx). The service worker shows it when a page is not in the
 * cache and the network fails. It does not say that the page does not exist, because the page may exist (QA-001).
 * A real 404 answer of the server is not replaced: it is not a network failure.
 */
export const offlinePage = (basePath: string) => `${basePath}/offline/`;

/**
 * The URLs that the service worker caches at install: the app shell only (the home page, the
 * contents, dashboard and interview pages, the offline page, the manifest, and the icons).
 * Every other page, and the search index, is cached the first time the reader opens it. The
 * 341 pages are about 109 MB, so caching all of them at install cost a first visit that much.
 */
export function precacheUrls(basePath: string): string[] {
  return [
    `${basePath}/`,
    ...CONTENTS_ROUTES.map((route) => `${basePath}${route}`),
    ...DASHBOARD_ROUTES.map((route) => `${basePath}${route}`),
    ...INTERVIEW_ROUTES.map((route) => `${basePath}${route}`),
    offlinePage(basePath),
    `${basePath}/manifest.webmanifest`,
    ...ICONS.map((icon) => `${basePath}/icons/${icon.file}`),
  ];
}

/**
 * Matches the files that a page's HTML uses: the hashed build files (JS, CSS,
 * fonts) and the images in /images/. The service worker caches them with the
 * pages. The match starts after a quote, a parenthesis, a space, or a comma, so
 * a link to another site does not match. It stops at a quote, a space, a
 * parenthesis, or the backslash of an escaped string in a script.
 */
export function assetPattern(basePath: string): string {
  return `(?<=["'(\\s,])${basePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/(?:_next/static|images)/[^"'\\s()\\\\]+`;
}

/**
 * The source of /sw.js. The site is offline first.
 * - Install: cache the app shell of precacheUrls and the files that it uses.
 * - Activate: also cache the pages that are open in a tab now, and the files that they use. The first page
 *   of a new reader is open before the worker exists, so no fetch event has stored it (QA-001b).
 * - A page that the reader opens is cached then, so it opens offline later.
 * - /_next/static/: cache first. The file names have a content hash.
 * - Other requests: the cache answers first, and the worker updates the cache from the
 *   network in the background (stale-while-revalidate). The query string is not part of
 *   the cache key, because the files are static. A request that is not in the cache goes
 *   to the network. Offline, a page that is not in the cache gets the offline page. A 404
 *   answer of the server is passed on as it is.
 * - Activate: delete the caches of older versions. A new build has a new /sw.js,
 *   so its install caches the shell again and the pages are cached as they are visited.
 */
export function serviceWorkerSource(basePath: string, version: string): string {
  const constants = {
    CACHE: `site-${version}`,
    BASE: basePath,
    PRECACHE: precacheUrls(basePath),
    OFFLINE: offlinePage(basePath),
    ASSET: assetPattern(basePath),
  };
  return `${Object.entries(constants)
    .map(([name, value]) => `const ${name} = ${JSON.stringify(value)};`)
    .join("\n")}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const assets = new Set();
    await Promise.allSettled(PRECACHE.map(async (url) => {
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) return;
      if ((response.headers.get("content-type") || "").includes("text/html")) {
        for (const match of (await response.clone().text()).matchAll(new RegExp(ASSET, "g"))) assets.add(match[0]);
      }
      await cache.put(url, response);
    }));
    await Promise.allSettled([...assets].map((url) => cache.add(url)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("site-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
    await saveOpenPages();
  })());
});

// The pages that are open in a tab when the worker activates. The first page of a new reader is one of
// them: the browser loaded it before the worker existed, so the fetch handler never saw it.
async function saveOpenPages() {
  const cache = await caches.open(CACHE);
  const assets = new Set();
  const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  await Promise.allSettled(tabs.map(async (tab) => {
    const url = new URL(tab.url);
    if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE + "/")) return;
    const key = url.origin + url.pathname;
    if (await cache.match(key)) return;
    const response = await fetch(key);
    if (!response.ok || !(response.headers.get("content-type") || "").includes("text/html")) return;
    for (const match of (await response.clone().text()).matchAll(new RegExp(ASSET, "g"))) assets.add(match[0]);
    await cache.put(key, response);
  }));
  await Promise.allSettled([...assets].map((url) => cache.add(url)));
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(BASE + "/")) return;
  if (url.pathname.startsWith(BASE + "/_next/static/")) event.respondWith(cacheFirst(request));
  else event.respondWith(staleWhileRevalidate(event, url));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await (await caches.open(CACHE)).put(request, response.clone());
  return response;
}

async function staleWhileRevalidate(event, url) {
  const request = event.request;
  const key = url.origin + url.pathname;
  const network = fetch(request).then(async (response) => {
    if (response.ok) await (await caches.open(CACHE)).put(key, response.clone());
    return response;
  });
  const cached = await caches.match(key, { ignoreSearch: true, ignoreVary: true });
  if (cached) {
    event.waitUntil(network.catch(() => {}));
    return cached;
  }
  try {
    return await network;
  } catch (error) {
    const offline = request.mode === "navigate" && (await caches.match(OFFLINE));
    if (offline) return offline;
    throw error;
  }
}
`;
}
