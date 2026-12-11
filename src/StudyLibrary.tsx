import { useEffect, useState } from "react";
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
} from "./materials";
import type { Build, Slot } from "./materials";
import { Icon, useDialog } from "./ui";

export const materialTitles = {
  paint: "Paint",
  wheel: "Wheels",
  trim: "Interior",
};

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
      <p>{tr("Keep two finishes side by side on this device.")}</p>
      <div className="study-pair">
        {slots.map((slot) => {
          const study = saved[slot];
          const title = tr("Study slot") + " " + slot;
          return (
            <section key={slot} aria-label={title}>
              <h3>{title}</h3>
              {study ? (
                <>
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
                  <button className="plain-link" onClick={() => update(slot)}>
                    {tr("Remove")}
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
        {message && <span key={message} data-motion>{tr(message)}</span>}
      </p>
    </dialog>
  );
}
