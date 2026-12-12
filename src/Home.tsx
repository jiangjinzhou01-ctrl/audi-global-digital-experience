import { Signature, Sequence } from "./Sequence";
import { tr, locale } from "./i18n";
import { useCompact } from "./useCompact";
import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { posterSources } from "./photography";
import { asset, link } from "./data";
import {
  Eyebrow,
  Icon,
  Btn,
  Stats,
  useSwipe,
  Photo,
  SelectionLine,
} from "./ui";
import { Range } from "./Range";
import { Engineering } from "./Engineering";
import { PhotoSwap } from "./PhotoSwap";
import { reduceMotion } from "./motion";
const Configuration = lazy(() => import("./Configuration"));
const stories = [
  {
    tag: "Audi Sport",
    title: ["Beyond", "form."],
    copy: "The Audi RS e-tron GT performance.",
    image: "hero-desktop.webp",
    poster: "poster-rs.webp",
    alt: "Bedford green Audi RS e-tron GT performance in a concrete pavilion",
    to: "models/rs-gt",
    action: "Explore the model",
    second: "electric",
    secondName: "Discover Audi electric",
  },
  {
    tag: "Audi electric",
    title: ["Electric by", "design."],
    copy: "Explore the Audi Q6 e-tron.",
    image: "cockpit.webp",
    poster: "poster-q6.webp",
    alt: "Q6 e-tron cockpit with curved panoramic display",
    to: "models/q6",
    action: "Explore the model",
    second: "electric",
    secondName: "Discover Audi electric",
  },
  {
    tag: "Future design",
    title: ["The shape", "of tomorrow."],
    copy: "A new design language. The Audi Concept C.",
    image: "concept-c.webp",
    poster: "poster-concept.webp",
    alt: "Silver Audi Concept C in an architectural exhibition space",
    to: "models/concept-c",
    action: "Explore Concept C",
    second: "discover",
    secondName: "Discover Audi design",
  },
];
function Hero({
  i,
  setI,
  shown,
  setShown,
}: {
  i: number;
  setI: (index: number) => void;
  shown: number;
  setShown: (index: number) => void;
}) {
  const phone = useCompact();
  const [paused, setPaused] = useState(false),
    hero = useRef<HTMLElement>(null),
    s = stories[shown];
  const step = (n: number) => setI((i + n + stories.length) % stories.length),
    swipe = useSwipe(step);
  useEffect(() => {
    if (phone || paused) return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      if (hero.current && window.scrollY < hero.current.offsetHeight)
        hero.current.style.setProperty(
          "--dolly",
          String(Math.min((window.scrollY / innerHeight) * 0.13, 0.13)),
        );
    };
    const scroll = () => {
      if (!frame && !reduceMotion()) frame = requestAnimationFrame(draw);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, [phone, paused]);
  if (phone)
    return (
      <section
        className={"poster poster-" + shown}
        aria-label={tr("Featured stories")}
        aria-roledescription={tr("carousel")}
        {...swipe}
      >
        <PhotoSwap
          className="poster-art"
          photo={i}
          initial={shown}
          onShown={setShown}
          onFailure={setI}
          render={(index) => (
            <picture>
              <source
                type="image/avif"
                srcSet={posterSources(stories[index].poster)}
                sizes="(max-height: 500px) and (orientation: landscape) 54vw, 100vw"
              />
              <img
                src={asset(stories[index].poster)}
                width={900}
                height={1450}
                alt=""
                fetchPriority="high"
              />
              {index === 0 && <Signature compact />}
            </picture>
          )}
        />
        <div className="poster-heading" aria-live="polite" aria-atomic="true">
          <div className="poster-topline">
            <Eyebrow key={s.tag} sport={shown === 0}>
              {tr(s.tag)}
            </Eyebrow>
          </div>
          <h1 key={s.to} data-motion>
            {locale() === "zh-CN" && shown === 0 ? (
              <>超越形态。</>
            ) : (
              tr(s.title.join(" "))
            )}
          </h1>
          <p key={s.copy} data-motion>
            {tr(s.copy)}
          </p>
        </div>
        <div className="poster-foot">
          <div className="poster-navigation">
            <span
              className="story-number"
              aria-hidden="true"
              key={i}
              data-motion
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <div
              className="poster-pager"
              role="group"
              aria-label={tr("Featured stories")}
            >
              {stories.map((item, n) => (
                <button
                  key={item.to}
                  onClick={() => setI(n)}
                  aria-label={tr("Show " + item.tag + " story")}
                  aria-pressed={n === i}
                >
                  <i />
                </button>
              ))}
              <SelectionLine selection={i} />
            </div>
            <span className="story-count" aria-hidden="true">
              03
            </span>
            <div className="step-controls">
              <button
                onClick={() => step(-1)}
                aria-label={tr("Previous story")}
              >
                <Icon name="back" size={22} />
              </button>
              <button onClick={() => step(1)} aria-label={tr("Next story")}>
                <Icon name="forward" size={22} />
              </button>
            </div>
          </div>
          <div className="poster-actions">
            <Btn to={s.to}>
              {tr(shown === 2 ? "Concept C" : "Explore model")}
              <Icon name="next" size={15} />
            </Btn>
            <a href={link(s.second)}>
              {tr(shown === 2 ? "Audi design" : "Audi electric")}
            </a>
          </div>
        </div>
      </section>
    );
  return (
    <section
      ref={hero}
      className={"hero slide-" + shown + (paused ? " paused" : "")}
      aria-roledescription={tr("carousel")}
      aria-label={tr("Featured stories")}
      data-tone="dark"
      {...swipe}
    >
      <PhotoSwap
        className="hero-media"
        photo={i}
        initial={shown}
        onShown={setShown}
        onFailure={setI}
        render={(index) => {
          const story = stories[index];
          return (
            <picture>
              {index === 0 && <Signature />}
              <img
                src={asset(story.image)}
                alt={tr(story.alt)}
                fetchPriority="high"
              />
            </picture>
          );
        }}
      />
      <div className="hero-shade" />
      <div className="hero-content" key={s.title[0]}>
        <Eyebrow sport={shown === 0}>{tr(s.tag)}</Eyebrow>
        <h1>
          {shown === 0 && locale() === "zh-CN" ? (
            "超越形态。"
          ) : (
            <>
              {tr(s.title[0])}
              <br /> {tr(s.title[1])}
            </>
          )}
        </h1>
        <p>{tr(s.copy)}</p>
        <div className="actions">
          <Btn to={s.to}>{tr(s.action)}</Btn>
          <Btn to={s.second} secondary>
            {tr(s.secondName)}
          </Btn>
        </div>
      </div>
      <div className="hero-bottom">
        <div className="feature-pager">
          <span>{String(i + 1).padStart(2, "0")}</span>
          <div className="feature-bars">
            {stories.map((a, j) => (
              <button
                key={a.tag}
                aria-label={tr("Show " + a.tag + " story")}
                aria-pressed={i === j}
                onClick={() => setI(j)}
              >
                <i />
              </button>
            ))}
            <SelectionLine selection={i} />
          </div>
          <span className="pager-total">03</span>
          <button
            className="motion-button"
            aria-label={tr(
              paused ? "Resume camera movement" : "Pause camera movement",
            )}
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} size={13} />
          </button>
        </div>
        <button
          className="scroll-cue"
          onClick={() =>
            document.querySelector(".sequence")?.scrollIntoView({
              behavior: reduceMotion() ? "instant" : "smooth",
            })
          }
        >
          {tr("Scroll to explore ")}
          <Icon name="scroll" size={15} />
        </button>
      </div>
    </section>
  );
}
export function SportFeature() {
  return (
    <section className="sport-feature" data-tone="dark">
      <Photo
        file="sport-track.webp"
        alt={tr("Audi R8 LMS ultra on track at Spa-Francorchamps")}
      />
      <div>
        <Eyebrow sport>{tr("Audi Sport")}</Eyebrow>
        <h2>{tr("Born on the track.")}</h2>
        <p>{tr("Racing in the bloodline. Precision in every corner.")}</p>
        <Btn to="sport">{tr("Explore Audi Sport")}</Btn>
      </div>
    </section>
  );
}
export function FutureFeature() {
  return (
    <section className="future section-pad">
      <div className="future-copy">
        <Eyebrow>{tr("Future design")}</Eyebrow>
        <h2>
          {tr("The shape")} <br />
          {tr("of tomorrow.")}
        </h2>
        <p>
          {tr(
            "Meet the Audi Concept C. A two-seat electric study in clarity, proportion and presence.",
          )}
        </p>
        <a className="underlink" href={link("discover")}>
          {tr("Discover Concept C")}
        </a>
      </div>
      <figure className="reveal">
        <Photo
          file="concept-c.webp"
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
  const [story, setStory] = useState(0);
  const [shown, setShown] = useState(0);
  return (
    <>
      <Hero i={story} setI={setStory} shown={shown} setShown={setShown} />
      <Stats story={shown} />
      <Sequence />
      <Range />
      <Engineering />
      <StudioPreview />
      <SportFeature />
      <FutureFeature />
    </>
  );
}
