type StorageKind = 'sessionStorage' | 'localStorage';

function createSafeStorage(kind: StorageKind) {
  const getStore = (): Storage | null => {
    if (typeof window === 'undefined') return null;
    return window[kind] ?? null;
  };

  return {
    getItem(key: string): string | null {
      try {
        const store = getStore();
        return store ? store.getItem(key) : null;
      } catch (e) {
        console.warn(`[${kind}] Failed to get key "${key}":`, e);
      }
      return null;
    },

    setItem(key: string, value: string): void {
      try {
        const store = getStore();
        if (store) store.setItem(key, value);
      } catch (e) {
        console.warn(`[${kind}] Failed to set key "${key}":`, e);
      }
    },

    removeItem(key: string): void {
      try {
        const store = getStore();
        if (store) store.removeItem(key);
      } catch (e) {
        console.warn(`[${kind}] Failed to remove key "${key}":`, e);
      }
    },
  };
}

export const safeSessionStorage = createSafeStorage('sessionStorage');
export const safeLocalStorage = createSafeStorage('localStorage');
