import { counter } from "./counter";
import { useLayoutEffect, useRef, useState } from "react";
import { tr, locale } from "./i18n";
import { clamp, play, ramp, reduceMotion, track, revealCopy } from "./motion";
import { photoProps } from "./photography";
import { Eyebrow } from "./ui";

const editions = [
  {
    model: "RS e-tron GT performance",
    plate: "detail-taillight.webp",
    facts: [
      ["680", "kW", "Peak power with launch control"],
      ["2.5", "s", "Acceleration 0–100 km/h"],
      ["800", "V", "Electrical architecture"],
      ["4", "wheels", "All-wheel drive"],
    ],
  },
  {
    model: "Audi Q6 e-tron",
    plate: "cockpit.webp",
    facts: [
      ["PPE", "", "Electric architecture"],
      ["SUV", "", "Body style"],
      ["Electric", "", "Powertrain"],
      ["Q6", "", "Model series"],
    ],
  },
  {
    model: "Audi Concept C",
    plate: "concept-fin.webp",
    facts: [
      ["Roadster", "", "Body style"],
      ["Electric", "", "Powertrain"],
      ["2", "", "Seats"],
      ["2025", "", "Design study"],
    ],
  },
] as const;

const duration = 1850;
const stagger = 140;

export function Stats({ story = 0 }: { story?: number }) {
  const { model, plate, facts } = editions[story];
  const stage = useRef<HTMLElement>(null);
  const seen = useRef(new Set<number>());
  const [near, prime] = useState(false);
  useLayoutEffect(() => {
    const el = stage.current!;
    const group = el.querySelector<HTMLElement>(".figures")!;
    const meters = [...group.querySelectorAll<HTMLElement>("[data-count]")].map(
      (node, i) => ({
        node,
        format: counter(facts[i][0]),
        offset: i * stagger,
      }),
    );
    let stopTimer: (() => void) | undefined;
    let started = false;
    let loaded = false;
    function finish() {
      stopTimer?.();
      started = true;
      seen.current.add(story);
      el.dataset.phase = "complete";
      meters.forEach(({ node, format }) => {
        if (format) node.textContent = format(1);
      });
    }
    function run() {
      started = true;
      el.dataset.phase = "playing";
      let start: number | undefined;
      stopTimer = play((time) => {
        start ??= time;
        const elapsed = time - start;
        if (elapsed >= duration + (meters.length - 1) * stagger) {
          finish();
          return false;
        }
        for (const { node, format, offset } of meters) {
          if (!format || elapsed < offset) continue;
          const next = format((elapsed - offset) / duration);
          if (node.textContent !== next) node.textContent = next;
        }
        return true;
      });
    }
    if (reduceMotion() || seen.current.has(story)) finish();
    else {
      el.dataset.phase = "waiting";
      meters.forEach(({ node, format }) => {
        if (format) node.textContent = format(0);
      });
    }
    const stop = track(
      el,
      ({ height, reduced }) => {
        const box = el.getBoundingClientRect();
        const row = group.getBoundingClientRect();
        const distance = height - row.top;
        const cue =
          row.bottom > 0 &&
          distance > Math.min(row.height * 0.36, height * 0.17);
        const pan = reduced
          ? 0.5
          : clamp((height - box.top) / (height + box.height));
        const open = reduced ? 1 : ramp(0.16, 0.54, pan);
        return () => {
          // Keep the rear plate off the critical path until the data row approaches.
          if (!loaded && distance > -16) {
            loaded = true;
            prime(true);
          }
          if (reduced && !seen.current.has(story)) finish();
          else if (!started && cue) run();
          el.style.setProperty("--pan", ((pan - 0.5) * 19).toFixed(2) + "%");
          el.style.setProperty("--iris", ((1 - open) * 22).toFixed(2) + "%");
          el.style.setProperty("--exposure", (0.3 + 0.7 * open).toFixed(3));
        };
      },
      "120px",
    );
    return () => {
      stop();
      stopTimer?.();
    };
  }, [story]);

  return (
    <section
      ref={stage}
      data-tone="dark"
      aria-label={tr(model)}
      className="stats"
      data-edition={story}
    >
      <div ref={revealCopy} className="readout" key={model}>
        <Eyebrow sport={story === 0}>{tr(model)}</Eyebrow>
        <div className="figures">
          {facts.map(([value, unit, label], i) => (
            <div
              className="stat"
              key={label}
              style={{ animationDelay: i * stagger + "ms" }}
            >
              <span
                className="stat-value"
                data-word={!/^\d/.test(value) || undefined}
              >
                <span className="digits">
                  <span className="target">{tr(value)}</span>
                  <span aria-hidden="true" data-count>
                    {tr(value)}
                  </span>
                </span>
                {unit && (
                  <small>
                    {unit === "wheels" && locale() === "zh-CN" ? "轮" : unit}
                  </small>
                )}
              </span>
              <span className="stat-label">
                {label === "All-wheel drive" && "quattro "}
                {tr(label)}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="tail-study">
        {near && (
          <img
            key={plate}
            {...photoProps(plate, "100vw", false)}
            alt=""
            decoding="async"
            fetchPriority="low"
          />
        )}
      </div>
    </section>
  );
}
