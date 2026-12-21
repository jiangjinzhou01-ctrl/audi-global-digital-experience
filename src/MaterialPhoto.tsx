import { tr } from "./i18n";
import { useEffect, useRef, useState } from "react";
import { asset } from "./data";
import { reduceMotion } from "./motion";

type Frame = { file: string; alt: string };
type Layers = { current: Frame | null; previous: Frame | null };
const photo = (file: string) => asset("config/" + file + ".webp");

export function MaterialPhoto({
  file,
  alt,
  eager = false,
}: Frame & { eager?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(eager);
  const [layers, setLayers] = useState<Layers>({
    current: null,
    previous: null,
  });
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState("");

  useEffect(() => {
    if (eager) return;
    if (!window.IntersectionObserver) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, [eager]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    const image = new Image();
    image.fetchPriority = eager ? "high" : "auto";
    image.onerror = () => {
      if (active) setFailed(file);
    };
    image.onload = async () => {
      try {
        await image.decode();
      } catch {
        // Some engines reject decode() for a loaded surface.
        if (!image.complete || !image.naturalWidth) {
          if (active) setFailed(file);
          return;
        }
      }
      if (!active) return;
      setFailed("");
      setLayers((old) => ({
        current: { file, alt },
        previous: reduceMotion()
          ? null
          : old.current?.file === file
            ? old.previous
            : old.current,
      }));
    };
    image.src = photo(file);
    return () => {
      active = false;
      image.onload = null;
      image.onerror = null;
    };
  }, [file, alt, visible, eager, attempt]);

  return (
    <div
      className="material-photo"
      ref={box}
      aria-busy={layers.current?.file !== file && failed !== file}
    >
      {[layers.previous, layers.current].map(
        (frame) =>
          frame && (
            <img
              key={frame.file}
              src={photo(frame.file)}
              fetchPriority={
                eager && frame === layers.current ? "high" : undefined
              }
              className={
                frame === layers.current ? "material-current" : undefined
              }
              alt={frame === layers.current ? frame.alt : ""}
              onAnimationEnd={() =>
                setLayers((old) =>
                  old.current === frame
                    ? { current: old.current, previous: null }
                    : old,
                )
              }
            />
          ),
      )}
      {failed === file && (
        <div className="material-error">
          <span role="status">{tr("Preview unavailable")}</span>
          <button
            className="plain-link"
            onClick={() => setAttempt((n) => n + 1)}
          >
            {tr("Retry")}
          </button>
        </div>
      )}
    </div>
  );
}
