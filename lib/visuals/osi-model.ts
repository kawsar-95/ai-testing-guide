/**
 * The data behind the OSI model visual (components/visuals/OsiModelStage.tsx).
 *
 * The page teaches: seven layers numbered 7 (top) to 1 (bottom), what each layer does, the same
 * layer on two computers is a pair of peers, the Internet model has four layers, and a tester
 * walks the layers to find the first one that fails. The mapping between the two models is the
 * tutorial's own simplification (page table). The failing layer in the last step (Transport) is an
 * EXAMPLE, taken from the page's sample bug report "fails at Transport". The page states no sizes
 * or times, so the visual shows none.
 */

export type Model = "osi" | "internet";
export type GroupId = "application" | "transport" | "internet" | "link";
export type Text = { en: string; bn: string };

export type Layer = { no: number; name: Text; job: Text; group: GroupId };

/** The seven layers, from 7 at the top to 1 at the bottom (page "How it works"). */
export const LAYERS: readonly Layer[] = [
  { no: 7, name: { en: "Application", bn: "অ্যাপ্লিকেশন" }, job: { en: "what the program asks for", bn: "প্রোগ্রাম কী চায়" }, group: "application" },
  { no: 6, name: { en: "Presentation", bn: "প্রেজেন্টেশন" }, job: { en: "how data is written down", bn: "ডেটা কীভাবে লেখা হয়" }, group: "application" },
  { no: 5, name: { en: "Session", bn: "সেশন" }, job: { en: "how the dialogue is managed", bn: "কথোপকথন কীভাবে চলে" }, group: "application" },
  { no: 4, name: { en: "Transport", bn: "ট্রান্সপোর্ট" }, job: { en: "delivery between two programs", bn: "দুই প্রোগ্রামের ডেলিভারি" }, group: "transport" },
  { no: 3, name: { en: "Network", bn: "নেটওয়ার্ক" }, job: { en: "finding the path between networks", bn: "নেটওয়ার্কের মধ্যে পথ খোঁজা" }, group: "internet" },
  { no: 2, name: { en: "Data Link", bn: "ডেটা লিংক" }, job: { en: "one hop between linked systems", bn: "যুক্ত সিস্টেমের মধ্যে এক হপ" }, group: "link" },
  { no: 1, name: { en: "Physical", bn: "ফিজিক্যাল" }, job: { en: "the signal on cable or air", bn: "ক্যাবল বা বাতাসে সিগন্যাল" }, group: "link" },
];

/** The four Internet-model layers, top to bottom (page table; the rows are the tutorial's own). */
export const GROUPS: readonly { id: GroupId; name: Text }[] = [
  { id: "application", name: { en: "Application", bn: "অ্যাপ্লিকেশন" } },
  { id: "transport", name: { en: "Transport", bn: "ট্রান্সপোর্ট" } },
  { id: "internet", name: { en: "Internet", bn: "ইন্টারনেট" } },
  { id: "link", name: { en: "Link", bn: "লিংক" } },
];

/** The layer that fails in the last step. EXAMPLE (the page's sample bug report: "fails at Transport"). */
export const FAIL_LAYER = 4;

export const OSI_LAYER_COUNT = 7;
export const INTERNET_LAYER_COUNT = 4;

/** One bar of a stack: `slot` is its top position (0 = top), `span` how many slots it covers. */
export type Bar = { id: string; layers: readonly number[]; slot: number; span: number; name: Text; group: GroupId };

export function barsFor(model: Model): readonly Bar[] {
  if (model === "osi") {
    return LAYERS.map((l, i) => ({ id: `l${l.no}`, layers: [l.no], slot: i, span: 1, name: l.name, group: l.group }));
  }
  return GROUPS.map((g) => {
    const mine = LAYERS.filter((l) => l.group === g.id);
    const slot = LAYERS.findIndex((l) => l.group === g.id);
    return { id: g.id, layers: mine.map((l) => l.no), slot, span: mine.length, name: g.name, group: g.id };
  });
}

export function layerCount(model: Model): number {
  return barsFor(model).length;
}

/** A bar's label: the OSI numbers it covers, then its name. Numbers stay as digits. */
export function barLabel(bar: Bar): Text {
  const first = bar.layers[0] ?? 0;
  const last = bar.layers[bar.layers.length - 1] ?? 0;
  const num = first === last ? `${first}` : `${first}–${last}`;
  return { en: `${num} ${bar.name.en}`, bn: `${num} ${bar.name.bn}` };
}

/** The layers a step talks about (the others are dimmed). Empty: no focus. */
export function focusLayers(step: number): readonly number[] {
  if (step === 1) return [7, 6, 5];
  if (step === 2) return [4];
  if (step === 3) return [3, 2, 1];
  return [];
}

/** The layer numbers the "Layer now" chip shows at a step. */
export function layerNow(step: number): string {
  if (step === 1) return "7-5";
  if (step === 2) return "4";
  if (step === 3) return "3-1";
  if (step === FAIL_STEP) return `${FAIL_LAYER}`;
  return "7-1";
}

/** Step where the second stack lights up (peers), where the Internet model shows, and the fault walk. */
export const PEER_STEP = 4;
export const INTERNET_STEP = 5;
export const FAIL_STEP = 6;

export function failBar(model: Model): Bar {
  return barsFor(model).find((b) => b.layers.includes(FAIL_LAYER)) as Bar;
}

/** A tester walks bottom up and stops at the first failing layer: the bars from the bottom up to it. */
export function checksToFind(model: Model): number {
  const fail = failBar(model);
  return barsFor(model).filter((b) => b.slot >= fail.slot).length;
}

/** The order of a bar in the bottom-up walk: the bottom bar is check 1. */
export function checkNumber(model: Model, bar: Bar): number {
  const bars = barsFor(model);
  return bars.length - bars.findIndex((b) => b.id === bar.id);
}

export type BarState = "ok" | "fail" | "unchecked";

/** The result of the walk for a bar: below the failing one it passes, above it was never checked. */
export function walkState(model: Model, bar: Bar): BarState {
  const fail = failBar(model);
  if (bar.id === fail.id) return "fail";
  return bar.slot > fail.slot ? "ok" : "unchecked";
}
