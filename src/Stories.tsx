import { tr } from "./i18n";
import { useCompact } from "./useCompact";
import { useEffect, useRef, useState } from "react";
import { asset, cars, carPhoto, link, subjects, technicalSource } from "./data";
import {
  Eyebrow,
  Icon,
  Btn,
  Photo,
  Stats,
  SelectionLine,
  useDialog,
  useSwipe,
} from "./ui";
import { PhotoSwap } from "./PhotoSwap";
import { reduceMotion } from "./motion";
type Frame = { file: string; caption: string };
function Lightbox({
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
function Gallery({ title, frames }: { title: string; frames: Frame[] }) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section className="gallery section-pad">
      <h2>{tr(title)}</h2>
      <div className="gallery-grid">
        {frames.map((f, i) => (
          <button
            key={f.file}
            onClick={() => setActive(i)}
            aria-label={tr("Enlarge photograph · " + f.caption)}
          >
            <div className="gallery-frame reveal">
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
export function ModelDetail({ id }: { id: string }) {
  const car = cars.find((c) => c.id === id);
  if (!car) return <NotFound />;
  const isRS = id === "rs-gt",
    concept = id === "concept-c";
  return (
    <>
      <section
        className={
          "model-intro section-pad " + (concept ? "model-concept" : "")
        }
      >
        <a className="crumb" href="#/models">
          {tr("Models ")}
          <span>/</span> {tr(car.name)}
        </a>
        <div className="model-layout">
          <div>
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
          <Photo file={carPhoto(car)} alt={tr(car.caption)} priority />
        </div>
      </section>
      {isRS && <Stats />}
      <section className="editorial-intro section-pad">
        <Eyebrow>{tr(concept ? "Design philosophy" : "Model profile")}</Eyebrow>
        <div>
          <h2>
            {tr(
              concept
                ? "A new point of view."
                : isRS
                  ? "The electric grand tourer."
                  : car.name + " in detail.",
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
      {isRS ? (
        <Gallery title={tr("A closer look.")} frames={gtFrames} />
      ) : concept ? (
        <Gallery title={tr("In detail.")} frames={cFrames} />
      ) : (
        <div className="car-specs section-pad">
          {[
            ["Model series", car.family],
            ["Body style", car.shape],
            ["Powertrain", car.power],
            ["Vehicle", car.caption],
          ].map(([a, b]) => (
            <div key={a}>
              <span className="metadata">{tr(a)}</span>
              <h3>{tr(b)}</h3>
            </div>
          ))}
        </div>
      )}
      <section className="related section-pad">
        <span className="metadata">{tr("Next model")}</span>
        <a
          href={link(
            "models/" + cars[(cars.indexOf(car) + 1) % cars.length].id,
          )}
        >
          {tr(cars[(cars.indexOf(car) + 1) % cars.length].name)}
          <Icon name="forward" size={28} />
        </a>
      </section>
    </>
  );
}
export function Sport() {
  return (
    <>
      <section className="story-hero sport-story" data-tone="dark">
        <Photo
          priority
          sizes="100vw"
          file="sport-track.webp"
          alt={tr("Audi R8 LMS ultra number 25 racing at Spa-Francorchamps")}
        />
        <div>
          <Eyebrow sport>{tr("Audi Sport")}</Eyebrow>
          <h1>{tr("Born on the track.")}</h1>
          <p>{tr("The Audi R8 LMS ultra at Spa-Francorchamps.")}</p>
        </div>
      </section>
      <section className="editorial-intro section-pad">
        <Eyebrow>{tr("Motorsport")}</Eyebrow>
        <div>
          <h2>{tr("Built for the long run.")}</h2>
          <p>
            {tr(
              "At Spa, the circuit asks a different question at every turn. Through Eau Rouge and over the crest, the R8 LMS ultra carries the four rings into the world of GT endurance racing.",
            )}
          </p>
        </div>
      </section>
      <figure className="wide-editorial reveal">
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
        <div>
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
      <section className="electric-intro section-pad">
        <div>
          <Eyebrow>{tr("Audi electric")}</Eyebrow>
          <h1>{tr("Electric by design.")}</h1>
          <p>{tr("Two interpretations of electric mobility.")}</p>
        </div>
        <Photo file={carPhoto(cars[3])} alt={tr("Audi Q6 e-tron")} priority />
      </section>
      <section className="electric-models section-pad">
        {[cars[3], cars[4]].map((c) => (
          <article key={c.id}>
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
        <div>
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
      <section className="design-intro section-pad">
        <Eyebrow>{tr("Audi design / Concept study")}</Eyebrow>
        <div>
          <h1>{tr("The Radical Next.")}</h1>
          <p>
            {tr("Audi Concept C")}
            <br />
            <span>{tr("Design study · 2025")}</span>
          </p>
        </div>
      </section>
      <figure className="design-cover">
        <Photo
          file="concept-c.webp"
          priority
          sizes="100vw"
          alt={tr("Silver Audi Concept C in the Munich exhibition pavilion")}
        />
      </figure>
      <section className="editorial-intro section-pad">
        <Eyebrow>{tr("Design philosophy")}</Eyebrow>
        <div>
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
        <a href="#/models/concept-c">
          {tr("Audi Concept C ")}
          <Icon name="forward" size={28} />
        </a>
      </div>
    </>
  );
}
const engineeringFrames = subjects.map(({ image, alt }) => ({
  file: image,
  caption: alt,
}));

export function Technology() {
  const phone = useCompact();
  const [current, setCurrent] = useState(0),
    [activePhoto, setActivePhoto] = useState<number | null>(null),
    scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phone) return;
    const update = () => {
      const chapters = Array.from(
        scrollRef.current?.querySelectorAll("article") || [],
      );
      let idx = 0;
      chapters.forEach((el, i) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.58) idx = i;
      });
      setCurrent(idx);
    };
    let f = 0;
    const scroll = () => {
      if (!f)
        f = requestAnimationFrame(() => {
          update();
          f = 0;
        });
    };
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(f);
    };
  }, [phone]);
  return (
    <>
      <section className="technology-title section-pad">
        <Eyebrow>{tr("Technology")}</Eyebrow>
        <h1>{tr("Inside the engineering.")}</h1>
        <p>{tr("Six perspectives on how an Audi works.")}</p>
      </section>
      <div className="technical-narrative" ref={scrollRef} data-tone="dark">
        {!phone && (
          <div className="tech-sticky">
            <PhotoSwap
              className="tech-photo"
              photo={current}
              render={(index) => (
                <img
                  src={asset(subjects[index].image)}
                  alt={tr(subjects[index].alt)}
                />
              )}
            />
            <button
              className="tech-expand"
              onClick={() => setActivePhoto(current)}
              aria-label={tr("Enlarge photograph · " + subjects[current].alt)}
            >
              <span key={current} data-motion>
                {tr(subjects[current].alt)}
              </span>
              <Icon name="expand" size={23} />
            </button>
            <div className="chapter-picker">
              {subjects.map((s, i) => (
                <button
                  key={s.title}
                  aria-label={tr("Read " + s.title)}
                  aria-pressed={current === i}
                  onClick={() =>
                    document.getElementById("tech-" + i)?.scrollIntoView({
                      behavior: reduceMotion() ? "instant" : "smooth",
                      block: "center",
                    })
                  }
                />
              ))}
              <SelectionLine selection={current} />
            </div>
          </div>
        )}
        <div className="tech-chapters">
          {subjects.map((s, i) => (
            <article id={"tech-" + i} key={s.title}>
              {phone && (
                <figure>
                  <Photo
                    file={s.image}
                    alt={tr(s.alt)}
                    priority={i === 0}
                    compactFirstFrame={i === 0}
                  />
                  <button
                    className="tech-expand"
                    onClick={() => setActivePhoto(i)}
                    aria-label={`0${i + 1} / 06 · ${tr("Enlarge photograph · " + s.alt)}`}
                  >
                    <span>0{i + 1} / 06</span>
                    <Icon name="expand" size={22} />
                  </button>
                </figure>
              )}
              <Eyebrow>{tr(s.title)}</Eyebrow>
              <h2>{tr(s.sub)}</h2>
              <p>{tr(s.body)}</p>
            </article>
          ))}
        </div>
      </div>
      {activePhoto !== null && (
        <Lightbox
          frames={engineeringFrames}
          initial={activePhoto}
          close={() => setActivePhoto(null)}
        />
      )}
      <Gallery
        title={tr("In the cockpit.")}
        frames={[
          {
            file: "detail-cockpit.webp",
            caption: "Audi e-tron GT · driver’s view",
          },
          {
            file: "detail-switchgear.webp",
            caption: "RS e-tron GT · centre console",
          },
        ]}
      />
    </>
  );
}
export function NotFound() {
  return (
    <section className="section-pad not-found">
      <Eyebrow>404</Eyebrow>
      <h1>{tr("Page not found.")}</h1>
      <Btn to="">{tr("Return to Audi")}</Btn>
    </section>
  );
}
