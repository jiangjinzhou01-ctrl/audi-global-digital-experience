// Parse only whole measurements. Never interpolate a model name like Q6.
// Format at the precision of the source and keep years free of separators.
export function counter(source: string, language = "en") {
  const match = /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(%)?$/.exec(source);
  if (!match) return;
  const digits = match[2]?.length ?? 0;
  const factor = 10 ** digits;
  const target = Math.round(Number(source.replace(/[,%]/g, "")) * factor);
  const formatter = source.includes(",")
    ? new Intl.NumberFormat(language, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })
    : null;
  return (progress: number) => {
    if (progress >= 1) return source;
    const eased = 1 - (1 - Math.max(0, progress)) ** 2.6;
    // A small integer like 4 must not reach its destination halfway through.
    const n = Math.min(target - 1, Math.round(target * eased));
    const value = Math.max(0, n) / factor;
    return (
      (formatter ? formatter.format(value) : value.toFixed(digits)) +
      (match[3] ?? "")
    );
  };
}
