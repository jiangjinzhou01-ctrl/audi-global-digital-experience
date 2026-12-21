import { revealCopy } from "./motion";
import { link } from "./routes";
import { tr, locale } from "./i18n";
import { useEffect, useState } from "react";
import { asset, disclaimer } from "./data";
import { Eyebrow, Photo } from "./ui";
type Credit = {
  file: string;
  title: string;
  source: string;
  author: string;
  license: string;
  licenseUrl: string;
  changes: string;
  responsive?: "AVIF" | "WebP";
};
export function Credits() {
  const [records, setRecords] = useState<Credit[]>([]),
    [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(asset("credits.json"))
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((v) => {
        if (alive) setRecords(v);
      })
      .catch(() => {
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, []);
  const groups = Array.from(new Set(records.map((r) => r.source))).map((url) =>
    records.filter((r) => r.source === url),
  );
  return (
    <section ref={revealCopy} className="info-page section-pad">
      <figure className="folio">
        <Photo
          priority
          file="detail-surfacing.webp"
          alt={tr("RS e-tron GT performance · rear bodywork")}
          sizes="35vw"
        />
      </figure>
      <Eyebrow>{tr("Colophon")}</Eyebrow>
      <h1>{tr("Photography credits.")}</h1>
      <p className="lead">
        {tr(
          "The cars in this collection are photographed vehicles. The hero pairs a licensed photograph with a generated architectural setting. Material studies use digital masks on the original photographs.",
        )}
      </p>
      <p>
        {tr(
          "Each photographic adaptation is available under its source licence. Expand a photograph to view its local files and modifications.",
        )}
      </p>
      {error && (
        <a href={asset("credits.json")}>{tr("Open the source manifest")}</a>
      )}
      <div className="credit-list">
        {groups.map((rs) => (
          <details key={rs[0].source}>
            <summary>
              {rs[0].title.replace(/\.(jpg|jpeg|png)$/i, "")}
              <small>{rs[0].author}</small>
            </summary>
            <div className="credit-detail">
              <img
                className="credit-photo"
                loading="lazy"
                alt=""
                src={asset(rs[0].file)}
              />
              <p>
                <a href={rs[0].source} target="_blank" rel="noreferrer">
                  {tr("Original photograph")}
                </a>{" "}
                ·{" "}
                <a href={rs[0].licenseUrl} target="_blank" rel="noreferrer">
                  {rs[0].license}
                </a>
              </p>
              {rs.map((r) => (
                <p key={r.file}>
                  <a href={asset(r.file)} target="_blank" rel="noreferrer">
                    {r.file}
                  </a>
                  <br />
                  {tr(r.changes)}{" "}
                  {r.responsive &&
                    tr("Responsive " + r.responsive + " edition.")}
                </p>
              ))}
            </div>
          </details>
        ))}
      </div>
      {records.length === 0 && !error ? (
        <p role="status">{tr("Loading the collection…")}</p>
      ) : (
        <>
          <h2>
            {locale() === "zh-CN"
              ? "光照工作台 · 环境贴图"
              : "Lighting environments"}
          </h2>
          <p>
            <a className="underlink" href="https://polyhaven.com/license">
              Poly Haven · CC0
            </a>
          </p>
          <div className="credit-list">
            {[
              ["studio_small_08", "Studio Small 08", "Sergej Majboroda"],
              ["potsdamer_platz", "Potsdamer Platz", "Greg Zaal"],
              ["shanghai_bund", "Shanghai Bund", "Greg Zaal"],
            ].map(([id, title, by]) => (
              <details key={id}>
                <summary>
                  {title}
                  <small>{by}</small>
                </summary>
                <div className="credit-detail">
                  <p>
                    <a href={"https://polyhaven.com/a/" + id}>
                      Poly Haven · {title}
                    </a>{" "}
                    · <a href={asset("light/" + id + ".hdr")}>1K HDR</a>
                  </p>
                </div>
              </details>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
export function About() {
  return (
    <section ref={revealCopy} className="info-page section-pad">
      <figure className="folio">
        <Photo
          priority
          file="concept-wheel.webp"
          alt={tr("Concept C · wheel detail")}
          sizes="35vw"
        />
      </figure>
      <Eyebrow>{tr("About this project")}</Eyebrow>
      <h1>
        {tr("An independent")}
        <br />
        {tr("design study.")}
      </h1>
      <p className="lead">{tr(disclaimer)}</p>
      <h2>{tr("Portfolio experience")}</h2>
      <p>
        {tr(
          "A digital exhibition of Audi’s model range, engineering and design. The configurator is a visual material study. Its choices do not constitute an offer, an order or an equipment specification.",
        )}
      </p>
      <h2>{tr("Privacy")}</h2>
      <p>
        {tr(
          "Language preference, configuration choices and saved studies are stored in your browser. Reset restores the default finishes. You can remove either saved study from the studio. Sharing a link includes the selected finishes and language.",
        )}
      </p>
      <p>
        {locale() === "zh-CN"
          ? "车型收藏和对比保存在此浏览器中。对比链接包含车型代号。页面仅在本机记录性能指标，不上传浏览数据。"
          : "Favourites and comparisons stay in this browser. Comparison links include model IDs. Page performance measurements are local and never sent to an analytics service."}
      </p>
      <h2>{tr("Identity and imagery")}</h2>
      <p>
        {tr(
          "Audi names and the four rings are trademarks of their respective owners. Manrope is distributed under the SIL Open Font License. Vehicle photography is credited individually.",
        )}
      </p>
      <div className="actions">
        <a className="underlink" href={link("credits")}>
          {tr("Photography credits")}
        </a>
        <a className="underlink" href="./fonts/LICENSE.txt">
          {tr("Font licence")}
        </a>
      </div>
    </section>
  );
}
