import { defineConfig, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { routes } from "./src/catalog";
import react from "@vitejs/plugin-react";

// In production a static host resolves directory indexes. Give Vite's
// development fallback the same locale and Base URL as those documents.
const localPages: Plugin = {
  name: "localized-entry",
  transformIndexHtml(html, context) {
    if (!context.server) return html;
    const path = context.originalUrl?.split("?")[0] ?? "";
    const parts = path.match(/^\/(en|zh-CN)(?:\/(.*?))?\/?$/);
    if (!parts) return html;
    const route = (parts[2] ?? "")
      .replace(/(^|\/)index\.html$/, "")
      .replace(/\/$/, "");
    if (!/^[a-z0-9/-]*$/.test(route)) return html;
    return html
      .replace(
        '<html lang="en">',
        '<html lang="' + parts[1] + '" data-route="' + route + '">',
      )
      .replace("<head>", '<head><base href="/">');
  },
  configurePreviewServer(server) {
    const { base, root, build } = server.config;
    const missing = readFileSync(resolve(root, build.outDir, "404.html"));
    server.middlewares.use((req, res, next) => {
      const path = req.originalUrl?.split("?")[0] ?? "";
      const localized =
        path.startsWith(base) &&
        path.slice(base.length).match(/^(en|zh-CN)(?:\/(.*))?$/);
      if (!localized) return next();
      const route = (localized[2] ?? "")
        .replace(/(^|\/)index\.html$/, "")
        .replace(/\/$/, "");
      if (!routes.includes(route)) {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        res.end(missing);
      } else if (!path.endsWith("/") && !path.endsWith("/index.html")) {
        res.writeHead(302, {
          Location: path + "/" + (req.originalUrl ?? "").slice(path.length),
        });
        res.end();
      } else next();
    });
  },
};
export default defineConfig({ base: "./", plugins: [react(), localPages] });
