import { useEffect, useRef, useState, type ReactNode } from "react";
import { tr } from "./i18n";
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
  const [failed, setFailed] = useState<T | null>(null);
  const [attempt, setAttempt] = useState(0);
  const pending = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = pending.current;
    if (!frame) return;
    let active = true;
    const images = [...frame.querySelectorAll("img")];
    const decode = async (image: HTMLImageElement) => {
      // Lazy offscreen images are not guaranteed to start decoding on request.
      image.loading = "eager";
      try {
        await image.decode();
      } catch (error) {
        if (!image.complete || !image.naturalWidth) throw error;
      }
    };
    // A comparison must have both sides decoded before replacing the old view.
    void Promise.all(images.map(decode)).then(
      () => {
        if (!active) return;
        setFailed(null);
        setLayers({ shown: photo, previous: reduceMotion() ? null : shown });
        onShown?.(photo);
      },
      () => {
        if (!active) return;
        if (onFailure) onFailure(shown);
        else setFailed(photo);
      },
    );
    return () => {
      active = false;
    };
  }, [photo, shown, onShown, onFailure, attempt]);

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
    <div
      className={"photo-swap " + className}
      aria-busy={photo !== shown && failed !== photo}
      data-failed={failed === photo || undefined}
    >
      {[...new Set([previous, shown, photo])].map((id) => {
        if (id === null) return null;
        const phase =
          id === shown ? "current" : id === previous ? "old" : "pending";
        return (
          <div
            key={id + ":" + attempt}
            onErrorCapture={() => {
              if (id === shown && shown === photo) setFailed(photo);
            }}
            className="photo-frame"
            ref={id === photo && photo !== shown ? pending : undefined}
            data-frame={phase}
            data-photo={id}
            data-blend={(phase === "current" && previous !== null) || undefined}
            aria-hidden={phase !== "current" || failed === photo || undefined}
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
      {failed === photo && (
        <div className="material-error">
          <span role="status">{tr("Preview unavailable")}</span>
          <button
            className="plain-link"
            onClick={() => {
              setFailed(null);
              setAttempt((count) => count + 1);
            }}
          >
            {tr("Retry")}
          </button>
        </div>
      )}
    </div>
  );
}
