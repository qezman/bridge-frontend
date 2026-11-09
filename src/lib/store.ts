import { useSyncExternalStore } from "react";

// In-memory state shared across screens; nothing is persisted, the server is the source of truth
export interface Store<T> {
  get: () => T;
  set: (update: T | ((state: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createStore<T>(initialState: T): Store<T> {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    get: () => state,
    set(update) {
      const next = typeof update === "function" ? (update as (state: T) => T)(state) : update;
      if (Object.is(next, state)) return;
      state = next;
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

export function useStore<T>(store: Store<T>): T;
export function useStore<T, S>(store: Store<T>, selector: (state: T) => S): S;
export function useStore<T, S>(store: Store<T>, selector?: (state: T) => S) {
  return useSyncExternalStore(store.subscribe, () =>
    selector ? selector(store.get()) : store.get(),
  );
}
