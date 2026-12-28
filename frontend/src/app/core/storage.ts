/** Reads a value saved in the browser. Returns null when it is missing or damaged. */
export function readSaved<T>(storage: Storage, key: string): T | null {
  try {
    return JSON.parse(storage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

/** Saving is a comfort: a full or forbidden storage must not break the app. */
export function save(storage: Storage, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}
