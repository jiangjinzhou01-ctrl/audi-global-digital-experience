import { useEffect, useRef, useState } from "react";
import { link } from "./data";
import { locale } from "./i18n";
import { reduceMotion, track, clamp, ramp, invalidate } from "./motion";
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
// The four stops are the centres of shots, not cut points. Keep the lower
// plate opaque throughout each dissolve so the studio never flashes through.
const stops = cuts.length - 1;
const optics = [
  [1.018, 1.125, -1.4],
  [1.12, 1.025, 1.2],
  [1.16, 1.025, -1.1],
  [1.015, 1.105, 1.2],
];
export function Sequence() {
  const reel = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [started, start] = useState(false);
  const zh = locale() === "zh-CN";
  useEffect(() => {
    const node = reel.current!;
    const frames = [...node.querySelectorAll<HTMLElement>(".shot")];
    const pin = node.firstElementChild as HTMLElement;
    const playhead = pin.querySelector<HTMLElement>(".playhead")!;
    let current = -1;
    let lastPlate = -1;
    let loaded = false;
    return track(
      node,
      ({ reduced, height }) => {
        const box = node.getBoundingClientRect();
        const span = Math.max(1, box.height - pin.offsetHeight);
        const progress = clamp(-box.top / span);
        const index = progress * stops;
        const focus = Math.round(index);
        const base = reduced ? focus : Math.floor(index);
        const incoming = reduced ? 0 : ramp(0.15, 0.85, index - base);
        const entry = reduced ? 1 : ramp(0, 0.87, (height - box.top) / height);
        const release = reduced ? 0 : ramp(0.83, 0.06, box.bottom / height);
        return () => {
          if (!loaded) {
            loaded = true;
            start(true);
          }
          const available = (n: number) => frames[n]?.dataset.ready === "true";
          const failed = frames[focus].dataset.failed === "true";
          const lower = failed
            ? -1
            : available(base)
              ? base
              : available(focus)
                ? focus
                : lastPlate;
          const upper = lower === base && available(base + 1) ? base + 1 : -1;
          lastPlate = upper >= 0 && incoming > 0.5 ? upper : lower;
          const caption =
            reduced || available(focus) || lastPlate < 0 || failed
              ? focus
              : lastPlate;
          if (current !== caption) {
            current = caption;
            setActive(caption);
          }
          playhead.style.setProperty("--position", String(progress));
          pin.toggleAttribute("data-entering", entry < 1);
          pin.style.setProperty("--matte", ((1 - entry) * 6).toFixed(2) + "%");
          pin.style.setProperty(
            "--feather",
            ((1 - entry) * 25).toFixed(2) + "%",
          );
          pin.style.setProperty("--controls", String(ramp(0.55, 0.97, entry)));
          pin.style.setProperty(
            "--cadence",
            String(reduced ? 1 : 1 - ramp(0.36, 0.5, index - focus) * 0.42),
          );
          pin.style.setProperty(
            "--projection",
            (entry * (1 - release)).toFixed(3),
          );
          frames.forEach((frame, i) => {
            const blend = i === upper ? incoming : i === lower ? 1 : 0;
            if (!blend || (i === lower && incoming === 1 && upper >= 0)) {
              frame.style.visibility = "hidden";
              return;
            }
            const [from, to, pan] = optics[i];
            const t = clamp(
              (index - i + 0.76) / 1.52 + (entry - 1) * 0.43 + release * 0.4,
            );
            const scale = from + t * (to - from);
            frame.style.visibility = "visible";
            // The moving soft edge avoids double contours when a reader stops
            // halfway between differently aligned subjects.
            const wipe = blend < 1 && !reduced;
            frame.style.maskImage = wipe
              ? "linear-gradient(102deg, black 45%, transparent 55%)"
              : "none";
            frame.style.maskPosition = wipe
              ? (100 * (1 - blend)).toFixed(2) + "% 50%"
              : "";
            frame.style.opacity = String(wipe ? 0.97 + 0.03 * blend : 1);
            frame.style.transform = reduced
              ? "none"
              : "translate3d(" +
                ((t - 0.5) * pan).toFixed(3) +
                "%,0,0) scale(" +
                scale.toFixed(4) +
                ")";
          });
        };
      },
      "360px",
    );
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
            {started && (
              <img
                {...photoProps(file, "100vw", false)}
                alt=""
                decoding="async"
                fetchPriority={i === active ? "auto" : "low"}
                onError={(event) => {
                  const image = event.currentTarget;
                  if (image.srcset) {
                    // Try the other licensed resolution before giving up.
                    const small = image.srcset.split(" ")[0];
                    const next =
                      image.currentSrc === image.src ? small : image.src;
                    image.src = next;
                    image.removeAttribute("srcset");
                    return;
                  }
                  image.parentElement!.dataset.failed = "true";
                  invalidate();
                }}
                onLoad={async (event) => {
                  const image = event.currentTarget;
                  await image.decode().catch(() => {});
                  if (!image.isConnected || !image.naturalWidth) return;
                  delete image.parentElement!.dataset.failed;
                  image.parentElement!.dataset.ready = "true";
                  invalidate();
                }}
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
                    ((node.offsetHeight - node.children[0].clientHeight) * i) /
                      stops,
                  behavior: reduceMotion() ? "instant" : "smooth",
                });
              }}
            />
          ))}
        </div>
        <div className="scene-copy">
          <span key={"label" + active} className="metadata">
            {current[1]} · {notes[active]}
          </span>
          <h2 key={"heading" + active}>{current[zh ? 3 : 2]}</h2>
          <p key={"desc" + active}>{current[zh ? 5 : 4]}</p>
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
