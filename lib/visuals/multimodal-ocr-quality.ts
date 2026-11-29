/**
 * The data behind the multimodal OCR visual (components/visuals/MultimodalOcrQualityStage.tsx).
 *
 * From the page: the OCR test compares extracted fields with a labelled set of values, using
 * exact match or character error rate. The page's table row is 45.60 read as 4S.60 with an
 * error rate of 0.20 (1 wrong character of 5). One wrong character in a serial is a total
 * failure for that field, so the threshold is per field and often zero. The same image gets two
 * questions and the answers must differ. A chart is tested by naming the value (the page's
 * example: March, 120). A receipt with no expiry date must get "no expiry date". Degraded
 * copies of the fixtures are kept too.
 *
 * EXAMPLE NUMBERS (not on the page): the invoice values besides 45.60 and the invoice number,
 * which wrong characters appear, how many wrong characters each quality loss gives, the
 * chart values other than March 120, and the invented expiry date. They are a sample model.
 */

export type FieldId = "invoice_number" | "total" | "due_date";

export type FieldRule = {
  id: FieldId;
  expected: string;
  /** The error rate a field may have and still pass. The page: per field, often zero. */
  limit: number;
  /** The wrong characters the model reads as the image gets worse, in order: [index, wrong char]. */
  swaps: readonly (readonly [number, string])[];
  /** How many of the swaps are applied at each quality loss level (0 to 4). */
  errorsByLevel: readonly number[];
};

export const FIELDS: readonly FieldRule[] = [
  { id: "invoice_number", expected: "INV-2024-089", limit: 0, swaps: [[10, "B"], [9, "O"], [5, "O"]], errorsByLevel: [0, 0, 1, 1, 2] },
  { id: "total", expected: "45.60", limit: 0, swaps: [[1, "S"], [4, "O"], [3, "G"]], errorsByLevel: [0, 1, 1, 2, 3] },
  { id: "due_date", expected: "2024-12-15", limit: 0, swaps: [[9, "S"], [1, "O"], [8, "l"]], errorsByLevel: [0, 0, 1, 1, 2] },
];

/** The slider values: the share of the image quality that is lost (an example scale). */
export const DEGRADE_PCT: readonly number[] = [0, 25, 50, 75, 100];
export const DEFAULT_PCT = 25;
export const LEVELS = DEGRADE_PCT.length;

/** Turns the slider value into a level 0 to 4. */
export function levelFromLive(live: unknown): number {
  const pct = typeof live === "number" && Number.isFinite(live) ? live : DEFAULT_PCT;
  return Math.max(0, Math.min(LEVELS - 1, Math.round(pct / 25)));
}

/** The level a step shows: step 0 is a clean read, step 1 is the page's example, the rest follow the slider. */
export function levelFor(step: number, live: unknown): number {
  if (step <= 0) return 0;
  if (step === 1) return 1;
  return levelFromLive(live);
}

/** The indexes of the wrong characters of a field at a level. */
export function wrongIndexes(field: FieldRule, level: number): readonly number[] {
  const n = Math.min(field.swaps.length, field.errorsByLevel[Math.max(0, Math.min(level, LEVELS - 1))] ?? 0);
  return field.swaps.slice(0, n).map(([i]) => i);
}

/** What the model extracts for a field at a level. */
export function extracted(field: FieldRule, level: number): string {
  const n = Math.min(field.swaps.length, field.errorsByLevel[Math.max(0, Math.min(level, LEVELS - 1))] ?? 0);
  const chars = field.expected.split("");
  for (const [i, ch] of field.swaps.slice(0, n)) chars[i] = ch;
  return chars.join("");
}

/** Character error rate: wrong characters divided by the length of the expected string. */
export function cer(field: FieldRule, level: number): number {
  return wrongIndexes(field, level).length / field.expected.length;
}

export function cerText(value: number): string {
  return value.toFixed(2);
}

/** A field passes when its error rate is at or under its limit. */
export function fieldPasses(field: FieldRule, level: number): boolean {
  return cer(field, level) <= field.limit;
}

export function fieldsPassed(level: number): number {
  return FIELDS.filter((f) => fieldPasses(f, level)).length;
}

export function worstCer(level: number): number {
  return Math.max(...FIELDS.map((f) => cer(f, level)));
}

export function wrongChars(level: number): number {
  return FIELDS.reduce((sum, f) => sum + wrongIndexes(f, level).length, 0);
}

export const TOTAL_CHARS = FIELDS.reduce((sum, f) => sum + f.expected.length, 0);

/** The two questions for one image: each answer comes from a different field. */
export const QUESTIONS = [
  { id: "A", field: "total" as FieldId },
  { id: "B", field: "due_date" as FieldId },
] as const;

export function answerFor(field: FieldId): string {
  return FIELDS.find((f) => f.id === field)?.expected ?? "";
}

export function answersDiffer(): boolean {
  return answerFor(QUESTIONS[0].field) !== answerFor(QUESTIONS[1].field);
}

/** The chart question names the value. March 120 is on the page; the other months are examples. */
export const CHART: readonly { month: "Jan" | "Feb" | "Mar" | "Apr" | "May" | "Jun"; value: number }[] = [
  { month: "Jan", value: 80 },
  { month: "Feb", value: 95 },
  { month: "Mar", value: 120 },
  { month: "Apr", value: 100 },
  { month: "May", value: 90 },
  { month: "Jun", value: 70 },
];

export function peakIndex(): number {
  let best = 0;
  CHART.forEach((c, i) => {
    if (c.value > (CHART[best]?.value ?? 0)) best = i;
  });
  return best;
}

/** The not-found test: the receipt has no expiry date. It passes only if the model says so. */
export const INVENTED_DATE = "2025-01-31";
export function notFoundPasses(saysAbsent: boolean): boolean {
  return saysAbsent;
}
export const NOT_FOUND_HANDLED = [true, false].filter(notFoundPasses).length;
export const NOT_FOUND_CASES = 1;
