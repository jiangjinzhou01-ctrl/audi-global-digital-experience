import { useSyncExternalStore } from "react";
import { cars, link, type Car } from "./data";
import { locale, tr } from "./i18n";

export function validIds(raw: unknown, limit = 6) {
  if (!Array.isArray(raw)) return [];
  return [
    ...new Set(raw.filter((id): id is string => cars.some((c) => c.id === id))),
  ].slice(0, limit);
}
function store(key: string, limit: number) {
  const read = () => {
    try {
      return validIds(JSON.parse(localStorage.getItem(key) ?? "[]"), limit);
    } catch {
      return [];
    }
  };
  let state = read(),
    ephemeral = false;
  const listeners = new Set<() => void>();
  function notify() {
    listeners.forEach((f) => f());
  }
  function sync(e: StorageEvent) {
    if (e.key === key || e.key === null) {
      state = read();
      notify();
    }
  }
  function subscribe(f: () => void) {
    listeners.add(f);
    if (listeners.size === 1) window.addEventListener("storage", sync);
    return () => {
      listeners.delete(f);
      if (!listeners.size) window.removeEventListener("storage", sync);
    };
  }
  function set(ids: string[]) {
    state = validIds(ids, limit);
    try {
      localStorage.setItem(key, JSON.stringify(state));
      ephemeral = false;
    } catch {
      ephemeral = true;
    }
    notify();
  }
  return function useList() {
    const ids = useSyncExternalStore(subscribe, () => state);
    return {
      ids,
      set,
      ephemeral,
      toggle: (id: string) =>
        set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]),
    };
  };
}
export const useFavorites = store("audi-favorites-v4", 6);
export const useComparison = store("audi-comparison-v4", 3);
export function Collect({ car }: { car: Car }) {
  const favorites = useFavorites(),
    compare = useComparison();
  const liked = favorites.ids.includes(car.id),
    checked = compare.ids.includes(car.id);
  const zh = locale() === "zh-CN";
  const full = compare.ids.length === 3 && !checked;
  return (
    <div className="collect">
      <button
        aria-pressed={liked}
        onClick={() => favorites.toggle(car.id)}
        aria-label={tr("Favourite") + " · " + tr(car.name)}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          width="19"
          height="19"
          fill={liked ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.55"
        >
          <path d="M12 21 3 12C-3 5 6-2 12 6c6-8 15-1 9 6Z" />
        </svg>
        {tr(liked ? "Saved model" : "Favourite")}
      </button>
      <button
        disabled={full}
        aria-pressed={checked}
        onClick={() => compare.toggle(car.id)}
      >
        {full
          ? zh
            ? "已达上限"
            : "Limit reached"
          : checked
            ? tr("Remove from comparison")
            : tr("Add to comparison")}
      </button>
      <a href={link("compare")}>
        {tr("Compare")} ({compare.ids.length})
      </a>
      {(favorites.ephemeral || compare.ephemeral) && (
        <small role="status">
          {zh ? "仅本次浏览可用" : "Saved for this visit only"}
        </small>
      )}
    </div>
  );
}
