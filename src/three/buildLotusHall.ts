import * as THREE from 'three';
import { HallBuilderParams, HallBuildResult, addParkedCar } from './hallTypes';

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);

/**
 * HALL 2: LOTUS HALL (Modern Celebration Style)
 * - Eight-sided (octagonal) hall with white and soft pink colours
 * - Round lotus-shaped stage with pink flower decoration and soft lights
 * - Round tables with white chairs in a semicircle (up to 300 seats, AC)
 * - 4 guest rooms, side dining area, parking for 40 cars
 * - Photoshoot area: flower wall and lotus pond
 */
export function buildLotusHall({
  guestCount,
  seatingStyle,
  isSoftwareGl,
}: HallBuilderParams): HallBuildResult {
  const group = new THREE.Group();

  const R = 13.8; // Circumradius of the 8-sided hall
  const H = 6.2;

  // Materials — Modern White & Soft Pastel Pink with Rose Gold accents
  const whitePlinthMat = new THREE.MeshStandardMaterial({ color: '#EAE5E8', roughness: 0.5 });
  const floorBlushMat = new THREE.MeshStandardMaterial({
    color: '#FBF4F7',
    roughness: 0.28,
    metalness: 0.04,
  });
  const whiteWallMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.65 });
  const softPinkMat = new THREE.MeshStandardMaterial({ color: '#F5C2D4', roughness: 0.6 });
  const rosePinkMat = new THREE.MeshStandardMaterial({ color: '#E87BA1', roughness: 0.55 });
  const deepPetalMat = new THREE.MeshStandardMaterial({ color: '#D85A87', roughness: 0.52 });
  const roseGoldMat = new THREE.MeshStandardMaterial({
    color: '#D99E8E',
    roughness: 0.25,
    metalness: 0.78,
  });
  const softLightMat = new THREE.MeshStandardMaterial({
    color: '#FFEBF2',
    emissive: '#FFA8C8',
    emissiveIntensity: 1.0,
    roughness: 0.2,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#E6F2FA',
    roughness: 0.1,
    transparent: true,
    opacity: 0.45,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: '#5D5D62', roughness: 0.88 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#FDE68A', roughness: 0.5 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1F1E1F', roughness: 0.9 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: '#6E9B65', roughness: 0.88 });
  const pondWaterMat = new THREE.MeshStandardMaterial({
    color: '#4AA8C8',
    roughness: 0.12,
    metalness: 0.25,
  });
  const lilyPadMat = new THREE.MeshStandardMaterial({ color: '#3E8E4E', roughness: 0.7 });

  // 1. EIGHT-SIDED (OCTAGONAL) PLINTH & FLOOR
  const octPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 0.7, R + 0.9, 0.38, 8),
    whitePlinthMat
  );
  octPlinth.rotation.y = Math.PI / 8;
  octPlinth.position.y = 0.19;
  octPlinth.receiveShadow = true;
  group.add(octPlinth);

  const octFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, 0.08, 8),
    floorBlushMat
  );
  octFloor.rotation.y = Math.PI / 8;
  octFloor.position.y = 0.42;
  octFloor.receiveShadow = true;
  group.add(octFloor);

  // Subtle pink inlaid octagon border on floor
  const floorInlay = new THREE.Mesh(
    new THREE.RingGeometry(R - 1.5, R - 1.25, 8),
    softPinkMat
  );
  floorInlay.rotation.x = -Math.PI / 2;
  floorInlay.rotation.z = Math.PI / 8;
  floorInlay.position.y = 0.47;
  group.add(floorInlay);

  // 2. OCTAGONAL WALLS & MODERN LIGHT RINGS (5 back/side facets enclosed w/ tall windows, 3 front cutaway)
  const facetApothem = R * Math.cos(Math.PI / 8);
  const facetWidth = 2 * R * Math.sin(Math.PI / 8);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const vx = Math.sin(ang) * R;
    const vz = Math.cos(ang) * R;

    // 8 Corner white & rose-gold piers
    const cornerPier = new THREE.Mesh(new THREE.BoxGeometry(0.6, H, 0.6), whiteWallMat);
    cornerPier.position.set(vx, 0.42 + H / 2, vz);
    cornerPier.rotation.y = ang;
    cornerPier.castShadow = !isSoftwareGl;
    group.add(cornerPier);

    const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, H - 0.8, 0.64), softLightMat);
    lightStrip.position.set(vx, 0.42 + H / 2, vz);
    lightStrip.rotation.y = ang;
    group.add(lightStrip);

    // Side faces (keep front 3 faces open cutaway so camera sees right in)
    const midAng = ang + Math.PI / 8;
    const fx = Math.sin(midAng) * facetApothem;
    const fz = Math.cos(midAng) * facetApothem;
    const isFrontOpen = fz > 4.5;

    if (!isFrontOpen) {
      const lowerWall = new THREE.Mesh(
        new THREE.BoxGeometry(facetWidth - 0.4, 2.0, 0.28),
        softPinkMat
      );
      lowerWall.position.set(fx, 0.42 + 1.0, fz);
      lowerWall.rotation.y = midAng;
      lowerWall.castShadow = !isSoftwareGl;
      group.add(lowerWall);

      const glassPane = new THREE.Mesh(
        new THREE.BoxGeometry(facetWidth - 0.6, H - 2.6, 0.12),
        glassMat
      );
      glassPane.position.set(fx, 0.42 + 2.0 + (H - 2.6) / 2, fz);
      glassPane.rotation.y = midAng;
      group.add(glassPane);

      const topFascia = new THREE.Mesh(
        new THREE.BoxGeometry(facetWidth + 0.1, 0.65, 0.34),
        whiteWallMat
      );
      topFascia.position.set(fx, 0.42 + H - 0.3, fz);
      topFascia.rotation.y = midAng;
      group.add(topFascia);

      // Modern ceiling AC diffuser along rear facets
      const acSlot = new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.28, 0.42),
        whiteWallMat
      );
      acSlot.position.set(fx * 0.94, 0.42 + H - 0.9, fz * 0.94);
      acSlot.rotation.y = midAng;
      group.add(acSlot);
    }
  }

  // Overhead modern Lotus Ring Halo (no old chandeliers!)
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.14, 12, 48), roseGoldMat);
  haloRing.rotation.x = Math.PI / 2;
  haloRing.position.set(0, 0.42 + H - 0.6, 0);
  group.add(haloRing);

  const innerHalo = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.1, 10, 36), softLightMat);
  innerHalo.rotation.x = Math.PI / 2;
  innerHalo.position.set(0, 0.42 + H - 0.45, 0);
  group.add(innerHalo);

  // 3. ROUND LOTUS-SHAPED STAGE with Pink Flower Decoration & Soft Lights
  const stageZ = -6.0;
  const stageBaseY = 0.46;
  const stageRadius = 4.2;

  const stageDais = new THREE.Mesh(
    new THREE.CylinderGeometry(stageRadius, stageRadius + 0.35, 0.72, 32),
    whiteWallMat
  );
  stageDais.position.set(0, stageBaseY + 0.36, stageZ);
  stageDais.castShadow = !isSoftwareGl;
  stageDais.receiveShadow = true;
  group.add(stageDais);

  const stageTopMat = new THREE.MeshStandardMaterial({ color: '#FCE7F0', roughness: 0.35 });
  const stageTop = new THREE.Mesh(
    new THREE.CylinderGeometry(stageRadius - 0.15, stageRadius - 0.15, 0.06, 32),
    stageTopMat
  );
  stageTop.position.set(0, stageBaseY + 0.75, stageZ);
  group.add(stageTop);

  // 12 Sculpted Pink Lotus Petals framing the round stage rim!
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.85, 0.9, 0, 2.2);
  petalShape.quadraticCurveTo(-0.85, 0.9, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });

  for (let p = 0; p < 12; p++) {
    const ang = (p / 12) * Math.PI * 2;
    const petal = new THREE.Mesh(
      petalGeo,
      p % 2 === 0 ? softPinkMat : rosePinkMat
    );
    const pr = stageRadius + 0.1;
    petal.position.set(Math.sin(ang) * pr, stageBaseY + 0.1, stageZ + Math.cos(ang) * pr);
    petal.rotation.y = ang;
    petal.rotation.x = 0.42;
    group.add(petal);
  }

  // Pink Floral Arch & Soft Lights on the back of the Round Lotus Stage
  const floralArch = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.18, 10, 28, Math.PI),
    roseGoldMat
  );
  floralArch.position.set(0, stageBaseY + 1.0, stageZ - 2.3);
  group.add(floralArch);

  for (let fl = 0; fl < 16; fl++) {
    const a = (fl / 15) * Math.PI;
    const bloom = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.24, 0),
      fl % 3 === 0 ? deepPetalMat : rosePinkMat
    );
    bloom.position.set(
      Math.cos(a) * 2.5,
      stageBaseY + 1.05 + Math.sin(a) * 2.5,
      stageZ - 2.2
    );
    group.add(bloom);
  }

  // Soft stage globe uplights
  for (let l = -3; l <= 3; l++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), softLightMat);
    orb.position.set(l * 1.15, stageBaseY + 0.88, stageZ + 2.4);
    group.add(orb);
  }

  // 4. SEMICIRCLE SEATING: Round Tables with White Chairs in a Semicircle (up to 300 seats)
  const visualGuests = Math.max(10, Math.min(300, guestCount));
  const chairSeatGeo = new THREE.BoxGeometry(0.35, 0.42, 0.35);
  const chairBackGeo = new THREE.BoxGeometry(0.35, 0.54, 0.07);

  if (seatingStyle === 'Round Tables') {
    const tableCount = Math.max(3, Math.min(26, Math.ceil(visualGuests / 11)));
    const chairsPerTable = Math.max(5, Math.min(9, Math.round(visualGuests / tableCount)));
    const tableTopGeo = new THREE.CylinderGeometry(0.84, 0.84, 0.08, 18);
    const tablePedGeo = new THREE.CylinderGeometry(0.12, 0.24, 0.68, 12);
    const centerGeo = new THREE.CylinderGeometry(0.18, 0.14, 0.22, 10);

    const topsInst = new THREE.InstancedMesh(tableTopGeo, whiteWallMat, tableCount);
    const pedsInst = new THREE.InstancedMesh(tablePedGeo, roseGoldMat, tableCount);
    const centersInst = new THREE.InstancedMesh(centerGeo, rosePinkMat, tableCount);
    const seatsInst = new THREE.InstancedMesh(
      chairSeatGeo,
      whiteWallMat,
      tableCount * chairsPerTable
    );
    const backsInst = new THREE.InstancedMesh(
      chairBackGeo,
      whiteWallMat,
      tableCount * chairsPerTable
    );

    // Arrange tables in 2-3 semicircular arcs centered around the Lotus Stage!
    const innerCap = Math.min(6, tableCount);
    const midCap = Math.min(10, Math.max(0, tableCount - innerCap));
    const outerCap = Math.max(0, tableCount - innerCap - midCap);
    const arcRings: { count: number; radius: number }[] = [
      { count: innerCap, radius: 7.4 },
      ...(midCap > 0 ? [{ count: midCap, radius: 10.8 }] : []),
      ...(outerCap > 0 ? [{ count: outerCap, radius: 14.0 }] : []),
    ];

    let tIdx = 0;
    let cIdx = 0;
    for (const ring of arcRings) {
      for (let i = 0; i < ring.count; i++) {
        if (tIdx >= tableCount) break;
        const t = ring.count === 1 ? 0.5 : i / (ring.count - 1);
        const angle = -Math.PI * 0.42 + t * Math.PI * 0.84;
        const tx = Math.sin(angle) * ring.radius;
        const tz = stageZ + Math.cos(angle) * ring.radius;

        _pos.set(tx, 0.46 + 0.72, tz);
        _quat.identity();
        _mat4.compose(_pos, _quat, _scale);
        topsInst.setMatrixAt(tIdx, _mat4);

        _pos.set(tx, 0.46 + 0.34, tz);
        _mat4.compose(_pos, _quat, _scale);
        pedsInst.setMatrixAt(tIdx, _mat4);

        _pos.set(tx, 0.46 + 0.86, tz);
        _mat4.compose(_pos, _quat, _scale);
        centersInst.setMatrixAt(tIdx, _mat4);

        for (let ch = 0; ch < chairsPerTable; ch++) {
          const cAng = (ch / chairsPerTable) * Math.PI * 2;
          const cx = tx + Math.cos(cAng) * 1.1;
          const cz = tz + Math.sin(cAng) * 1.1;
          _euler.set(0, -cAng + Math.PI / 2, 0);
          _quat.setFromEuler(_euler);

          _pos.set(cx, 0.46 + 0.21, cz);
          _mat4.compose(_pos, _quat, _scale);
          seatsInst.setMatrixAt(cIdx, _mat4);

          _pos.set(tx + Math.cos(cAng) * 1.26, 0.46 + 0.62, tz + Math.sin(cAng) * 1.26);
          _mat4.compose(_pos, _quat, _scale);
          backsInst.setMatrixAt(cIdx, _mat4);
          cIdx++;
        }
        tIdx++;
      }
    }
    [topsInst, pedsInst, centersInst, seatsInst, backsInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  } else if (seatingStyle === 'Rows') {
    // Semicircular rows of white chairs facing the round lotus stage
    const totalSeats = Math.max(12, Math.min(240, Math.round(visualGuests * 0.8)));
    const rings = 6;
    const perRing = Math.ceil(totalSeats / rings);
    const actualCount = rings * perRing;
    const seatsInst = new THREE.InstancedMesh(chairSeatGeo, whiteWallMat, actualCount);
    const backsInst = new THREE.InstancedMesh(chairBackGeo, softPinkMat, actualCount);

    let idx = 0;
    for (let r = 0; r < rings; r++) {
      const rad = 6.2 + r * 1.45;
      for (let c = 0; c < perRing; c++) {
        const t = perRing === 1 ? 0.5 : c / (perRing - 1);
        const angle = -Math.PI * 0.42 + t * Math.PI * 0.84;
        const cx = Math.sin(angle) * rad;
        const cz = stageZ + Math.cos(angle) * rad;

        _euler.set(0, angle, 0);
        _quat.setFromEuler(_euler);
        _pos.set(cx, 0.46 + 0.21, cz);
        _mat4.compose(_pos, _quat, _scale);
        seatsInst.setMatrixAt(idx, _mat4);

        _pos.set(cx + Math.sin(angle) * 0.16, 0.46 + 0.62, cz + Math.cos(angle) * 0.16);
        _mat4.compose(_pos, _quat, _scale);
        backsInst.setMatrixAt(idx, _mat4);
        idx++;
      }
    }
    [seatsInst, backsInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  } else {
    // U-Shaped modern tables
    const wings = [
      { x: -5.5, z: 2.5, w: 1.3, d: 10 },
      { x: 5.5, z: 2.5, w: 1.3, d: 10 },
      { x: 0, z: 7.0, w: 12.3, d: 1.3 },
    ];
    wings.forEach((wg) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(wg.w, 0.09, wg.d), whiteWallMat);
      top.position.set(wg.x, 0.46 + 0.72, wg.z);
      group.add(top);
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(wg.w - 0.15, 0.68, wg.d - 0.15),
        softPinkMat
      );
      base.position.set(wg.x, 0.46 + 0.34, wg.z);
      group.add(base);
    });
    const chairSpots: [number, number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const cz = -1.6 + i * 1.15;
      chairSpots.push([-6.5, cz, Math.PI / 2], [6.5, cz, -Math.PI / 2]);
    }
    for (let i = 0; i < 9; i++) {
      chairSpots.push([-4.0 + i, 8.0, 0]);
    }
    const seatsInst = new THREE.InstancedMesh(chairSeatGeo, whiteWallMat, chairSpots.length);
    const backsInst = new THREE.InstancedMesh(chairBackGeo, softPinkMat, chairSpots.length);
    chairSpots.forEach(([cx, cz, rot], i) => {
      _euler.set(0, rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(cx, 0.46 + 0.21, cz);
      _mat4.compose(_pos, _quat, _scale);
      seatsInst.setMatrixAt(i, _mat4);
      _pos.set(cx - Math.sin(rot) * 0.16, 0.46 + 0.62, cz + Math.cos(rot) * 0.16);
      _mat4.compose(_pos, _quat, _scale);
      backsInst.setMatrixAt(i, _mat4);
    });
    [seatsInst, backsInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  }

  // 5. 4 GUEST ROOMS (Left Wing)
  const roomsX = -R - 6.0;
  const roomsFloor = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.34, 15.5), whitePlinthMat);
  roomsFloor.position.set(roomsX, 0.17, 0);
  roomsFloor.receiveShadow = true;
  group.add(roomsFloor);

  for (let r = 0; r < 4; r++) {
    const rz = -5.4 + r * 3.6;
    const partWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.3, 0.16), whiteWallMat);
    partWall.position.set(roomsX, 1.5, rz - 1.6);
    group.add(partWall);

    const pinkSofa = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 1.0), softPinkMat);
    pinkSofa.position.set(roomsX - 1.4, 0.6, rz);
    group.add(pinkSofa);

    const vanity = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.6), roseGoldMat);
    vanity.position.set(roomsX + 2.0, 0.8, rz);
    group.add(vanity);
  }

  // 6. SIDE DINING AREA (Right Wing)
  const diningX = R + 6.0;
  const diningFloor = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.34, 15.0), whitePlinthMat);
  diningFloor.position.set(diningX, 0.17, 0);
  diningFloor.receiveShadow = true;
  group.add(diningFloor);

  const diningBar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 11.5), whiteWallMat);
  diningBar.position.set(diningX + 3.0, 0.82, 0);
  group.add(diningBar);

  const barTrim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 11.6), softPinkMat);
  barTrim.position.set(diningX + 3.0, 1.32, 0);
  group.add(barTrim);

  for (let dt = 0; dt < 4; dt++) {
    const tz = -4.8 + dt * 3.2;
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.08, 16), whiteWallMat);
    tTop.position.set(diningX - 1.5, 1.05, tz);
    group.add(tTop);
    const tPed = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.68, 10), roseGoldMat);
    tPed.position.set(diningX - 1.5, 0.7, tz);
    group.add(tPed);
  }

  // 7. 40-CAR PARKING (Front Plaza)
  const parkZ = R + 8.5;
  const parkLot = new THREE.Mesh(new THREE.BoxGeometry(24, 0.12, 12), asphaltMat);
  parkLot.position.set(0, 0.06, parkZ);
  parkLot.receiveShadow = true;
  group.add(parkLot);

  const carPalette = ['#FFFFFF', '#F3C5D5', '#B0B8C1', '#485058'];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 6; col++) {
      const cx = -8.5 + col * 3.4;
      const cz = parkZ - 2.3 + row * 4.9;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 3.4), stripeMat);
      stripe.position.set(cx - 1.6, 0.13, cz);
      group.add(stripe);
      addParkedCar(
        group,
        cx,
        0.12,
        cz,
        row === 0 ? 0 : Math.PI,
        carPalette[(row * 6 + col) % carPalette.length],
        glassMat,
        tireMat,
        !isSoftwareGl
      );
    }
  }

  // 8. PHOTOSHOOT AREA: Flower Wall & Lotus Pond (Rear Garden)
  const gardenZ = -R - 8.5;
  const gardenLawn = new THREE.Mesh(new THREE.BoxGeometry(20, 0.14, 12), lawnMat);
  gardenLawn.position.set(0, 0.07, gardenZ);
  gardenLawn.receiveShadow = true;
  group.add(gardenLawn);

  // Flower Wall (Left half of rear terrace)
  const flowerWallX = -3.8;
  const flowerWallFrame = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.4, 0.35), whiteWallMat);
  flowerWallFrame.position.set(flowerWallX, 1.84, gardenZ - 1.2);
  group.add(flowerWallFrame);

  const neonHeartRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.08, 8, 28),
    softLightMat
  );
  neonHeartRing.position.set(flowerWallX, 2.0, gardenZ - 0.92);
  group.add(neonHeartRing);

  const fBloomGeo = new THREE.DodecahedronGeometry(0.24, 0);
  const fBloomInst = new THREE.InstancedMesh(fBloomGeo, rosePinkMat, 36);
  let fb = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 9; c++) {
      _pos.set(flowerWallX - 2.4 + c * 0.6, 0.65 + r * 0.72, gardenZ - 0.96);
      _quat.identity();
      _mat4.compose(_pos, _quat, _scale);
      fBloomInst.setMatrixAt(fb++, _mat4);
    }
  }
  fBloomInst.instanceMatrix.needsUpdate = true;
  fBloomInst.computeBoundingSphere();
  group.add(fBloomInst);

  // Circular Lotus Pond (Right half of rear terrace)
  const pondX = 3.8;
  const pondRim = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.7, 0.35, 28), whitePlinthMat);
  pondRim.position.set(pondX, 0.28, gardenZ);
  group.add(pondRim);

  const pondWater = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.15, 0.12, 28), pondWaterMat);
  pondWater.position.set(pondX, 0.42, gardenZ);
  group.add(pondWater);

  // Floating lily pads & 3D pink lotus blooms
  const padOffsets: [number, number][] = [
    [-1.2, -0.8],
    [1.1, 0.7],
    [-0.5, 1.4],
    [1.4, -1.0],
    [0.1, -0.1],
  ];
  padOffsets.forEach(([px, pz], idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 14), lilyPadMat);
    pad.position.set(pondX + px, 0.49, gardenZ + pz);
    group.add(pad);

    if (idx % 2 === 0) {
      const lotusBloom = new THREE.Mesh(
        new THREE.ConeGeometry(0.26, 0.32, 8),
        deepPetalMat
      );
      lotusBloom.rotation.x = Math.PI;
      lotusBloom.position.set(pondX + px, 0.68, gardenZ + pz);
      group.add(lotusBloom);
    }
  });

  return {
    group,
    skyColor: '#F3EDF2',
    fogDensity: 0.007,
    maxOrbitDistance: 60,
    areaPresets: {
      main: { target: [0, 1.8, 0.5], cam: [18, 16, 22] },
      stage: { target: [0, 1.8, stageZ], cam: [6.5, 5.2, stageZ + 9.5] },
      rooms: { target: [roomsX, 1.3, 0], cam: [roomsX - 13, 10.5, 9] },
      dining: { target: [diningX, 1.3, 0], cam: [diningX + 13.5, 10.5, 10] },
      parking: { target: [0, 0.9, parkZ], cam: [14, 11, parkZ + 14] },
      photoshoot: { target: [0, 1.6, gardenZ], cam: [9.5, 7.2, gardenZ + 12.5] },
    },
  };
}
