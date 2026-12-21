import { Collect } from "./collection";
import { DataTable } from "./Compare";
import { tr } from "./i18n";
import { asset, cars, carPhoto, link, technicalSource } from "./data";
import { figures } from "./specs";
import { Stats } from "./Stats";
import { lens, revealCopy } from "./motion";
import { Eyebrow, Icon, Btn, Photo } from "./ui";
import { Gallery } from "./Gallery";

const gtFrames = [
  {
    file: "detail-headlight.webp",
    caption: "RS e-tron GT performance · headlamp",
  },
  {
    file: "detail-surfacing.webp",
    caption: "RS e-tron GT performance · rear bodywork",
  },
];
const cFrames = [
  { file: "concept-wheel.webp", caption: "Concept C · wheel detail" },
  { file: "concept-architecture.webp", caption: "Concept C · vertical frame" },
];
const albums: Record<string, { file: string; caption: string }[]> = {
  a5: [
    { file: "a5-night.webp", caption: "Audi A5 · night study" },
    { file: "a5-cabin.webp", caption: "Audi A5 Avant B10 · cockpit" },
    { file: "a5-rear.webp", caption: "Audi A5 · rear view" },
    { file: "a5.webp", caption: "Audi A5 · S line" },
  ],
  a6: [
    { file: "a6.webp", caption: "Audi A6 · front view" },
    { file: "a6-rear.webp", caption: "Audi A6 · rear view" },
    { file: "a6-cabin.webp", caption: "Audi A6 · cockpit" },
    { file: "a6-seat.webp", caption: "Audi A6 · driver’s seat" },
    { file: "a6l-cabin.webp", caption: "Audi A6L · China · cockpit" },
    { file: "a6-light.webp", caption: "Audi A6 · rear lighting" },
  ],
  q5: [
    { file: "q5-rear.webp", caption: "Audi Q5 · rear view" },
    { file: "q5-cabin.webp", caption: "Audi Q5 · cockpit" },
  ],
  q6: [
    { file: "q6.webp", caption: "Audi Q6 e-tron · exterior" },
    { file: "cockpit.webp", caption: "Audi Q6 e-tron · cockpit" },
  ],
  "rs-gt": [
    ...gtFrames,
    { file: "detail-cockpit.webp", caption: "Audi e-tron GT · 2023" },
    { file: "detail-switchgear.webp", caption: "RS e-tron GT · 2021" },
  ],
  "concept-c": [
    ...cFrames,
    { file: "concept-fin.webp", caption: "Concept C · rear deck" },
    { file: "concept-roof.webp", caption: "Concept C · roofline" },
  ],
};
export function ModelDetail({ id }: { id: string }) {
  const car = cars.find((c) => c.id === id);
  if (!car) return <NotFound />;
  const spec = figures[id];
  const related = cars
    .filter(
      (c) => c.id !== id && (c.shape === car.shape || c.power === car.power),
    )
    .sort(
      (a, b) =>
        Number(b.family === car.family) - Number(a.family === car.family),
    )
    .slice(0, 2);
  const isRS = id === "rs-gt",
    concept = id === "concept-c";
  return (
    <div className={"portrait portrait-" + car.family + " portrait-" + id}>
      <section
        data-tone={isRS ? "dark" : undefined}
        className={
          "model-intro section-pad " + (concept ? "model-concept" : "")
        }
      >
        <a className="crumb" href={link("models")}>
          {tr("Models ")}
          <span>/</span> {tr(car.name)}
        </a>
        <div ref={lens} className="model-layout">
          {!concept && (
            <span className="imprint" aria-hidden="true">
              {car.family === "RS" ? "RS" : id.toUpperCase()}
            </span>
          )}
          <div ref={revealCopy}>
            <Eyebrow sport={isRS}>
              {tr(concept ? "Design study" : car.shape + " / " + car.power)}
            </Eyebrow>
            <h1>
              {isRS ? (
                <>
                  {tr("Audi RS")} <span>e-tron GT</span>
                </>
              ) : (
                tr(car.name)
              )}
              {isRS && <small>{tr("performance")}</small>}
            </h1>
            <p className="lead">{tr(car.line)}</p>
            <Btn
              to={
                isRS
                  ? "configure"
                  : concept
                    ? "discover"
                    : car.power === "Electric"
                      ? "electric"
                      : "technology"
              }
            >
              {tr(
                isRS
                  ? "Configure this model"
                  : concept
                    ? "Explore the design"
                    : car.power === "Electric"
                      ? "Explore Audi electric"
                      : "Explore the engineering",
              )}
            </Btn>
          </div>
          <picture className="lead-photo">
            <source
              media="(max-width: 700px)"
              type="image/avif"
              srcSet={asset(
                "compact/" + carPhoto(car).replace(".webp", "-960.avif"),
              )}
            />
            <Photo
              file={carPhoto(car)}
              alt={tr(car.caption)}
              priority
              sizes="(max-width:900px) 92vw, 55vw"
            />
          </picture>
        </div>
        <div className="model-base">
          <Collect car={car} />
          <button
            type="button"
            className="profile-jump"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById("profile")?.focus();
            }}
          >
            {tr("Model profile")} <Icon name="scroll" size={16} />
          </button>
        </div>
      </section>
      {isRS && <Stats />}
      <section
        id="profile"
        tabIndex={-1}
        className="editorial-intro section-pad"
      >
        <div className="profile-key">
          <Eyebrow>
            {tr(concept ? "Design philosophy" : "Model profile")}
          </Eyebrow>
          {spec ? (
            <>
              <strong>
                {spec.electric?.range ?? spec.wheelbase}{" "}
                <small>{spec.electric ? "km" : "mm"}</small>
              </strong>
              <span>
                {tr(
                  spec.electric
                    ? "Combined range · WLTP"
                    : "Wheelbase at full load",
                )}
              </span>
              <small>{spec.version} · DE</small>
            </>
          ) : (
            <strong>2025</strong>
          )}
        </div>
        <div ref={revealCopy}>
          <h2>
            {tr(
              concept
                ? "A new point of view."
                : isRS
                  ? "The electric grand tourer."
                  : (
                      {
                        a5: "The roofline of a coupé.",
                        a6: "A line across the rear.",
                        q5: "A higher eye point.",
                        q6: "Space between the axles.",
                      } as Record<string, string>
                    )[id],
            )}
          </h2>
          <p>{tr(car.detail)}</p>
          {isRS && (
            <a
              className="underlink"
              href={technicalSource}
              target="_blank"
              rel="noreferrer"
            >
              {tr("Audi technical reference")}
            </a>
          )}
        </div>
      </section>
      <Gallery
        title={tr(isRS ? "A closer look." : "In detail.")}
        frames={albums[id]}
      />
      <DataTable models={[car]} />
      <section className="related section-pad">
        <span className="metadata">{tr("Related models")}</span>
        {related.map((m) => (
          <a href={link("models/" + m.id)} key={m.id}>
            <Photo
              file={m.id === "concept-c" ? "concept-c-cut.webp" : carPhoto(m)}
              sizes="160px"
              alt=""
            />
            {tr(m.name)}
            <Icon name="forward" size={23} />
          </a>
        ))}
      </section>
    </div>
  );
}
export function Sport() {
  return (
    <>
      <section ref={lens} className="story-hero sport-story" data-tone="dark">
        <Photo
          priority
          sizes="100vw"
          file="sport-track.webp"
          alt={tr("Audi R8 LMS ultra number 25 racing at Spa-Francorchamps")}
        />
        <div ref={revealCopy}>
          <Eyebrow sport>{tr("Audi Sport")}</Eyebrow>
          <h1>{tr("Born on the track.")}</h1>
          <p>{tr("The Audi R8 LMS ultra at Spa-Francorchamps.")}</p>
        </div>
      </section>
      <section className="editorial-intro section-pad">
        <Eyebrow>{tr("Motorsport")}</Eyebrow>
        <div ref={revealCopy}>
          <h2>{tr("Built for the long run.")}</h2>
          <p>
            {tr(
              "At Spa, the circuit asks a different question at every turn. Through Eau Rouge and over the crest, the R8 LMS ultra carries the four rings into the world of GT endurance racing.",
            )}
          </p>
        </div>
      </section>
      <figure ref={lens} className="wide-editorial reveal">
        <Photo
          file="sport-crest.webp"
          alt={tr("United Autosports number 125 climbing uphill at Spa")}
        />
        <figcaption>
          {tr("United Autosports · Audi R8 LMS ultra")}{" "}
          <span>{tr("24 Hours of Spa, 2013")}</span>
        </figcaption>
      </figure>
      <section className="editorial-intro section-pad">
        <Eyebrow sport>{tr("Road performance")}</Eyebrow>
        <div ref={revealCopy}>
          <h2>{tr("From circuit to road.")}</h2>
          <p>
            {tr(
              "The RS e-tron GT performance interprets Audi Sport’s focus on traction, thermal management and precise response in an electric grand tourer.",
            )}
          </p>
          <Btn to="models/rs-gt">{tr("Explore the RS e-tron GT")}</Btn>
        </div>
      </section>
    </>
  );
}
export function Electric() {
  return (
    <>
      <section className="electric-intro section-pad" data-tone="dark">
        <div ref={revealCopy}>
          <Eyebrow>{tr("Audi electric")}</Eyebrow>
          <h1>{tr("Electric by design.")}</h1>
          <p>{tr("Two interpretations of electric mobility.")}</p>
        </div>
        <figure ref={lens}>
          <Photo
            file="cockpit.webp"
            alt={tr("Q6 e-tron · panoramic display")}
            sizes="100vw"
            priority
          />
        </figure>
      </section>
      <section className="electric-models section-pad">
        {[cars[3], cars[4]].map((c) => (
          <article ref={revealCopy} key={c.id}>
            <figure ref={lens}>
              <Photo
                file={carPhoto(c)}
                alt={tr(c.name)}
                sizes="(max-width:700px) 91vw, 42vw"
              />
            </figure>
            <span className="metadata">
              {tr(c.shape)}
              {tr(" / Electric")}
            </span>
            <h2>{tr(c.name)}</h2>
            <p>{tr(c.line)}</p>
            <a className="underlink" href={link("models/" + c.id)}>
              {tr("Explore model")}
            </a>
          </article>
        ))}
      </section>
      <div className="split-feature dark" data-tone="dark">
        <Photo
          file="detail-platform.webp"
          alt={tr("Audi electric chassis exhibit, IAA Mobility 2023")}
        />
        <div ref={revealCopy}>
          <Eyebrow>{tr("Electric architecture")}</Eyebrow>
          <h2>
            {tr("From the")}
            <br />
            {tr("ground up.")}
          </h2>
          <p>
            {tr(
              "Placing the battery between the axles changes the proportions of the vehicle. The platform brings energy storage, electric drive and thermal management together beneath the cabin.",
            )}
          </p>
          <Btn to="technology">{tr("Explore the engineering")}</Btn>
        </div>
      </div>
    </>
  );
}
export function Discover() {
  return (
    <>
      <section className="design-intro section-pad" data-tone="dark">
        <Eyebrow>{tr("Audi design / Concept study")}</Eyebrow>
        <div ref={revealCopy}>
          <h1>{tr("The Radical Next.")}</h1>
          <p>
            {tr("Audi Concept C")}
            <br />
            <span>{tr("Design study · 2025")}</span>
          </p>
        </div>
      </section>
      <figure ref={lens} className="design-cover">
        <Photo
          file="concept-architecture.webp"
          priority
          sizes="100vw"
          alt={tr("Concept C · vertical frame")}
        />
      </figure>
      <section className="editorial-intro section-pad">
        <Eyebrow>{tr("Design philosophy")}</Eyebrow>
        <div ref={revealCopy}>
          <h2>{tr("Clarity in every line.")}</h2>
          <p>
            {tr(
              "With the Concept C, Audi explores how much a form can express when it is reduced to its essentials. The upright front frame, horizontal light signature and uninterrupted surfaces give this two-seater its identity.",
            )}
          </p>
          <a
            className="underlink"
            href="https://www.audi.com/en/the-radical-next-17293"
            target="_blank"
            rel="noreferrer"
          >
            {tr("Read the Audi design philosophy")}
          </a>
        </div>
      </section>
      <Gallery title={tr("A study in proportion.")} frames={cFrames} />
      <div className="related section-pad">
        <span className="metadata">{tr("Concept vehicle")}</span>
        <a href={link("models/concept-c")}>
          {tr("Audi Concept C ")}
          <Icon name="forward" size={28} />
        </a>
      </div>
    </>
  );
}
export function NotFound() {
  return (
    <section className="section-pad not-found" data-tone="dark">
      <Photo file="sport-crest.webp" alt="" sizes="100vw" priority />
      <Eyebrow>404</Eyebrow>
      <h1>{tr("Page not found.")}</h1>
      <Btn to="">{tr("Return to Audi")}</Btn>
    </section>
  );
}
