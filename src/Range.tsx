import { useState } from "react";
import { cars, carImage, link } from "./data";
import { Eyebrow, Icon, useSwipe } from "./ui";
const types = ["All models", "Saloon", "SUV", "Gran turismo", "Roadster"];
export function Range({
  page = false,
  initial = "All models",
}: {
  page?: boolean;
  initial?: string;
}) {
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
  return (
    <section
      className={"range section-pad " + (page ? "range-page" : "")}
      id="range"
    >
      <div className="section-heading">
        <div>
          <Eyebrow>Model range</Eyebrow>
          <Head>Explore the range.</Head>
        </div>
        {!page && (
          <a href={link("models")} className="underlink">
            View all models
          </a>
        )}
      </div>
      <div className="range-toolbar">
        <div className="range-tabs" role="group" aria-label="Body style">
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
              {t}
            </button>
          ))}
        </div>
        <button
          className={"filter-button " + (filters ? "filter-open" : "")}
          aria-expanded={filters}
          onClick={() => setFilters(!filters)}
        >
          <Icon name="sliders" size={16} />
          Filters{(power !== "All" || family !== "All") && <b>•</b>}
        </button>
      </div>
      {filters && (
        <div className="filter-row">
          <label>
            Powertrain
            <select
              aria-label="Powertrain"
              value={power}
              onChange={(e) => {
                setPower(e.target.value);
                setIndex(0);
              }}
            >
              {["All", "Electric", "Combustion"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Series
            <select
              aria-label="Series"
              value={family}
              onChange={(e) => {
                setFamily(e.target.value);
                setIndex(0);
              }}
            >
              {["All", "A", "Q", "RS", "Concept"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button className="plain-link" onClick={reset}>
            Reset filters
          </button>
          <span className="metadata">{list.length} models</span>
        </div>
      )}
      {c ? (
        <>
          <div
            className={
              "showroom " + (c.id === "concept-c" ? "concept-showroom" : "")
            }
            {...swipe}
          >
            <div className="showroom-copy" key={c.id + "text"}>
              <span className="metadata">
                {c.family === "Concept"
                  ? "Concept study"
                  : c.power + " / " + c.shape}
              </span>
              <h3>{c.name}</h3>
              <p>{c.line}</p>
              <a className="underlink" href={link("models/" + c.id)}>
                Explore model
              </a>
            </div>
            <img
              key={c.id}
              src={carImage(c)}
              alt={c.caption}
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
                  aria-label="Previous model"
                  disabled={list.length < 2}
                  onClick={() => step(-1)}
                >
                  <Icon name="prev" size={15} />
                </button>
                <button
                  aria-label="Next model"
                  disabled={list.length < 2}
                  onClick={() => step(1)}
                >
                  <Icon name="next" size={15} />
                </button>
              </div>
            </div>
          </div>
          <div className="model-rail" aria-label="Choose a model">
            {list.map((m, i) => (
              <button
                key={m.id}
                onClick={() => setIndex(i)}
                className={i === index ? "active" : ""}
                aria-pressed={i === index}
              >
                {m.name.replace("Audi ", "")}
                {m.family === "Concept" && <small>Study</small>}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="empty-range">
          <h3>No matching models</h3>
          <p>
            Change the body style, powertrain or series to explore another
            combination.
          </p>
          <button className="button primary" onClick={reset}>
            Show all models
          </button>
        </div>
      )}
    </section>
  );
}
