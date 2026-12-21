// Text-first fallback rendered at build time. The client and static output
// share the catalogue, published measurements, translations and source links.
export const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");

export function reader({
  route,
  lang,
  meta,
  routes,
  pathFor,
  cars,
  figures,
  subjects,
  editions,
  disclaimer,
  t,
}) {
  const zh = lang === "zh-CN";
  const { heading, description } = meta(route, lang);
  const other = zh ? "en" : "zh-CN";
  const card = cars.find((c) => "models/" + c.id === route);
  const section = (heading, body) =>
    "<h2>" + escape(t(heading)) + "</h2><p>" + escape(t(body)) + "</p>";
  const model = (car) => {
    const data = figures[car.id];
    return (
      '<h2><a href="' +
      pathFor(lang, "models/" + car.id) +
      '">' +
      escape(t(car.name)) +
      "</a></h2><p>" +
      escape(t(car.detail)) +
      "</p>" +
      (data
        ? "<p>" +
          escape(data.version) +
          " · DE · " +
          data.date +
          " · " +
          data.power +
          " kW · " +
          data.acceleration +
          ' s (0–100 km/h) · <a href="' +
          escape(data.source) +
          '">Audi PDF</a></p>'
        : "")
    );
  };
  const summary = () => {
    if (card) return model(card);
    switch (route) {
      case "models":
      case "compare":
        return cars.map(model).join("");
      case "electric":
        return cars
          .filter((c) => c.power === "Electric" && figures[c.id])
          .map(model)
          .join("");
      case "technology":
        return subjects.map((s) => section(s.title, s.body)).join("");
      case "sport":
        return section(
          "Built for the long run.",
          "At Spa, the circuit asks a different question at every turn. Through Eau Rouge and over the crest, the R8 LMS ultra carries the four rings into the world of GT endurance racing.",
        );
      case "configure":
        return (
          section(
            "Photographic material study",
            "Photographic simulation of finishes. Interior detail from a 2021 RS e-tron GT.",
          ) +
          '<a href="media/config/front-green-graphite.webp">RS e-tron GT performance</a>'
        );
      case "discover":
        return model(cars.find((c) => c.id === "concept-c"));
      case "credits":
        return (
          '<a href="media/credits.json">' +
          escape(t("Photography credits")) +
          "</a>"
        );
      case "about":
        return (
          section(
            "Privacy",
            "Language preference, configuration choices and saved studies are stored in your browser. Reset restores the default finishes. You can remove either saved study from the studio. Sharing a link includes the selected finishes and language.",
          ) +
          section(
            "Identity and imagery",
            "Audi names and the four rings are trademarks of their respective owners. Manrope is distributed under the SIL Open Font License. Vehicle photography is credited individually.",
          )
        );
      default:
        return "";
    }
  };
  const stats =
    route === "" || route === "models/rs-gt"
      ? "<h2>" +
        editions[0].model +
        "</h2><ul>" +
        editions[0].facts
          .map(
            ([n, unit, label]) =>
              "<li>" +
              escape(t(label)) +
              " · " +
              n +
              " " +
              (zh && unit === "wheels" ? "轮" : unit) +
              "</li>",
          )
          .join("") +
        "</ul>"
      : "";
  const nav = routes
    .map(
      (r) =>
        '<a href="' +
        pathFor(lang, r) +
        '">' +
        escape(meta(r, lang).heading) +
        "</a>",
    )
    .join("");
  return (
    '<main class="reader"><a lang="' +
    other +
    '" href="' +
    pathFor(other, route) +
    '">' +
    (zh ? "English" : "简体中文") +
    "</a><h1>" +
    escape(heading) +
    "</h1><p>" +
    escape(description) +
    "</p>" +
    stats +
    summary() +
    "<nav>" +
    nav +
    "</nav><p>" +
    escape(t(disclaimer)) +
    "</p></main>"
  );
}
