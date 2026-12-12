import { useEffect, useRef, useState } from "react";
import { locale, tr } from "./i18n";
import { subjects } from "./data";
import "./lab.css";

const Side = () => (
  <g stroke="#c2c6c8" fill="#191b1c" strokeWidth="1.25">
    <path d="M32 114L36 86Q40 76 112 68L164 40Q175 33 228 34Q258 36 304 64L361 76L365 110L343 117H55Z" />
    <path
      fill="#343638"
      d="M132 67L175 42L212 41L211 66ZM221 41L246 43L292 64L221 66Z"
    />
    {[95, 305].map((x) => (
      <g key={x}>
        <circle cx={x} cy="111" r="27" />
        <circle cx={x} cy="111" r="18" />
      </g>
    ))}
  </g>
);
function Axles({ bias }: { bias: number }) {
  return (
    <>
      <rect
        x="30"
        y="14"
        width="340"
        height="132"
        rx="52"
        fill="none"
        stroke="#757979"
      />
      <path
        d="M89 28V132M311 28V132M89 80H311"
        fill="none"
        stroke="#969d9e"
        strokeWidth="3"
      />
      {[bias, 100 - bias].map((amount, i) => {
        const x = i ? 311 : 89;
        return (
          <g key={x}>
            {[20, 116].map((y) => (
              <rect
                key={y}
                x={x - 29}
                y={y}
                width={58}
                height={24}
                rx="7"
                fill="#505254"
              />
            ))}
            <path
              d={"M" + x + " 79v-52M" + x + " 81v52"}
              stroke="#ff4a61"
              className="flux"
              strokeWidth={amount * 0.24}
            />
            <circle
              cx={x}
              cy="80"
              r={14 + amount * 0.18}
              fill="#89182c"
              stroke="white"
            />
            <text x={i ? 250 : 150} y="86" textAnchor="middle">
              {amount}%
            </text>
          </g>
        );
      })}
    </>
  );
}
function Circuit({ mode }: { mode: number }) {
  return (
    <>
      <Side />
      <rect
        x="134"
        y="90"
        width="132"
        height="22"
        stroke="#fff"
        fill="#2c3134"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <rect
          key={i}
          x={138 + i * 12.6}
          y={94}
          width="9"
          height={14}
          fill={i < 7 ? "#d3dbdf" : "#555"}
        />
      ))}
      {[95, 305].map((x) => (
        <circle key={x} cx={x} cy="111" r="10" fill="#808b90" />
      ))}
      {mode === 2 ? (
        <path
          d="M377 24V57H334V81H200V99"
          className="flux"
          stroke="#ff4a61"
          strokeWidth="4"
          fill="none"
        />
      ) : (
        <path
          d="M134 101H95V111M266 101H305V111"
          className={mode === 1 ? "flux reverse" : "flux"}
          fill="none"
          stroke="#ff4a61"
          strokeWidth={4}
        />
      )}
      <text x="200" y={146} textAnchor="middle">
        800 V · HV
      </text>
      {mode === 2 && (
        <text x="362" y="20">
          DC
        </text>
      )}
    </>
  );
}
function Flow({ speed }: { speed: number }) {
  return (
    <>
      <Side />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <path
          key={i}
          d={
            i === 6
              ? "M0 145Q200 135 400 144"
              : "M0 " +
                (52 + i * 11) +
                " C 45 " +
                (20 + i * 9) +
                " 69 " +
                (40 + i * 6) +
                " 125 " +
                (15 + i * 6) +
                " S 236 " +
                (-3 + i * 6) +
                " 284 " +
                (17 + i * 7) +
                " S 366 " +
                (32 + i * 7) +
                " 400 " +
                (23 + i * 6)
          }
          fill="none"
          stroke={i === 5 ? "#ff4a61" : "#f4f4f4"}
          strokeWidth="1.7"
          className="airflow"
          style={{
            animationDuration: (1.24 - i * 0.05) / (1 + speed * 0.02) + "s",
            strokeDasharray: 5 + speed * 0.16 + " " + (21 - speed * 0.16),
          }}
        />
      ))}
    </>
  );
}
function Lights({ mode }: { mode: number }) {
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(400 0) scale(-1 1)" : ""}>
          <path
            d="M22 46L152 65L174 111L27 94Z"
            stroke="#899194"
            fill="#242627"
          />
          {[0, 1, 2, 3].map((n) => (
            <path
              className="diode"
              key={n}
              d={
                "M" +
                (33 + n * 30) +
                " " +
                (60 + n * 4) +
                "l22 3 6 " +
                (mode === 1 ? 18 : 7)
              }
              fill="none"
              stroke={mode === 2 && n > 1 ? "#62696d" : "white"}
              strokeWidth={mode === 1 ? 5 : 7}
              style={{ animationDelay: n * 70 + "ms" }}
            />
          ))}
          <path
            d="M31 84L159 101"
            stroke="white"
            opacity={mode === 0 ? 0.24 : 1}
            strokeWidth="3"
          />
        </g>
      ))}
    </>
  );
}
function Console({ mode, temp }: { mode: number; temp: number }) {
  return (
    <>
      <path
        d="M16 123L7 46Q8 25 31 22Q226 3 390 36L380 132L177 124L158 113H40Z"
        stroke="#868e91"
        fill="#080909"
      />
      <circle
        cx="93"
        cy="70"
        r={39}
        stroke="#ccc"
        strokeDasharray="181 70"
        transform="rotate(138 93 70)"
        fill="none"
        strokeWidth="3"
      />
      <text x="93" y="79" className="digits" textAnchor="middle">
        0
      </text>
      <text x="93" y="103" textAnchor="middle">
        km/h
      </text>
      {mode === 0 ? (
        <g>
          <path
            stroke="#363e42"
            strokeWidth="12"
            fill="none"
            d="M171 47L356 95M199 107L320 29M247 31V114M365 51L178 72"
          />
          <path
            d="M242 99V62L346 52"
            fill="none"
            stroke="white"
            strokeWidth="4"
          />
          <circle cx={242} cy={99} r="7" fill="#eb2449" />
        </g>
      ) : (
        <>
          <text className="digits" x="259" y="84" textAnchor="middle">
            {temp}°C
          </text>
          <path d="M206 99H315" stroke="#555" />
          <path
            d={"M206 99h" + (temp - 15) * 8}
            stroke="#ff4a61"
            strokeWidth="3"
          />
        </>
      )}
    </>
  );
}
function Layers({ space }: { space: number }) {
  return (
    <>
      {["#393d40", "#787f82", "#dbddde"].map((c, i) => (
        <g key={c} transform={"translate(0 " + (i - 1) * (-space * 0.48) + ")"}>
          <path d="M76 87L139 52L326 69L262 104Z" stroke="#f4f5f5" fill={c} />
          {!i && (
            <path
              d="M103 88L164 54M146 92L207 58M189 96L250 62M232 100L293 66"
              stroke="#d0213d"
              strokeWidth="4"
            />
          )}
          <path
            d="M76 87V93L262 110L326 75V69L262 104Z"
            fill="#555b5d"
            stroke="#aaa"
          />
        </g>
      ))}
    </>
  );
}
const names = [
  ["Front axle share", "前轴分配"],
  ["Energy flow", "能量流向"],
  ["Flow speed", "流线速度"],
  ["Light signature", "灯光签名"],
  ["Driver display", "驾驶显示"],
  ["Layer separation", "层间距离"],
];
const options: Record<number, string[][]> = {
  1: [
    ["Drive", "驱动"],
    ["Recovery", "回收"],
    ["DC charge", "直流充电"],
  ],
  3: [
    ["Segments", "分段"],
    ["Blades", "折线"],
    ["Position", "示宽"],
  ],
  4: [
    ["Map", "地图"],
    ["Climate", "温控"],
  ],
};
export function Lab({ id }: { id: number }) {
  const lang = locale() === "zh-CN" ? 1 : 0;
  const [level, setLevel] = useState(id === 5 ? 73 : 50),
    [mode, select] = useState(0),
    [temp, setTemp] = useState(21);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = container.current!;
    const observer = new IntersectionObserver(([entry]) =>
      el.toggleAttribute("data-active", entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const description = [
    ["Front / rear · illustrative split", "前轴 / 后轴 · 自选示意比例"],
    [
      ["Battery → motors", "电池 → 电机"],
      ["Motors → battery", "电机 → 电池"],
      ["DC supply → battery", "直流电源 → 电池"],
    ][mode],
    ["Streamlines above and below the body", "观察车顶和底盘附近的气流"],
    ["Light segments can be addressed separately.", "独立调整发光单元的组合。"],
    [
      mode ? "Set cabin temperature" : "Route preview",
      mode ? "调节座舱温度" : "路线预览",
    ],
    ["Skin / reinforcement / frame", "外覆件 / 加强件 / 骨架"],
  ][id][lang];
  return (
    <div
      className="lab"
      ref={container}
      role="group"
      aria-label={tr(subjects[id].title)}
    >
      <div className="lab-index">
        <span>0{id + 1} / 06</span>
        {lang ? "原理示意 · 非工程仿真" : "Illustration · not a simulation"}
      </div>
      <svg viewBox="0 0 400 160" role="img" aria-label={description}>
        {
          [
            <Axles key={level} bias={level} />,
            <Circuit key={mode} mode={mode} />,
            <Flow key={level} speed={level} />,
            <Lights mode={mode} key={mode} />,
            <Console mode={mode} temp={temp} />,
            <Layers space={level} />,
          ][id]
        }
      </svg>
      <div className="lab-readout" aria-live="polite">
        {description}{" "}
        {id === 0
          ? level + "% / " + (100 - level) + "%"
          : id === 4 && mode
            ? temp + " °C"
            : ""}
      </div>
      {options[id] ? (
        <div className="lab-switch">
          {options[id].map((words, i) => (
            <button key={i} aria-pressed={mode === i} onClick={() => select(i)}>
              {words[lang]}
            </button>
          ))}
          {id === 4 && mode === 1 && (
            <>
              <button
                disabled={temp <= 16}
                aria-label={lang ? "降温" : "Cooler"}
                onClick={() => setTemp(temp - 1)}
              >
                −
              </button>
              <button
                disabled={temp >= 28}
                aria-label={lang ? "升温" : "Warmer"}
                onClick={() => setTemp(temp + 1)}
              >
                +
              </button>
            </>
          )}
        </div>
      ) : (
        <label>
          {names[id][lang]}
          <input
            type="range"
            min={id === 2 ? 10 : 0}
            max="100"
            value={level}
            onChange={(e) => setLevel(e.currentTarget.valueAsNumber)}
          />
        </label>
      )}
    </div>
  );
}
