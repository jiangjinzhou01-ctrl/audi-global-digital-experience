import { revealCopy, lens } from "./motion";
import { link } from "./routes";
import { tr } from "./i18n";
import { useCompact } from "./useCompact";
import { useState } from "react";
import { subjects } from "./data";
import { Disclosure, Eyebrow, Icon, Photo, useSwipe } from "./ui";
import { PhotoSwap } from "./PhotoSwap";
export function Engineering({ page = false }: { page?: boolean }) {
  const phone = useCompact();
  const [selected, setSelected] = useState(page ? 0 : 1),
    subject = subjects[selected],
    swipe = useSwipe((n) =>
      setSelected((selected + n + subjects.length) % subjects.length),
    );
  return (
    <section className="engineering section-pad" data-tone="dark">
      <div ref={revealCopy} className="section-heading">
        <div>
          <Eyebrow>{tr("Engineering")}</Eyebrow>
          {page ? (
            <h1>{tr("Inside the engineering.")}</h1>
          ) : (
            <h2>{tr("Inside the engineering.")}</h2>
          )}
        </div>
        {!page && (
          <a href={link("technology")} className="underlink">
            {tr("Explore technology")}
          </a>
        )}
      </div>
      <div className="engineering-grid">
        <figure ref={lens} {...swipe}>
          <PhotoSwap
            className="engineering-photo"
            photo={selected}
            render={(index) => (
              <Photo
                file={subjects[index].image}
                alt={tr(subjects[index].alt)}
              />
            )}
          />
          <figcaption>
            <span key={subject.alt} data-motion>
              {tr(subject.alt)}
            </span>
            <span key={selected} data-motion>
              {String(selected + 1).padStart(2, "0")} / 06
            </span>
          </figcaption>
        </figure>
        {phone ? (
          <div className="engineering-caption">
            <div className="chapter-head">
              <h3 key={subject.title} data-motion>
                {tr(subject.title)}
              </h3>
              <div className="step-controls">
                {[-1, 1].map((d) => (
                  <button
                    key={d}
                    aria-label={tr(d > 0 ? "Next chapter" : "Previous chapter")}
                    onClick={() =>
                      setSelected(
                        (selected + d + subjects.length) % subjects.length,
                      )
                    }
                  >
                    <Icon name={d > 0 ? "forward" : "back"} />
                  </button>
                ))}
              </div>
            </div>
            <p key={subject.body} data-motion>
              {tr(subject.body)}
            </p>
          </div>
        ) : (
          <div className="engineering-list">
            {subjects.map((s, i) => (
              <div key={s.title} className={selected === i ? "active" : ""}>
                <button
                  aria-expanded={selected === i}
                  onClick={() => setSelected(i)}
                >
                  {tr(s.title)}
                  <Icon name="plus" size={17} />
                </button>
                <Disclosure open={selected === i}>
                  <p>{tr(s.body)}</p>
                </Disclosure>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
