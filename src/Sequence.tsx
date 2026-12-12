import { useEffect, useRef, useState } from "react";
import { link } from "./data";
import { locale } from "./i18n";
import { reduceMotion } from "./motion";
import { photoProps } from "./photography";

// Coordinates traced on the two licensed compositions. Move the whole optical
// layer together, so the light never separates from the lens on resize.
export function Signature({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className="signature"
      aria-hidden="true"
      viewBox={compact ? "0 0 900 1450" : "0 0 1983 793"}
      preserveAspectRatio={compact ? "xMidYMid slice" : "xMidYMid meet"}
    >
      <g transform={compact ? "translate(260 800)" : "translate(1150 360)"}>
        <path
          pathLength="1"
          d={
            compact
              ? "M40 86 L189 70 Q198 69 206 73"
              : "M34 83 L216 65 Q233 63 244 70"
          }
        />
        <path
          pathLength="1"
          d={
            compact
              ? "M51 81 L91 77 M103 76 L152 70 L167 62"
              : "M49 77 L105 72 M116 71 L188 62 L205 51"
          }
        />
      </g>
    </svg>
  );
}

const cuts = [
  [
    "detail-surfacing.webp",
    "RS e-tron GT performance",
    "Beyond appearance.",
    "超越外观。",
    "The rear shoulder catches the last line of light.",
    "光沿肩线滑过，在后轮拱处收紧。",
    "models/rs-gt",
  ],
  [
    "detail-wheel.webp",
    "quattro",
    "Beyond motion.",
    "超越运动。",
    "Two motors. Drive at both axles. Explore electric quattro.",
    "双电机，前后轴协同驱动。探索电动 quattro。",
    "technology",
  ],
  [
    "detail-headlight.webp",
    "RS e-tron GT performance",
    "A line of light.",
    "以光为线。",
    "Look inside the signature of the GT.",
    "沿着日行灯的折线，读懂 GT 的神情。",
    "models/rs-gt",
  ],
  [
    "cockpit.webp",
    "Q6 e-tron",
    "Beyond form.",
    "超越形态。",
    "The panoramic display curves towards the driver.",
    "全景曲面显示屏向驾驶者环抱而来。",
    "models/q6",
  ],
] as const;
export function Sequence() {
  const reel = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [started, start] = useState(false);
  const zh = locale() === "zh-CN";
  useEffect(() => {
    const node = reel.current!;
    const frames = node.querySelectorAll<HTMLElement>(".shot");
    const pin = node.firstElementChild as HTMLElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0,
      visible = false;
    function draw() {
      raf = 0;
      if (!visible) return;
      start(true);
      const range = Math.max(1, node.offsetHeight - pin.offsetHeight);
      const p = Math.min(
        1,
        Math.max(0, -node.getBoundingClientRect().top / range),
      );
      const index = p * (cuts.length - 0.35);
      const focus = Math.min(cuts.length - 1, Math.floor(index + 0.15));
      setActive(focus);
      pin.style.setProperty("--position", String(p));
      frames.forEach((frame, i) => {
        const delta = index - i;
        const blend = Math.max(0, Math.min(1, (delta + 0.32) / 0.34));
        frame.style.opacity = String(
          motion.matches
            ? +(i === focus)
            : i === 0 || delta > 0
              ? 1
              : blend * blend * (3 - 2 * blend),
        );
        frame.style.visibility =
          i === focus || (!motion.matches && delta > -0.32 && delta < 1.03)
            ? "visible"
            : "hidden";
        frame.style.transform = motion.matches
          ? "none"
          : "scale(" +
            (1 + Math.max(0, Math.min(1, delta + 0.32)) * 0.085) +
            ")";
      });
    }
    const tick = () => {
      if (!raf && visible) raf = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        tick();
      },
      { rootMargin: "12% 0px" },
    );
    observer.observe(node);
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    motion.addEventListener("change", tick);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      motion.removeEventListener("change", tick);
    };
  }, []);
  const current = cuts[active];
  const notes = zh
    ? [
        "德国版 · 风阻系数 0.26",
        "奥迪轮毂细节",
        "起步控制 · 680 kW",
        "德国 quattro 版 · 800 V",
      ]
    : [
        "Germany · Cd 0.26",
        "Audi wheel detail",
        "Launch control · 680 kW",
        "Germany · quattro · 800 V",
      ];
  return (
    <section
      className="sequence"
      aria-label={zh ? "光影四章" : "Four studies in light"}
      data-tone="dark"
      ref={reel}
    >
      <div className="pin">
        {cuts.map(([file], i) => (
          <div className={"shot shot-" + i} key={file}>
            {started && Math.abs(active - i) <= 1 && (
              <img
                {...photoProps(file, "100vw", false)}
                alt=""
                decoding="async"
                fetchPriority="low"
              />
            )}
          </div>
        ))}
        <div className="scene-index">
          <span>0{active + 1} / 04</span>
          {cuts.map((s, i) => (
            <button
              aria-label={s[zh ? 3 : 2]}
              key={s[1] + i}
              aria-pressed={active === i}
              onClick={() => {
                const node = reel.current!;
                window.scrollTo({
                  top:
                    scrollY +
                    node.getBoundingClientRect().top +
                    ((node.offsetHeight - node.children[0].clientHeight) *
                      (i + 0.12)) /
                      (cuts.length - 0.35),
                  behavior: reduceMotion() ? "instant" : "smooth",
                });
              }}
            />
          ))}
        </div>
        <div className="scene-copy" key={active} data-motion>
          <span className="metadata">
            {current[1]} · {notes[active]}
          </span>
          <h2>{current[zh ? 3 : 2]}</h2>
          <p>{current[zh ? 5 : 4]}</p>
          <a className="underlink" href={link(current[6])}>
            {zh ? "深入了解" : "Explore in detail"}
          </a>
        </div>
        <a href={link("models")} className="cut-skip">
          {zh ? "车型展厅" : "Model range"} ↓
        </a>
        <div className="playhead" />
      </div>
    </section>
  );
}
