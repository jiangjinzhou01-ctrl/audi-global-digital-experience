import { revealCopy, lens } from "./motion";
import { link } from "./routes";
import { asset } from "./data";
import { tr, locale } from "./i18n";
import { lazy, Suspense, useEffect, useState } from "react";
import { MaterialPhoto } from "./MaterialPhoto";
import { Disclosure, Eyebrow, Icon, SelectionLine, useSwipe } from "./ui";
import {
  currentKey,
  defaults,
  finishes,
  finishLabel,
  loadBuild,
  materials,
  persist,
  selectFinish,
  viewFile,
  views,
} from "./materials";
import type { Build, Material, View } from "./materials";
import { materialTitles, StudyLibrary } from "./StudyLibrary";

const LightRoom = lazy(() => import("./studio/LightRoom"));
export default function Configuration({ page = true }: { page?: boolean }) {
  const [room, showRoom] = useState(false);
  const [build, setBuild] = useState<Build>(loadBuild),
    [view, setView] = useState<View>("front"),
    [tab, setTab] = useState<Material>("paint"),
    [library, setLibrary] = useState(false),
    [storageOK, setStorageOK] = useState(true),
    [summary, setSummary] = useState(false);
  useEffect(() => {
    setStorageOK(persist(currentKey, build));
    if (page && location.hash.includes("?")) {
      const url = new URL(location.href);
      url.hash = "/configure?" + new URLSearchParams(build);
      history.replaceState(history.state, "", url);
    }
  }, [build, page]);
  function reset() {
    setBuild(defaults);
    setView("front");
    setTab("paint");
    setSummary(false);
  }
  function changeView(v: View) {
    setView(v);
    if (v === "interior") setTab("trim");
    else if (tab === "trim") setTab("paint");
  }
  const swipe = useSwipe((n) =>
    changeView(views[(views.indexOf(view) + n + 3) % 3]),
  );
  function chooseTab(t: typeof tab) {
    setTab(t);
    if (t === "trim") setView("interior");
    else if (view === "interior") setView("front");
  }
  const file = viewFile(build, view);
  const options = finishes[tab];
  const active = build[tab];
  const Head = page ? "h1" : "h2";
  return (
    <section
      className={"configuration section-pad " + (page ? "config-page" : "")}
    >
      <div ref={revealCopy} className="section-heading">
        <div>
          <Eyebrow>{tr("Configuration studio")}</Eyebrow>
          <Head>{tr("Your RS e-tron GT.")}</Head>
        </div>
        {!page && (
          <a href={link("configure")} className="underlink">
            {tr("Open the studio")}
          </a>
        )}
      </div>
      <div className="config-grid">
        <div ref={lens} className="config-stage" {...swipe}>
          <MaterialPhoto
            file={file}
            eager={page}
            alt={
              view === "interior"
                ? tr(finishLabel(build, "trim")) +
                  tr(" interior material study")
                : [
                    tr(finishLabel(build, "paint")),
                    "RS e-tron GT performance",
                    tr(finishLabel(build, "wheel")) + tr(" wheels"),
                    tr(view === "rear" ? "Rear" : "Front"),
                  ].join(" · ")
            }
          />
          <div
            className="view-picker"
            role="group"
            aria-label={tr("Vehicle view")}
          >
            {views.map((v) => (
              <button
                key={v}
                aria-pressed={view === v}
                onClick={() => changeView(v)}
              >
                {tr(
                  v === "interior" ? "Detail" : v === "rear" ? "Rear" : "Front",
                )}
              </button>
            ))}
            <SelectionLine selection={view} />
          </div>
        </div>
        <div className="config-controls">
          <span className="metadata">{tr("Photographic material study")}</span>
          <h3 aria-level={page ? 2 : undefined}>
            {tr("RS e-tron GT")}
            <br />
            {tr(" performance")}
          </h3>
          <div className="option-tabs">
            {materials.map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                onClick={() => chooseTab(t)}
              >
                {tr(materialTitles[t])}
              </button>
            ))}
            <SelectionLine selection={tab} />
          </div>
          <div className="swatches" key={tab} data-motion>
            {Object.entries(options).map(([id, label]) => (
              <button
                className={
                  "swatch " + materialTitles[tab].toLowerCase() + "-" + id
                }
                key={tab + id}
                title={tr(label)}
                aria-label={tr(label)}
                aria-pressed={active === id}
                onClick={() =>
                  setBuild((value) => selectFinish(value, tab, id))
                }
              >
                <span
                  className="sample"
                  style={
                    tab === "paint"
                      ? undefined
                      : {
                          backgroundImage: `url("${asset(
                            "config/" +
                              (tab === "trim"
                                ? "interior-" + id
                                : "front-" + build.paint + "-" + id) +
                              ".webp",
                          )}")`,
                        }
                  }
                >
                  {active === id && <Icon name="check" size={17} />}
                </span>
                <span className="swatch-label">{tr(label)}</span>
              </button>
            ))}
          </div>
          <p aria-live="polite" className="finish-name">
            <span key={tab + active} data-motion>
              {tr(finishLabel(build, tab))}
            </span>
          </p>
          <button
            className="summary-trigger"
            aria-expanded={summary}
            onClick={() => setSummary(!summary)}
          >
            {tr("Configuration summary")}
            <Icon name="plus" size={17} />
          </button>
          <Disclosure open={summary}>
            <dl className="summary-list">
              {materials.map((key) => (
                <div key={key}>
                  <dt>{tr(materialTitles[key])}</dt>
                  <dd>{tr(finishLabel(build, key))}</dd>
                </div>
              ))}
            </dl>
          </Disclosure>
          {page && (
            <button className="open-light" onClick={() => showRoom(true)}>
              {locale() === "zh-CN"
                ? "实时光照 · 材质样件"
                : "Real-time material samples"}{" "}
              <Icon name="expand" size={17} />
            </button>
          )}
          <button className="reset" onClick={reset}>
            <Icon name="reset" size={15} />
            {tr("Reset configuration")}
          </button>
        </div>
      </div>
      <div className="studio-tools">
        <p className="caption">
          {tr(
            "Photographic simulation of finishes. Interior detail from a 2021 RS e-tron GT.",
          )}
          {!storageOK &&
            " " + tr("Device storage is unavailable. Keep a share link.")}
        </p>
        <button className="button primary" onClick={() => setLibrary(true)}>
          {tr("Save, compare & share")} <Icon name="next" size={14} />
        </button>
      </div>
      {room && (
        <Suspense
          fallback={<div role="status">{tr("Loading the collection…")}</div>}
        >
          <LightRoom
            build={build}
            apply={setBuild}
            close={() => showRoom(false)}
          />
        </Suspense>
      )}
      {library && (
        <StudyLibrary
          build={build}
          apply={setBuild}
          close={() => setLibrary(false)}
        />
      )}
    </section>
  );
}
