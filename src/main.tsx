import React, {
  useEffect,
  useLayoutEffect,
  useState,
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
  const [route, setRoute] = useState(current);
  useEffect(() => {
    const go = () => setRoute(current());
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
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
      ? name + " | Audi — Form and Motion"
      : "Audi — Form and Motion";
    if (route)
      document.getElementById("main-content")?.focus({ preventScroll: true });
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
        Skip to content
      </a>
      <Header route={route} />
      <main id="main-content" tabIndex={-1} key={route}>
        <Suspense
          fallback={
            <div className="loader" role="status">
              Loading the collection…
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
