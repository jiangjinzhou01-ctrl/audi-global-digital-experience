import { useEffect, useRef, useState, type ReactNode } from "react";
import { reduceMotion } from "./motion";

export function PhotoSwap<T extends string | number>({
  photo,
  initial = photo,
  className,
  render,
  onShown,
  onFailure,
}: {
  photo: T;
  initial?: T;
  className: string;
  render: (id: T) => ReactNode;
  onShown?: (id: T) => void;
  onFailure?: (shown: T) => void;
}) {
  const [layers, setLayers] = useState<{ shown: T; previous: T | null }>({
    shown: initial,
    previous: null,
  });
  const { shown, previous } = layers;
  const pending = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const image = pending.current?.querySelector("img");
    if (!image) return;
    let active = true;
    const fail = () => {
      if (active) onFailure?.(shown);
    };
    const ready = async () => {
      try {
        await image.decode();
      } catch {
        if (!image.naturalWidth) {
          fail();
          return;
        }
      }
      if (!active) return;
      setLayers({ shown: photo, previous: reduceMotion() ? null : shown });
      onShown?.(photo);
    };
    if (image.complete) {
      if (image.naturalWidth) void ready();
      else fail();
    } else {
      image.addEventListener("load", ready);
      image.addEventListener("error", fail);
    }
    return () => {
      active = false;
      image.removeEventListener("load", ready);
      image.removeEventListener("error", fail);
    };
  }, [photo, shown, onShown, onFailure]);

  useEffect(() => {
    if (previous === null) return;
    // Also release the old image if the motion preference changes mid-fade.
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      if (media.matches) setLayers({ shown, previous: null });
    };
    settle();
    media.addEventListener("change", settle);
    return () => media.removeEventListener("change", settle);
  }, [shown, previous]);

  return (
    <div className={"photo-swap " + className}>
      {[...new Set([previous, shown, photo])].map((id) => {
        if (id === null) return null;
        const phase =
          id === shown ? "current" : id === previous ? "old" : "pending";
        return (
          <div
            key={id}
            className="photo-frame"
            ref={id === photo && photo !== shown ? pending : undefined}
            data-frame={phase}
            data-photo={id}
            data-blend={(phase === "current" && previous !== null) || undefined}
            aria-hidden={phase !== "current" || undefined}
            onAnimationEnd={(event) => {
              if (
                event.target !== event.currentTarget ||
                event.animationName !== "photo-arrive"
              )
                return;
              setLayers((old) =>
                old.shown === id ? { shown: id, previous: null } : old,
              );
            }}
          >
            {render(id)}
          </div>
        );
      })}
    </div>
  );
}
