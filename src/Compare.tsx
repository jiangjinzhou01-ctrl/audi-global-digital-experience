import { revealCopy } from "./motion";
import { useState } from "react";
import { cars, carPhoto, link, type Car } from "./data";
import { tr, locale } from "./i18n";
import { useComparison, validIds } from "./collection";
import { figures, type Specification } from "./specs";
import { Photo, Eyebrow } from "./ui";
import "./compare.css";

type Field = [
  string,
  string,
  string,
  (s: Specification) => number | string | undefined,
  number?,
];
const dimensions: Field[] = [
  ["Length", "车长", "mm", (s) => s.length, 5200],
  ["Width excluding mirrors", "车宽 · 不含后视镜", "mm", (s) => s.width, 2200],
  ["Height", "车高", "mm", (s) => s.height, 1900],
  ["Wheelbase at full load", "满载轴距", "mm", (s) => s.wheelbase, 3200],
  ["Drag coefficient", "风阻系数", "Cd", (s) => s.cd.toFixed(2)],
];
const drive: Field[] = [
  ["Maximum output", "最大功率", "kW", (s) => s.power, 700],
  ["0–100 km/h", "零百加速", "s", (s) => s.acceleration, 9],
  ["Launch control", "起步控制峰值", "kW", (s) => s.electric?.launch, 700],
  [
    "0–100 km/h · launch control",
    "零百加速 · 起步控制",
    "s",
    (s) => s.electric?.sprint,
    9,
  ],
  ["Usable battery", "电池可用容量", "kWh", (s) => s.electric?.usable, 110],
  [
    "Combined range · WLTP",
    "综合续航 · WLTP",
    "km",
    (s) => s.electric?.range,
    700,
  ],
  ["Peak DC charging", "直流快充峰值", "kW", (s) => s.electric?.dc, 350],
  [
    "DC charging · 10–80%",
    "直流快充 · 10–80%",
    "min",
    (s) => s.electric?.minutes,
    30,
  ],
];
function Envelope({ s }: { s: Specification }) {
  const length = parseInt(s.length),
    width = parseInt(s.width),
    height = parseInt(s.height);
  const axle = parseInt(s.wheelbase),
    inset = (length - axle) / 2;
  return (
    <svg className="outline" viewBox="-180 -180 5550 4590" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="18">
        <path
          d={
            "M0 0H" +
            length +
            "v" +
            width +
            "H0ZM0 3950h" +
            length +
            "v-" +
            height +
            "H0Z"
          }
          fill="#829096"
          fillOpacity=".11"
        />
        <path d={"M0 " + width / 2 + "h" + length} strokeDasharray="90 70" />
        <path
          d={
            "M" +
            inset +
            " -100v" +
            (width + 200) +
            "m" +
            axle +
            " 0v-" +
            (width + 200)
          }
          stroke="#b90832"
        />
        {[inset, inset + axle].map((x) => (
          <g key={x}>
            <circle cx={x} cy="3600" r={350} />
            <circle cx={x} cy="3600" r={178} />
          </g>
        ))}
      </g>
    </svg>
  );
}
export function DataTable({ models }: { models: Car[] }) {
  const zh = locale() === "zh-CN";
  const specs = models.map((c) => figures[c.id]);
  if (!specs.some(Boolean))
    return (
      <p className="section-pad">
        {zh
          ? "Concept C 为设计研究，不列量产车参数。"
          : "Concept C is a design study. Production figures do not apply."}
      </p>
    );
  const fields = [
    ...dimensions,
    ...drive.filter(([, , , read]) =>
      specs.some((s) => s && read(s) !== undefined),
    ),
  ];
  return (
    <section
      ref={revealCopy}
      className="dimensions section-pad"
      data-single={models.length === 1}
    >
      <div>
        <Eyebrow>
          {zh ? "德国市场 · 技术档案" : "Technical data · Germany"}
        </Eyebrow>
        <h2>{zh ? "尺度与性能。" : "Scale and performance."}</h2>
        <p>
          {zh
            ? "图示为等比例尺寸包络，取各项区间下限，轴线居中示意。宽度不含后视镜。"
            : "Envelopes use a common scale and the minimum of each interval. Axles are centred for reference. Width excludes mirrors."}
        </p>
        <div className="envelopes">
          {specs.map((s, i) => (
            <figure key={models[i].id}>
              {s && <Envelope s={s} />}
              <figcaption>
                {s?.version ?? "Concept C"}
                <br />
                {s ? (
                  <a href={s.source} target="_blank" rel="noreferrer">
                    Audi · {s.date} (PDF)
                  </a>
                ) : (
                  tr("Design study")
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div>
        <table>
          <thead>
            <tr>
              <th scope="col">{zh ? "参数" : "Measure"}</th>
              {models.map((c) => (
                <th scope="col" key={c.id}>
                  {c.id === "rs-gt" ? "RS GT" : c.name.replace("Audi ", "")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fields.map(([en, cn, unit, read, maximum]) => (
              <tr key={en}>
                <th scope="row">
                  {zh ? cn : en} <small>{unit}</small>
                </th>
                {specs.map((s, i) => {
                  const value = s && read(s);
                  return (
                    <td key={models[i].id}>
                      {value ?? "—"}
                      {maximum && value !== undefined && (
                        <i
                          style={{
                            width:
                              (parseFloat(String(value)) / maximum) * 100 + "%",
                          }}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          {zh
            ? "— 表示不适用或无可核实量产数据。参数随配置变化，照片仅展示车系。续航按 WLTP 综合工况，快充时间为厂商条件下的数值，受温度和充电设施影响。Q5 标注发动机功率，不叠加轻混助力。"
            : "— Not applicable or no verified production figure. Equipment affects dimensions and WLTP combined range. Charging times assume manufacturer conditions and vary with temperature and station. Q5 shows engine output before mild-hybrid assistance. Photographs illustrate the model family."}
        </p>
      </div>
    </section>
  );
}
export default function Compare() {
  const zh = locale() === "zh-CN";
  const saved = useComparison();
  const [ids, update] = useState(() => {
    const query = new URLSearchParams(
      location.hash.split("?")[1] ?? location.search,
    );
    const shared = query.get("cars");
    return shared === null ? saved.ids : validIds(shared.split(","), 3);
  });
  const [copied, copy] = useState("");
  const [fallback, setFallback] = useState("");
  const address = (list: string[]) => {
    const url = new URL(location.href);
    url.searchParams.set("lang", locale());
    url.hash = "/compare?cars=" + list.join(",");
    return url.href;
  };
  function change(id: string) {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    update(next);
    saved.set(next);
    copy("");
    setFallback("");
    history.replaceState(history.state, "", address(next));
  }
  const models = ids.map((id) => cars.find((c) => c.id === id)!);
  return (
    <>
      <section
        ref={revealCopy}
        className="compare-page section-pad"
        data-tone="dark"
      >
        <Eyebrow>{zh ? "车型展厅" : "Model range"}</Eyebrow>
        <h1>{tr("Compare models")}</h1>
        <p>
          {zh
            ? "选择至多三款车型，按相同比例查看。"
            : "Select up to three models to compare at a common scale."}
        </p>
        <div className="choose-cars">
          {cars.map((car) => (
            <button
              key={car.id}
              aria-pressed={ids.includes(car.id)}
              onClick={() => change(car.id)}
              disabled={ids.length === 3 && !ids.includes(car.id)}
            >
              <Photo
                file={
                  car.id === "concept-c" ? "concept-c-cut.webp" : carPhoto(car)
                }
                sizes="(max-width:700px) 28vw,14vw"
                alt=""
              />
              {car.name.slice(5)}
            </button>
          ))}
        </div>
        {ids.length > 0 && (
          <div className="compare-cars">
            {models.map((car) => (
              <a data-motion key={car.id} href={link("models/" + car.id)}>
                <Photo
                  file={
                    car.id === "concept-c"
                      ? "concept-c-cut.webp"
                      : carPhoto(car)
                  }
                  sizes={Math.floor(88 / models.length) + "vw"}
                  alt={tr(car.name)}
                />
                {car.name.slice(5)}
              </a>
            ))}
          </div>
        )}
        {ids.length > 0 && (
          <div className="copy-cars">
            <button
              className="underlink"
              onClick={async () => {
                const url = address(ids);
                try {
                  await navigator.clipboard.writeText(url);
                  copy(tr("Link copied"));
                } catch {
                  setFallback(url);
                  copy(zh ? "选择并复制" : "Select and copy");
                }
              }}
            >
              {zh ? "分享对比" : "Share comparison"}
            </button>
            <span role="status">{copied}</span>
            {fallback && (
              <input
                aria-label={tr("Compare models")}
                readOnly
                value={fallback}
                onFocus={(e) => e.currentTarget.select()}
              />
            )}
          </div>
        )}
      </section>
      {models.length > 0 && <DataTable models={models} />}
    </>
  );
}
