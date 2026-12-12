import { tr } from "./i18n";
import { useEffect, useState } from "react";
import { asset, disclaimer } from "./data";
import { Eyebrow } from "./ui";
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
    <section className="info-page section-pad">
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
                  {r.responsive && tr("Responsive " + r.responsive + " edition.")}
                </p>
              ))}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
export function About() {
  return (
    <section className="info-page section-pad">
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
      <h2>{tr("Identity and imagery")}</h2>
      <p>
        {tr(
          "Audi names and the four rings are trademarks of their respective owners. Manrope is distributed under the SIL Open Font License. Vehicle photography is credited individually.",
        )}
      </p>
      <div className="actions">
        <a className="underlink" href="#/credits">
          {tr("Photography credits")}
        </a>
        <a className="underlink" href="./fonts/LICENSE.txt">
          {tr("Font licence")}
        </a>
      </div>
    </section>
  );
}
