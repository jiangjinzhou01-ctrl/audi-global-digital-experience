import type { Build } from "../materials";
export type Point = [number, number, number];
// Reviewed files only. Axes in metres, Y up. The root must be centred on the floor.
// Door nodes are exported at the actual hinge with local Y as the rotation axis.
export interface Vehicle {
  id: "rs-e-tron-gt-performance";
  modelYear: number;
  author: string;
  licence: string;
  source: string;
  permissionRecord: string;
  file: string;
  sha256: string;
  materials: Record<keyof Build, string[]>;
  lights: string[];
  doors: { node: string; angle: number }[];
  cockpit: { eye: Point; target: Point };
}
export const approved: Vehicle[] = [];
