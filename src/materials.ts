export const finishes = {
  paint: { green: "Bedford green", silver: "Silver", red: "Carmine red" },
  wheel: { graphite: "Graphite", silver: "Bright machined" },
  trim: { anthracite: "Anthracite", cognac: "Cognac" },
};
export const views = ["front", "rear", "interior"] as const;
export type View = (typeof views)[number];

export function viewFile(build: Build, view: View) {
  return view === "interior"
    ? "interior-" + build.trim
    : view + "-" + build.paint + "-" + build.wheel;
}

export const materials = ["paint", "wheel", "trim"] as const;
export type Material = (typeof materials)[number];
export type Build = { [K in Material]: keyof (typeof finishes)[K] };
export const defaults: Build = {
  paint: "green",
  wheel: "graphite",
  trim: "anthracite",
};
export const currentKey = "audi-material-study";
export const libraryKey = "audi-material-studies-v3";
export const slots = ["A", "B"] as const;
export type Slot = (typeof slots)[number];
type Library = Partial<Record<Slot, Build>>;

function parseBuild(raw: unknown): Build | undefined {
  if (!raw || typeof raw !== "object") return;
  const fields = raw as Record<string, unknown>;
  if (
    materials.every(
      (key) =>
        typeof fields[key] === "string" &&
        Object.hasOwn(finishes[key], fields[key]),
    )
  ) {
    const { paint, wheel, trim } = fields as Build;
    return { paint, wheel, trim };
  }
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function persist(key: string, value: Build | Library) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadBuild() {
  const [rawRoute, query] = location.hash.split("?");
  const route = rawRoute.replace(/^#\/?/, "").replace(/\/$/, "");
  const shared =
    route === "configure" && query
      ? parseBuild(Object.fromEntries(new URLSearchParams(query)))
      : undefined;
  return shared ?? parseBuild(read(currentKey)) ?? defaults;
}

export function selectFinish(build: Build, material: Material, value: string) {
  return parseBuild({ ...build, [material]: value }) ?? build;
}

export function finishLabel(build: Build, material: Material): string {
  if (material === "paint") return finishes.paint[build.paint];
  if (material === "wheel") return finishes.wheel[build.wheel];
  return finishes.trim[build.trim];
}

export function shareUrl(build: Build, language: string) {
  const url = new URL(location.href);
  url.searchParams.set("lang", language);
  url.hash = "/configure?" + new URLSearchParams(build);
  return url.href;
}

export function loadLibrary(): Library {
  const raw = read(libraryKey);
  if (!raw || typeof raw !== "object") return {};
  return {
    A: parseBuild((raw as Record<string, unknown>).A),
    B: parseBuild((raw as Record<string, unknown>).B),
  };
}
