export interface Specification {
  version: string;
  date: string;
  source: string;
  length: string;
  width: string;
  height: string;
  wheelbase: string;
  power: number;
  acceleration: number;
  cd: number;
  electric?: {
    range: string;
    dc: number;
    minutes: number;
    usable: number;
    launch: number;
    sprint: number;
  };
}
// German programme. En dashes preserve the published equipment ranges.
export const figures: Record<string, Specification | undefined> = {
  a5: {
    version: "A5 Sedan TFSI S tronic",
    date: "2026-10-26",
    source:
      "https://uploads.audi.com/system/production/car_motorizations/1405/file_en/948f5a9c619c0d53f4eb49277d150599407259a2/eTD-Audi-A5-Sedan-TFSI-150kW-S-tronic_261026.pdf?1793096874&disposition=attachment",
    length: "4829–4835",
    width: "1860",
    height: "1410–1461",
    wheelbase: "2897–2902",
    power: 150,
    acceleration: 7.8,
    cd: 0.27,
  },
  a6: {
    version: "A6 Sedan TFSI S tronic",
    date: "2026-07-09",
    source:
      "https://uploads.audi.com/system/production/car_motorizations/1506/file_en/00853c82fbd0323527ed48b54143bd69e99cd169/eTD-Audi-A6-Sedan-TFSI-150kW-S-tronic_260709.pdf?1784120247&disposition=attachment",
    length: "4999–5003",
    width: "1875",
    height: "1418–1470",
    wheelbase: "2927–2932",
    power: 150,
    acceleration: 8.2,
    cd: 0.24,
  },
  q5: {
    version: "Q5 SUV TDI quattro S tronic",
    date: "2026-10-29",
    source:
      "https://uploads.audi.com/system/production/car_motorizations/1119/file_en/7f879fa689e6211fe8e08cf0057f508e5cdd9b5b/eTD-Audi-Q5-SUV-TDI-quattro-150kW-S-tronic_261029.pdf?1793610126&disposition=attachment",
    length: "4717",
    width: "1900",
    height: "1625–1662",
    wheelbase: "2823–2828",
    power: 150,
    acceleration: 7.4,
    cd: 0.31,
  },
  q6: {
    version: "Q6 SUV e-tron quattro",
    date: "2026-10-01",
    source:
      "https://uploads.audi.com/system/production/car_motorizations/1377/file_en/36274eb3cc996694bc7a28731326badea17e9ac9/eTD-Audi-Q6-SUV-e-tron-quattro-315kW_261001.pdf?1791526060&disposition=attachment",
    length: "4771",
    width: "1939–1965",
    height: "1648–1702",
    wheelbase: "2893–2899",
    power: 315,
    acceleration: 5.4,
    cd: 0.3,
    electric: {
      range: "541–646",
      dc: 270,
      minutes: 21,
      usable: 94.9,
      launch: 340,
      sprint: 5.1,
    },
  },
  "rs-gt": {
    version: "RS e-tron GT performance",
    date: "2026-10-01",
    source:
      "https://uploads.audi.com/system/production/car_motorizations/1392/file_en/91bfc69ec55530e277b5023245b77c1c82772920/eTD-Audi-RS-e-tron-GT-performance-550kW_261001.pdf?1791527745&disposition=attachment",
    length: "4997–5004",
    width: "1964",
    height: "1369–1402",
    wheelbase: "2900–2901",
    power: 550,
    acceleration: 2.9,
    cd: 0.26,
    electric: {
      range: "533–592",
      dc: 320,
      minutes: 18,
      usable: 97,
      launch: 680,
      sprint: 2.5,
    },
  },
};
