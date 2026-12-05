import { useSyncExternalStore } from "react";
const compact = matchMedia(
  "(max-width: 700px), (max-height: 500px) and (max-width: 950px)",
);
const subscribe = (notify: () => void) => {
  compact.addEventListener("change", notify);
  return () => compact.removeEventListener("change", notify);
};
export const useCompact = () =>
  useSyncExternalStore(subscribe, () => compact.matches);
