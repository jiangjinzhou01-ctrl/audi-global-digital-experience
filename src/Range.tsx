import { tr } from "./i18n";
import { useCompact } from "./useCompact";
import { useState, type ReactNode } from "react";
import { cars, asset, carImage, link } from "./data";
import { Eyebrow, Icon, useSwipe, useDialog } from "./ui";
const types = ["All models", "Saloon", "SUV", "Gran turismo", "Roadster"];
function FilterSheet({
  close,
  children,
}: {
  close: () => void;
  children: ReactNode;
}) {
  const ref = useDialog(close);
  return (
    <dialog className="filter-sheet" aria-label={tr("Model filters")} ref={ref}>
      <div className="sheet-head">
        <h2>{tr("Model filters")}</h2>
        <button onClick={close} aria-label={tr("Close panel")}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Range({
  page = false,
  initial = "All models",
}: {
  page?: boolean;
  initial?: string;
}) {
  const phone = useCompact();
  const [sheet, setSheet] = useState(false),
    [direction, setDirection] = useState(1);
  const [type, setType] = useState(initial),
    [power, setPower] = useState("All"),
    [family, setFamily] = useState("All"),
    [filters, setFilters] = useState(page),
    [index, setIndex] = useState(0);
  const list = cars.filter(
      (c) =>
        (type === "All models" || c.shape === type) &&
        (power === "All" || c.power === power) &&
        (family === "All" || c.family === family),
    ),
    c = list[index] || list[0];
  const step = (n: number) => {
      setDirection(n);
      if (list.length) setIndex((index + n + list.length) % list.length);
    },
    swipe = useSwipe(step);
  const Head = page ? "h1" : "h2";
  function reset() {
    setType("All models");
    setPower("All");
    setFamily("All");
    setIndex(0);
  }
  const fields = (
    <div className="filter-row">
      {phone && (
        <label>
          {tr("Body style")}
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setIndex(0);
            }}
          >
            {types.map((x) => (
              <option value={x} key={x}>
                {tr(x)}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        {tr("Powertrain")}
        <select
          aria-label={tr("Powertrain")}
          value={power}
          onChange={(e) => {
            setPower(e.target.value);
            setIndex(0);
          }}
        >
          {["All", "Electric", "Combustion"].map((x) => (
            <option key={x} value={x}>
              {tr(x)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {tr("Series")}
        <select
          aria-label={tr("Series")}
          value={family}
          onChange={(e) => {
            setFamily(e.target.value);
            setIndex(0);
          }}
        >
          {["All", "A", "Q", "RS", "Concept"].map((x) => (
            <option key={x} value={x}>
              {tr(x)}
            </option>
          ))}
        </select>
      </label>
      <button className="plain-link" onClick={reset}>
        {tr("Reset filters")}
      </button>
      <span className="metadata">{tr(list.length + " models")}</span>
    </div>
  );
  return (
    <section
      className={"range section-pad " + (page ? "range-page" : "")}
      id="range"
    >
      <div className="section-heading">
        <div>
          <Eyebrow>{tr("Model range")}</Eyebrow>
          <Head>{tr("Explore the range.")}</Head>
        </div>
        {!page && (
          <a href={link("models")} className="underlink">
            {tr("View all models")}
          </a>
        )}
      </div>
      <div className="range-toolbar">
        {phone ? (
          <span className="range-selection">
            {tr(
              [type, power, family]
                .filter((x, i) => i === 0 || x !== "All")
                .join(" / "),
            )}
          </span>
        ) : (
          <div
            className="range-tabs"
            role="group"
            aria-label={tr("Body style")}
          >
            {types.map((t) => (
              <button
                key={t}
                aria-pressed={t === type}
                className={type === t ? "active" : ""}
                onClick={() => {
                  setType(t);
                  setIndex(0);
                }}
              >
                {tr(t)}
              </button>
            ))}
          </div>
        )}
        <button
          className={"filter-button " + (filters ? "filter-open" : "")}
          aria-expanded={phone ? sheet : filters}
          onClick={() => (phone ? setSheet(true) : setFilters(!filters))}
        >
          <Icon name="sliders" size={16} />
          {tr("Filters")}
          {(power !== "All" || family !== "All" || type !== "All models") && (
            <b aria-hidden="true">•</b>
          )}
        </button>
      </div>
      {phone
        ? sheet && (
            <FilterSheet close={() => setSheet(false)}>
              {fields}
              <button
                className="button primary"
                onClick={() => setSheet(false)}
              >
                {tr("View results")}
              </button>
            </FilterSheet>
          )
        : filters && fields}
      {c ? (
        <>
          <div
            className={
              "showroom " + (c.id === "concept-c" ? "concept-showroom" : "")
            }
            data-direction={direction}
            {...swipe}
          >
            <div className="showroom-copy">
              <span className="metadata">
                {tr(
                  c.family === "Concept"
                    ? "Concept study"
                    : c.power + " / " + c.shape,
                )}
              </span>
              <h3>{tr(c.name)}</h3>
              <p>{tr(c.line)}</p>
              <a className="underlink" href={link("models/" + c.id)}>
                {tr("Explore model")}
              </a>
            </div>
            <img
              key={c.id}
              src={
                phone && c.id === "concept-c"
                  ? asset("concept-c-cut.webp")
                  : carImage(c)
              }
              alt={tr(c.caption)}
              loading="lazy"
              className="showroom-car"
            />
            <div className="stage-foot">
              <span>
                {String(index + 1).padStart(2, "0")} <i />{" "}
                {String(list.length).padStart(2, "0")}
              </span>
              <div className="step-controls">
                <button
                  aria-label={tr("Previous model")}
                  disabled={list.length < 2}
                  onClick={() => step(-1)}
                >
                  <Icon name="prev" size={15} />
                </button>
                <button
                  aria-label={tr("Next model")}
                  disabled={list.length < 2}
                  onClick={() => step(1)}
                >
                  <Icon name="next" size={15} />
                </button>
              </div>
            </div>
          </div>
          {!phone && (
            <div className="model-rail" aria-label={tr("Choose a model")}>
              {list.map((m, i) => (
                <button
                  key={m.id}
                  onClick={() => setIndex(i)}
                  className={i === index ? "active" : ""}
                  aria-pressed={i === index}
                >
                  {tr(m.name.replace("Audi ", ""))}
                  {m.family === "Concept" && <small>{tr("Study")}</small>}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="empty-range">
          <h3>{tr("No matching models")}</h3>
          <p>
            {tr(
              "Change the body style, powertrain or series to explore another combination.",
            )}
          </p>
          <button className="button primary" onClick={reset}>
            {tr("Show all models")}
          </button>
        </div>
      )}
    </section>
  );
}
