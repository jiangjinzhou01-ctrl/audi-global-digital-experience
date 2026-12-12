import { revealCopy, lens } from "./motion";
import { useState } from "react";
import { tr } from "./i18n";
import { asset } from "./data";
import { Icon, Photo, useDialog, useSwipe } from "./ui";
import { PhotoSwap } from "./PhotoSwap";

type Frame = { file: string; caption: string };
export function Lightbox({
  frames,
  initial,
  close,
}: {
  frames: Frame[];
  initial: number;
  close: () => void;
}) {
  const [n, setN] = useState(initial),
    { ref, dismiss } = useDialog(close);
  const step = (v: number) =>
      setN((x) => (x + v + frames.length) % frames.length),
    swipe = useSwipe(step);
  return (
    <dialog
      aria-label={tr("Photography viewer")}
      className="lightbox"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <button
        className="lightbox-close"
        aria-label={tr("Close image")}
        onClick={dismiss}
      >
        <Icon name="close" />
      </button>
      <PhotoSwap
        className="lightbox-photo"
        photo={n}
        render={(index) => (
          <img
            {...swipe}
            src={asset(frames[index].file)}
            alt={tr(frames[index].caption)}
          />
        )}
      />
      <div className="lightbox-foot">
        <span key={n} data-motion>
          {tr(frames[n].caption)}
        </span>
        <div className="step-controls">
          <button
            aria-label={tr("Previous photograph")}
            onClick={() => step(-1)}
          >
            <Icon name="back" />
          </button>
          <span>
            {n + 1} / {frames.length}
          </span>
          <button aria-label={tr("Next photograph")} onClick={() => step(1)}>
            <Icon name="forward" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
export function Gallery({ title, frames }: { title: string; frames: Frame[] }) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section ref={revealCopy} className="gallery section-pad">
      <h2>{tr(title)}</h2>
      <div className="gallery-grid">
        {frames.map((f, i) => (
          <button
            key={f.file}
            onClick={() => setActive(i)}
            aria-label={tr("Enlarge photograph · " + f.caption)}
          >
            <div ref={lens} className="gallery-frame reveal">
              <Photo file={f.file} alt={tr(f.caption)} />
              <i>
                <Icon name="plus" size={19} />
              </i>
            </div>
            <span>{tr(f.caption)}</span>
          </button>
        ))}
      </div>
      {active !== null && (
        <Lightbox
          frames={frames}
          initial={active}
          close={() => setActive(null)}
        />
      )}
    </section>
  );
}
