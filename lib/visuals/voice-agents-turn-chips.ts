import type { Chip } from "./chips.ts";
import { PAUSE_MS, STEP_PAUSE, clampSilence, cutsOff, latencyMs, msSoFar } from "./voice-agents-turn.ts";

/** The live numbers of each step. `live` is the slider value (silence_duration_ms); it starts at the default. */
export function voiceAgentsTurnChips(step: number, live: unknown): readonly Chip[] {
  const silence = clampSilence(live);
  const chips: Chip[] = [
    { label: { en: "Silence setting", bn: "নীরবতার সেটিং" }, value: `${silence} ms`, icon: "ttl" },
    step >= 4 && step < STEP_PAUSE
      ? { label: { en: "Delay to first audio", bn: "প্রথম অডিও পর্যন্ত দেরি" }, value: `${latencyMs(silence)} ms`, icon: "clock" }
      : { label: { en: "Time since speech ended", bn: "কথা শেষ হওয়ার পর সময়" }, value: `${msSoFar(step, silence)} ms`, icon: "clock" },
  ];
  if (step >= STEP_PAUSE) {
    chips.push({ label: { en: `Pause ${PAUSE_MS} ms cut off`, bn: `${PAUSE_MS} ms বিরতিতে কাটা` }, value: `${cutsOff(silence) ? 1 : 0} / 1`, icon: "hops" });
  }
  return chips;
}
