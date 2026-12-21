// A single passive viewport clock. Readers sample the same layout before any
// styles change. No ticking while idle and no animation of the scroll offset.
const preference = matchMedia("(prefers-reduced-motion: reduce)");
export function reduceMotion() {
  return preference.matches;
}
export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export function ramp(start: number, end: number, value: number) {
  const x = clamp((value - start) / (end - start));
  return x * x * (3 - 2 * x);
}

type Frame = { height: number; reduced: boolean };
type Reader = (frame: Frame) => (() => void) | void;
const readers = new Set<Reader>();
type Tick = (time: number) => boolean;
const timers = new Set<Tick>();
let dirty = false;
let raf = 0;
function schedule() {
  if (!raf) raf = requestAnimationFrame(render);
}
export function play(tick: Tick) {
  timers.add(tick);
  schedule();
  return () => timers.delete(tick);
}
const resize = new ResizeObserver(invalidate);
export function invalidate() {
  dirty = true;
  if (readers.size) schedule();
}
function render(time: number) {
  raf = 0;
  if (dirty) {
    dirty = false;
    const frame = { height: innerHeight, reduced: reduceMotion() };
    const writes = Array.from(readers, (read) => read(frame));
    for (const write of writes) write?.();
  }
  for (const timer of timers) if (!timer(time)) timers.delete(timer);
  if (timers.size) schedule();
}
export function onFrame(read: Reader) {
  if (!readers.size) {
    window.addEventListener("scroll", invalidate, { passive: true });
    window.addEventListener("resize", invalidate);
    window.visualViewport?.addEventListener("resize", invalidate);
    preference.addEventListener("change", invalidate);
    resize.observe(document.body);
  }
  readers.add(read);
  invalidate();
  return () => {
    readers.delete(read);
    if (readers.size) return;
    window.removeEventListener("scroll", invalidate);
    window.removeEventListener("resize", invalidate);
    window.visualViewport?.removeEventListener("resize", invalidate);
    preference.removeEventListener("change", invalidate);
    resize.disconnect();
    if (timers.size) return;
    cancelAnimationFrame(raf);
    raf = 0;
  };
}

// Only near-viewport scenes participate, including just before reverse entry.
export function track(node: HTMLElement, read: Reader, margin = "180px") {
  let stop: (() => void) | undefined;
  if (!window.IntersectionObserver) return onFrame(read);
  const io = new IntersectionObserver(
    ([entry]) => {
      stop?.();
      stop = entry.isIntersecting ? onFrame(read) : undefined;
    },
    { rootMargin: margin },
  );
  io.observe(node);
  return () => {
    io.disconnect();
    stop?.();
  };
}

// React 19 ref callbacks own the full lifetime of each camera and text cue.
export function lens(node: HTMLElement | null) {
  if (!node) return;
  node.dataset.lens = "";
  const stop = track(node, ({ height, reduced }) => {
    const box = node.getBoundingClientRect();
    const distance = Math.max(1, Math.min(height * 0.41, box.height * 0.86));
    const enter = reduced ? 1 : ramp(0, distance, height - box.top);
    const exit = reduced ? 0 : ramp(distance, 0, box.bottom);
    const travel = reduced
      ? 0.5
      : clamp((height - box.top) / (height + box.height));
    const soft = 1 - enter;
    return () => {
      node.style.setProperty(
        "--depth",
        (1 + soft * 0.055 + exit * 0.04).toFixed(4),
      );
      node.style.setProperty(
        "--density",
        (0.46 + 0.54 * enter - 0.29 * exit).toFixed(3),
      );
      node.style.setProperty("--crop", (soft * 7).toFixed(2) + "%");
      node.style.setProperty("--drift", ((travel - 0.5) * 5).toFixed(2) + "%");
      // Limit filters to small, incoming frames. Large plates use masks only.
      node.style.setProperty(
        "--focus",
        soft > 0.025 && box.width * box.height < 640000
          ? "blur(" + (soft * 1.65).toFixed(2) + "px)"
          : "none",
      );
    };
  });
  return () => {
    stop();
    delete node.dataset.lens;
    for (const key of ["depth", "density", "crop", "drift", "focus"])
      node.style.removeProperty("--" + key);
  };
}

export function revealCopy(group: HTMLElement | null) {
  if (!group) return;
  if (reduceMotion() || !window.IntersectionObserver || !group.animate) return;
  const targets = group.querySelectorAll<HTMLElement>(
    ":scope > :is(.eyebrow,h1,h2,p,.lead,.button,.underlink,.metadata), :scope > div:first-child > :is(.eyebrow,h1,h2)",
  );
  const running = new Set<Animation>();
  const release = () => {
    io.disconnect();
    targets.forEach((target) => target.removeAttribute("data-cue"));
    running.forEach((a) => a.cancel());
    running.clear();
    preference.removeEventListener("change", release);
    group.removeEventListener("focusin", release);
  };
  const io = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting || !target.hasAttribute("data-cue")) continue;
      target.removeAttribute("data-cue");
      io.unobserve(target);
      const title = target.matches("h1,h2");
      // The image and the title share a leading edge. Keep running copy steady.
      const marker = target.matches(".eyebrow,.metadata");
      const anim = target.animate(
        title
          ? [
              {
                clipPath: "inset(-10% 78% -20% -6%)",
                opacity: 0.34,
                translate: "-.09em 0",
              },
              {
                clipPath: "inset(-10% -6% -20% -6%)",
                opacity: 1,
                translate: "0 0",
              },
            ]
          : marker
            ? [{ opacity: 0.28, letterSpacing: ".22em" }, { opacity: 1 }]
            : [{ opacity: 0.5 }, { opacity: 1 }],
        {
          duration: title ? 730 : marker ? 510 : 410,
          delay: title ? 30 : marker ? 0 : 110,
          easing: "cubic-bezier(.19,.76,.21,1)",
          fill: "backwards",
        },
      );
      running.add(anim);
      anim.onfinish = () => running.delete(anim);
    }
  });
  targets.forEach((target) => {
    if (target.getBoundingClientRect().top < innerHeight) return;
    target.setAttribute("data-cue", "");
    io.observe(target);
  });
  preference.addEventListener("change", release);
  group.addEventListener("focusin", release);
  return release;
}
