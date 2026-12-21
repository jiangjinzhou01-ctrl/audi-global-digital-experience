import { Sequence } from "./Sequence";
import { tr, locale } from "./i18n";
import { useCompact } from "./useCompact";
import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { posterSources, photoProps } from "./photography";
import { asset, link } from "./data";
import { Eyebrow, Icon, Btn, useSwipe, Photo, SelectionLine } from "./ui";
import { Range } from "./Range";
import { Engineering } from "./Engineering";
import { PhotoSwap } from "./PhotoSwap";
import { Stats } from "./Stats";
import { reduceMotion, track, ramp, lens, revealCopy } from "./motion";
const Configuration = lazy(() => import("./Configuration"));

const stories = [
  {
    tag: "Audi Sport",
    title: ["Beyond", "form."],
    zh: ["超越", "形态。"],
    model: "RS e-tron GT performance",
    file: "rs-gt-front-cutout.webp",
    alt: "Bedford green Audi RS e-tron GT performance in a concrete pavilion",
    to: "models/rs-gt",
    second: "electric",
  },
  {
    tag: "Audi electric",
    title: ["Electric", "by design."],
    zh: ["为电动", "而设计。"],
    model: "Audi Q6 e-tron",
    file: "q6-cut.webp",
    alt: "Audi Q6 e-tron",
    to: "models/q6",
    second: "electric",
  },
  {
    tag: "Future design",
    title: ["The shape", "of tomorrow."],
    zh: ["明日", "之形。"],
    model: "Audi Concept C",
    file: "concept-c.webp",
    alt: "Silver Audi Concept C in an architectural exhibition space",
    to: "models/concept-c",
    second: "discover",
  },
];

function CoverPlate({ index, phone }: { index: number; phone: boolean }) {
  const { file, alt } = stories[index];
  if (index === 1 && phone)
    return (
      <picture className="q6-print">
        <source
          type="image/avif"
          srcSet={posterSources("poster-q6.webp")}
          sizes="100vw"
        />
        <img
          src={asset("poster-q6.webp")}
          width={900}
          height={1450}
          alt={tr(alt)}
        />
      </picture>
    );
  if (index === 2)
    return (
      <Photo
        file={file}
        className="concept-print"
        alt={tr(alt)}
        sizes="100vw"
        priority
      />
    );
  return (
    <div className="vehicle">
      <div className="bodywork">
        <picture>
          <source
            media="(max-width: 1550px) and (max-resolution: 1.5dppx), (max-width: 700px)"
            type="image/avif"
            srcSet={asset("compact/" + file.replace(".webp", "-960.avif"))}
          />
          <img
            {...photoProps(file, "(max-width: 900px) 96vw, 58vw", false)}
            fetchPriority="high"
            alt={tr(alt)}
          />
        </picture>
        {index === 0 && (
          <svg viewBox="0 0 900 476" className="daylight" aria-hidden="true">
            <path d="M299 273 L435 257 Q452 254 465 259" pathLength="1" />
            <path
              d="M313 268 L357 264 M372 263 L424 256 L439 244"
              pathLength="1"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
function Hero({
  shown,
  setShown,
}: {
  shown: number;
  setShown: (id: number) => void;
}) {
  const phone = useCompact();
  const [i, setI] = useState(shown);
  const [paused, setPaused] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const s = stories[shown],
    zh = locale() === "zh-CN";
  const step = (n: number) => setI((i + n + stories.length) % stories.length);
  const swipe = useSwipe(step);
  useEffect(() => {
    const el = hero.current!;
    const prologue = el.parentElement!;
    return track(prologue, ({ reduced }) => {
      const rect = prologue.getBoundingClientRect();
      const progress = -rect.top / rect.height;
      const disabled = reduced || paused;
      const p = disabled ? 0 : ramp(0, 0.85, progress);
      const reveal = disabled ? 0 : ramp(0, 0.37, progress);
      return () => {
        el.style.setProperty("--travel", p.toFixed(4));
        el.style.setProperty("--reveal", reveal.toFixed(4));
      };
    });
  }, [paused]);
  const title = zh ? s.zh : s.title;
  return (
    <section
      ref={hero}
      className={"opening " + (phone ? "poster" : "hero")}
      data-slide={shown}
      data-tone="dark"
      data-still={paused || undefined}
      aria-roledescription={tr("carousel")}
      aria-label={tr("Featured stories")}
      {...swipe}
    >
      <div className="pavilion" />
      <PhotoSwap
        className={phone ? "poster-art" : "hero-media"}
        photo={i}
        initial={shown}
        onShown={setShown}
        onFailure={setI}
        render={(index) => <CoverPlate index={index} phone={phone} />}
      />
      <div
        className="masthead"
        aria-live="polite"
        aria-atomic="true"
        key={s.to}
      >
        <Eyebrow sport={shown === 0}>{tr(s.tag)}</Eyebrow>
        <h1>
          <span>{title[0]}</span>
          {!zh && " "}
          <span>{title[1]}</span>
        </h1>
        <p>{s.model}</p>
      </div>
      <div className="cover-links">
        <a className="button primary" href={link(s.to)}>
          {tr(shown === 2 ? "Explore Concept C" : "Explore the model")}
          <Icon name="forward" size={21} />
        </a>
        <a className="companion" href={link(s.second)}>
          {tr(shown === 2 ? "Audi design" : "Audi electric")}
          <Icon name="external" size={15} />
        </a>
      </div>
      <div className="cover-tools">
        <div className="cover-index">
          <span aria-hidden="true">0{i + 1}</span>
          <div
            role="group"
            aria-label={tr("Featured stories")}
            className={phone ? "poster-pager" : "feature-bars"}
          >
            {stories.map((item, n) => (
              <button
                key={item.tag}
                onClick={() => setI(n)}
                aria-pressed={i === n}
                aria-label={tr("Show " + item.tag + " story")}
              >
                <i />
              </button>
            ))}
            <SelectionLine selection={i} />
          </div>
          <span aria-hidden="true">03</span>
          <button
            className="motion-button"
            aria-pressed={paused}
            aria-label={tr(
              paused ? "Resume camera movement" : "Pause camera movement",
            )}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} size={14} />
          </button>
        </div>
        <button
          className="scroll-cue"
          onClick={() =>
            document
              .querySelector(".stats")
              ?.scrollIntoView({
                behavior: reduceMotion() ? "instant" : "smooth",
              })
          }
        >
          <Icon name="scroll" size={19} />
          {tr("Scroll to explore")}
        </button>
        <div className="step-controls">
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => step(d)}
              aria-label={tr(d === 1 ? "Next story" : "Previous story")}
            >
              <Icon name={d === 1 ? "forward" : "back"} size={21} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export function SportFeature() {
  return (
    <section ref={lens} className="sport-feature" data-tone="dark">
      <Photo
        file="sport-crest.webp"
        sizes="100vw"
        alt={tr("United Autosports number 125 climbing uphill at Spa")}
      />
      <div ref={revealCopy}>
        <Eyebrow sport>{tr("Audi Sport")}</Eyebrow>
        <h2>{tr("Born on the track.")}</h2>
        <p>{tr("R8 LMS ultra · 24 Hours of Spa, 2013")}</p>
        <Btn to="sport">{tr("Explore Audi Sport")}</Btn>
      </div>
    </section>
  );
}
export function FutureFeature() {
  return (
    <section className="future">
      <div ref={revealCopy} className="future-copy">
        <Eyebrow>{tr("Future design")}</Eyebrow>
        <h2>
          {tr("The shape")} <br />
          {tr("of tomorrow.")}
        </h2>
        <p>
          {tr(
            "A vertical frame and four horizontal lights. The face of Audi Concept C.",
          )}
        </p>
        <a className="underlink" href={link("discover")}>
          {tr("Discover Concept C")}
        </a>
      </div>
      <figure ref={lens} className="reveal">
        <Photo
          file="concept-c.webp"
          sizes="(max-width:700px) 100vw, 70vw"
          alt={tr("Audi Concept C, photographed in Munich")}
        />
        <figcaption>
          {tr("Audi Concept C ")}
          <span>{tr("Design study · 2025")}</span>
        </figcaption>
      </figure>
    </section>
  );
}
function StudioPreview() {
  const section = useRef<HTMLDivElement>(null);
  const [show, open] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) {
      open(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          open(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={section} className="studio-preview">
      {show && (
        <Suspense fallback={<div className="loader" />}>
          <Configuration page={false} />
        </Suspense>
      )}
    </div>
  );
}
export default function Home() {
  const [shown, setShown] = useState<number>(() => history.state?.cover ?? 0);
  useEffect(() => {
    history.replaceState({ ...history.state, cover: shown }, "");
  }, [shown]);
  return (
    <>
      <div className="prologue">
        <Hero shown={shown} setShown={setShown} />
      </div>
      <Stats story={shown} />
      <Sequence />
      <Engineering />
      <SportFeature />
      <Range />
      <StudioPreview />
      <FutureFeature />
    </>
  );
}
