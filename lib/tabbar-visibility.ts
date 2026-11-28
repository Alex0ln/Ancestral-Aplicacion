// Control simple de visibilidad de la barra de pestañas (splash/onboarding)
import { useSyncExternalStore } from 'react';

let visible = false;
const listeners = new Set<() => void>();

export function setTabBarVisible(v: boolean) {
  visible = v;
  listeners.forEach((l) => l());
}

export function useTabBarVisible() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => visible,
  );
}
