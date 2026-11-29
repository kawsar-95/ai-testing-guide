import type { Chip } from "./chips.ts";
import {
  BASE_GENERAL,
  BASE_NEW_TASK,
  LORA_PARAM_FACTOR,
  TEST_SIZE,
  TOTAL_ROWS,
  TRAIN_ROW_SCORE,
  epochsFrom,
  heldOutRows,
  showBase,
  showSplit,
  showAdapter,
  showTrainRows,
  showTunedGeneral,
  showTunedNew,
  trainRows,
  tunedGeneral,
  tunedNewTask,
} from "./fine-tuning.ts";

/** The live numbers of each step. `live` is the epochs slider (a number); the stage starts at 3. */
export function fineTuningChips(step: number, live: unknown): readonly Chip[] {
  const epochs = epochsFrom(live);
  const newTask = showTunedNew(step) ? `${BASE_NEW_TASK}% → ${tunedNewTask(epochs)}%` : `${BASE_NEW_TASK}%`;
  const general = showTunedGeneral(step) ? `${BASE_GENERAL}% → ${tunedGeneral(epochs)}%` : `${BASE_GENERAL}%`;

  if (showTrainRows(step)) {
    return [
      { label: { en: "Held-out score", bn: "হেল্ড-আউট স্কোর" }, value: `${tunedNewTask(epochs)}%`, icon: "globe" },
      { label: { en: "Train-row score", bn: "ট্রেইন-রো স্কোর" }, value: `${TRAIN_ROW_SCORE}%`, icon: "server" },
      { label: { en: "General", bn: "সাধারণ কাজ" }, value: general, icon: "download" },
    ];
  }
  if (showBase(step)) {
    const chips: Chip[] = [{ label: { en: "New task", bn: "নতুন কাজ" }, value: newTask, icon: "globe" }];
    if (showTunedGeneral(step)) chips.push({ label: { en: "General", bn: "সাধারণ কাজ" }, value: general, icon: "download" });
    chips.push({ label: { en: "Epochs", bn: "এপক" }, value: `${epochs}`, icon: "clock" });
    return chips;
  }
  if (showAdapter(step)) {
    return [
      { label: { en: "Epochs", bn: "এপক" }, value: `${epochs}`, icon: "clock" },
      { label: { en: "Params vs full", bn: "প্যারাম (full-এর তুলনায়)" }, value: `1 / ${LORA_PARAM_FACTOR.toLocaleString("en-US")}`, icon: "server" },
    ];
  }
  if (showSplit(step)) {
    return [
      { label: { en: "Train / held-out", bn: "ট্রেইন / হেল্ড-আউট" }, value: `${trainRows()} / ${heldOutRows()}`, icon: "download" },
      { label: { en: "test_size", bn: "test_size (টেস্ট অংশ)" }, value: `${TEST_SIZE}`, icon: "globe" },
    ];
  }
  return [
    { label: { en: "Labeled rows", bn: "লেবেল করা রো" }, value: `${TOTAL_ROWS}`, icon: "server" },
    { label: { en: "Test split", bn: "টেস্ট অংশ" }, value: "0", icon: "globe" },
  ];
}
