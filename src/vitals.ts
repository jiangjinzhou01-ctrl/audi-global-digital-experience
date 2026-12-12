import { onCLS, onINP, onLCP, type Metric } from "web-vitals";
// A document may span several hash views. Publish local document metrics only.
const record = ({ name, value, rating }: Metric) => {
  const entry = { name, value, rating };
  performance.clearMarks("audi:" + name);
  performance.mark("audi:" + name, { detail: entry });
  window.dispatchEvent(new CustomEvent("audi:vital", { detail: entry }));
};
onLCP(record);
onCLS(record, { reportAllChanges: true });
onINP(record, { reportAllChanges: true });
