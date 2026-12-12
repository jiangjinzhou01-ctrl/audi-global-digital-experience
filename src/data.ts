export const asset = (file: string) =>
  import.meta.env.BASE_URL + "media/" + file;
export { link } from "./routes";
export type Car = {
  id: string;
  name: string;
  shape: string;
  power: string;
  family: string;
  line: string;
  detail: string;
  caption: string;
};
export const cars: Car[] = [
  {
    id: "a5",
    name: "Audi A5",
    shape: "Saloon",
    power: "Combustion",
    family: "A",
    line: "A long bonnet. A sweeping roofline. The unmistakable proportions of the A5.",
    detail:
      "The A5 brings the profile of a coupé to a four-door saloon. A low Singleframe grille opens into the front air intakes, while the shoulder line draws the eye all the way to the rear.",
    caption: "A5 S line · B10",
  },
  {
    id: "a6",
    name: "Audi A6",
    shape: "Saloon",
    power: "Combustion",
    family: "A",
    line: "Quiet surfaces and an elongated silhouette give the A6 its presence on the road.",
    detail:
      "The A6 is a study in proportion. Closely fitted glazing and broad shoulders frame a cabin designed for long journeys. Its horizontal rear light signature emphasises the width of the body.",
    caption: "A6 Saloon · C9",
  },
  {
    id: "q5",
    name: "Audi Q5",
    shape: "SUV",
    power: "Combustion",
    family: "Q",
    line: "An upright stance, sculpted wheel arches and the space to travel further.",
    detail:
      "The Q5 pairs the elevated viewpoint of an SUV with a compact, muscular exterior. The cabin is organised around a broad horizontal dashboard, giving driver and passenger a clear view forward.",
    caption: "Q5 TDI quattro · S line",
  },
  {
    id: "q6",
    name: "Audi Q6 e-tron",
    shape: "SUV",
    power: "Electric",
    family: "Q",
    line: "Electric architecture gives the Q6 e-tron its long wheelbase and spacious cabin.",
    detail:
      "Built on Premium Platform Electric, the Q6 e-tron connects a purpose-built electric drivetrain with a digital cockpit. The battery sits beneath the passenger compartment, leaving room for everyday life.",
    caption: "Q6 e-tron · Electric SUV",
  },
  {
    id: "rs-gt",
    name: "Audi RS e-tron GT",
    shape: "Gran turismo",
    power: "Electric",
    family: "RS",
    line: "The RS e-tron GT performance brings electric quattro drive to a low, wide four-door grand tourer.",
    detail:
      "Electric motors at the front and rear axles deliver power to all four wheels. The performance model combines the fluid silhouette of the e-tron GT with systems developed for repeated high loads.",
    caption: "RS e-tron GT performance",
  },
  {
    id: "concept-c",
    name: "Audi Concept C",
    shape: "Roadster",
    power: "Electric",
    family: "Concept",
    line: "A two-seat electric concept that gives physical form to Audi’s new design philosophy.",
    detail:
      "A vertical front frame, a compact cabin and four horizontal lighting elements explore a new identity for Audi. Presented in 2025, the Concept C is a design study.",
    caption: "Design study · Concept vehicle",
  },
];
export const carPhoto = (car: Car) =>
  car.id === "rs-gt"
    ? "rs-gt-front-cutout.webp"
    : car.id === "concept-c"
      ? "concept-c.webp"
      : car.id + "-cut.webp";
export const carImage = (car: Car) => asset(carPhoto(car));
export const subjects = [
  {
    title: "quattro",
    sub: "Traction at all four wheels.",
    image: "detail-wheel.webp",
    alt: "Audi alloy wheel · detail",
    body: "In the RS e-tron GT performance, electric motors on both axles allow quattro to distribute drive between the front and rear wheels.",
  },
  {
    title: "Electric power",
    sub: "Power, delivered directly.",
    image: "detail-drive.webp",
    alt: "Electric motor control unit · cutaway",
    body: "The high-voltage battery sits low in the body. Its 800-volt architecture supports high-power charging, while thermal management conditions the battery for the journey.",
  },
  {
    title: "Aerodynamics",
    sub: "Shaped by the air.",
    image: "detail-surfacing.webp",
    alt: "RS e-tron GT performance · bodywork",
    body: "Air intakes, wheel design and the rear diffuser guide flow around the e-tron GT. The descending roofline brings the shape to a narrow trailing edge.",
  },
  {
    title: "Digital lighting",
    sub: "A signature in light.",
    image: "detail-headlight.webp",
    alt: "RS e-tron GT performance · headlamp",
    body: "The shape and arrangement of individual lighting elements give an Audi a recognisable signature. On Concept C, four horizontal elements define each headlamp.",
  },
  {
    title: "The cockpit",
    sub: "Within reach.",
    image: "cockpit.webp",
    alt: "Q6 e-tron · panoramic display",
    body: "In the Q6 e-tron, the curved panoramic display places instruments and infotainment within one visual field. The dashboard wraps gently towards the driver.",
  },
  {
    title: "Materials",
    sub: "Form and surface.",
    image: "detail-spaceframe.webp",
    alt: "Audi A2 · aluminium space frame",
    body: "The aluminium frame of the Audi A2 reveals the structure beneath the skin. Cast nodes, formed sections and sheet panels meet in a lightweight, load-bearing body.",
  },
];
export const sections = [
  { name: "All models", route: "models" },
  { name: "Electric", route: "electric" },
  { name: "Audi Sport", route: "sport" },
  { name: "Technology", route: "technology" },
  { name: "Discover", route: "discover" },
  { name: "Configuration studio", route: "configure" },
  { name: "Compare models", route: "compare" },
];
export const disclaimer =
  "Unofficial design concept. Created for portfolio and demonstration purposes. Not affiliated with AUDI AG.";
export const technicalSource =
  "https://www.audi.com/en/media-releases/audis-most-powerful-production-vehicle-the-new-rs-e-tron-gt-performance-16222";
