import type { Chip } from "./chips.ts";
import { FINAL_MB, hitsAt, layerCount, rebuiltAt, secondsAt } from "./docker-images-compose.ts";

/** The live numbers of each step. `live` is the edited file: "source" (app.py) or "deps" (requirements.txt). */
export function dockerImagesComposeChips(step: number, live: unknown): readonly Chip[] {
  const total = layerCount(step);
  const chips: Chip[] = [
    { label: { en: "Layers rebuilt", bn: "আবার তৈরি লেয়ার" }, value: `${rebuiltAt(step, live)} / ${total}`, icon: "hops" },
    { label: { en: "Cache hits", bn: "ক্যাশে পাওয়া" }, value: `${hitsAt(step, live)} / ${total}`, icon: "server" },
    { label: { en: "Build time", bn: "বিল্ডের সময়" }, value: `${secondsAt(step, live)} s`, icon: "clock" },
  ];
  if (step >= 6) chips.push({ label: { en: "Final image", bn: "ফাইনাল ইমেজ" }, value: `${FINAL_MB} MB`, icon: "download" });
  return chips;
}
