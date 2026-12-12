import {
  Mesh,
  MeshStandardMaterial,
  MeshPhysicalMaterial,
  type Object3D,
  type WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { asset } from "../data";
import type { Vehicle } from "./vehicle";
import type { Surfaces } from "./stage";

export async function bindVehicle(
  def: Vehicle,
  renderer: WebGLRenderer,
  signal: AbortSignal,
  root: Object3D,
  surfaces: Surfaces,
  release: (scene: Object3D) => void,
) {
  const response = await fetch(asset(def.file), { signal });
  if (!response.ok) throw Error("GLB unavailable");
  const buffer = await response.arrayBuffer();
  const sum = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  if (sum !== def.sha256) throw Error("Unreviewed revision");
  signal.throwIfAborted();
  const decoder = new KTX2Loader().setWorkerLimit(2).detectSupport(renderer);
  try {
    const { scene } = await new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .setKTX2Loader(decoder)
      .parseAsync(buffer, "");
    if (signal.aborted) {
      release(scene);
      signal.throwIfAborted();
    }
    root.add(scene);
    const found = new Set<string>();
    const emitters = new Set<MeshStandardMaterial>();
    const replaced = new Map<MeshStandardMaterial, MeshPhysicalMaterial>();
    function prepare(m: MeshStandardMaterial) {
      const name = m.name;
      if (def.lights.includes(name)) {
        emitters.add(m);
        found.add(name);
        return m;
      }
      const group = (Object.keys(def.materials) as (keyof Surfaces)[]).find(
        (k) => def.materials[k].includes(name),
      );
      if (!group) return m;
      found.add(name);
      if (replaced.has(m)) return replaced.get(m)!;
      const next = new MeshPhysicalMaterial();
      MeshStandardMaterial.prototype.copy.call(next, m);
      next.clearcoat = group === "paint" ? 1 : 0;
      next.clearcoatRoughness = 0.09;
      surfaces[group].push(next);
      replaced.set(m, next);
      m.dispose();
      return next;
    }
    scene.traverse((obj) => {
      if (!(obj instanceof Mesh)) return;
      obj.castShadow = obj.receiveShadow = true;
      obj.material = Array.isArray(obj.material)
        ? obj.material.map(prepare)
        : prepare(obj.material);
    });
    if (
      ![...def.lights, ...Object.values(def.materials).flat()].every((n) =>
        found.has(n),
      ) ||
      !emitters.size ||
      !Object.values(surfaces).every((group) => group.length) ||
      !def.doors.length
    )
      throw Error("Incomplete vehicle bindings");
    const pivots = def.doors.map(({ node, angle }) => {
      const obj = scene.getObjectByName(node);
      if (!obj) throw Error("Hinge missing");
      return { obj, angle, rest: obj.rotation.y };
    });
    return { pivots, emitters };
  } finally {
    decoder.dispose();
  }
}
