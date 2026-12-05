import { tr } from "./i18n";
import { useCompact } from "./useCompact";
import { useState } from "react";
import { subjects, asset } from "./data";
import { Eyebrow, Icon, useSwipe } from "./ui";
export function Engineering({ page = false }: { page?: boolean }) {
  const phone = useCompact();
  const [selected, setSelected] = useState(0),
    subject = subjects[selected],
    swipe = useSwipe((n) =>
      setSelected((selected + n + subjects.length) % subjects.length),
    );
  return (
    <section className="engineering section-pad" data-tone="dark">
      <div className="section-heading">
        <div>
          <Eyebrow>{tr("Engineering")}</Eyebrow>
          {page ? (
            <h1>{tr("Inside the engineering.")}</h1>
          ) : (
            <h2>{tr("Inside the engineering.")}</h2>
          )}
        </div>
        {!page && (
          <a href="#/technology" className="underlink">
            {tr("Explore technology")}
          </a>
        )}
      </div>
      <div className="engineering-grid">
        <figure {...swipe}>
          <img
            key={subject.image}
            src={asset(subject.image)}
            loading="lazy"
            alt={tr(subject.alt)}
          />
          <figcaption>
            <span>{tr(subject.alt)}</span>
            <span>{String(selected + 1).padStart(2, "0")} / 06</span>
          </figcaption>
        </figure>
        {phone ? (
          <div className="engineering-caption">
            <div className="chapter-head">
              <h3>{tr(subject.title)}</h3>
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
                    <Icon name={d > 0 ? "next" : "prev"} />
                  </button>
                ))}
              </div>
            </div>
            <p>{tr(subject.body)}</p>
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
                  <Icon name={selected === i ? "minus" : "plus"} size={17} />
                </button>
                {selected === i && <p>{tr(s.body)}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
