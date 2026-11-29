import type { Chip } from "./chips.ts";
import { callersAt, CALLERS, endpointsAt, ENDPOINTS, pagesAt, PAGES, scenariosAt, shownDepth } from "./blast-radius.ts";

/** The live numbers of each step. `live` is the trace depth (0 to 3) of the slider; it starts at 3. */
export function blastRadiusChips(step: number, live: unknown): readonly Chip[] {
  const depth = shownDepth(step, live);
  const chips: Chip[] = [
    { label: { en: "Callers", bn: "কলার" }, value: `${callersAt(depth)} / ${CALLERS}`, icon: "hops" },
    { label: { en: "Endpoints", bn: "এন্ডপয়েন্ট" }, value: `${endpointsAt(depth)} / ${ENDPOINTS}`, icon: "server" },
    { label: { en: "Pages", bn: "পেজ" }, value: `${pagesAt(depth)} / ${PAGES}`, icon: "globe" },
  ];
  if (step >= 6) chips.push({ label: { en: "Scenarios", bn: "সিনারিও" }, value: `${scenariosAt(step, depth)}`, icon: "download" });
  return chips;
}
