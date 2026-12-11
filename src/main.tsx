import { locale, subscribeLocale, tr } from "./i18n";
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
import { cars, sections } from "./data";
import Home from "./Home";
import { Range } from "./Range";
import "./style.css";
import "./pages.css";
import "./mobile.css";
import "./motion.css";
const Configuration = lazy(() => import("./Configuration"));
const Stories = () => import("./Stories");
const ModelDetail = lazy(() =>
  Stories().then((m) => ({ default: m.ModelDetail })),
);
const Electric = lazy(() => Stories().then((m) => ({ default: m.Electric })));
const Sport = lazy(() => Stories().then((m) => ({ default: m.Sport })));
const Technology = lazy(() =>
  Stories().then((m) => ({ default: m.Technology })),
);
const Discover = lazy(() => Stories().then((m) => ({ default: m.Discover })));
const NotFound = lazy(() => Stories().then((m) => ({ default: m.NotFound })));
const Credits = lazy(() =>
  import("./Information").then((m) => ({ default: m.Credits })),
);
const About = lazy(() =>
  import("./Information").then((m) => ({ default: m.About })),
);
function current() {
  return window.location.hash.replace(/^#\/?/, "").replace(/\/$/, "");
}
function Page({ route }: { route: string }) {
  if (route.startsWith("models/")) return <ModelDetail id={route.slice(7)} />;
  switch (route) {
    case "":
      return <Home />;
    case "models":
      return <Range page />;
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
function App() {
  const language = useSyncExternalStore(subscribeLocale, locale);
  const [{ locationKey, entered }, setRoute] = useState(() => ({
    locationKey: current(),
    entered: false,
  }));
  const [navigating, startTransition] = useTransition();
  const route = locationKey.split("?")[0].replace(/\/$/, "");
  const positions = useRef(new Map<number, number>());
  useEffect(() => {
    const go = () => {
      const next = current();
      startTransition(() => setRoute({ locationKey: next, entered: true }));
    };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [startTransition]);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    const name =
      cars.find((c) => "models/" + c.id === route)?.name ||
      sections.find((s) => s.route === route)?.name ||
      (route === "about"
        ? "About this project"
        : route === "credits"
          ? "Photography credits"
          : undefined);
    const title = tr("Audi — Form and Motion V3");
    document.title = name ? tr(name) + " | " + title : title;
    const descriptions: Record<string, string> = {
      models:
        "Explore six photographed models by body style, powertrain and series.",
      configure:
        "A photographic material studio for the RS e-tron GT performance.",
      electric: "Two interpretations of electric mobility.",
      technology: "Six perspectives on how an Audi works.",
      sport: "The Audi R8 LMS ultra at Spa-Francorchamps.",
      discover: "A new design language. The Audi Concept C.",
      credits: "Photography credits.",
      about: "About this project",
    };
    const routeDescription = Object.hasOwn(descriptions, route)
      ? descriptions[route]
      : "Independent Audi model, engineering and design studies.";
    const description = tr(
      cars.find((car) => route === "models/" + car.id)?.line ??
        routeDescription,
    );
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", description);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", document.title);
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute("content", language === "en" ? "en_US" : "zh_CN");
  }, [route, language]);
  useLayoutEffect(() => {
    // Hash links create history entries. Back/forward reuses the saved entry.
    history.scrollRestoration = "manual";
    const entry =
      history.state?.audiEntry ?? performance.timeOrigin + performance.now();
    history.replaceState({ ...history.state, audiEntry: entry }, "");
    const top = positions.current.get(entry) ?? 0;
    const remember = () => positions.current.set(entry, window.scrollY);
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
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
