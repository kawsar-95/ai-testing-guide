/**
 * The data behind the fine-tuning visual (components/visuals/FineTuningStage.tsx).
 *
 * Facts from the page: split the labeled data before training (`train_test_split()`, `test_size`);
 * SFT with LoRA trains an adapter on the train set; the same eval runs on the base model and the
 * tuned model; a general regression set guards against catastrophic forgetting; LoRA needed
 * 10,000 times fewer trainable parameters and 3 times less GPU memory than full fine-tuning of
 * GPT-3 175B (LoRA paper).
 *
 * EXAMPLE NUMBERS (not on the page, not measured): 1000 rows, test_size 0.2, the base scores
 * (62% new task, 90% general), the gain of 7 points per epoch (capped at 92%), the loss of
 * 4 points per epoch on the general set, and 100% on the train rows. The chips and the stage take
 * every number from these rules.
 */

/** Example: the number of labeled rows. */
export const TOTAL_ROWS = 1000;
/** Example: the `test_size` of the split. */
export const TEST_SIZE = 0.2;

/** Example: the epochs of training the slider allows. */
export const MIN_EPOCHS = 0;
export const MAX_EPOCHS = 5;
export const DEFAULT_EPOCHS = 3;

/** Example scores, in percent. */
export const BASE_NEW_TASK = 62;
export const BASE_GENERAL = 90;
export const NEW_TASK_GAIN_PER_EPOCH = 7;
export const NEW_TASK_CAP = 92;
export const GENERAL_LOSS_PER_EPOCH = 4;
/** Example: scoring on rows the model trained on. */
export const TRAIN_ROW_SCORE = 100;

/** Page facts: LoRA against full fine-tuning of GPT-3 175B. */
export const LORA_PARAM_FACTOR = 10000;
export const LORA_MEMORY_FACTOR = 3;

/** Rows kept out of training: round(total x test_size). */
export function heldOutRows(total: number = TOTAL_ROWS, testSize: number = TEST_SIZE): number {
  return Math.round(total * testSize);
}

export function trainRows(total: number = TOTAL_ROWS, testSize: number = TEST_SIZE): number {
  return total - heldOutRows(total, testSize);
}

/** The slider value from the shell's `live` value; the stage starts at DEFAULT_EPOCHS. */
export function epochsFrom(live: unknown): number {
  if (typeof live !== "number" || !Number.isFinite(live)) return DEFAULT_EPOCHS;
  return Math.max(MIN_EPOCHS, Math.min(MAX_EPOCHS, Math.round(live)));
}

/** Score of the tuned model on the new task (held-out rows), in percent. */
export function tunedNewTask(epochs: number): number {
  return Math.min(NEW_TASK_CAP, BASE_NEW_TASK + NEW_TASK_GAIN_PER_EPOCH * epochs);
}

/** Score of the tuned model on the general regression set, in percent. */
export function tunedGeneral(epochs: number): number {
  return Math.max(0, BASE_GENERAL - GENERAL_LOSS_PER_EPOCH * epochs);
}

/** What the visual has shown by a step (0 to 6). */
export const STEP_SPLIT = 1;
export const STEP_TRAIN = 2;
export const STEP_BASE = 3;
export const STEP_TUNED = 4;
export const STEP_GENERAL = 5;
export const STEP_BREAK = 6;

export const showSplit = (step: number): boolean => step >= STEP_SPLIT;
export const showAdapter = (step: number): boolean => step >= STEP_TRAIN;
export const showBase = (step: number): boolean => step >= STEP_BASE;
export const showTunedNew = (step: number): boolean => step >= STEP_TUNED;
export const showTunedGeneral = (step: number): boolean => step >= STEP_GENERAL;
export const showTrainRows = (step: number): boolean => step >= STEP_BREAK;
