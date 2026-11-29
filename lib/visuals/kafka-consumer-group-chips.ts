import type { Chip } from "./chips.ts";
import {
  GROUP_STEP,
  NEXT_OFFSET,
  PARTITIONS,
  REPLICATION_FACTOR,
  SESSION_TIMEOUT_S,
  DEATH_STEP,
  ELECTED_STEP,
  busyConsumers,
  clampConsumers,
  copiesUp,
  idleConsumers,
  leadersUp,
  maxPerConsumer,
} from "./kafka-consumer-group.ts";

/** The live numbers of each step. `live` is the number of consumers in the group (1-6, from the slider). */
export function kafkaConsumerGroupChips(step: number, live: unknown): readonly Chip[] {
  const c = clampConsumers(live);
  if (step < 2) {
    return [
      { label: { en: "Next offset", bn: "পরের offset" }, value: `${NEXT_OFFSET}`, icon: "download" },
      { label: { en: "Partitions", bn: "পার্টিশন" }, value: `${PARTITIONS}`, icon: "server" },
    ];
  }
  if (step < GROUP_STEP) {
    return [
      { label: { en: "Copies", bn: "কপি" }, value: `${REPLICATION_FACTOR}`, icon: "server" },
      { label: { en: "Partitions", bn: "পার্টিশন" }, value: `${PARTITIONS}`, icon: "globe" },
    ];
  }
  if (step === DEATH_STEP) {
    return [
      { label: { en: "Leaders up", bn: "লিডার সচল" }, value: `${leadersUp(step)} / ${PARTITIONS}`, icon: "server" },
      { label: { en: "Timeout", bn: "টাইমআউট" }, value: `${SESSION_TIMEOUT_S} s`, icon: "clock" },
    ];
  }
  if (step >= ELECTED_STEP) {
    return [
      { label: { en: "Leaders up", bn: "লিডার সচল" }, value: `${leadersUp(step)} / ${PARTITIONS}`, icon: "server" },
      { label: { en: "Copies of P1", bn: "P1-এর কপি" }, value: `${copiesUp(step)} / ${REPLICATION_FACTOR}`, icon: "globe" },
    ];
  }
  return [
    { label: { en: "Consumers", bn: "কনজিউমার" }, value: `${c}`, icon: "hops" },
    { label: { en: "Most per consumer", bn: "সর্বোচ্চ প্রতিজনে" }, value: `${maxPerConsumer(c)}`, icon: "download" },
    { label: { en: "Idle", bn: "অলস" }, value: `${idleConsumers(c)}`, icon: "clock" },
    { label: { en: "Read in parallel", bn: "একসাথে পড়ে" }, value: `×${busyConsumers(c)}`, icon: "server" },
  ];
}
