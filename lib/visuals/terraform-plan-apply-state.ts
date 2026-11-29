/**
 * The data behind the Terraform plan / apply / state visual
 * (components/visuals/TerraformPlanApplyStateStage.tsx).
 *
 * The page's tutorial has one resource, local_file.settings. Its first plan says
 * "Plan: 1 to add, 0 to change, 0 to destroy." After the apply, the second plan says
 * "No changes." The destroy plan says "Plan: 0 to add, 0 to change, 1 to destroy."
 * The rule behind all three: plan compares the configuration to the (refreshed) state.
 *
 * Steps of the visual: 0 write config, 1 init, 2 plan reads state, 3 plan lists changes,
 * 4 apply, 5 plan again, 6 state is plain text. The switch (`removed`) says whether the
 * resource block is removed from the config after the apply. The visual models one
 * resource only, as in the tutorial. No example numbers are invented.
 */

export const RESOURCE = "local_file.settings";
export const PROVIDER = "hashicorp/local";
/** The provider version that terraform init installed in the page's tutorial run. */
export const PROVIDER_VERSION = "2.9.1";
export const STATE_FILE = "terraform.tfstate";
export const REAL_FILE = "out/qa.env";
export const STEP_COUNT = 7;

export type Plan = { add: number; change: number; destroy: number };

/** Resource blocks in the config at a step. `removed` drops the block from step 5 on. */
export function configBlocks(step: number, removed: boolean): number {
  return step >= 5 && removed ? 0 : 1;
}

/** Resources recorded in the state at a step. The apply of step 4 records the one resource. */
export function stateResources(step: number): number {
  return step >= 4 ? 1 : 0;
}

/** Does the real file exist at a step? It is created by the apply of step 4. */
export function realExists(step: number): boolean {
  return step >= 4;
}

/** plan = the difference between the config and the state (one resource, no in-place change). */
export function planFor(config: number, state: number): Plan {
  return {
    add: config > state ? 1 : 0,
    change: 0,
    destroy: state > config ? 1 : 0,
  };
}

/** The plan on screen at a step: none before step 3. Step 4 applies the plan of step 3. */
export function planAtStep(step: number, removed: boolean): Plan | null {
  if (step < 3) return null;
  if (step <= 4) return planFor(1, 0);
  return planFor(configBlocks(step, removed), stateResources(step));
}

export function noChanges(plan: Plan): boolean {
  return plan.add + plan.change + plan.destroy === 0;
}

export function planText(plan: Plan): string {
  return `+${plan.add} ~${plan.change} -${plan.destroy}`;
}

/** The state file holds the resource's content in plain text (page step 4 of the tutorial). */
export function statePlainText(step: number): boolean {
  return step >= 6;
}
