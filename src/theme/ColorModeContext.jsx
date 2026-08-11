"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";

const STORAGE_KEY = "sb-admin-color-mode";

// Plain module-level pub/sub so every subscriber (there's only ever one --
// ColorModeProvider -- but useSyncExternalStore requires this shape)
// re-renders when the stored mode changes.
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Server has no localStorage/matchMedia -- always light there, matching the
// value the client uses for its first (pre-hydration) render so React
// never has to reconcile a mismatch.
function getServerSnapshot() {
  return "light";
}

const ColorModeContext = createContext({
  mode: "light",
  toggleColorMode: () => {},
});

export function ColorModeProvider({ children }) {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggleColorMode = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEY, mode === "light" ? "dark" : "light");
    notify();
  }, [mode]);

  return (
    <ColorModeContext.Provider value={{ mode, toggleColorMode }}>
      {children}
    </ColorModeContext.Provider>
  );
}

export function useColorMode() {
  return useContext(ColorModeContext);
}
