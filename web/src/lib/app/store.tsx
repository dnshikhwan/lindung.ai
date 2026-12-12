"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { reducer } from "./reducer";
import { seedState } from "./samples";
import type { Account, Action, State } from "./types";

export const STORAGE_KEY = "lindung-prototype";

type StoreSnapshot = {
  state: State;
  ready: boolean;
};

type StoreContextValue = {
  state: State;
  ready: boolean;
  dispatch: (action: Action) => void;
  me: Account | null;
};

type InternalStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => StoreSnapshot;
  getServerSnapshot: () => StoreSnapshot;
  hydrate: () => void;
  dispatch: (action: Action) => void;
};

const StoreContext = createContext<StoreContextValue | null>(null);

function isValidState(value: unknown): value is State {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.workspace === "string" &&
    Array.isArray(candidate.accounts) &&
    (candidate.currentId === null || typeof candidate.currentId === "string") &&
    Array.isArray(candidate.docs) &&
    Array.isArray(candidate.audit)
  );
}

function readStoredState(): State | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isValidState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredState(state: State): void {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

function createInternalStore(initial?: State): InternalStore {
  const initialSnapshot: StoreSnapshot = {
    state: initial ?? seedState,
    ready: false,
  };
  let snapshot = initialSnapshot;
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      return snapshot;
    },
    getServerSnapshot() {
      return initialSnapshot;
    },
    hydrate() {
      if (snapshot.ready) return;
      const stored = initial === undefined ? readStoredState() : null;
      snapshot = {
        state: stored ?? snapshot.state,
        ready: true,
      };
      emit();
    },
    dispatch(action) {
      const next = reducer(snapshot.state, action, new Date().toISOString());
      if (next === snapshot.state) return;
      writeStoredState(next);
      snapshot = { ...snapshot, state: next };
      emit();
    },
  };
}

export function AppStoreProvider({
  children,
  initial,
}: {
  children: ReactNode;
  initial?: State;
}) {
  const [store] = useState(() => createInternalStore(initial));
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  useEffect(() => {
    store.hydrate();
  }, [store]);

  const me = useMemo<Account | null>(() => {
    if (!snapshot.state.currentId) return null;
    return (
      snapshot.state.accounts.find((a) => a.id === snapshot.state.currentId) ??
      null
    );
  }, [snapshot.state.accounts, snapshot.state.currentId]);

  const value = useMemo<StoreContextValue>(
    () => ({
      state: snapshot.state,
      ready: snapshot.ready,
      dispatch: store.dispatch,
      me,
    }),
    [snapshot.state, snapshot.ready, store.dispatch, me],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside AppStoreProvider");
  }
  return ctx;
}
