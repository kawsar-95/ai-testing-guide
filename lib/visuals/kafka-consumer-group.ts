/**
 * Rules of the Kafka consumer-group visual: partitions are shared by the consumers of one group,
 * and only one consumer of a group reads a partition at a time.
 *
 * From the page: three brokers, three copies of each partition (replication factor 3), partition 0/1/2
 * led by broker 1/2/3, session timeout 9 seconds by default, a group's consumers split the partitions.
 * EXAMPLE NUMBERS (not on the page): 5 records already in each log (next offset 5), the new record
 * lands in P1, the slider starts at 2 consumers, broker 1 is the new leader of P1.
 */

export const PARTITIONS = 3;
export const REPLICATION_FACTOR = 3;
export const BROKERS = 3;
export const SESSION_TIMEOUT_S = 9;
export const MIN_CONSUMERS = 1;
export const MAX_CONSUMERS = 6;
export const DEFAULT_CONSUMERS = 2;
/** Example: each log already holds this many records, so the next offset is this number. */
export const NEXT_OFFSET = 5;
/** Example: the partition the new record lands in (step 1 and later). */
export const RECORD_PARTITION = 1;
/** The broker that dies in step 6 (index 1 = broker 2), and the example new leader of its partition. */
export const DEAD_BROKER = 1;
export const NEW_LEADER_BROKER = 0;
/** Steps (0-based) where the broker has died and where the new leader is in place. */
export const DEATH_STEP = 6;
export const ELECTED_STEP = 7;
/** The first step where the consumer group is drawn. */
export const GROUP_STEP = 3;

export function clampConsumers(n: unknown): number {
  const v = typeof n === "number" && Number.isFinite(n) ? Math.round(n) : DEFAULT_CONSUMERS;
  return Math.min(MAX_CONSUMERS, Math.max(MIN_CONSUMERS, v));
}

/** The partition a new record goes to in this step: P0 in step 0, then the example partition. */
export function producerTarget(step: number): number {
  return step <= 0 ? 0 : RECORD_PARTITION;
}

/** Leader broker (index) of each partition; null while it has no leader. Broker i leads Pi at the start. */
export function leadersAt(step: number): (number | null)[] {
  const base: (number | null)[] = [0, 1, 2];
  if (step >= ELECTED_STEP) base[DEAD_BROKER] = NEW_LEADER_BROKER;
  else if (step >= DEATH_STEP) base[DEAD_BROKER] = null;
  return base;
}

export function brokerUp(step: number, broker: number): boolean {
  return !(step >= DEATH_STEP && broker === DEAD_BROKER);
}

export function leadersUp(step: number): number {
  return leadersAt(step).filter((l) => l !== null).length;
}

/** Copies of the partition that still live on a running broker (3 until the broker dies, then 2). */
export function copiesUp(step: number): number {
  return step >= DEATH_STEP ? REPLICATION_FACTOR - 1 : REPLICATION_FACTOR;
}

/** Which consumer (0-based) reads partition p when the group has c consumers. */
export function consumerOf(p: number, c: number): number {
  return p % clampConsumers(c);
}

/** The partitions of each consumer, e.g. 2 consumers -> [[0, 2], [1]]. */
export function assign(c: number): number[][] {
  const n = clampConsumers(c);
  const out: number[][] = Array.from({ length: n }, () => []);
  for (let p = 0; p < PARTITIONS; p++) out[consumerOf(p, n)]!.push(p);
  return out;
}

/** The most partitions any one consumer reads: ceil(3 / c). */
export function maxPerConsumer(c: number): number {
  return Math.ceil(PARTITIONS / clampConsumers(c));
}

/** Consumers with nothing to read: max(0, c - 3). */
export function idleConsumers(c: number): number {
  return Math.max(0, clampConsumers(c) - PARTITIONS);
}

/** Consumers that read at the same time: min(c, 3). The read speed grows only up to this. */
export function busyConsumers(c: number): number {
  return Math.min(clampConsumers(c), PARTITIONS);
}
