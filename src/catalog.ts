import { cars, sections } from "./data";
import { production, pathFor } from "./routes";
import { toChinese } from "./i18n";
const pages: Record<string, [string, string, string]> = {
  "": [
    "",
    "Independent Audi model, engineering and design studies.",
    "hero-desktop.webp",
  ],
  models: [
    "All models",
    "Explore six photographed models by body style, powertrain and series.",
    "a5.webp",
  ],
  compare: [
    "Compare models",
    "Compare dimensions, performance, range and charging data for up to three models.",
    "q6.webp",
  ],
  technology: [
    "Technology",
    "Six perspectives on how an Audi works.",
    "detail-headlight.webp",
  ],
  configure: [
    "Configuration studio",
    "A photographic material studio for the RS e-tron GT performance.",
    "rs-gt.webp",
  ],
  electric: [
    "Electric",
    "Two interpretations of electric mobility.",
    "cockpit.webp",
  ],
  sport: [
    "Audi Sport",
    "The Audi R8 LMS ultra at Spa-Francorchamps.",
    "sport-track.webp",
  ],
  discover: [
    "Discover",
    "A new design language. The Audi Concept C.",
    "concept-c.webp",
  ],
  about: [
    "About this project",
    "Unofficial design concept. Created for portfolio and demonstration purposes. Not affiliated with AUDI AG.",
    "concept-architecture.webp",
  ],
  credits: [
    "Photography credits",
    "Each photographic adaptation is available under its source licence. Expand a photograph to view its local files and modifications.",
    "detail-surfacing.webp",
  ],
};
export const routes = [
  "",
  ...sections.map((s) => s.route),
  "about",
  "credits",
  ...cars.map((c) => "models/" + c.id),
];
export function meta(route: string, lang: string) {
  const t = (text: string) => (lang === "zh-CN" ? toChinese(text) : text);
  const car = cars.find((c) => "models/" + c.id === route);
  const [heading, copy, file] = car
    ? [car.name, car.line, car.id + ".webp"]
    : Object.hasOwn(pages, route)
      ? pages[route]
      : pages[""];
  const brand = t("Audi — Beyond Form V5");
  const title = heading ? t(heading) + " | " + brand : brand;
  const url = production + pathFor(lang, route);
  const image = production + "media/" + file;
  const description = t(copy);
  const schema = {
    "@context": "https://schema.org",
    "@type": car ? "ItemPage" : "WebPage",
    name: title,
    url,
    inLanguage: lang,
    description,
    image,
    ...(car
      ? {
          mainEntity: {
            "@type": "Car",
            name: car.name,
            image,
            description: t(car.detail),
          },
        }
      : {}),
  };
  return {
    title,
    heading: t(heading) || brand,
    description,
    image,
    url,
    schema,
  };
}
