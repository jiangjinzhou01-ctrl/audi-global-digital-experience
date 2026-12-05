import { useEffect, useState } from "react";
import { cars, carImage, sections, link, disclaimer } from "./data";
import { Rings, Icon, useDialog } from "./ui";
type Panel = "models" | "menu" | "search" | "region";
function PanelContent({ type, onClose }: { type: Panel; onClose: () => void }) {
  const ref = useDialog(onClose),
    [query, setQuery] = useState(""),
    [hover, setHover] = useState(0);
  const entries = [
    ...cars.map((c) => ({
      name: c.name,
      route: "models/" + c.id,
      tag: c.family === "Concept" ? "Design study" : c.power + " / " + c.shape,
    })),
    ...sections.map((s) => ({ ...s, tag: "Explore Audi" })),
  ];
  const hits = entries.filter((e) =>
    (e.name + " " + e.tag + " " + e.route)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <dialog
      aria-label={
        {
          models: "Model collection",
          menu: "Site menu",
          search: "Search Audi",
          region: "Language and region",
        }[type]
      }
      className={"nav-dialog " + type}
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialog-body">
        <div className="dialog-head">
          <a href="#/" aria-label="Audi home" onClick={onClose}>
            <Rings />
          </a>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close panel"
          >
            <Icon name="close" />
          </button>
        </div>
        {type === "models" && (
          <div className="mega">
            <div>
              <h2>Models</h2>
              <a className="text-link" href={link("models")} onClick={onClose}>
                View all models
              </a>
              <div className="mega-list">
                {cars.map((c, i) => (
                  <a
                    href={link("models/" + c.id)}
                    key={c.id}
                    onFocus={() => setHover(i)}
                    onMouseEnter={() => setHover(i)}
                    onClick={onClose}
                  >
                    {c.name}
                    {c.family === "Concept" && <small>Design study</small>}
                  </a>
                ))}
              </div>
            </div>
            <div className="mega-visual">
              <img src={carImage(cars[hover])} alt={cars[hover].name} />
              <span>{cars[hover].caption}</span>
            </div>
          </div>
        )}
        {type === "menu" && (
          <div className="menu-grid">
            <nav aria-label="Full navigation">
              {sections.map((s) => (
                <a key={s.route} href={link(s.route)} onClick={onClose}>
                  {s.name}
                </a>
              ))}
            </nav>
            <div className="menu-secondary">
              <p>Model collection</p>
              {cars.map((c) => (
                <a key={c.id} href={link("models/" + c.id)} onClick={onClose}>
                  {c.name}
                </a>
              ))}
              <a className="mini-link" href={link("about")} onClick={onClose}>
                About this design study
              </a>
            </div>
          </div>
        )}
        {type === "search" && (
          <div className="search-content">
            <h2>Search Audi</h2>
            <div className="search-box">
              <Icon name="search" size={28} />
              <input
                autoFocus
                aria-label="Search models, technology and stories"
                placeholder="Search models, technology and stories"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button aria-label="Clear search" onClick={() => setQuery("")}>
                  <Icon name="close" />
                </button>
              )}
            </div>
            <p className="metadata" aria-live="polite">
              {query ? hits.length + " results" : "Explore the collection"}
            </p>
            <div className="search-results">
              {(query ? hits : hits.slice(0, 6)).map((e) => (
                <a href={link(e.route)} key={e.route} onClick={onClose}>
                  {e.name}
                  <small>{e.tag}</small>
                </a>
              ))}
            </div>
            {!hits.length && <p>Try a model name, “electric” or “design”.</p>}
          </div>
        )}
        {type === "region" && (
          <div className="region-content">
            <h2>Language & region</h2>
            <p>This design study is presented in English.</p>
            <div className="region-row">
              Global · English <Icon name="check" />
            </div>
            <p className="metadata">Official Audi websites</p>
            <a
              className="region-row"
              href="https://www.audi.de/de/"
              target="_blank"
              rel="noreferrer"
            >
              Deutschland · Deutsch <Icon name="external" />
            </a>
            <a
              className="region-row"
              href="https://www.audi.com/en"
              target="_blank"
              rel="noreferrer"
            >
              Worldwide · English <Icon name="external" />
            </a>
          </div>
        )}
      </div>
    </dialog>
  );
}
export function Header({ route }: { route: string }) {
  const [open, setOpen] = useState<Panel | null>(null),
    [dark, setDark] = useState(false);
  useEffect(() => {
    setOpen(null);
    let id = 0;
    const read = () => {
      id = 0;
      setDark(
        window.scrollY > 70 &&
          Array.from(document.querySelectorAll('[data-tone="dark"]')).some(
            (el) => {
              const r = el.getBoundingClientRect();
              return r.top <= 34 && r.bottom > 34;
            },
          ),
      );
    };
    const onScroll = () => {
      if (!id) id = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    const region = () => setOpen("region");
    window.addEventListener("region-open", region);
    return () => {
      window.removeEventListener("region-open", region);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(id);
    };
  }, [route]);
  return (
    <>
      <header className={"header " + (dark ? "header-dark" : "")}>
        <div className="nav-wrap">
          <a
            href="#/"
            aria-label="Audi home"
            className="brand"
            onClick={() => window.scrollTo(0, 0)}
          >
            <Rings />
          </a>
          <nav className="topnav" aria-label="Main navigation">
            <button
              aria-haspopup="dialog"
              onClick={() => setOpen("models")}
              className={route.startsWith("models") ? "selected" : ""}
            >
              Models
            </button>
            {sections.slice(1, 5).map((s) => (
              <a
                key={s.route}
                className={route === s.route ? "selected" : ""}
                href={link(s.route)}
              >
                {s.name}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="icon-button"
              aria-label="Search"
              onClick={() => setOpen("search")}
            >
              <Icon name="search" size={22} />
            </button>
            <span />
            <button
              className="icon-button"
              aria-label="Open menu"
              onClick={() => setOpen("menu")}
            >
              <Icon name="menu" size={24} />
            </button>
          </div>
        </div>
      </header>
      {open && <PanelContent type={open} onClose={() => setOpen(null)} />}
    </>
  );
}
export function Footer() {
  return (
    <footer data-tone="dark">
      <div className="foot-top">
        <a className="brand" href="#/" aria-label="Audi home">
          <Rings />
        </a>
        <button
          className="plain-link"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "instant"
                : "smooth",
            })
          }
        >
          Back to top <span>↑</span>
        </button>
      </div>
      <div className="footer-cols">
        {[
          [
            ["Models", "models"],
            ["Model collection", "models"],
            ["RS e-tron GT", "models/rs-gt"],
            ["Configuration studio", "configure"],
          ],
          [
            ["Technology", "technology"],
            ["Electric mobility", "electric"],
            ["Engineering", "technology"],
            ["Audi Sport", "sport"],
          ],
          [
            ["Discover", "discover"],
            ["Concept C", "models/concept-c"],
            ["About this study", "about"],
            ["Image credits", "credits"],
          ],
        ].map((col) => (
          <div key={col[0][0]}>
            <h3>
              <a href={link(col[0][1])}>{col[0][0]}</a>
            </h3>
            {col.slice(1).map(([t, h]) => (
              <a key={h} href={link(h)}>
                {t}
              </a>
            ))}
          </div>
        ))}
        <div>
          <h3>Contact</h3>
          <a
            href="https://www.audi.com/en/contact/"
            target="_blank"
            rel="noreferrer"
          >
            Contact Audi <Icon name="external" size={12} />
          </a>
          <button
            onClick={() => window.dispatchEvent(new Event("region-open"))}
          >
            <Icon name="globe" size={16} /> Global / English
          </button>
        </div>
      </div>
      <div className="foot-bottom">
        <span>{disclaimer}</span>
        <a href={link("about")}>Legal & privacy</a>
      </div>
    </footer>
  );
}
