import { tr } from "./i18n";
import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useCompact } from "./useCompact";
import { photoProps } from "./photography";
import { link } from "./data";
import { reduceMotion } from "./motion";
export function Rings() {
  return (
    <svg
      className="rings"
      aria-hidden="true"
      viewBox="0 0 106 39"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.7"
    >
      {[19, 41.5, 64, 86.5].map((x) => (
        <circle key={x} cx={x} cy="19.5" r="16.7" />
      ))}
    </svg>
  );
}
const shapes: Record<string, ReactNode> = {
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.7" />
      <path d="m15.5 15.5 5 5" />
    </>
  ),
  menu: (
    <>
      <path d="M2 7h20M2 16h20" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  next: <path d="m9 5 7 7-7 7" />,
  prev: <path d="m15 5-7 7 7 7" />,
  down: <path d="m5 9 7 7 7-7" />,
  scroll: <path d="M12 3v17m-6-6 6 6 6-6" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </>
  ),
  pause: <path strokeWidth="2.6" d="M8 4v16M16 4v16" />,
  play: <path d="m7 4 12 8-12 8z" />,
  check: <path d="m4 12 5 5L20 6" />,
  reset: (
    <>
      <path d="M4 4v6h6" />
      <path d="M4.5 9a8 8 0 1 1-.2 7" />
    </>
  ),
  bolt: <path d="m13 1-9 13h7l-1 9 10-15h-8z" />,
  timer: (
    <>
      <circle cx="12" cy="14" r="8" />
      <path d="M9 2h6m-3 0v4m0 8 4-4m2-4 2 2" />
    </>
  ),
  battery: (
    <>
      <rect x="2" y="6" width="18" height="12" />
      <path d="M22 10v4M5 9v6m4-6v6m4-6v6" />
    </>
  ),
  drive: (
    <>
      <rect x="3" y="2" width="4" height="6" />
      <rect x="17" y="2" width="4" height="6" />
      <rect x="3" y="16" width="4" height="6" />
      <rect x="17" y="16" width="4" height="6" />
      <path d="M7 5h10M7 19h10m-5-14v14" />
    </>
  ),
  sliders: (
    <>
      <path d="M2 7h6m6 0h8M2 17h12m6 0h2" />
      <circle cx="11" cy="7" r="3" />
      <circle cx="17" cy="17" r="3" />
    </>
  ),
  plus: <path d="M12 3v18M3 12h18" />,
  minus: <path d="M3 12h18" />,
  external: <path d="M5 19 19 5M6 5h13v13" />,
};
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      {shapes[name]}
    </svg>
  );
}
export function Eyebrow({
  children,
  sport = false,
}: {
  children: ReactNode;
  sport?: boolean;
}) {
  return (
    <span className={"eyebrow " + (sport ? "sport-mark" : "")}>
      <i />
      {children}
    </span>
  );
}
export function Btn({
  to,
  children,
  secondary = false,
}: {
  to: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <a
      href={link(to)}
      className={"button " + (secondary ? "secondary" : "primary")}
    >
      {children}
    </a>
  );
}
export function Photo({
  file,
  alt,
  className = "",
  sizes = "(max-width: 700px) 100vw, 60vw",
  priority = false,
  compactFirstFrame = false,
}: {
  file: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  compactFirstFrame?: boolean;
}) {
  return (
    <img
      className={className}
      {...photoProps(file, sizes, compactFirstFrame)}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      alt={alt}
    />
  );
}
export function useSwipe(step: (n: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchCancel: () => {
      start.current = null;
    },
    onTouchStart: (e: React.TouchEvent) => {
      start.current =
        e.touches.length === 1
          ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
          : null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      if (!start.current) return;
      const dx = e.changedTouches[0].clientX - start.current.x,
        dy = e.changedTouches[0].clientY - start.current.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.35)
        step(dx < 0 ? 1 : -1);
      start.current = null;
    },
  };
}
export function useDialog(close: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const onClose = useRef(close);
  useLayoutEffect(() => {
    onClose.current = close;
  }, [close]);
  const dismiss = () => {
    const dialog = ref.current;
    if (!dialog?.open || dialog.hasAttribute("data-closing")) return;
    if (reduceMotion()) {
      onClose.current();
      return;
    }
    const state = getComputedStyle(dialog);
    dialog.style.setProperty("--dialog-opacity", state.opacity);
    dialog.style.setProperty("--dialog-transform", state.transform);
    dialog.style.setProperty("--backdrop-opacity", getComputedStyle(dialog, "::backdrop").opacity);
    dialog.setAttribute("data-closing", "");
    const animation = dialog.getAnimations().find(
      (entry) => entry instanceof CSSAnimation && entry.animationName === "dialog-out",
    );
    const finish = () => {
      if (ref.current === dialog && dialog.open) onClose.current();
    };
    if (animation) void animation.finished.then(finish, finish);
    else finish();
  };
  useLayoutEffect(() => {
    const d = ref.current,
      prev = document.activeElement as HTMLElement;
    if (!d) return;
    d.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const cancel = (e: Event) => {
      e.preventDefault();
      dismiss();
    };
    d.addEventListener("cancel", cancel);
    return () => {
      d.removeEventListener("cancel", cancel);
      const restore = d.contains(document.activeElement) ||
        document.activeElement === document.body;
      d.close();
      document.body.style.overflow = old;
      if (restore) prev?.focus({ preventScroll: true });
    };
  }, []);
  return { ref, dismiss };
}

export function Disclosure({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  return (
    <div className="motion-disclosure" data-expanded={open} inert={!open}>
      <div>{children}</div>
    </div>
  );
}
const featureFacts = [
  [
    ["bolt", "680", "kW", "Peak power with launch control"],
    ["timer", "2.5", "s", "Acceleration 0–100 km/h"],
    ["battery", "800", "V", "Electrical architecture"],
    ["drive", "quattro", "", "All-wheel drive"],
  ],
  [
    ["bolt", "PPE", "", "Electric architecture"],
    ["drive", "SUV", "", "Body style"],
    ["battery", "Electric", "", "Powertrain"],
    ["drive", "Q6", "", "Model series"],
  ],
  [
    ["drive", "Roadster", "", "Body style"],
    ["bolt", "Electric", "", "Powertrain"],
    ["drive", "2", "", "Seats"],
    ["timer", "2025", "", "Design study"],
  ],
];
export function Stats({ story = 0 }: { story?: number }) {
  const compact = useCompact();
  const model = [
    "RS e-tron GT performance",
    "Audi Q6 e-tron",
    "Audi Concept C",
  ][story];
  return (
    <section
      data-tone="dark"
      aria-label={tr(model)}
      className="stats"
      tabIndex={compact ? 0 : undefined}
    >
      <div className="spec-model" key={model} data-motion={story !== 0 || undefined}>
        {tr(model)}
      </div>
      {featureFacts[story].map(([icon, val, unit, label]) => (
        <div className="stat" key={model + label} data-motion={compact && story !== 0 || undefined}>
          <Icon name={icon} size={26} />
          <div>
            <span className="stat-value">
              {tr(val)}
              <small>{unit}</small>
            </span>
            <span className="stat-label">{tr(label)}</span>
          </div>
        </div>
      ))}
    </section>
  );
}
