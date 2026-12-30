import { SvelteMap } from "svelte/reactivity";
import { PACKAGE_MANAGERS, type PackageManager } from "./convert";

/** Chosen manager per storage key. Snippets sharing a key read the same entry, so they switch together. */
const chosen = new SvelteMap<string, PackageManager>();

/** Reads a stored manager, or `null` when none is saved or storage is unavailable. */
const readStorage = (key: string): PackageManager | null => {
  try {
    const value = localStorage.getItem(key);
    return PACKAGE_MANAGERS.find((m) => m === value) ?? null;
  } catch {
    return null;
  }
};

/** Current saved manager for a key. Reactive once a value was saved in this page. */
export const savedManager = (key: string): PackageManager | null => chosen.get(key) ?? readStorage(key);

/** Saves a manager for a key and tells every snippet using that key. */
export const saveManager = (key: string, manager: PackageManager): void => {
  chosen.set(key, manager);
  try {
    localStorage.setItem(key, manager);
  } catch {
    // Storage can be blocked. The choice still applies until reload.
  }
};

/** Applies a choice made in another tab. Call from an effect; returns a cleanup. */
export const listenForStorage = (key: string): (() => void) => {
  const onStorage = (event: StorageEvent) => {
    const next = PACKAGE_MANAGERS.find((m) => m === event.newValue);
    if (event.key === key && next) chosen.set(key, next);
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
};
