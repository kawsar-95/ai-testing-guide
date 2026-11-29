/**
 * The data behind the Git branch-and-merge visual (components/visuals/GitBasicsBranchMergeStage.tsx).
 *
 * The page teaches: a branch is a movable pointer to a commit, HEAD points at the branch you are on,
 * `git switch -c` makes a branch, and `git merge` is either a fast-forward (the pointer only moves)
 * or a three-way merge (a new merge commit with more than one parent). If the same part of the same
 * file changed on both branches, Git pauses with a conflict. If someone pushed first, your push is
 * rejected and you fetch first.
 *
 * EXAMPLE NUMBERS (not on the page): the commit names C1 to C5, "1 commit on the branch and 1 on
 * main", and "1 commit behind origin" are a small sample so the picture fits. The page's own file
 * and branch names are used (checklist.txt, fix-checklist).
 */

export type MergeCase = "fast-forward" | "merge-commit" | "conflict";

/** The control: did main move while the branch worked, and was the same line edited? */
export const CASES: readonly MergeCase[] = ["fast-forward", "merge-commit", "conflict"];
export const DEFAULT_CASE: MergeCase = "merge-commit";

export function caseFromLive(live: unknown): MergeCase {
  return live === "fast-forward" || live === "merge-commit" || live === "conflict" ? live : DEFAULT_CASE;
}

export type CommitId = "C1" | "C2" | "C3" | "C4" | "C5";
export type Lane = "main" | "feature";

/** Each commit, its parents, and the lane it is drawn in. C5 is the merge commit. */
export const COMMITS: Readonly<Record<CommitId, { parents: readonly CommitId[]; lane: Lane }>> = {
  C1: { parents: [], lane: "main" },
  C2: { parents: ["C1"], lane: "main" },
  C3: { parents: ["C2"], lane: "feature" },
  C4: { parents: ["C2"], lane: "main" },
  C5: { parents: ["C4", "C3"], lane: "main" },
};

export const BRANCH = "fix-checklist";
export const FILE = "checklist.txt";
export const LAST_STEP = 7;
/** Sample: the teammate pushed this many commits to origin before you. */
export const ORIGIN_AHEAD = 1;

export function mainMoved(c: MergeCase): boolean {
  return c !== "fast-forward";
}

export function sameLineEdited(c: MergeCase): boolean {
  return c === "conflict";
}

/** The commits that exist at a step. C5 is drawn from step 5 (paused, not yet a commit, in a conflict). */
export function commitsAt(step: number, c: MergeCase): readonly CommitId[] {
  const list: CommitId[] = ["C1", "C2"];
  if (step >= 2) list.push("C3");
  if (step >= 3 && mainMoved(c)) list.push("C4");
  if (step >= 5 && mainMoved(c)) list.push("C5");
  return list;
}

/** In a conflict the merge is paused at step 5: C5 is only a plan until the file is fixed and committed. */
export function mergePaused(step: number, c: MergeCase): boolean {
  return c === "conflict" && step === 5;
}

export type Pointers = { main: CommitId; feature: CommitId | null; head: "main" | "feature" };

/** Where the branch pointers and HEAD are at a step. */
export function pointersAt(step: number, c: MergeCase): Pointers {
  if (step <= 0) return { main: "C2", feature: null, head: "main" };
  if (step === 1) return { main: "C2", feature: "C2", head: "feature" };
  if (step === 2) return { main: "C2", feature: "C3", head: "feature" };
  if (step <= 4) return { main: mainMoved(c) ? "C4" : "C2", feature: "C3", head: "main" };
  if (!mainMoved(c)) return { main: "C3", feature: "C3", head: "main" };
  if (mergePaused(step, c)) return { main: "C4", feature: "C3", head: "main" };
  return { main: "C5", feature: "C3", head: "main" };
}

/** The commit itself and every commit reachable through its parents. */
export function ancestors(id: CommitId): ReadonlySet<CommitId> {
  const seen = new Set<CommitId>();
  const walk = (x: CommitId) => {
    if (seen.has(x)) return;
    seen.add(x);
    for (const p of COMMITS[x].parents) walk(p);
  };
  walk(id);
  return seen;
}

/** True when `a` is the same commit as `b` or lies behind it: a merge of b into a is a fast-forward. */
export function isAncestor(a: CommitId, b: CommitId): boolean {
  return ancestors(b).has(a);
}

/** The kind of merge that `git merge fix-checklist` makes, from the tips at step 3. */
export function mergeKind(c: MergeCase): "fast-forward" | "merge-commit" | "conflict" {
  const p = pointersAt(3, c);
  if (p.feature && isAncestor(p.main, p.feature)) return "fast-forward";
  return sameLineEdited(c) ? "conflict" : "merge-commit";
}

/** How many parents the tip of main has at a step: 1 for a normal commit or a fast-forward, 2 for a merge commit. */
export function parentsOfMainTip(step: number, c: MergeCase): number {
  return COMMITS[pointersAt(step, c).main].parents.length;
}

/** Commits on the branch that are not on main. */
export function aheadOfMain(step: number, c: MergeCase): number {
  const p = pointersAt(step, c);
  if (!p.feature) return 0;
  const onMain = ancestors(p.main);
  return [...ancestors(p.feature)].filter((id) => !onMain.has(id)).length;
}

/** Files left unmerged: the conflicted file while the merge is paused. */
export function unmergedFiles(step: number, c: MergeCase): number {
  return mergePaused(step, c) ? 1 : 0;
}

export function behindOrigin(step: number): number {
  return step >= LAST_STEP ? ORIGIN_AHEAD : 0;
}

/** The git command that belongs to a step. */
export function commandFor(step: number, c: MergeCase): string {
  switch (step) {
    case 0:
    case 2:
      return "git commit";
    case 1:
      return `git switch -c ${BRANCH}`;
    case 3:
      return "git switch main";
    case 4:
    case 5:
      return `git merge ${BRANCH}`;
    case 6:
      return c === "conflict" ? `git add ${FILE} · git commit` : "git log --oneline --graph";
    default:
      return "git push origin main";
  }
}
