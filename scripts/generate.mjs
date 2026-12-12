import { createServer } from "vite";
import { mkdir, readFile, writeFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
try {
  const { routes, meta } = await server.ssrLoadModule("/src/catalog.ts");
  const { production, pathFor } = await server.ssrLoadModule("/src/routes.ts");
  const { figures } = await server.ssrLoadModule("/src/specs.ts");
  const { toChinese } = await server.ssrLoadModule("/src/i18n.ts");
  const { cars, subjects, disclaimer, carPhoto } =
    await server.ssrLoadModule("/src/data.ts");
  // Start only the module graph for the requested route, including old hash links.
  const assets = await readdir("dist/assets");
  const chunks = Object.fromEntries(
    routes.map((route) => {
      const names =
        route === "technology"
          ? ["Technology", "Gallery"]
          : route === "configure"
            ? ["Configuration"]
            : route === "compare"
              ? ["Compare"]
              : route === "about" || route === "credits"
                ? ["Information"]
                : route && route !== "models"
                  ? ["Stories", "Compare", "Gallery"]
                  : [];
      return [
        route,
        assets.filter((file) => names.includes(file.split("-")[0])),
      ];
    }),
  );
  const leads = Object.fromEntries(
    cars.map((car) => [
      "models/" + car.id,
      carPhoto(car).replace(".webp", "-960.avif"),
    ]),
  );
  const hints = `
  const chunks=${JSON.stringify(chunks)}, leads=${JSON.stringify(leads)}
  if(Object.hasOwn(chunks,route))for(const file of chunks[route]){
    const link=document.createElement('link')
    link.rel=file.endsWith('.css')?'stylesheet':'modulepreload'
    link.href='./assets/'+file
    document.head.append(link)
  }
  if(Object.hasOwn(leads,route)&&matchMedia('(max-width:700px)').matches){
    const img=document.createElement('link')
    img.rel='preload'
    img.as='image'
    img.type='image/avif'
    img.fetchPriority='high'
    img.href='./media/compact/'+leads[route]
    document.head.append(img)
  }`;
  const template = (await readFile("dist/index.html", "utf8")).replace(
    "/* initial-route */",
    hints,
  );
  await writeFile("dist/index.html", template);
  const esc = (s) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  const sitemap = [];
  const languages = ["en", "zh-CN"];
  for (const lang of languages)
    for (const route of routes) {
      const t = (s) => (lang === "en" ? s : toChinese(s));
      const path = pathFor(lang, route);
      const { title, heading, description, image, url, schema } = meta(
        route,
        lang,
      );
      const car = cars.find((c) => "models/" + c.id === route);
      const data = car && figures[car.id];
      const alternates = languages
        .map(
          (l) =>
            '<link rel="alternate" hreflang="' +
            l +
            '" href="' +
            production +
            pathFor(l, route) +
            '"/>',
        )
        .join("");
      const nav = routes
        .map(
          (r) =>
            '<a href="' +
            pathFor(lang, r) +
            '">' +
            esc(meta(r, lang).heading) +
            "</a>",
        )
        .join(" · ");
      const article = [
        '<main class="reader"><h1>' +
          esc(heading) +
          "</h1><p>" +
          esc(description) +
          "</p>",
        car ? "<p>" + esc(t(car.detail)) + "</p>" : "",
        data
          ? "<p>" +
            esc(data.version) +
            " · DE · " +
            data.date +
            " · " +
            data.power +
            ' kW · <a href="' +
            esc(data.source) +
            '">Audi PDF</a></p>'
          : "",
        route === "technology"
          ? subjects
              .map(
                (s) =>
                  "<h2>" +
                  esc(t(s.title)) +
                  "</h2><p>" +
                  esc(t(s.body)) +
                  "</p>",
              )
              .join("")
          : "",
        route === "credits"
          ? '<a href="media/credits.json">' +
            esc(t("Photography credits")) +
            "</a>"
          : "",
        "<nav>" + nav + "</nav><p>" + esc(t(disclaimer)) + "</p></main>",
      ].join("");
      const html = template
        .replace(
          '<html lang="en">',
          '<html lang="' + lang + '" data-route="' + route + '">',
        )
        .replace(
          "<head>",
          '<head><base href="' +
            "../".repeat(path.split("/").length - 1) +
            '"/>',
        )
        .replace(/<title>.*?<\/title>/, "<title>" + esc(title) + "</title>")
        .replace(
          /<meta\s+(?:name="description"|property="og:(?:description|title|image|image:alt|locale)")\s+content="[^"]*"\s*\/>/g,
          "",
        )
        .replace(
          "</head>",
          '<meta name="description" content="' +
            esc(description) +
            '"/><link rel="canonical" href="' +
            url +
            '"/>' +
            alternates +
            Object.entries({
              title,
              description,
              image,
              url,
              "image:alt": heading,
              locale: lang === "en" ? "en_US" : "zh_CN",
            })
              .map(
                ([key, value]) =>
                  '<meta property="og:' +
                  key +
                  '" content="' +
                  esc(value) +
                  '"/>',
              )
              .join("") +
            '<script type="application/ld+json">' +
            JSON.stringify(schema).replaceAll("<", "\\u003c") +
            "</script></head>",
        )
        .replace(
          '<div id="root"></div>',
          '<div id="root">' + article + "</div>",
        );
      const dest = join("dist", path);
      await mkdir(dest, { recursive: true });
      await writeFile(join(dest, "index.html"), html);
      sitemap.push(
        "<url><loc>" +
          url +
          "</loc>" +
          alternates.replaceAll("<link", "<xhtml:link") +
          "</url>",
      );
    }
  await writeFile(
    "dist/sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
      sitemap.join("") +
      "</urlset>",
  );
  console.log("Generated " + sitemap.length + " localized entries");
} finally {
  await server.close();
}

const notices = await Promise.all(
  ["react", "react-dom", "scheduler", "three", "web-vitals"].map(
    async (pkg) =>
      pkg + "\n" + (await readFile("node_modules/" + pkg + "/LICENSE", "utf8")),
  ),
);
notices.push(
  "Basis Universal by Binomial LLC · Apache License 2.0 (see web-vitals above).\nMeshoptimizer decoder · Copyright (C) 2016–2026 Arseny Kapoulkine · MIT (see three above).",
);
await writeFile("dist/third-party.txt", notices.join("\n\n"));

// Check the published tree, including compact photos and the three local HDRs.
const credits = JSON.parse(await readFile("dist/media/credits.json", "utf8"));
const { stat } = await import("node:fs/promises");
for (const file of [
  ...new Set(credits.map((c) => c.file)),
  ...["studio_small_08", "potsdamer_platz", "shanghai_bund"].map(
    (id) => "light/" + id + ".hdr",
  ),
]) {
  if (!(await stat(join("dist/media", file))).size)
    throw Error("Empty asset: " + file);
}
