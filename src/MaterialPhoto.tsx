import { tr } from "./i18n";
import { useEffect, useRef, useState } from "react";
import { asset } from "./data";

// Keep the last decoded photograph on screen during a material change.
export function MaterialPhoto({
  file,
  alt,
  neighbors,
}: {
  file: string;
  alt: string;
  neighbors: string[];
}) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [frames, setFrames] = useState({ current: file, previous: "" });
  const [failed, setFailed] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!visible) return;
    let active = true;
    const image = new Image();
    image.src = asset("config/" + file + ".webp");
    image
      .decode()
      .then(() => {
        if (active) {
          setFailed("");
          setFrames((f) =>
            f.current === file ? f : { current: file, previous: f.current },
          );
        }
      })
      .catch(() => {
        if (active) setFailed(file);
      });
    return () => {
      active = false;
    };
  }, [file, visible]);
  const nearby = neighbors.join("|");
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(
      () =>
        nearby.split("|").forEach((name) => {
          const image = new Image();
          image.src = asset("config/" + name + ".webp");
        }),
      140,
    );
    return () => clearTimeout(timer);
  }, [visible, nearby]);
  return (
    <div className="material-photo" ref={box}>
      {frames.previous && (
        <img
          src={asset("config/" + frames.previous + ".webp")}
          alt=""
          aria-hidden="true"
        />
      )}
      <img
        key={frames.current}
        src={asset("config/" + frames.current + ".webp")}
        alt={alt}
        loading="lazy"
      />
      {failed === file && (
        <span role="status">{tr("Preview unavailable")}</span>
      )}
    </div>
  );
}
