import type { Chip } from "./chips.ts";
import { SETUP_TIMEOUT_S, sceneFor } from "./k6-test-lifecycle.ts";

/** The live numbers of each step. `live` is the number of VUs (the slider); the stage starts at 3. */
export function k6TestLifecycleChips(step: number, live: unknown): readonly Chip[] {
  const scene = sceneFor(step, live);
  const init: Chip = { label: { en: "Init runs", bn: "init চলেছে" }, value: `${scene.init}`, icon: "server" };
  if (step >= 7) {
    return [
      init,
      { label: { en: "Setup limit", bn: "setup-এর সীমা" }, value: `${SETUP_TIMEOUT_S} s`, icon: "clock" },
      { label: { en: "VU code runs", bn: "VU কোড চলেছে" }, value: `${scene.iterations}`, icon: "hops" },
    ];
  }
  const chips: Chip[] = [
    init,
    { label: { en: "Setup / teardown runs", bn: "setup / teardown চলেছে" }, value: `${scene.setup} / ${scene.teardown}`, icon: "clock" },
    { label: { en: "Data copies", bn: "ডেটার কপি" }, value: `${scene.copies}`, icon: "download" },
  ];
  if (step < 6) chips.push({ label: { en: "VU code runs", bn: "VU কোড চলেছে" }, value: `${scene.iterations}`, icon: "hops" });
  return chips;
}
