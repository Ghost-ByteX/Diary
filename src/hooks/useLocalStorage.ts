import { useEffect, useState } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
): [T, (value: T | ((prev: T) => T)) => boolean] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item !== null) {
        return JSON.parse(item) as T;
      }
    } catch {
      // Fallback cleanly if localStorage is unavailable or corrupted
    }
    return typeof initialValue === 'function'
      ? (initialValue as () => T)()
      : initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Initial seed write failure is ignored gracefully
    }
  }, [key, storedValue]);

  const setValue = (value: T | ((prev: T) => T)): boolean => {
    const nextValue =
      typeof value === 'function'
        ? (value as (prev: T) => T)(storedValue)
        : value;

    try {
      window.localStorage.setItem(key, JSON.stringify(nextValue));
      setStoredValue(nextValue);
      return true;
    } catch {
      return false;
    }
  };

  return [storedValue, setValue];
}
