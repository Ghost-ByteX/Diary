import { useEffect, useRef } from 'react';

interface BackHandlerEntry {
  id: symbol;
  handler: () => void;
}

const backHandlerStack: BackHandlerEntry[] = [];

export function dispatchOpenOverlayBackHandler(): boolean {
  const top = backHandlerStack[backHandlerStack.length - 1];
  if (!top) return false;
  top.handler();
  return true;
}

export function useAndroidBackHandler(active: boolean, handler: () => void): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!active) return;

    const id = Symbol('back-handler');
    backHandlerStack.push({
      id,
      handler: () => handlerRef.current(),
    });

    return () => {
      const idx = backHandlerStack.findIndex((entry) => entry.id === id);
      if (idx >= 0) {
        backHandlerStack.splice(idx, 1);
      }
    };
  }, [active]);
}
