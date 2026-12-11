import { asset } from "./data";
import dimensions from "./photo-sizes.json";

export function photoProps(file: string, sizes: string) {
  const size = dimensions[file as keyof typeof dimensions];
  if (!size) return { src: asset(file) };
  const compact = asset("compact/" + file.replace(".webp", "-640.webp"));
  return {
    src: asset(file),
    srcSet: compact + " 640w, " + asset(file) + " " + size[0] + "w",
    sizes,
    width: size[0],
    height: size[1],
  };
}
export function posterSources(file: string) {
  const base = asset("compact/" + file.replace(".webp", "-"));
  return base + "540.avif 540w, " + base + "900.avif 900w";
}
