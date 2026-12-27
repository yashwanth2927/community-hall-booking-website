import * as THREE from 'three';
import { HallId } from '../data/halls';

export type TourAreaId = 'main' | 'stage' | 'rooms' | 'dining' | 'parking' | 'photoshoot';
export type SeatingStyle = 'Round Tables' | 'Rows' | 'U-Shaped';

export interface AreaCameraPreset {
  target: [number, number, number];
  cam: [number, number, number];
}

export interface HallBuildResult {
  group: THREE.Group;
  areaPresets: Record<TourAreaId, AreaCameraPreset>;
  skyColor: string;
  fogDensity: number;
  maxOrbitDistance: number;
}

export interface HallBuilderParams {
  guestCount: number;
  seatingStyle: SeatingStyle;
  isSoftwareGl: boolean;
  maxAnisotropy: number;
}

export function getDefaultSeatingForHall(hallId: HallId): SeatingStyle {
  switch (hallId) {
    case 'neem':
      return 'Rows';
    case 'teak':
      return 'U-Shaped';
    case 'banyan':
    case 'lotus':
    default:
      return 'Round Tables';
  }
}

export function disposeObjectTree(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      geometries.add(mesh.geometry);
    }
    const mat = mesh.material;
    if (mat) {
      const matList = Array.isArray(mat) ? mat : [mat];
      for (const m of matList) {
        materials.add(m);
        for (const val of Object.values(m)) {
          if (val && (val as THREE.Texture).isTexture) {
            textures.add(val as THREE.Texture);
          }
        }
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

/**
 * Generates a crisp procedural 2D CanvasTexture for architectural surfaces or boards.
 */
export function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  maxAnisotropy = 4,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

/**
 * Helper to place a multi-part parked car (chassis, cabin, 4 wheels) flush on yBase.
 */
export function addParkedCar(
  parent: THREE.Group,
  x: number,
  yBase: number,
  z: number,
  rotY: number,
  bodyColor: string,
  glassMat: THREE.Material,
  tireMat: THREE.Material,
  castShadow: boolean
) {
  const car = new THREE.Group();
  car.position.set(x, yBase, z);
  car.rotation.y = rotY;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.45,
  });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 3.1), bodyMat);
  chassis.position.y = 0.42;
  chassis.castShadow = castShadow;
  chassis.receiveShadow = true;
  car.add(chassis);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.46, 1.65), glassMat);
  cabin.position.set(0, 0.88, -0.1);
  cabin.castShadow = castShadow;
  car.add(cabin);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.08, 1.35), bodyMat);
  roofCap.position.set(0, 1.12, -0.12);
  car.add(roofCap);

  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelCoords: [number, number][] = [
    [-0.78, 0.95],
    [0.78, 0.95],
    [-0.78, -0.95],
    [0.78, -0.95],
  ];
  for (const [wx, wz] of wheelCoords) {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, 0.24, wz);
    car.add(w);
  }

  parent.add(car);
}
