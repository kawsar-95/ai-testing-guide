import type { ChipIcon } from "@/lib/visuals/chips";

/** Small line icons for the animated-lesson card. They use currentColor. */
const BASE = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const PATHS = {
  play: <path d="M5 3l8 5-8 5z" />,
  pause: <path d="M5 3v10M11 3v10" />,
  replay: <path d="M3 8a5 5 0 1 0 1.8-3.8M3 2.5V5h2.5" />,
  back: <path d="M13 8H3M7 4L3 8l4 4" />,
  next: <path d="M3 8h10M9 4l4 4-4 4" />,
  expand: <path d="M6 2H2v4M10 2h4v4M6 14H2v-4M10 14h4v-4" />,
  collapse: <path d="M2 6h4V2M14 6h-4V2M2 10h4v4M14 10h-4v4" />,
  clock: <path d="M8 3.5V8l3 1.8M8 14.5a6.5 6.5 0 1 1 0-13 6.5 6.5 0 0 1 0 13z" />,
  hops: <path d="M3 4a1.5 1.5 0 1 0 0 .01M13 12a1.5 1.5 0 1 0 0 .01M4.5 4.5h4a2 2 0 0 1 2 2v1a2 2 0 0 0 2 2" />,
  ttl: <path d="M5 1.5h6M8 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM8 6.5V9l1.5 1" />,
  globe: <path d="M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM1.5 8h13M8 1.5c2 2 2.6 4.3 2.6 6.5S10 12.5 8 14.500C6 12.5 5.4 10.2 5.4 8S6 3.5 8 1.500z" />,
  server: <path d="M2.5 3h11v4h-11zM2.5 9h11v4h-11zM5 5h.01M5 11h.01" />,
  download: <path d="M8 2v8M4.500 7L8 10.5 11.5 7M3 13.5h10" />,
  level: <path d="M3 13V10M7 13V7M11 13V4" />,
  steps: <path d="M6 4h8M6 8h8M6 12h8M2 4h.01M2 8h.01M2 12h.01" />,
  plus: <path d="M8 3.5v9M3.5 8h9" />,
  change: <path d="M3 8c1-3 4-4 6-3M13 8c-1 3-4 4-6 3" />,
  user: <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.5 14c.5-3 2.7-4.500 5.500-4.500s5 1.500 5.500 4.500" />,
  db: <path d="M3 4c0-1.100 2.200-2 5-2s5 .9 5 2-2.200 2-5 2-5-.9-5-2zM3 4v8c0 1.100 2.200 2 5 2s5-.9 5-2V4M3 8c0 1.100 2.200 2 5 2s5-.9 5-2" />,
  tick: <path d="M3.5 8.500L6.5 11.5 12.5 4.500" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name }: { name: IconName }) {
  return <svg {...BASE}>{PATHS[name]}</svg>;
}

export function ChipGlyph({ icon }: { icon?: ChipIcon }) {
  return icon ? <Icon name={icon} /> : null;
}
