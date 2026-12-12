import { useEffect, useRef, useState } from "react";
import { Icon, useDialog } from "../ui";
import { locale, tr } from "../i18n";
import { finishes, materials, selectFinish, type Build } from "../materials";
import { approved } from "./vehicle";
import type { createStage } from "./stage";
import "./room.css";
export default function LightRoom({
  build,
  apply,
  close,
}: {
  build: Build;
  apply: (b: Build) => void;
  close: () => void;
}) {
  const { ref, dismiss } = useDialog(close),
    canvas = useRef<HTMLCanvasElement>(null),
    stage = useRef<ReturnType<typeof createStage> | null>(null);
  const [light, setLight] = useState(0),
    [inside, cabin] = useState(false),
    [lamps, toggle] = useState(false),
    [doors, open] = useState(false);
  const [status, set] = useState<"loading" | "ready" | "failed">("loading");
  const vehicle = approved[0];
  const zh = locale() === "zh-CN";
  const settings = { build, light, inside, lamps, doors };
  const current = useRef(settings);
  useEffect(() => {
    current.current = { build, light, inside, lamps, doors };
    stage.current?.update(current.current);
  }, [build, light, inside, lamps, doors]);
  useEffect(() => {
    let alive = true;
    const fail = () => {
      if (alive) {
        set("failed");
        stage.current?.dispose();
        stage.current = null;
      }
    };
    import("./stage")
      .then(({ createStage }) => {
        if (!alive || !canvas.current) return;
        stage.current = createStage(
          canvas.current,
          vehicle,
          () => set("ready"),
          fail,
        );
        stage.current.update(current.current);
      })
      .catch(fail);
    return () => {
      alive = false;
      stage.current?.dispose();
      stage.current = null;
    };
  }, [vehicle]);
  const title = vehicle
    ? "RS e-tron GT performance"
    : zh
      ? "光照与材质样件"
      : "Light and materials";
  const actions = [
    ["left", "Rotate left", "向左旋转"],
    ["right", "Rotate right", "向右旋转"],
    ["+", "Zoom in", "放大"],
    ["-", "Zoom out", "缩小"],
    ["reset", "Reset view", "复位"],
  ];
  return (
    <dialog
      ref={ref}
      className="light-room"
      aria-label={title}
      data-light={light}
    >
      <div className="room-top">
        <h2>{title}</h2>
        <button aria-label={tr("Close panel")} onClick={dismiss}>
          <Icon name="close" />
        </button>
      </div>
      {status === "failed" ? (
        <div className="room-fail" role="status">
          <p>
            {zh
              ? "无法启动实时光照。请继续使用摄影工作室。"
              : "Real-time lighting is unavailable. Continue in the photographic studio."}
          </p>
          <button className="underlink" onClick={dismiss}>
            {zh ? "返回摄影工作室" : "Return to photographs"}
          </button>
        </div>
      ) : (
        <>
          <p>
            {vehicle
              ? vehicle.author + " · " + vehicle.licence
              : zh
                ? "车漆、轮毂饰面与内饰材质示意。拖动旋转，双指缩放。"
                : "Paint, wheel finish and trim samples. Drag to orbit, pinch to zoom."}
          </p>
          <div className="room-view">
            <canvas
              ref={canvas}
              aria-label={title}
              style={{ opacity: status === "ready" ? 1 : 0 }}
            />
            {status === "loading" && (
              <span role="status">
                {zh ? "正在加载光照…" : "Loading light…"}
              </span>
            )}
          </div>
          <div className="room-base">
            <div>
              {actions.map(([id, en, cn]) => (
                <button
                  key={id}
                  onClick={() => stage.current?.move(id)}
                  aria-label={zh ? cn : en}
                >
                  {id === "left" || id === "right" || id === "reset" ? (
                    <Icon
                      name={
                        id === "left"
                          ? "back"
                          : id === "right"
                            ? "forward"
                            : "reset"
                      }
                      size={18}
                    />
                  ) : (
                    id
                  )}
                </button>
              ))}
            </div>
            <div>
              {(zh ? ["展厅", "日间", "夜间"] : ["Studio", "Day", "Night"]).map(
                (name, i) => (
                  <button
                    key={i}
                    aria-pressed={light === i}
                    onClick={() => setLight(i)}
                  >
                    {name}
                  </button>
                ),
              )}
            </div>
          </div>
          {vehicle && (
            <div className="room-controls">
              <button aria-pressed={lamps} onClick={() => toggle(!lamps)}>
                {zh ? "车灯" : "Lights"}
              </button>
              <button aria-pressed={doors} onClick={() => open(!doors)}>
                {zh ? "车门" : "Doors"}
              </button>
              <button aria-pressed={inside} onClick={() => cabin(!inside)}>
                {zh ? "座舱" : "Cockpit"}
              </button>
            </div>
          )}
          <div className="room-select">
            {materials.map((key, i) => (
              <label key={key}>
                {
                  (zh ? ["车漆", "轮毂", "内饰"] : ["Paint", "Wheel", "Trim"])[
                    i
                  ]
                }
                <select
                  value={build[key]}
                  onChange={(e) =>
                    apply(selectFinish(build, key, e.currentTarget.value))
                  }
                >
                  {Object.entries(finishes[key]).map(([id, title]) => (
                    <option key={id} value={id}>
                      {tr(title)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </>
      )}
    </dialog>
  );
}
