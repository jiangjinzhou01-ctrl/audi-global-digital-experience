import { tr } from "./i18n";
import { useEffect, useState } from "react";
import { MaterialPhoto } from "./MaterialPhoto";
import { Eyebrow, Icon, useSwipe } from "./ui";
const paints = { green: "Bedford green", silver: "Silver", red: "Carmine red" },
  wheels = { graphite: "Graphite", silver: "Bright machined" },
  trims = { anthracite: "Anthracite", cognac: "Cognac" };
type Build = {
  paint: keyof typeof paints;
  wheel: keyof typeof wheels;
  trim: keyof typeof trims;
};
const defaults: Build = {
  paint: "green",
  wheel: "graphite",
  trim: "anthracite",
};
function restore(): Build {
  try {
    const b = JSON.parse(localStorage.getItem("audi-material-study") || "null");
    if (
      b &&
      Object.hasOwn(paints, b.paint) &&
      Object.hasOwn(wheels, b.wheel) &&
      Object.hasOwn(trims, b.trim)
    )
      return { paint: b.paint, wheel: b.wheel, trim: b.trim };
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
  return defaults;
}
const views = ["front", "rear", "interior"] as const;
type View = (typeof views)[number];
export default function Configuration({ page = true }: { page?: boolean }) {
  const [build, setBuild] = useState<Build>(restore),
    [view, setView] = useState<View>("front"),
    [tab, setTab] = useState<"Paint" | "Wheels" | "Interior">("Paint"),
    [summary, setSummary] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem("audi-material-study", JSON.stringify(build));
    } catch {
      /* The studio also works entirely in memory. */
    }
  }, [build]);
  function reset() {
    setBuild(defaults);
    setView("front");
    setTab("Paint");
    setSummary(false);
  }
  function changeView(v: View) {
    setView(v);
    if (v === "interior") setTab("Interior");
    else if (tab === "Interior") setTab("Paint");
  }
  const swipe = useSwipe((n) =>
    changeView(views[(views.indexOf(view) + n + 3) % 3]),
  );
  function chooseTab(t: typeof tab) {
    setTab(t);
    if (t === "Interior") setView("interior");
    else if (view === "interior") setView("front");
  }
  const file =
    view === "interior"
      ? "interior-" + build.trim
      : view + "-" + build.paint + "-" + build.wheel;
  const options = tab === "Paint" ? paints : tab === "Wheels" ? wheels : trims;
  const active =
    tab === "Paint" ? build.paint : tab === "Wheels" ? build.wheel : build.trim;
  const select = (id: string) =>
    setBuild((b) =>
      tab === "Paint"
        ? { ...b, paint: id as Build["paint"] }
        : tab === "Wheels"
          ? { ...b, wheel: id as Build["wheel"] }
          : { ...b, trim: id as Build["trim"] },
    );
  const Head = page ? "h1" : "h2";
  return (
    <section
      className={"configuration section-pad " + (page ? "config-page" : "")}
    >
      <div className="section-heading">
        <div>
          <Eyebrow>{tr("Configuration studio")}</Eyebrow>
          <Head>{tr("Your RS e-tron GT.")}</Head>
        </div>
        {!page && (
          <a href="#/configure" className="underlink">
            {tr("Open the studio")}
          </a>
        )}
      </div>
      <div className="config-grid">
        <div className="config-stage" {...swipe}>
          <MaterialPhoto
            file={file}
            neighbors={
              view === "interior"
                ? Object.keys(trims).map((id) => "interior-" + id)
                : tab === "Paint"
                  ? Object.keys(paints).map(
                      (id) => view + "-" + id + "-" + build.wheel,
                    )
                  : Object.keys(wheels).map(
                      (id) => view + "-" + build.paint + "-" + id,
                    )
            }
            alt={
              view === "interior"
                ? tr(trims[build.trim]) + tr(" interior material study")
                : [
                    tr(paints[build.paint]),
                    "RS e-tron GT performance",
                    tr(wheels[build.wheel]) + tr(" wheels"),
                    tr(view === "rear" ? "Rear" : "Front"),
                  ].join(" · ")
            }
          />
          <div className="view-picker" aria-label={tr("Vehicle view")}>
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
          </div>
        </div>
        <div className="config-controls">
          <span className="metadata">{tr("Photographic material study")}</span>
          <h3>
            {tr("RS e-tron GT")}
            <br />
            {tr(" performance")}
          </h3>
          <div className="option-tabs">
            {(["Paint", "Wheels", "Interior"] as const).map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                onClick={() => chooseTab(t)}
              >
                {tr(t)}
              </button>
            ))}
          </div>
          <div className="swatches">
            {Object.entries(options).map(([id, label]) => (
              <button
                className={"swatch " + tab.toLowerCase() + "-" + id}
                key={tab + id}
                title={tr(label)}
                aria-label={tr(label)}
                aria-pressed={active === id}
                onClick={() => select(id)}
              >
                {active === id && <Icon name="check" size={17} />}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="finish-name">
            {tr(Object.entries(options).find(([id]) => id === active)?.[1])}
          </p>
          <button
            className="summary-trigger"
            aria-expanded={summary}
            onClick={() => setSummary(!summary)}
          >
            {tr("Configuration summary")}
            <Icon name={summary ? "minus" : "plus"} size={17} />
          </button>
          {summary && (
            <dl className="summary-list">
              {[
                ["Paint", paints[build.paint]],
                ["Wheels", wheels[build.wheel]],
                ["Interior", trims[build.trim]],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{tr(k)}</dt>
                  <dd>{tr(v)}</dd>
                </div>
              ))}
            </dl>
          )}
          <button className="reset" onClick={reset}>
            <Icon name="reset" size={15} />
            {tr("Reset configuration")}
          </button>
        </div>
      </div>
      <p className="caption">
        {tr(
          "Illustrative finishes. Interior detail photographed on a 2021 RS e-tron GT. Your selections are saved on this device.",
        )}
      </p>
    </section>
  );
}
