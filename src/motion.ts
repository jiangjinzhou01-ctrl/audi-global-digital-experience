export function reduceMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
