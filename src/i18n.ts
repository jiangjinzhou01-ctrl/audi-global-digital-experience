import { localized, current, pathFor } from "./routes";
import zh from "./zh-CN.json";

type Language = "en" | "zh-CN";
const labels: Record<string, string> = zh;
const storageKey = "audi-display-language";
function initialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  const requested = new URLSearchParams(location.search).get("lang");
  if (requested === "zh-CN" || requested === "en") return requested;
  if (localized())
    return document.documentElement.lang === "zh-CN" ? "zh-CN" : "en";
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "zh-CN" || saved === "en") return saved;
  } catch {
    /* Storage is optional. */
  }
  return navigator.language.toLowerCase().startsWith("zh") ? "zh-CN" : "en";
}
let active = initialLanguage();
export function followHistoryLanguage() {
  if (!localized()) return;
  const lang = location.pathname
    .slice(new URL(document.baseURI).pathname.length)
    .split("/")[0];
  if ((lang === "en" || lang === "zh-CN") && lang !== active) {
    active = lang;
    document.documentElement.lang = lang;
    listeners.forEach((notify) => notify());
  }
}
const listeners = new Set<() => void>();
export const locale = () => active;
export const subscribeLocale = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
export function setLocale(value: Language) {
  active = value;
  const url = new URL(location.href);
  document.documentElement.lang = value;
  if (localized()) {
    const route = current().split("?")[0];
    url.pathname = new URL(pathFor(value, route), document.baseURI).pathname;
    history.replaceState(history.state, "", url);
  }
  if (url.searchParams.has("lang")) {
    url.searchParams.set("lang", value);
    history.replaceState(history.state, "", url);
  }
  try {
    localStorage.setItem(storageKey, value);
  } catch {
    /* Keep the in-memory preference. */
  }
  listeners.forEach((notify) => notify());
}
export function toChinese(value: string): string {
  const key = value.trim();
  if (labels[key]) return labels[key];
  if (key.includes(" / ")) return key.split(" / ").map(toChinese).join(" / ");
  if (key.includes(" · ")) return key.split(" · ").map(toChinese).join(" · ");
  if (key.endsWith(" in detail."))
    return toChinese(key.slice(0, -11)) + " 设计详解";
  if (key.startsWith("Show ") && key.endsWith(" story"))
    return "查看" + toChinese(key.slice(5, -6)) + "专题";
  if (key.startsWith("Enlarge photograph · "))
    return "放大照片 · " + toChinese(key.slice("Enlarge photograph · ".length));
  if (key.startsWith("Read ")) return "阅读" + toChinese(key.slice(5));
  if (key.startsWith("Audi ")) return "奥迪 " + key.slice(5);
  if (/^\d+ models$/.test(key)) return key.split(" ")[0] + " 款车型";
  if (/^\d+ results$/.test(key)) return key.split(" ")[0] + " 项结果";
  return value;
}
export function tr(value: string | undefined): string {
  if (!value) return "";
  return active === "zh-CN" ? toChinese(value) : value;
}
