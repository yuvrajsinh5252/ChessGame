// useStore.ts
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

const useStore = <T, F>(
  store: (callback: (state: T) => unknown) => unknown,
  callback: (state: T) => F
) => {
  const result = store(callback) as F;
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return isClient ? result : undefined;
};

export default useStore;
