"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { createSubscribe, getBrowserStorage } from "@/components/prep/browser-store";
import { createStorageStore } from "@/lib/prep/store";
import {
  MASTERY_KEY,
  type MasteryState,
  parseMasteryState,
  recordQuizResult,
  serializeMasteryState,
} from "@/lib/ultralearning/mastery";
import type { TopicId } from "@/lib/ultralearning/topics";

type MasteryStore = ReturnType<typeof createStorageStore<MasteryState>>;
let store: MasteryStore | null = null;

const sameState = (a: MasteryState, b: MasteryState) => JSON.stringify(a) === JSON.stringify(b);

function getStore(): MasteryStore {
  if (!store) {
    store = createStorageStore<MasteryState>(getBrowserStorage(), {
      key: MASTERY_KEY,
      parse: parseMasteryState,
      serialize: serializeMasteryState,
      equals: sameState,
    });
  }
  return store;
}

const subscribe = createSubscribe(getStore, MASTERY_KEY);
const getSnapshot = () => getStore().getSnapshot();
const getServerSnapshot = (): MasteryState => ({});

/** The mastery + spaced-repetition state of this browser: one quiz result in, one topic's schedule updated. */
export function useMastery(): {
  state: MasteryState;
  submitQuiz(topicId: TopicId, scorePercent: number, passScore?: number): void;
  clear(): void;
} {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const submitQuiz = useCallback((topicId: TopicId, scorePercent: number, passScore?: number) => {
    const s = getStore();
    s.write(recordQuizResult(s.getSnapshot(), topicId, scorePercent, new Date(), passScore));
  }, []);
  const clear = useCallback(() => getStore().write({}), []);
  return useMemo(() => ({ state, submitQuiz, clear }), [state, submitQuiz, clear]);
}
