export const production =
  "https://jiangjinzhou01-ctrl.github.io/audi-global-digital-experience/";
export const pathFor = (lang: string, route: string) =>
  lang + "/" + (route ? route + "/" : "");
export function localized() {
  return (
    typeof document !== "undefined" &&
    document.documentElement.hasAttribute("data-route")
  );
}
export function current() {
  if (location.hash || !localized())
    return location.hash.replace(/^#\/?/, "").replace(/\/$/, "");
  return location.pathname
    .slice(new URL(document.baseURI).pathname.length)
    .split("/")
    .slice(1)
    .join("/")
    .replace(/(^|\/)index\.html$/, "")
    .replace(/\/$/, "");
}
export function link(route: string) {
  return localized()
    ? new URL(pathFor(document.documentElement.lang, route), document.baseURI)
        .href
    : "#/" + route;
}
