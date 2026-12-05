import { locale, subscribeLocale, tr } from "./i18n";
import React, {
  useEffect,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  useRef,
  lazy,
  Suspense,
} from "react";
import { createRoot } from "react-dom/client";
import { Header, Footer } from "./Navigation";
import { cars, sections } from "./data";
import Home from "./Home";
import { Range } from "./Range";
import "./style.css";
import "./pages.css";
import "./mobile.css";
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
function App() {
  const language = useSyncExternalStore(subscribeLocale, locale);
  const [route, setRoute] = useState(current);
  const positions = useRef(new Map<number, number>());
  useEffect(() => {
    const go = () => setRoute(current());
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    const name =
      cars.find((c) => "models/" + c.id === route)?.name ||
      sections.find((s) => s.route === route)?.name ||
      (
        {
          about: "About this project",
          credits: "Photography credits",
        } as Record<string, string>
      )[route];
    document.title = name
      ? tr(name) + " | " + tr("Audi — Form and Motion")
      : tr("Audi — Form and Motion");
  }, [route, language]);
  useLayoutEffect(() => {
    // Hash links create history entries. Back/forward reuses the saved entry.
    history.scrollRestoration = "manual";
    const entry = history.state?.audiEntry ?? performance.timeOrigin + performance.now();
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
      <main id="main-content" tabIndex={-1} key={route}>
        <Suspense
          fallback={
            <div className="loader" role="status">
              {tr("Loading the collection…")}
            </div>
          }
        >
          <Page route={route} />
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
