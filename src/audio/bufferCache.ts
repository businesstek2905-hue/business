/** Bounded decoded audio cache; repeat playback shares pending work and PCM. */
export function createBufferCache<T>(limit = 16) {
  const entries = new Map<string, Promise<T>>();
  return {
    get(key: string, load: () => Promise<T>): Promise<T> {
      const found = entries.get(key);
      if (found) { entries.delete(key); entries.set(key, found); return found; }
      const pending = Promise.resolve().then(load);
      entries.set(key, pending);
      while (entries.size > limit) entries.delete(entries.keys().next().value!);
      void pending.catch(() => { if (entries.get(key) === pending) entries.delete(key); });
      return pending;
    },
  };
}
