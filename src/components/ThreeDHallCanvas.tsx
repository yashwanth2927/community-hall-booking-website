import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HallId } from '../data/halls';
import { ResilientImage } from './ResilientImage';
import {
  TourAreaId,
  SeatingStyle,
  AreaCameraPreset,
  disposeObjectTree,
} from '../three/hallTypes';
import { buildBanyanGrandHall } from '../three/buildBanyanHall';
import { buildLotusHall } from '../three/buildLotusHall';
import { buildNeemCourtyardHall } from '../three/buildNeemHall';
import { buildTeakStudioHall } from '../three/buildTeakHall';

export type { TourAreaId, SeatingStyle };

interface ThreeDHallCanvasProps {
  hallId: HallId;
  guestCount: number;
  seatingStyle: SeatingStyle;
  activeArea: TourAreaId;
  rotateTrigger: { dir: number; seq: number };
  zoomTrigger: { dir: number; seq: number };
  fallbackImage: string;
  hallName: string;
}

const _vecTarget = new THREE.Vector3();
const _vecCam = new THREE.Vector3();

function buildHallScene(
  hallId: HallId,
  guestCount: number,
  seatingStyle: SeatingStyle,
  isSoftwareGl: boolean,
  maxAnisotropy: number
) {
  const params = { guestCount, seatingStyle, isSoftwareGl, maxAnisotropy };
  switch (hallId) {
    case 'lotus':
      return buildLotusHall(params);
    case 'neem':
      return buildNeemCourtyardHall(params);
    case 'teak':
      return buildTeakStudioHall(params);
    case 'banyan':
    default:
      return buildBanyanGrandHall(params);
  }
}

export const ThreeDHallCanvas: React.FC<ThreeDHallCanvasProps> = ({
  hallId,
  guestCount,
  seatingStyle,
  activeArea,
  rotateTrigger,
  zoomTrigger,
  fallbackImage,
  hallName,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const sceneApiRef = useRef<{
    mountHallModel: (
      hId: HallId,
      guests: number,
      style: SeatingStyle,
      resetCameraToArea?: TourAreaId
    ) => void;
    flyToArea: (area: TourAreaId) => void;
    nudgeRotate: (dir: number) => void;
    nudgeZoom: (dir: number) => void;
  } | null>(null);

  const prevHallIdRef = useRef<HallId | null>(null);
  const lastMountedKeyRef = useRef<string | null>(null);
  const lastAreaRef = useRef<TourAreaId>(activeArea);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EFECE4');
    scene.fog = new THREE.FogExp2('#EFECE4', 0.007);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 220);
    camera.position.set(18, 16, 22);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.5;
    controls.maxDistance = 72;
    controls.maxPolarAngle = Math.PI / 2.06;
    controls.target.set(0, 1.5, 0);
    controls.update();

    // Balanced warm/cool architectural lighting rig
    const hemiLight = new THREE.HemisphereLight('#FFF9EE', '#8D7D6D', 0.85);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#FFE5B4', 1.5);
    sunLight.position.set(24, 32, 20);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 100;
    sunLight.shadow.camera.left = -36;
    sunLight.shadow.camera.right = 36;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -36;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#DCE8F2', 0.45);
    rimLight.position.set(-22, 16, -20);
    scene.add(rimLight);

    // Continuous landscape ground plane
    const groundMat = new THREE.MeshStandardMaterial({ color: '#C8CCA8', roughness: 0.92 });
    const groundMesh = new THREE.Mesh(new THREE.CircleGeometry(120, 48), groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.position.y = -0.02;
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    const hallSlot = new THREE.Group();
    scene.add(hallSlot);

    let currentPresets: Record<TourAreaId, AreaCameraPreset> | null = null;
    let flyActive = false;
    const desiredTarget = new THREE.Vector3(0, 1.5, 0);
    const desiredCamPos = new THREE.Vector3(18, 16, 22);

    const onControlsStart = () => {
      flyActive = false;
    };
    controls.addEventListener('start', onControlsStart);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.1, (now - lastTime) / 1000);
        lastTime = now;

        let stillMoving = false;
        if (flyActive) {
          const factor = 1 - Math.exp(-7 * dt);
          controls.target.lerp(desiredTarget, factor);
          camera.position.lerp(desiredCamPos, factor);
          if (
            controls.target.distanceTo(desiredTarget) < 0.05 &&
            camera.position.distanceTo(desiredCamPos) < 0.08
          ) {
            controls.target.copy(desiredTarget);
            camera.position.copy(desiredCamPos);
            flyActive = false;
          } else {
            stillMoving = true;
          }
        }

        const changed = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || flyActive || stillMoving || changed) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);

    const flyToArea = (area: TourAreaId) => {
      if (!currentPresets) return;
      const preset = currentPresets[area] ?? currentPresets.main;
      desiredTarget.set(...preset.target);
      desiredCamPos.set(...preset.cam);
      flyActive = true;
      requestRender();
    };

    const mountHallModel = (
      hId: HallId,
      guests: number,
      style: SeatingStyle,
      resetCameraToArea?: TourAreaId
    ) => {
      // Remove and completely dispose the previous hall model
      while (hallSlot.children.length > 0) {
        const oldChild = hallSlot.children[0];
        hallSlot.remove(oldChild);
        disposeObjectTree(oldChild);
      }

      const built = buildHallScene(hId, guests, style, isSoftwareGl, maxAnisotropy);
      hallSlot.add(built.group);
      currentPresets = built.areaPresets;
      controls.maxDistance = built.maxOrbitDistance;

      const skyCol = new THREE.Color(built.skyColor);
      scene.background = skyCol;
      scene.fog = new THREE.FogExp2(built.skyColor, built.fogDensity);

      if (resetCameraToArea) {
        const preset = built.areaPresets[resetCameraToArea] ?? built.areaPresets.main;
        desiredTarget.set(...preset.target);
        desiredCamPos.set(...preset.cam);
        controls.target.copy(desiredTarget);
        camera.position.copy(desiredCamPos);
        flyActive = false;
        controls.update();
      }
      requestRender();
    };

    const nudgeRotate = (dir: number) => {
      flyActive = false;
      _vecCam.subVectors(camera.position, controls.target);
      const angle = dir * 0.35;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const nx = _vecCam.x * cos - _vecCam.z * sin;
      const nz = _vecCam.x * sin + _vecCam.z * cos;
      _vecCam.x = nx;
      _vecCam.z = nz;
      camera.position.copy(controls.target).add(_vecCam);
      controls.update();
      requestRender();
    };

    const nudgeZoom = (dir: number) => {
      flyActive = false;
      _vecTarget.subVectors(camera.position, controls.target);
      const currentDist = _vecTarget.length();
      const nextDist = THREE.MathUtils.clamp(
        currentDist * (dir > 0 ? 0.8 : 1.24),
        controls.minDistance,
        controls.maxDistance
      );
      _vecTarget.setLength(nextDist);
      camera.position.copy(controls.target).add(_vecTarget);
      controls.update();
      requestRender();
    };

    sceneApiRef.current = {
      mountHallModel,
      flyToArea,
      nudgeRotate,
      nudgeZoom,
    };

    // Mount initial selected hall model
    prevHallIdRef.current = hallId;
    lastMountedKeyRef.current = `${hallId}|${guestCount}|${seatingStyle}`;
    lastAreaRef.current = activeArea;
    mountHallModel(hallId, guestCount, seatingStyle, activeArea);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          requestRender();
        }
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      while (hallSlot.children.length > 0) {
        const old = hallSlot.children[0];
        hallSlot.remove(old);
        disposeObjectTree(old);
      }
      groundMesh.geometry.dispose();
      groundMat.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer.dispose();
      sceneApiRef.current = null;
      prevHallIdRef.current = null;
      lastMountedKeyRef.current = null;
    };
  }, []);

  // Swap/rebuild hall model whenever hallId, guestCount, or seatingStyle updates
  useEffect(() => {
    const api = sceneApiRef.current;
    if (!api) return;
    const key = `${hallId}|${guestCount}|${seatingStyle}`;
    if (lastMountedKeyRef.current === key) return;
    lastMountedKeyRef.current = key;

    const hallChanged = prevHallIdRef.current !== hallId;
    prevHallIdRef.current = hallId;
    lastAreaRef.current = activeArea;
    api.mountHallModel(
      hallId,
      guestCount,
      seatingStyle,
      hallChanged ? activeArea : undefined
    );
  }, [hallId, guestCount, seatingStyle, activeArea]);

  // Smooth camera glide when active area button changes
  useEffect(() => {
    if (lastAreaRef.current === activeArea) return;
    lastAreaRef.current = activeArea;
    sceneApiRef.current?.flyToArea(activeArea);
  }, [activeArea]);

  useEffect(() => {
    if (rotateTrigger.seq > 0) {
      sceneApiRef.current?.nudgeRotate(rotateTrigger.dir);
    }
  }, [rotateTrigger]);

  useEffect(() => {
    if (zoomTrigger.seq > 0) {
      sceneApiRef.current?.nudgeZoom(zoomTrigger.dir);
    }
  }, [zoomTrigger]);

  if (webglFailed) {
    return (
      <ResilientImage
        src={fallbackImage}
        alt={`3D model of ${hallName}`}
        className="w-full h-full object-cover"
        fallbackTitle={hallName}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
      aria-label={`Interactive 3D architectural model of ${hallName}`}
    />
  );
};
