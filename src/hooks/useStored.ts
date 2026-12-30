import { useEffect, useState } from 'react';

/** useState that is remembered on this device. Anything unreadable falls back to the default. */
export function useStored<T>(key: string, initial: T, isValid: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
      return isValid(saved) ? saved : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private browsing can block storage. The app still works, it just forgets.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
