export const editions = [
  {
    model: "RS e-tron GT performance",
    plate: "detail-taillight.webp",
    facts: [
      ["680", "kW", "Peak power with launch control"],
      ["2.5", "s", "0–100 km/h · launch control"],
      ["800", "V", "Electrical architecture"],
      ["4", "wheels", "All-wheel drive"],
    ],
  },
  {
    model: "Audi Q6 e-tron",
    plate: "cockpit.webp",
    facts: [
      ["PPE", "", "Electric architecture"],
      ["SUV", "", "Body style"],
      ["Electric", "", "Powertrain"],
      ["Q6", "", "Model series"],
    ],
  },
  {
    model: "Audi Concept C",
    plate: "concept-fin.webp",
    facts: [
      ["Roadster", "", "Body style"],
      ["Electric", "", "Powertrain"],
      ["2", "", "Seats"],
      ["2025", "", "Design study"],
    ],
  },
] as const;
