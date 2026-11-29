/**
 * The data behind the cloud-architecture visual (components/visuals/ArchitectureCloudArchitectureStage.tsx).
 *
 * The page names the parts: a private network (VPC) with a public subnet (a direct route to the
 * internet) and a private subnet (no direct route), a load balancer, app servers, a managed
 * database, a secrets store, monitoring and auto scaling. It says only the load balancer (or the
 * CDN) must answer from the internet, and that a load test must start new servers.
 *
 * Example numbers (NOT on the page): 2 servers at idle, +1 server for each 500 req/s above
 * 1000 req/s, and a load test of 2000 req/s. The counts of reachable hosts come from the layout.
 */

/** The step of the visual where each part first appears (0-based). */
export const STEP = { vpc: 0, loadBalancer: 1, appServers: 2, database: 3, secrets: 4, loadTest: 5, probe: 6 } as const;

/** Example numbers: servers at idle, the load where scaling starts, and the load for each extra server. */
export const IDLE_SERVERS = 2;
export const SCALE_FROM_RPS = 1000;
export const RPS_PER_SERVER = 500;
/** Example number: the load of the load test, in req/s. */
export const LOAD_TEST_RPS = 2000;

/** The servers that auto scaling runs for a load (example rule). */
export function serversFor(rps: number): number {
  if (rps <= SCALE_FROM_RPS) return IDLE_SERVERS;
  return IDLE_SERVERS + Math.ceil((rps - SCALE_FROM_RPS) / RPS_PER_SERVER);
}

/** App servers drawn at a step: none before they appear, idle count, then the load-test count. */
export function serverCount(step: number): number {
  if (step < STEP.appServers) return 0;
  return step >= STEP.loadTest ? serversFor(LOAD_TEST_RPS) : IDLE_SERVERS;
}

/** True once the load balancer is drawn. Only it faces the internet in the private layout. */
export function hasLoadBalancer(step: number): boolean {
  return step >= STEP.loadBalancer;
}

export function hasDatabase(step: number): boolean {
  return step >= STEP.database;
}

/** Hosts a tester can reach from the internet: the load balancer, plus the database if it is in the public subnet. */
export function reachableHosts(step: number, dbPublic: boolean): number {
  return (hasLoadBalancer(step) ? 1 : 0) + (hasDatabase(step) && dbPublic ? 1 : 0);
}

/** Does a direct connection from the tester to the database succeed? Only when it is in the public subnet. */
export function testerReachesDb(step: number, dbPublic: boolean): boolean {
  return hasDatabase(step) && dbPublic;
}

/** Secrets in the code repository: 0 once a secrets store gives the credentials at run time. */
export function secretsInRepo(step: number): number {
  return step >= STEP.secrets ? 0 : 0;
}

/** Does the secrets store (and monitoring) exist at this step? */
export function hasSecretsStore(step: number): boolean {
  return step >= STEP.secrets;
}
