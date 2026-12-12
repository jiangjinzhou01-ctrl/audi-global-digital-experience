import { Lab } from "./Lab";
import { useEffect, useRef, useState } from "react";
import { tr } from "./i18n";
import { useCompact } from "./useCompact";
import { asset, subjects } from "./data";
import { Eyebrow, Icon, Photo, SelectionLine } from "./ui";
import { PhotoSwap } from "./PhotoSwap";
import { Gallery, Lightbox } from "./Gallery";
import { reduceMotion } from "./motion";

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
                  <picture>
                    {i === 0 && (
                      <source
                        type="image/avif"
                        srcSet={
                          asset("compact/detail-wheel-640.avif") +
                          " 640w, " +
                          asset("compact/detail-wheel-1000.avif") +
                          " 1000w"
                        }
                        sizes="100vw"
                      />
                    )}
                    <Photo
                      file={s.image}
                      alt={tr(s.alt)}
                      priority={i === 0}
                      compactFirstFrame={i === 0}
                    />
                  </picture>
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
              <Lab id={i} />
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
