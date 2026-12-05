import { useEffect, useState, useRef, lazy, Suspense } from "react";
import { asset, link } from "./data";
import { Eyebrow, Icon, Btn, Stats, useSwipe, Photo } from "./ui";
import { Range } from "./Range";
import { Engineering } from "./Engineering";
const Configuration = lazy(() => import("./Configuration"));
const stories = [
  {
    tag: "Audi Sport",
    title: ["Progress in its", "purest form."],
    copy: "The Audi RS e-tron GT performance.",
    image: "hero-desktop.webp",
    mobile: "hero-mobile.webp",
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
    mobile: "cockpit.webp",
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
    mobile: "concept-c.webp",
    alt: "Silver Audi Concept C in an architectural exhibition space",
    to: "models/concept-c",
    action: "Explore Concept C",
    second: "discover",
    secondName: "Discover Audi design",
  },
];
function Hero() {
  const [i, setI] = useState(0),
    [paused, setPaused] = useState(false),
    hero = useRef<HTMLElement>(null),
    s = stories[i];
  const step = (n: number) => setI((i + n + stories.length) % stories.length),
    swipe = useSwipe(step);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let frame = 0;
    const draw = () => {
      frame = 0;
      if (hero.current && window.scrollY < hero.current.offsetHeight)
        hero.current.style.setProperty(
          "--parallax",
          Math.min(window.scrollY * 0.09, 35) + "px",
        );
    };
    const scroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
    };
  }, [paused]);
  return (
    <section
      ref={hero}
      className={"hero slide-" + i + (paused ? " paused" : "")}
      aria-roledescription="carousel"
      aria-label="Featured stories"
      data-tone="dark"
      {...swipe}
    >
      <div className="hero-media">
        <picture key={s.image}>
          <source media="(max-width: 800px)" srcSet={asset(s.mobile)} />
          <img src={asset(s.image)} alt={s.alt} fetchPriority="high" />
        </picture>
      </div>
      <div className="hero-shade" />
      <div className="hero-content" key={s.title[0]}>
        <Eyebrow sport={i === 0}>{s.tag}</Eyebrow>
        <h1>
          {s.title[0]}
          <br /> {s.title[1]}
        </h1>
        <p>{s.copy}</p>
        <div className="actions">
          <Btn to={s.to}>{s.action}</Btn>
          <Btn to={s.second} secondary>
            {s.secondName}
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
                aria-label={"Show " + a.tag + " story"}
                aria-pressed={i === j}
                onClick={() => setI(j)}
              >
                <i />
              </button>
            ))}
          </div>
          <span className="pager-total">03</span>
          <button
            className="motion-button"
            aria-label={
              paused ? "Resume camera movement" : "Pause camera movement"
            }
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            <Icon name={paused ? "play" : "pause"} size={13} />
          </button>
        </div>
        <button
          className="scroll-cue"
          onClick={() =>
            document
              .getElementById("range")
              ?.scrollIntoView({
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              })
          }
        >
          Scroll to explore <Icon name="scroll" size={15} />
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
        alt="Audi R8 LMS ultra on track at Spa-Francorchamps"
      />
      <div>
        <Eyebrow sport>Audi Sport</Eyebrow>
        <h2>Born on the track.</h2>
        <p>Racing in the bloodline. Precision in every corner.</p>
        <Btn to="sport">Explore Audi Sport</Btn>
      </div>
    </section>
  );
}
export function FutureFeature() {
  return (
    <section className="future section-pad">
      <div className="future-copy">
        <Eyebrow>Future design</Eyebrow>
        <h2>
          The shape
          <br />
          of tomorrow.
        </h2>
        <p>
          Meet the Audi Concept C. A two-seat electric study in clarity,
          proportion and presence.
        </p>
        <a className="underlink" href={link("discover")}>
          Discover Concept C
        </a>
      </div>
      <figure className="reveal">
        <Photo
          file="concept-c.webp"
          alt="Audi Concept C, photographed in Munich"
        />
        <figcaption>
          Audi Concept C <span>Design study · 2025</span>
        </figcaption>
      </figure>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Range />
      <Engineering />
      <Suspense fallback={<div className="loader" />}>
        <Configuration page={false} />
      </Suspense>
      <SportFeature />
      <FutureFeature />
    </>
  );
}
