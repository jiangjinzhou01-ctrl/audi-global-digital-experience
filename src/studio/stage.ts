import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Color,
  DirectionalLight,
  EquirectangularReflectionMapping,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  Texture,
  WebGLRenderer,
  type Material,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { asset } from "../data";
import { reduceMotion } from "../motion";
import type { Build } from "../materials";
import type { Vehicle } from "./vehicle";

const finishes = {
  paint: { green: 0x45493a, silver: 0xbbc0c5, red: 0x971325 },
  wheel: { graphite: 0x47484b, silver: 0xcbcbca },
  trim: { anthracite: 0x292829, cognac: 0x9a5332 },
};
const lighting = ["studio_small_08", "potsdamer_platz", "shanghai_bund"];
export type Surfaces = Record<keyof Build, MeshPhysicalMaterial[]>;
export type Settings = {
  build: Build;
  light: number;
  inside: boolean;
  doors: boolean;
  lamps: boolean;
};
function release(root: Object3D) {
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) materials.add(m);
  });
  materials.forEach((m) => {
    Object.values(m).forEach((t) => {
      if (t instanceof Texture) textures.add(t);
    });
    m.dispose();
  });
  textures.forEach((t) => {
    t.dispose();
    if (typeof ImageBitmap !== "undefined" && t.image instanceof ImageBitmap)
      t.image.close();
  });
}
// Three real curved surface samples. Their geometry has no vehicle silhouette.
function samples(group: Group, surfaces: Surfaces) {
  const grain = document.createElement("canvas");
  grain.width = grain.height = 256;
  const ctx = grain.getContext("2d")!;
  const pixels = ctx.createImageData(256, 256);
  let seed = 17;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const v = seed % 180;
    pixels.data.set([v, v, v, 255], i);
  }
  ctx.putImageData(pixels, 0, 0);
  const texture = new CanvasTexture(grain);
  const rows = [
    ["paint", 2.6, -0.83],
    ["wheel", 0.58, 0.83],
    ["trim", 0.91, 1.69],
  ] as const;
  rows.forEach(([key, width, x]) => {
    const mat = new MeshPhysicalMaterial({
      clearcoat: key === "paint" ? 1 : 0,
      clearcoatRoughness: 0.1,
      bumpMap: key === "trim" ? texture : null,
      bumpScale: 0.003,
      sheen: key === "trim" ? 0.25 : 0,
      sheenColor: 0x9d9d9d,
    });
    surfaces[key].push(mat);
    const geo = new RoundedBoxGeometry(width, 0.35, 2.42, 12, 0.155);
    const pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i),
        u = pos.getX(i);
      const arch = 0.21 * Math.cos(z * 1.23) + 0.09 * Math.cos((2 * u) / width);
      pos.setY(
        i,
        pos.getY(i) + arch + (key === "trim" ? 0.009 * Math.sin(z * 34) : 0),
      );
    }
    geo.computeVertexNormals();
    const obj = new Mesh(geo, mat);
    obj.position.set(x, 0.182, 0);
    obj.castShadow = obj.receiveShadow = true;
    group.add(obj);
  });
}
export function createStage(
  canvas: HTMLCanvasElement,
  vehicle: Vehicle | undefined,
  onReady: () => void,
  fail: () => void,
) {
  const abort = new AbortController();
  const limited =
    navigator.hardwareConcurrency <= 4 ||
    matchMedia("(pointer:coarse)").matches;
  const context = canvas.getContext("webgl2", {
    antialias: !limited,
    alpha: false,
  });
  if (!context) throw Error("WebGL2 unavailable");
  const renderer = new WebGLRenderer({ canvas, context, antialias: !limited });
  const scene = new Scene(),
    group = new Group(),
    camera = new PerspectiveCamera(36, 1, 0.025, 80);
  scene.add(group);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const spot = new DirectionalLight(0xfff9ef, 1.6);
  spot.position.set(-2, 6, 3);
  spot.castShadow = true;
  spot.shadow.mapSize.setScalar(limited ? 512 : 1024);
  spot.shadow.normalBias = 0.01;
  spot.shadow.radius = 4;
  scene.add(spot);
  const ground = new Mesh(
    new PlaneGeometry(32, 32),
    new ShadowMaterial({ opacity: 0.34 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.rotateSpeed = 0.75;
  const surfaces: Surfaces = { paint: [], wheel: [], trim: [] };
  let car: Awaited<ReturnType<typeof import("./bind").bindVehicle>> | undefined;
  let setting: Settings,
    sky: Texture | undefined,
    skyIndex = -1,
    revision = 0,
    frame = 0,
    last = 0,
    slow = 0;
  let ratio = Math.min(devicePixelRatio, limited ? 1.25 : 1.8),
    angle = 0,
    ready = false,
    inside = false,
    presented = false;
  const reset = () => {
    const interior = vehicle?.cockpit;
    if (inside && interior) {
      controls.minDistance = 0.08;
      controls.maxDistance = 1.15;
      controls.maxPolarAngle = Math.PI;
      controls.target.set(...interior.target);
      camera.position.set(...interior.eye);
    } else {
      const distance = Math.max(1, 1.12 / camera.aspect);
      controls.minDistance = 2;
      controls.maxDistance = Math.max(13, 10 * distance);
      controls.maxPolarAngle = Math.PI * 0.493;
      controls.target.set(0, vehicle ? 0.74 : 0.25, 0);
      camera.position
        .set(vehicle ? 6 : 2.6, vehicle ? 3 : 5.1, vehicle ? 6 : 4)
        .multiplyScalar(distance);
    }
    controls.update();
    invalidate();
  };
  function draw(now: number) {
    frame = 0;
    if (abort.signal.aborted || !sky || !ready || document.hidden) return;
    try {
      const elapsed = now - last;
      if (elapsed > 28 && elapsed < 120 && ++slow >= 8 && ratio > 0.8) {
        ratio = Math.max(0.8, ratio * 0.8);
        renderer.setPixelRatio(ratio);
        slow = 0;
      }
      last = now;
      controls.enableDamping = !reduceMotion();
      controls.dampingFactor = 0.115;
      controls.update();
      if (car) {
        const goal = Number(setting.doors);
        angle = reduceMotion()
          ? goal
          : angle +
            (goal - angle) * (1 - Math.exp(-Math.min(elapsed, 45) / 115));
        for (const { obj, angle: arc, rest } of car.pivots)
          obj.rotation.y = rest + arc * angle;
        if (Math.abs(angle - goal) > 0.001) invalidate();
      }
      renderer.render(scene, camera);
      if (!presented) {
        presented = true;
        onReady();
      }
    } catch {
      fail();
    }
  }
  function invalidate() {
    if (!frame && !abort.signal.aborted) frame = requestAnimationFrame(draw);
  }
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const initial = canvas.dataset.ready === undefined;
    const before = camera.aspect;
    renderer.setPixelRatio(Math.min(ratio, Math.sqrt(3000000 / (w * h))));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (initial || Math.abs(before - camera.aspect) > 0.25) reset();
    canvas.dataset.ready = "true";
    invalidate();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  controls.addEventListener("change", invalidate);
  document.addEventListener("visibilitychange", invalidate);
  canvas.addEventListener("webglcontextlost", fail);
  function finish() {
    const { paint, wheel, trim } = setting.build;
    for (const mat of surfaces.paint) {
      mat.color.setHex(finishes.paint[paint]);
      mat.metalness = 0.78;
      mat.roughness = 0.26;
    }
    for (const mat of surfaces.wheel) {
      mat.color.setHex(finishes.wheel[wheel]);
      mat.metalness = 0.95;
      mat.roughness = wheel === "graphite" ? 0.36 : 0.21;
    }
    for (const mat of surfaces.trim) {
      mat.color.setHex(finishes.trim[trim]);
      mat.metalness = 0.03;
      mat.roughness = 0.78;
    }
    car?.emitters.forEach((mat) => {
      mat.emissive.setHex(0xfffaff);
      mat.emissiveIntensity = setting.lamps ? 3 : 0;
    });
    invalidate();
  }
  async function light(index: number) {
    const ticket = ++revision;
    skyIndex = index;
    try {
      const image = await new HDRLoader().loadAsync(
        asset("light/" + lighting[index] + ".hdr"),
      );
      if (abort.signal.aborted || revision !== ticket) {
        image.dispose();
        return;
      }
      image.mapping = EquirectangularReflectionMapping;
      scene.environment = image;
      scene.background = new Color([0xd5d4d2, 0xe5e9ec, 0x202225][index]);
      scene.environmentIntensity = [1.1, 0.8, 1.45][index];
      renderer.toneMappingExposure = [1.1, 1, 1.5][index];
      spot.intensity = [1.55, 2.7, 0.4][index];
      sky?.dispose();
      sky = image;
      invalidate();
    } catch {
      if (!abort.signal.aborted && ticket === revision) fail();
    }
  }
  async function open() {
    try {
      if (vehicle) {
        const { bindVehicle } = await import("./bind");
        car = await bindVehicle(
          vehicle,
          renderer,
          abort.signal,
          group,
          surfaces,
          release,
        );
      } else samples(group, surfaces);
      ready = true;
      if (setting) finish();
    } catch {
      if (!abort.signal.aborted) fail();
    }
  }
  resize();
  void open();
  return {
    update(next: Settings) {
      setting = next;
      if (next.light !== skyIndex) void light(next.light);
      if (inside !== next.inside) {
        inside = next.inside;
        reset();
      }
      if (ready) finish();
    },
    move(command: string) {
      if (command === "reset") reset();
      else if (command === "+" || command === "-") {
        camera.position
          .sub(controls.target)
          .multiplyScalar(command === "+" ? 0.86 : 1.16)
          .add(controls.target);
      } else {
        camera.position
          .sub(controls.target)
          .applyAxisAngle(camera.up, command === "left" ? -0.32 : 0.32)
          .add(controls.target);
      }
      controls.update();
      invalidate();
    },
    dispose() {
      abort.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", invalidate);
      canvas.removeEventListener("webglcontextlost", fail);
      controls.dispose();
      release(scene);
      sky?.dispose();
      spot.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
