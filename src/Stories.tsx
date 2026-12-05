import { useEffect, useRef, useState } from "react";
import { asset, cars, carImage, link, subjects, technicalSource } from "./data";
import { Eyebrow, Icon, Btn, Photo, Stats, useDialog, useSwipe } from "./ui";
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
    ref = useDialog(close);
  const step = (v: number) =>
      setN((x) => (x + v + frames.length) % frames.length),
    swipe = useSwipe(step);
  return (
    <dialog
      aria-label="Photography viewer"
      className="lightbox"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <button
        className="lightbox-close"
        aria-label="Close image"
        onClick={close}
      >
        <Icon name="close" />
      </button>
      <img {...swipe} src={asset(frames[n].file)} alt={frames[n].caption} />
      <div className="lightbox-foot">
        <span>{frames[n].caption}</span>
        <div className="step-controls">
          <button aria-label="Previous photograph" onClick={() => step(-1)}>
            <Icon name="prev" />
          </button>
          <span>
            {n + 1} / {frames.length}
          </span>
          <button aria-label="Next photograph" onClick={() => step(1)}>
            <Icon name="next" />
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
      <h2>{title}</h2>
      <div className="gallery-grid">
        {frames.map((f, i) => (
          <button
            key={f.file}
            onClick={() => setActive(i)}
            aria-label={"Enlarge photograph · " + f.caption}
          >
            <div className="gallery-frame reveal">
              <Photo file={f.file} alt={f.caption} />
              <i>
                <Icon name="plus" size={19} />
              </i>
            </div>
            <span>{f.caption}</span>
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
          Models <span>/</span> {car.name}
        </a>
        <div className="model-layout">
          <div>
            <Eyebrow sport={isRS}>
              {concept ? "Design study" : car.shape + " / " + car.power}
            </Eyebrow>
            <h1>
              {car.name}
              {isRS && <small>performance</small>}
            </h1>
            <p className="lead">{car.line}</p>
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
              {isRS
                ? "Configure this model"
                : concept
                  ? "Explore the design"
                  : car.power === "Electric"
                    ? "Explore Audi electric"
                    : "Explore the engineering"}
            </Btn>
          </div>
          <img src={carImage(car)} alt={car.caption} />
        </div>
      </section>
      {isRS && <Stats />}
      <section className="editorial-intro section-pad">
        <Eyebrow>{concept ? "Design philosophy" : "Model profile"}</Eyebrow>
        <div>
          <h2>
            {concept
              ? "A new point of view."
              : isRS
                ? "The electric grand tourer."
                : car.name + " in detail."}
          </h2>
          <p>{car.detail}</p>
          {isRS && (
            <a
              className="underlink"
              href={technicalSource}
              target="_blank"
              rel="noreferrer"
            >
              Audi technical reference
            </a>
          )}
        </div>
      </section>
      {isRS ? (
        <Gallery title="A closer look." frames={gtFrames} />
      ) : concept ? (
        <Gallery title="In detail." frames={cFrames} />
      ) : (
        <div className="car-specs section-pad">
          {[
            ["Model series", car.family],
            ["Body style", car.shape],
            ["Powertrain", car.power],
            ["Vehicle", car.caption],
          ].map(([a, b]) => (
            <div key={a}>
              <span className="metadata">{a}</span>
              <h3>{b}</h3>
            </div>
          ))}
        </div>
      )}
      <section className="related section-pad">
        <span className="metadata">Next model</span>
        <a
          href={link(
            "models/" + cars[(cars.indexOf(car) + 1) % cars.length].id,
          )}
        >
          {cars[(cars.indexOf(car) + 1) % cars.length].name}
          <Icon name="next" size={28} />
        </a>
      </section>
    </>
  );
}
export function Sport() {
  return (
    <>
      <section className="story-hero sport-story" data-tone="dark">
        <img
          src={asset("sport-track.webp")}
          alt="Audi R8 LMS ultra number 25 racing at Spa-Francorchamps"
        />
        <div>
          <Eyebrow sport>Audi Sport</Eyebrow>
          <h1>Born on the track.</h1>
          <p>The Audi R8 LMS ultra at Spa-Francorchamps.</p>
        </div>
      </section>
      <section className="editorial-intro section-pad">
        <Eyebrow>Motorsport</Eyebrow>
        <div>
          <h2>Built for the long run.</h2>
          <p>
            At Spa, the circuit asks a different question at every turn. Through
            Eau Rouge and over the crest, the R8 LMS ultra carries the four
            rings into the world of GT endurance racing.
          </p>
        </div>
      </section>
      <figure className="wide-editorial reveal">
        <Photo
          file="sport-crest.webp"
          alt="United Autosports number 125 climbing uphill at Spa"
        />
        <figcaption>
          United Autosports · Audi R8 LMS ultra{" "}
          <span>24 Hours of Spa, 2013</span>
        </figcaption>
      </figure>
      <section className="editorial-intro section-pad">
        <Eyebrow sport>Road performance</Eyebrow>
        <div>
          <h2>From circuit to road.</h2>
          <p>
            The RS e-tron GT performance interprets Audi Sport’s focus on
            traction, thermal management and precise response in an electric
            grand tourer.
          </p>
          <Btn to="models/rs-gt">Explore the RS e-tron GT</Btn>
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
          <Eyebrow>Audi electric</Eyebrow>
          <h1>Electric by design.</h1>
          <p>Two interpretations of electric mobility.</p>
        </div>
        <img src={carImage(cars[3])} alt="Audi Q6 e-tron" />
      </section>
      <section className="electric-models section-pad">
        {[cars[3], cars[4]].map((c) => (
          <article key={c.id}>
            <span className="metadata">{c.shape} / Electric</span>
            <h2>{c.name}</h2>
            <p>{c.line}</p>
            <a className="underlink" href={link("models/" + c.id)}>
              Explore model
            </a>
          </article>
        ))}
      </section>
      <div className="split-feature dark" data-tone="dark">
        <Photo
          file="detail-platform.webp"
          alt="Audi electric chassis exhibit, IAA Mobility 2023"
        />
        <div>
          <Eyebrow>Electric architecture</Eyebrow>
          <h2>
            From the
            <br />
            ground up.
          </h2>
          <p>
            Placing the battery between the axles changes the proportions of the
            vehicle. The platform brings energy storage, electric drive and
            thermal management together beneath the cabin.
          </p>
          <Btn to="technology">Explore the engineering</Btn>
        </div>
      </div>
    </>
  );
}
export function Discover() {
  return (
    <>
      <section className="design-intro section-pad">
        <Eyebrow>Audi design / Concept study</Eyebrow>
        <div>
          <h1>The Radical Next.</h1>
          <p>
            Audi Concept C<br />
            <span>Design study · 2025</span>
          </p>
        </div>
      </section>
      <figure className="design-cover">
        <Photo
          file="concept-c.webp"
          alt="Silver Audi Concept C in the Munich exhibition pavilion"
        />
      </figure>
      <section className="editorial-intro section-pad">
        <Eyebrow>Design philosophy</Eyebrow>
        <div>
          <h2>Clarity in every line.</h2>
          <p>
            With the Concept C, Audi explores how much a form can express when
            it is reduced to its essentials. The upright front frame, horizontal
            light signature and uninterrupted surfaces give this two-seater its
            identity.
          </p>
          <a
            className="underlink"
            href="https://www.audi.com/en/the-radical-next-17293"
            target="_blank"
            rel="noreferrer"
          >
            Read the Audi design philosophy
          </a>
        </div>
      </section>
      <Gallery title="A study in proportion." frames={cFrames} />
      <div className="related section-pad">
        <span className="metadata">Concept vehicle</span>
        <a href="#/models/concept-c">
          Audi Concept C <Icon name="next" size={28} />
        </a>
      </div>
    </>
  );
}
export function Technology() {
  const [current, setCurrent] = useState(0),
    scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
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
  }, []);
  return (
    <>
      <section className="technology-title section-pad">
        <Eyebrow>Technology</Eyebrow>
        <h1>Inside the engineering.</h1>
        <p>Six perspectives on how an Audi works.</p>
      </section>
      <div className="technical-narrative" ref={scrollRef} data-tone="dark">
        <div className="tech-sticky">
          <img
            key={current}
            src={asset(subjects[current].image)}
            alt={subjects[current].alt}
          />
          <span>{subjects[current].alt}</span>
          <div className="chapter-picker">
            {subjects.map((s, i) => (
              <button
                key={s.title}
                aria-label={"Read " + s.title}
                aria-pressed={current === i}
                onClick={() =>
                  document
                    .getElementById("tech-" + i)
                    ?.scrollIntoView({
                      behavior: matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                        ? "instant"
                        : "smooth",
                      block: "center",
                    })
                }
              />
            ))}
          </div>
        </div>
        <div className="tech-chapters">
          {subjects.map((s, i) => (
            <article id={"tech-" + i} key={s.title}>
              <Eyebrow>{s.title}</Eyebrow>
              <h2>{s.sub}</h2>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
      </div>
      <Gallery
        title="In the cockpit."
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
      <h1>Page not found.</h1>
      <Btn to="">Return to Audi</Btn>
    </section>
  );
}
