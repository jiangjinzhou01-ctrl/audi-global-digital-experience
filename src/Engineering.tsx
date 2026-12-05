import { useState } from "react";
import { subjects, asset } from "./data";
import { Eyebrow, Icon, useSwipe } from "./ui";
export function Engineering({ page = false }: { page?: boolean }) {
  const [selected, setSelected] = useState(0),
    subject = subjects[selected],
    swipe = useSwipe((n) =>
      setSelected((selected + n + subjects.length) % subjects.length),
    );
  return (
    <section className="engineering section-pad" data-tone="dark">
      <div className="section-heading">
        <div>
          <Eyebrow>Engineering</Eyebrow>
          {page ? (
            <h1>Inside the engineering.</h1>
          ) : (
            <h2>Inside the engineering.</h2>
          )}
        </div>
        {!page && (
          <a href="#/technology" className="underlink">
            Explore technology
          </a>
        )}
      </div>
      <div className="engineering-grid">
        <figure {...swipe}>
          <img
            key={subject.image}
            src={asset(subject.image)}
            loading="lazy"
            alt={subject.alt}
          />
          <figcaption>
            <span>{subject.alt}</span>
            <span>{String(selected + 1).padStart(2, "0")} / 06</span>
          </figcaption>
        </figure>
        <div className="engineering-list">
          {subjects.map((s, i) => (
            <div key={s.title} className={selected === i ? "active" : ""}>
              <button
                aria-expanded={selected === i}
                onClick={() => setSelected(i)}
              >
                {s.title}
                <Icon name={selected === i ? "minus" : "plus"} size={17} />
              </button>
              {selected === i && <p>{s.body}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
