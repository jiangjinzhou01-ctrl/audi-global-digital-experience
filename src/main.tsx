import {
  setLocale,
  followHistoryLanguage,
  locale,
  subscribeLocale,
  tr,
} from "./i18n";
import React, {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  useRef,
  lazy,
  Suspense,
  useTransition,
} from "react";
import { createRoot } from "react-dom/client";
import { Header, Footer } from "./Navigation";
import { meta, routes } from "./catalog";
import { current, localized, pathFor, production } from "./routes";
import { reduceMotion } from "./motion";
import Home from "./Home";
const Technology = lazy(() =>
  import("./Technology").then((m) => ({ default: m.Technology })),
);
const Compare = lazy(() => import("./Compare"));
import { Range } from "./Range";
import "./style.css";
import "./navigation.css";
import "./collection.css";
import "./motion.css";
import "./opening.css";
import "./cinema.css";
import "./engineering.css";
import "./editorial.css";
const Configuration = lazy(() => import("./Configuration"));
const Stories = () => import("./Stories");
const ModelDetail = lazy(() =>
  Stories().then((m) => ({ default: m.ModelDetail })),
);
const Electric = lazy(() => Stories().then((m) => ({ default: m.Electric })));
const Sport = lazy(() => Stories().then((m) => ({ default: m.Sport })));
const Discover = lazy(() => Stories().then((m) => ({ default: m.Discover })));
const NotFound = lazy(() => Stories().then((m) => ({ default: m.NotFound })));
const Credits = lazy(() =>
  import("./Information").then((m) => ({ default: m.Credits })),
);
const About = lazy(() =>
  import("./Information").then((m) => ({ default: m.About })),
);
function Page({ route }: { route: string }) {
  if (route.startsWith("models/")) return <ModelDetail id={route.slice(7)} />;
  switch (route) {
    case "":
      return <Home />;
    case "models":
      return <Range page />;
    case "compare":
      return <Compare />;
    case "configure":
      return <Configuration />;
    case "electric":
      return <Electric />;
    case "sport":
      return <Sport />;
    case "technology":
      return <Technology />;
    case "discover":
      return <Discover />;
    case "credits":
      return <Credits />;
    case "about":
      return <About />;
    default:
      return <NotFound />;
  }
}
class PageBoundary extends React.Component<
  React.PropsWithChildren,
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section role="alert" className="section-pad">
        <h1>{tr("This page could not be loaded.")}</h1>
        <button className="button primary" onClick={() => location.reload()}>
          {tr("Reload page")}
        </button>
      </section>
    );
  }
}
// Establish the entry before child effects can store their state.
function ensureEntry() {
  if (history.state?.audiEntry == null)
    history.replaceState(
      {
        ...history.state,
        audiEntry: performance.timeOrigin + performance.now(),
      },
      "",
    );
}
function App() {
  const language = useSyncExternalStore(subscribeLocale, locale);
  const [{ locationKey, entered }, setRoute] = useState(() => ({
    locationKey: current(),
    entered: false,
  }));
  const [navigating, startTransition] = useTransition();
  const route = locationKey.split("?")[0].replace(/\/$/, "");
  const positions = useRef(new Map<number, number>());
  const complete = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => {
    complete.current?.();
    complete.current = undefined;
  }, [locationKey]);
  useEffect(() => {
    const go = () => {
      ensureEntry();
      followHistoryLanguage();
      const next = current();
      if (next === locationKey) return;
      startTransition(() => setRoute({ locationKey: next, entered: true }));
    };
    function navigate(event: MouseEvent) {
      const a =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (
        !a ||
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        a.target ||
        a.hasAttribute("download")
      )
        return;
      const url = new URL(a.href);
      if (url.origin !== location.origin) return;
      const modern = localized() && !url.hash;
      const next = modern
        ? routes.find(
            (r) =>
              url.href === new URL(pathFor(language, r), document.baseURI).href,
          )
        : url.hash.startsWith("#/")
          ? url.hash.slice(2)
          : undefined;
      if (next === undefined || !routes.includes(next)) return;
      const transfer =
        next === "technology" && a.closest(".engineering")
          ? "engineering"
          : !next.startsWith("models/")
            ? null
            : a.closest(".showroom")
              ? "collection"
              : a.closest(".poster,.hero")
                ? "cover"
                : null;
      const animate =
        transfer &&
        typeof document.startViewTransition === "function" &&
        !reduceMotion();
      if (!modern && !animate) return;
      event.preventDefault();
      if (next === locationKey) {
        scrollTo(0, 0);
        return;
      }
      const push = () => {
        history.pushState(null, "", url);
        go();
      };
      if (!animate) {
        push();
        return;
      }
      document.documentElement.dataset.transfer = transfer;
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            complete.current = resolve;
            push();
            window.setTimeout(resolve, 1200);
          }),
      );
      void transition.finished
        .catch(() => {})
        .finally(() => {
          delete document.documentElement.dataset.transfer;
        });
    }
    window.addEventListener("click", navigate);
    window.addEventListener("hashchange", go);
    window.addEventListener("popstate", go);
    return () => {
      window.removeEventListener("click", navigate);
      window.removeEventListener("hashchange", go);
      window.removeEventListener("popstate", go);
    };
  }, [language, locationKey, startTransition]);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    const { title, description, url, schema, image, heading } = meta(
      route,
      language,
    );
    const missing = !routes.includes(route);
    document.title = missing
      ? tr("Page not found.") + " | " + tr("Audi — Beyond Form V5")
      : title;
    let robots = document.head.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (missing) {
      if (!robots) {
        robots = document.createElement("meta");
        robots.name = "robots";
        document.head.append(robots);
      }
      robots.content = "noindex";
    } else robots?.remove();
    function field(key: string, value: string) {
      const item =
        document.head.querySelector<HTMLMetaElement>(
          "meta[" +
            (key === "description" ? "name" : "property") +
            '="' +
            key +
            '"]',
        ) ?? document.createElement("meta");
      item.setAttribute(key === "description" ? "name" : "property", key);
      item.content = value;
      if (!item.isConnected) document.head.append(item);
    }
    field("description", description);
    for (const [key, value] of Object.entries({
      description,
      title,
      url,
      image,
      "image:alt": heading,
      locale: language === "en" ? "en_US" : "zh_CN",
    }))
      field("og:" + key, value);
    function canonical(rel: string, href: string, lang = "") {
      const element =
        document.head.querySelector<HTMLLinkElement>(
          'link[rel="' + rel + '"]' + (lang ? '[hreflang="' + lang + '"]' : ""),
        ) ?? document.createElement("link");
      element.rel = rel;
      element.href = href;
      if (lang) element.hreflang = lang;
      if (!element.isConnected) document.head.append(element);
    }
    canonical("canonical", url);
    for (const lang of ["zh-CN", "en"])
      canonical("alternate", production + pathFor(lang, route), lang);
    canonical("alternate", production + pathFor("en", route), "x-default");
    const json =
      document.head.querySelector('script[type="application/ld+json"]') ??
      document.createElement("script");
    json.setAttribute("type", "application/ld+json");
    json.textContent = JSON.stringify(schema);
    if (!json.isConnected) document.head.append(json);
  }, [route, language]);
  useLayoutEffect(() => {
    // Hash links create history entries. Back/forward reuses the saved entry.
    history.scrollRestoration = "manual";
    const entry = history.state.audiEntry;
    const top = positions.current.get(entry) ?? 0;
    const remember = () => {
      positions.current.set(entry, window.scrollY);
      if (positions.current.size > 100)
        positions.current.delete(positions.current.keys().next().value!);
    };
    const restore = () => {
      window.scrollTo(0, top);
      if (window.scrollY >= top - 1) observer.disconnect();
    };
    const observer = new ResizeObserver(restore);
    observer.observe(document.body);
    restore();
    window.addEventListener("scroll", remember, { passive: true });
    if (route)
      document.getElementById("main-content")?.focus({ preventScroll: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", remember);
    };
  }, [route]);
  return (
    <>
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        {tr("Skip to content")}
      </a>
      <Header route={route} />
      {navigating && <div className="route-progress" aria-hidden="true" />}
      <main id="main-content" tabIndex={-1} aria-busy={navigating || undefined}>
        <Suspense
          fallback={
            <div className="loader" role="status">
              {tr("Loading the collection…")}
            </div>
          }
        >
          <div className={entered ? "page-enter" : undefined} key={locationKey}>
            <PageBoundary>
              <Page route={route} />
            </PageBoundary>
          </div>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
ensureEntry();
if (localized() && document.documentElement.lang !== locale())
  setLocale(locale());
document.documentElement.lang = locale();
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if ("requestIdleCallback" in window)
  window.requestIdleCallback(() => void import("./vitals").catch(() => {}), {
    timeout: 2300,
  });
else setTimeout(() => void import("./vitals").catch(() => {}), 1200);
