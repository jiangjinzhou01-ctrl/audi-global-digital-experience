import { useEffect, useState } from "react";
import { PhotoSwap } from "./PhotoSwap";
import { asset } from "./data";
import { locale, tr } from "./i18n";
import {
  finishLabel,
  libraryKey,
  loadLibrary,
  materials,
  persist,
  shareUrl,
  slots,
  viewFile,
} from "./materials";
import type { Build, Slot, View } from "./materials";
import { Icon, SelectionLine, useDialog } from "./ui";

export const materialTitles = {
  paint: "Paint",
  wheel: "Wheels",
  trim: "Interior",
};

function StudyComparison({ left, right }: { left: Build; right: Build }) {
  const [view, setView] = useState<View>("front");
  const [split, setSplit] = useState(50);
  const exterior = left.paint !== right.paint || left.wheel !== right.wheel;
  const interior = left.trim !== right.trim;
  if (!exterior && !interior) return <p>{tr("These two studies match.")}</p>;
  const available: View[] = exterior ? ["front", "rear"] : [];
  if (interior) available.push("interior");
  const selected = available.includes(view) ? view : available[0];

  return (
    <div className="compare">
      <div className="compare-stage">
        <PhotoSwap
          className="compare-photo"
          photo={selected}
          render={(frame) =>
            [left, right].map((build, index) => (
              <img
                key={index}
                alt=""
                width="500"
                height="300"
                src={asset("config/" + viewFile(build, frame) + ".webp")}
                style={
                  index ? { clipPath: `inset(0 0 0 ${split}%)` } : undefined
                }
              />
            ))
          }
        />
        <span
          className="compare-edge"
          style={{ left: split + "%" }}
          aria-hidden="true"
        >
          <Icon name="prev" size={16} />
          <Icon name="next" size={16} />
        </span>
        <span className="compare-a" aria-hidden="true">
          A
        </span>
        <span className="compare-b" aria-hidden="true">
          B
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label={tr("Compare studies A and B")}
          aria-valuetext={`A ${split}% · B ${100 - split}%`}
          onChange={(event) => setSplit(event.currentTarget.valueAsNumber)}
        />
      </div>
      {available.length > 1 && (
        <div
          className="option-tabs"
          role="group"
          aria-label={tr("Vehicle view")}
        >
          {available.map((v) => (
            <button
              key={v}
              aria-pressed={selected === v}
              onClick={() => setView(v)}
            >
              {tr(
                v === "interior" ? "Detail" : v === "rear" ? "Rear" : "Front",
              )}
            </button>
          ))}
          <SelectionLine selection={selected} />
        </div>
      )}
    </div>
  );
}

export function StudyLibrary({
  build,
  apply,
  close,
}: {
  build: Build;
  apply: (value: Build) => void;
  close: () => void;
}) {
  const { ref: dialog, dismiss } = useDialog(close);
  const [saved, setSaved] = useState(loadLibrary);
  const [message, setMessage] = useState("");
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === null || event.key === libraryKey)
        setSaved(loadLibrary());
    }
    addEventListener("storage", sync);
    return () => removeEventListener("storage", sync);
  }, []);
  function update(slot: Slot, value?: Build) {
    const next = { ...loadLibrary(), [slot]: value };
    const stored = persist(libraryKey, next);
    setSaved(stored ? next : { ...saved, [slot]: value });
    setMessage(
      stored
        ? value
          ? "Study saved."
          : "Study removed."
        : "Device storage is unavailable. Keep a share link.",
    );
  }
  const url = shareUrl(build, locale());
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied.");
    } catch {
      const field = dialog.current?.querySelector("input");
      field?.focus();
      field?.select();
      setMessage("Select and copy the link.");
    }
  }
  return (
    <dialog
      ref={dialog}
      className="study-library"
      aria-labelledby="studies-title"
    >
      <div className="study-heading">
        <h2 id="studies-title">{tr("Saved studies")}</h2>
        <button
          className="icon-button"
          onClick={dismiss}
          aria-label={tr("Close panel")}
        >
          <Icon name="close" />
        </button>
      </div>
      {saved.A && saved.B ? (
        <StudyComparison
          left={saved.A}
          right={saved.B}
          key={JSON.stringify([saved.A, saved.B])}
        />
      ) : (
        <p>
          {tr(
            "Save two different studies to compare their finishes with a slider.",
          )}
        </p>
      )}
      <div className="study-pair">
        {slots.map((slot) => {
          const study = saved[slot];
          const title = tr("Study slot") + " " + slot;
          return (
            <section key={slot} aria-label={title}>
              <div className="slot-heading">
                <h3>{locale() === "en" ? "Study " + slot : title}</h3>
                {study && (
                  <button className="plain-link" onClick={() => update(slot)}>
                    {tr("Remove")}
                  </button>
                )}
              </div>
              {study ? (
                <>
                  {!(saved.A && saved.B) && (
                    <img
                      width="500"
                      height="300"
                      src={asset(
                        "config/front-" +
                          study.paint +
                          "-" +
                          study.wheel +
                          ".webp",
                      )}
                      alt={tr(finishLabel(study, "paint"))}
                    />
                  )}
                  <dl>
                    {materials.map((key) => (
                      <div
                        key={key}
                        className={
                          saved.A && saved.B && saved.A[key] !== saved.B[key]
                            ? "different"
                            : undefined
                        }
                      >
                        <dt>{tr(materialTitles[key])}</dt>
                        <dd>{tr(finishLabel(study, key))}</dd>
                      </div>
                    ))}
                  </dl>
                  <button
                    className="studio-action"
                    onClick={() => {
                      apply(study);
                      dismiss();
                    }}
                  >
                    {tr("Apply study")}
                  </button>
                </>
              ) : (
                <p className="unused-slot">{tr("Empty slot")}</p>
              )}
              <button
                className="studio-save"
                onClick={() => update(slot, build)}
              >
                {tr(study ? "Replace with current" : "Save current finish")}
              </button>
            </section>
          );
        })}
      </div>
      <label className="share-label" htmlFor="study-share">
        {tr("Share current finish")}
      </label>
      <div className="share-row">
        <input
          id="study-share"
          type="url"
          readOnly
          value={url}
          onFocus={(event) => event.target.select()}
        />
        <button className="studio-action" onClick={copy}>
          {tr("Copy link")}
        </button>
      </div>
      <p className="studio-status" role="status">
        {message && (
          <span key={message} data-motion>
            {tr(message)}
          </span>
        )}
      </p>
    </dialog>
  );
}
