import { Collect, useFavorites } from "./collection";
import { tr } from "./i18n";
import { useCompact } from "./useCompact";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cars, carPhoto, link } from "./data";
import {
  Disclosure,
  Eyebrow,
  Icon,
  Photo,
  SelectionLine,
  useSwipe,
  useDialog,
} from "./ui";
import { PhotoSwap } from "./PhotoSwap";
import { reduceMotion, revealCopy, lens } from "./motion";
const types = ["All models", "Saloon", "SUV", "Gran turismo", "Roadster"];
function FilterSheet({
  close,
  children,
  count,
}: {
  close: () => void;
  children: ReactNode;
  count: number;
}) {
  const { ref, dismiss } = useDialog(close);
  return (
    <dialog
      className="filter-sheet"
      aria-label={tr("Model filters")}
      ref={ref}
      onClick={(event) => {
        if (event.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        if (event.clientY < box.top) dismiss();
      }}
    >
      <div className="sheet-head">
        <h2>{tr("Model filters")}</h2>
        <button onClick={dismiss} aria-label={tr("Close panel")}>
          <Icon name="close" />
        </button>
      </div>
      {children}
      <button className="button primary" onClick={dismiss}>
        {tr("View results")} · {count}
      </button>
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
  const favorites = useFavorites();
  const [only, setOnly] = useState(false);
  const [sheet, setSheet] = useState(false),
    [direction, setDirection] = useState(1);
  const [type, setType] = useState(initial),
    [power, setPower] = useState("All"),
    [family, setFamily] = useState("All"),
    [filters, setFilters] = useState(page),
    [index, setIndex] = useState(0);
  const list = cars.filter(
      (c) =>
        (!only || favorites.ids.includes(c.id)) &&
        (type === "All models" || c.shape === type) &&
        (power === "All" || c.power === power) &&
        (family === "All" || c.family === family),
    ),
    c = list[index] || list[0];
  useEffect(() => {
    if (index >= list.length) setIndex(0);
  }, [index, list.length]);
  const step = (n: number) => {
      setDirection(n);
      if (list.length) setIndex((index + n + list.length) % list.length);
    },
    swipe = useSwipe(step);
  const railRef = useRef<HTMLDivElement>(null);
  const railInitialized = useRef(false);
  useEffect(() => {
    const rail = railRef.current;
    const active = rail?.querySelector<HTMLElement>(".active");
    if (!phone || !rail || !active) {
      railInitialized.current = false;
      return;
    }
    rail.scrollTo({
      left:
        rail.scrollLeft +
        active.getBoundingClientRect().left -
        rail.getBoundingClientRect().left -
        (rail.clientWidth - active.clientWidth) / 2,
      behavior:
        railInitialized.current && !reduceMotion() ? "smooth" : "instant",
    });
    railInitialized.current = true;
  }, [phone, c?.id]);
  const rail = (
    <div
      ref={railRef}
      className="model-rail"
      role="group"
      aria-label={tr("Choose a model")}
    >
      {list.map((m, i) => (
        <button
          key={m.id}
          onClick={() => {
            setDirection(i < index ? -1 : 1);
            setIndex(i);
          }}
          className={m.id === c?.id ? "active" : ""}
          aria-pressed={m.id === c?.id}
        >
          {tr(m.name.replace("Audi ", ""))}
          {m.family === "Concept" && <small>{tr("Study")}</small>}
        </button>
      ))}
      <SelectionLine selection={c?.id ?? ""} />
    </div>
  );
  const Head = page ? "h1" : "h2";
  function reset() {
    setOnly(false);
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
      <button
        className="fav-only"
        aria-pressed={only}
        onClick={() => {
          setOnly(!only);
          setIndex(0);
        }}
      >
        {tr("Favourites only")} · {favorites.ids.length}
      </button>
      <button className="plain-link" onClick={reset}>
        {tr("Reset filters")}
      </button>
      <span className="metadata" role="status">
        <span key={list.length} data-motion>
          {tr(list.length + (list.length === 1 ? " model" : " models"))}
        </span>
      </span>
    </div>
  );
  return (
    <section
      className={"range section-pad " + (page ? "range-page" : "")}
      id="range"
    >
      <div ref={revealCopy} className="section-heading">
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
            <SelectionLine selection={type} />
          </div>
        )}
        <button
          className={
            "filter-button " + ((phone ? sheet : filters) ? "filter-open" : "")
          }
          aria-expanded={phone ? sheet : filters}
          onClick={() => (phone ? setSheet(true) : setFilters(!filters))}
        >
          <Icon name="sliders" size={16} />
          {tr("Filters")}
          {(only ||
            power !== "All" ||
            family !== "All" ||
            type !== "All models") && <b aria-hidden="true">•</b>}
        </button>
      </div>
      {phone ? (
        sheet && (
          <FilterSheet close={() => setSheet(false)} count={list.length}>
            {fields}
          </FilterSheet>
        )
      ) : (
        <Disclosure open={filters}>{fields}</Disclosure>
      )}
      {c ? (
        <>
          {phone && rail}
          <div
            ref={lens}
            className="showroom"
            data-direction={direction}
            {...swipe}
          >
            <div className="showroom-copy" key={c.id} data-motion>
              <span className="metadata">
                {tr(
                  c.family === "Concept"
                    ? "Concept study"
                    : c.power + " / " + c.shape,
                )}
              </span>
              <h3 aria-level={page ? 2 : undefined}>{tr(c.name)}</h3>
              <p>{tr(c.line)}</p>
              <a className="underlink" href={link("models/" + c.id)}>
                {tr("Explore model")}
              </a>
            </div>
            <PhotoSwap
              photo={cars.indexOf(c)}
              className="showroom-photo"
              render={(i) => {
                const model = cars[i];
                return (
                  <Photo
                    file={
                      phone && model.id === "concept-c"
                        ? "concept-c-cut.webp"
                        : carPhoto(model)
                    }
                    alt={tr(model.caption)}
                    className={
                      "showroom-car " +
                      (model.id === "concept-c" ? "concept-car" : "")
                    }
                    priority={page}
                    compactFirstFrame={page && phone && model.id === "a5"}
                  />
                );
              }}
            />
            <div className="stage-foot">
              <span>
                <span key={c.id} data-motion>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <i>
                  <b
                    style={{
                      transform: `scaleX(${(index + 1) / list.length})`,
                    }}
                  />
                </i>
                {String(list.length).padStart(2, "0")}
              </span>
              <div className="step-controls">
                <button
                  aria-label={tr("Previous model")}
                  disabled={list.length < 2}
                  onClick={() => step(-1)}
                >
                  <Icon name="back" size={21} />
                </button>
                <button
                  aria-label={tr("Next model")}
                  disabled={list.length < 2}
                  onClick={() => step(1)}
                >
                  <Icon name="forward" size={21} />
                </button>
              </div>
            </div>
          </div>
          {!phone && rail}
          <Collect car={c} />
        </>
      ) : (
        <div className="empty-range" data-motion>
          <h3 aria-level={page ? 2 : undefined}>{tr("No matching models")}</h3>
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
