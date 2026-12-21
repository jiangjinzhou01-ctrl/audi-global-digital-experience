import { useCompact } from "./useCompact";
import { tr, locale, setLocale, toChinese } from "./i18n";
import { useEffect, useState } from "react";
import { cars, carImage, carPhoto, sections, link, disclaimer } from "./data";
import { Rings, Icon, Photo, useDialog } from "./ui";
import { PhotoSwap } from "./PhotoSwap";
import { onFrame, reduceMotion } from "./motion";
type Panel = "models" | "menu" | "search" | "region";
function PanelContent({
  type,
  route,
  onClose,
}: {
  type: Panel;
  route: string;
  onClose: () => void;
}) {
  const { ref, dismiss } = useDialog(onClose),
    [query, setQuery] = useState(""),
    [hover, setHover] = useState(0);
  const entries: {
    name: string;
    route: string;
    tag: string;
    photo?: string;
  }[] = [
    ...cars.map((c) => ({
      name: c.name,
      photo: c.id === "concept-c" ? "concept-c-cut.webp" : carPhoto(c),
      route: "models/" + c.id,
      tag: c.family === "Concept" ? "Design study" : c.power + " / " + c.shape,
    })),
    ...sections.map((s) => ({ ...s, tag: "Explore Audi" })),
  ];
  const hits = entries.filter((e) =>
    [e.name, e.tag, e.route, toChinese(e.name), toChinese(e.tag)]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <dialog
      aria-label={tr(
        {
          models: "Model collection",
          menu: "Site menu",
          search: "Search Audi",
          region: "Language and region",
        }[type],
      )}
      className={"nav-dialog " + type}
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) dismiss();
      }}
    >
      <div className="dialog-body">
        <div className="dialog-head">
          <a href={link("")} aria-label={tr("Audi home")} onClick={dismiss}>
            <Rings />
          </a>
          <button
            className="icon-button"
            onClick={dismiss}
            aria-label={tr("Close panel")}
          >
            <Icon name="close" />
          </button>
        </div>
        {type === "models" && (
          <div className="mega">
            <div>
              <h2>{tr("Models")}</h2>
              <a className="text-link" href={link("models")} onClick={dismiss}>
                {tr("View all models")}
              </a>
              <div className="mega-list">
                {cars.map((c, i) => (
                  <a
                    href={link("models/" + c.id)}
                    key={c.id}
                    onFocus={() => setHover(i)}
                    onMouseEnter={() => setHover(i)}
                    onClick={dismiss}
                  >
                    {tr(c.name)}
                    {c.family === "Concept" && (
                      <small>{tr("Design study")}</small>
                    )}
                  </a>
                ))}
              </div>
            </div>
            <div className="mega-visual">
              <PhotoSwap
                className="mega-photo"
                photo={hover}
                render={(index) => (
                  <img src={carImage(cars[index])} alt={tr(cars[index].name)} />
                )}
              />
              <span key={hover} data-motion>
                {tr(cars[hover].caption)}
              </span>
            </div>
          </div>
        )}
        {type === "menu" && (
          <div className="menu-grid">
            <nav aria-label={tr("Full navigation")}>
              {sections.map((s) => (
                <a
                  key={s.route}
                  href={link(s.route)}
                  aria-current={route === s.route ? "page" : undefined}
                  onClick={dismiss}
                >
                  {tr(s.name)}
                  <Icon name="forward" size={22} />
                </a>
              ))}
            </nav>
            <div className="menu-secondary">
              <p>{tr("Model collection")}</p>
              {cars.map((c) => (
                <a key={c.id} href={link("models/" + c.id)} onClick={dismiss}>
                  {tr(c.name)}
                </a>
              ))}
              <a className="mini-link" href={link("about")} onClick={dismiss}>
                {tr("About this design study")}
              </a>
            </div>
            <div className="menu-art">
              <Photo
                file="detail-headlight.webp"
                alt={tr("RS e-tron GT performance · headlamp")}
                sizes="34vw"
              />
            </div>
          </div>
        )}
        {type === "search" && (
          <div className="search-content">
            <h2>{tr("Search Audi")}</h2>
            <div className="search-box">
              <Icon name="search" size={28} />
              <input
                autoFocus
                aria-label={tr("Search models, technology and stories")}
                placeholder={tr("Search models, technology and stories")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  aria-label={tr("Clear search")}
                  onClick={() => setQuery("")}
                >
                  <Icon name="close" />
                </button>
              )}
            </div>
            <p className="metadata" aria-live="polite">
              {tr(query ? hits.length + " results" : "Explore the collection")}
            </p>
            <div className="search-results">
              {(query ? hits : hits.slice(0, 6)).map((e) => (
                <a
                  href={link(e.route)}
                  key={e.route}
                  onClick={dismiss}
                  data-motion
                >
                  <span>
                    {tr(e.name)}
                    <small>{tr(e.tag)}</small>
                  </span>
                  {e.photo ? (
                    <Photo file={e.photo} alt="" sizes="96px" />
                  ) : (
                    <Icon name="forward" size={20} />
                  )}
                </a>
              ))}
            </div>
            {!hits.length && (
              <p data-motion>
                {tr("Try a model name, “electric” or “design”.")}
              </p>
            )}
          </div>
        )}
        {type === "region" && (
          <div className="region-content">
            <h2>{tr("Language & region")}</h2>
            {(["en", "zh-CN"] as const).map((code) => (
              <button
                key={code}
                className="region-row"
                lang={code}
                aria-pressed={locale() === code}
                onClick={() => setLocale(code)}
              >
                {code === "en" ? "English" : "简体中文"}
                {locale() === code && <Icon name="check" />}
              </button>
            ))}
            <p className="metadata">{tr("Official Audi websites")}</p>
            <a
              className="region-row"
              href="https://www.audi.de/de/"
              target="_blank"
              rel="noreferrer"
            >
              {tr("Deutschland · Deutsch ")}
              <Icon name="external" />
            </a>
            <a
              className="region-row"
              href="https://www.audi.com/en"
              target="_blank"
              rel="noreferrer"
            >
              {tr("Worldwide · English ")}
              <Icon name="external" />
            </a>
          </div>
        )}
      </div>
    </dialog>
  );
}
export function Header({ route }: { route: string }) {
  const [open, setOpen] = useState<Panel | null>(null),
    [dark, setDark] = useState(false),
    [compact, setCompact] = useState(false),
    [atTop, setAtTop] = useState(true);
  useEffect(() => {
    setOpen(null);
    let last = window.scrollY;
    const stop = onFrame(({ reduced }) => {
      const top = scrollY < 12;
      const y = window.scrollY;
      const shrink = !reduced && y > 135;
      const onDark = Array.from(
        document.querySelectorAll('[data-tone="dark"]'),
      ).some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= (top ? 110 : 34) && r.bottom > 34;
      });
      return () => {
        if (!shrink || last - y > 6) setCompact(false);
        else if (y - last > 6) setCompact(true);
        if (Math.abs(y - last) > 6) last = y;
        setAtTop(top);
        setDark(onDark);
      };
    });
    const region = () => setOpen("region");
    window.addEventListener("region-open", region);
    return () => {
      window.removeEventListener("region-open", region);
      stop();
    };
  }, [route]);
  return (
    <>
      <header
        data-compact={compact || undefined}
        data-cover={(route === "" && atTop) || undefined}
        className={"header " + (dark ? "header-dark" : "")}
      >
        <div className="nav-wrap">
          <a
            href={link("")}
            aria-label={tr("Audi home")}
            className="brand"
            onClick={() => window.scrollTo(0, 0)}
          >
            <Rings />
          </a>
          <nav className="topnav" aria-label={tr("Main navigation")}>
            <button
              aria-haspopup="dialog"
              aria-expanded={open === "models"}
              onClick={() => setOpen("models")}
              className={route.startsWith("models") ? "selected" : ""}
            >
              {tr("Models")}
            </button>
            {sections.slice(1, 5).map((s) => (
              <a
                key={s.route}
                aria-current={route === s.route ? "page" : undefined}
                className={route === s.route ? "selected" : ""}
                href={link(s.route)}
              >
                {tr(s.name)}
              </a>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="language-toggle"
              lang={locale() === "en" ? "zh-CN" : "en"}
              aria-label={
                locale() === "en" ? "切换为简体中文" : "EN · Switch to English"
              }
              onClick={() => setLocale(locale() === "en" ? "zh-CN" : "en")}
            >
              {locale() === "en" ? "中文" : "EN"}
            </button>
            <button
              className="icon-button"
              aria-label={tr("Search")}
              aria-haspopup="dialog"
              aria-expanded={open === "search"}
              onClick={() => setOpen("search")}
            >
              <Icon name="search" size={22} />
            </button>
            <span />
            <button
              className="icon-button"
              aria-label={tr("Open menu")}
              aria-haspopup="dialog"
              aria-expanded={open === "menu"}
              onClick={() => setOpen("menu")}
            >
              <Icon name="menu" size={24} />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <PanelContent route={route} type={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}
export function Footer() {
  const phone = useCompact();
  return (
    <footer data-tone="dark">
      <div className="foot-top">
        <a
          className="brand"
          href={link("")}
          aria-label={"Beyond Form · " + tr("Audi home")}
        >
          <Rings />
          <span>Beyond Form</span>
        </a>
        <button
          className="plain-link"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reduceMotion() ? "instant" : "smooth",
            })
          }
        >
          {tr("Back to top ")}
          <span>↑</span>
        </button>
      </div>
      <div className="footer-cols">
        {[
          [
            ["Models", "models"],
            ["Model collection", "models"],
            ["Compare models", "compare"],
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
        ].map(([group, ...links]) => {
          const items = links.map(([title, route]) => (
            <a href={link(route)} key={route}>
              {tr(title)}
            </a>
          ));
          return phone ? (
            <details key={group[0]}>
              <summary>
                {tr(group[0])}
                <Icon name="down" size={16} />
              </summary>
              <div className="footer-detail-links">{items}</div>
            </details>
          ) : (
            <div key={group[0]}>
              <h3 aria-level={2}>
                <a href={link(group[1])}>{tr(group[0])}</a>
              </h3>
              {items}
            </div>
          );
        })}
        <div>
          <h3 aria-level={2}>{tr("Contact")}</h3>
          <a
            href="https://www.audi.com/en/contact/"
            target="_blank"
            rel="noreferrer"
          >
            {tr("Contact Audi ")}
            <Icon name="external" size={12} />
          </a>
          <button
            onClick={() => window.dispatchEvent(new Event("region-open"))}
          >
            <Icon name="globe" size={16} />
            {tr(" Global / English")}
          </button>
        </div>
      </div>
      <div className="foot-bottom">
        <span>{tr(disclaimer)}</span>
        <a href={link("about")}>{tr("Legal & privacy")}</a>
      </div>
    </footer>
  );
}
