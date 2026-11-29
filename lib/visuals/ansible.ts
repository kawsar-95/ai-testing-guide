/**
 * The data behind the Ansible visual (components/visuals/AnsibleStage.tsx).
 *
 * The page's practice run: one host (localhost, local connection) in the group "app", one play
 * with two tasks (file, then template) and one handler ("Record the change") that the template
 * task notifies. The page's own recaps: run 1 ok=3 changed=3, run 2 ok=2 changed=0, and after a
 * hand edit of out/qa.env a run gives ok=3 changed=1 (the handler runs and says ok).
 *
 * The disk is a small model: the folder out/, the file qa.env, and the log changed.log. A task
 * reports "changed" when the disk is not yet in the state it describes. Check mode runs the same
 * checks but writes nothing, so the disk stays as it was. In check mode no real run ever
 * happened, so its numbers come from this model (for example check mode at step 6 also counts
 * the handler's log file as a change). The chips and the stage take every number from here.
 */

export const HOSTS = 1;
export const GROUP = "app";
export const HOST_NAME = "localhost";
export const TASK_NAMES = ["file", "template"] as const;
export type TaskName = (typeof TASK_NAMES)[number];
export const HANDLER_NAME = "Record the change";
export const TASK_COUNT = TASK_NAMES.length;
export const HANDLER_COUNT = 1;

export type EnvFile = "absent" | "ok" | "edited";
/** What is on the host: the folder out/, the file out/qa.env, and the log out/changed.log. */
export type Disk = { dir: boolean; env: EnvFile; log: boolean };

export const EMPTY_DISK: Disk = { dir: false, env: "absent", log: false };
export const FULL_DISK: Disk = { dir: true, env: "ok", log: true };

/** The last step index of the visual. */
export const LAST_STEP = 6;
/** Steps in which ansible-playbook runs: 2 (first run), 3 (its handler), 4 (second run), 6 (after the edit). */
export const RUN_STEPS: readonly number[] = [2, 3, 4, 6];

export type TaskState = "idle" | "changed" | "ok";
export type HandlerState = "idle" | "queued" | "changed" | "ok" | "silent";

export type RunView = {
  /** 1, 2 or 3: which run of the visual this step shows. */
  runNo: number;
  tasks: readonly [TaskState, TaskState];
  handler: HandlerState;
  changed: number;
  ok: number;
  handlerRuns: number;
  /** True if the run wrote to the disk (never in check mode). */
  wrote: boolean;
};

/** The disk after a step, in a real run (check false) or in check mode (check true). */
export function diskAt(step: number, check: boolean): Disk {
  if (step < 2) return EMPTY_DISK;
  if (step === 2) return check ? EMPTY_DISK : { dir: true, env: "ok", log: false };
  if (step <= 4) return check ? EMPTY_DISK : FULL_DISK;
  if (step === 5) return { dir: true, env: "edited", log: !check };
  return check ? diskAt(5, true) : FULL_DISK;
}

/** The disk the run of a step starts from. */
function diskBefore(step: number, check: boolean): Disk {
  if (step === 2 || step === 3) return EMPTY_DISK;
  if (step === 4) return diskAt(3, check);
  return diskAt(5, check);
}

/** The run shown at a step, or null where no run happens (steps 0, 1 and 5). */
export function runAt(step: number, check: boolean): RunView | null {
  if (!RUN_STEPS.includes(step)) return null;
  const before = diskBefore(step, check);
  const fileChanged = !before.dir;
  const templateChanged = before.env !== "ok";
  const notified = templateChanged;
  const handlerDone = step !== 2;
  const handlerRuns = handlerDone && notified ? 1 : 0;
  const handlerChanged = handlerRuns === 1 && !before.log;
  const tasks: readonly [TaskState, TaskState] = [fileChanged ? "changed" : "ok", templateChanged ? "changed" : "ok"];
  let handler: HandlerState;
  if (!handlerDone) handler = notified ? "queued" : "idle";
  else if (!notified) handler = "silent";
  else handler = handlerChanged ? "changed" : "ok";
  return {
    runNo: step === 6 ? 3 : step === 4 ? 2 : 1,
    tasks,
    handler,
    changed: (fileChanged ? 1 : 0) + (templateChanged ? 1 : 0) + (handlerChanged ? 1 : 0),
    ok: TASK_COUNT + handlerRuns,
    handlerRuns,
    wrote: !check && (fileChanged || templateChanged || handlerChanged),
  };
}

/** The recap line of a run, as ansible-playbook prints it. */
export function recapLine(run: RunView): string {
  return `ok=${run.ok} changed=${run.changed}`;
}
