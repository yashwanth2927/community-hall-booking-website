import * as THREE from 'three';
import {
  HallBuilderParams,
  HallBuildResult,
  createCanvasTexture,
  addParkedCar,
} from './hallTypes';

const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _pos = new THREE.Vector3();
const _scale = new THREE.Vector3(1, 1, 1);

/**
 * HALL 1: BANYAN GRAND HALL (Royal Wedding Style)
 * - Very large rectangular hall with tall arched walls, maroon & gold colours
 * - Big stage with red curtains, 2 royal chairs, golden pillars, chandeliers, red carpet
 * - Round tables with gold chairs (up to 600 seats, AC)
 * - 8 guest rooms, large buffet dining hall, 80-car parking
 * - Photoshoot area: garden with fountain and flower arch
 */
export function buildBanyanGrandHall({
  guestCount,
  seatingStyle,
  isSoftwareGl,
  maxAnisotropy,
}: HallBuilderParams): HallBuildResult {
  const group = new THREE.Group();

  const W = 22;
  const D = 30;
  const H = 8.4;

  // Procedural marble floor texture
  const marbleTex = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#F7EFE4';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#E4D4BE';
      ctx.lineWidth = 3;
      for (let i = 0; i <= w; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(180, 145, 95, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.bezierCurveTo(90, 90, 170, 20, 256, 110);
      ctx.stroke();
    },
    maxAnisotropy,
    [6, 8]
  );

  // Materials
  const plinthMat = new THREE.MeshStandardMaterial({ color: '#D6C6B2', roughness: 0.78 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.34,
    metalness: 0.05,
  });
  const maroonMat = new THREE.MeshStandardMaterial({ color: '#6E1423', roughness: 0.72 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: '#8F1124', roughness: 0.85 });
  const creamWallMat = new THREE.MeshStandardMaterial({ color: '#F6EDE0', roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#D9A73B',
    roughness: 0.22,
    metalness: 0.86,
  });
  const warmGlowMat = new THREE.MeshStandardMaterial({
    color: '#FFF4C9',
    emissive: '#FFCC66',
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });
  const whiteLinenMat = new THREE.MeshStandardMaterial({ color: '#FFFDF9', roughness: 0.7 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#D8ECFA',
    roughness: 0.12,
    transparent: true,
    opacity: 0.52,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: '#4A4744', roughness: 0.9 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#FCD34D', roughness: 0.5 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1F1E1D', roughness: 0.9 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: '#5F8748', roughness: 0.88 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#E3DACB', roughness: 0.72 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#5CC3D8',
    roughness: 0.14,
    metalness: 0.2,
  });
  const treeBarkMat = new THREE.MeshStandardMaterial({ color: '#5A3820', roughness: 0.85 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#3E6E34', roughness: 0.8 });

  // 1. GRAND PLINTH & MARBLE FLOOR
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 1.4, 0.4, D + 1.4), plinthMat);
  plinth.position.y = 0.2;
  plinth.receiveShadow = true;
  group.add(plinth);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.08, D), floorMat);
  floor.position.y = 0.44;
  floor.receiveShadow = true;
  group.add(floor);

  // Red Carpet Aisle down center
  const carpet = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, D - 7.0), velvetMat);
  carpet.position.set(0, 0.5, 2.2);
  carpet.receiveShadow = true;
  group.add(carpet);

  const carpetTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, D - 7.0), goldMat);
  carpetTrimL.position.set(-1.68, 0.5, 2.2);
  group.add(carpetTrimL);
  const carpetTrimR = carpetTrimL.clone();
  carpetTrimR.position.x = 1.68;
  group.add(carpetTrimR);

  // 2. TALL ARCHED WALLS (Maroon & Gold Trim) + GOLDEN PILLARS + AC UNITS
  // Back wall
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.45), creamWallMat);
  backWall.position.set(0, 0.4 + H / 2, -D / 2);
  backWall.castShadow = !isSoftwareGl;
  backWall.receiveShadow = true;
  group.add(backWall);

  const backWainscot = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, 2.1, 0.52), maroonMat);
  backWainscot.position.set(0, 1.45, -D / 2);
  group.add(backWainscot);

  // Tall arched bays along left & right walls (cutaway open above half-height on front, full arches along sides)
  const archShape = new THREE.Shape();
  archShape.moveTo(-1.8, 0);
  archShape.lineTo(1.8, 0);
  archShape.lineTo(1.8, 6.8);
  archShape.lineTo(-1.8, 6.8);
  archShape.closePath();

  const archHole = new THREE.Path();
  archHole.moveTo(-1.15, 1.8);
  archHole.lineTo(-1.15, 4.6);
  archHole.absarc(0, 4.6, 1.15, Math.PI, 0, true);
  archHole.lineTo(1.15, 1.8);
  archHole.closePath();
  archShape.holes.push(archHole);

  const archBayGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });

  const numSideBays = 6;
  for (let i = 0; i < numSideBays; i++) {
    const zPos = -D / 2 + 2.5 + i * ((D - 5) / (numSideBays - 1));
    for (const side of [-1, 1]) {
      // Lower maroon arched wall segment
      const wallSeg = new THREE.Mesh(archBayGeo, creamWallMat);
      wallSeg.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      wallSeg.position.set(side * (W / 2), 0.4, zPos + (side === -1 ? 1.8 : -1.8));
      wallSeg.scale.set(1.2, 1.15, 1);
      wallSeg.castShadow = !isSoftwareGl;
      group.add(wallSeg);

      // Maroon lower trim band
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 4.4), maroonMat);
      band.position.set(side * (W / 2), 1.2, zPos);
      group.add(band);

      // Golden fluted interior pillar
      const pillarCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, H - 0.6, 12),
        goldMat
      );
      pillarCol.position.set(side * (W / 2 - 1.1), 0.4 + (H - 0.6) / 2, zPos);
      pillarCol.castShadow = !isSoftwareGl;
      group.add(pillarCol);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.35, 0.95), goldMat);
      cap.position.set(side * (W / 2 - 1.1), H - 0.1, zPos);
      group.add(cap);

      // Sleek AC cornice vent box high on wall
      if (i % 2 === 0) {
        const acUnit = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 2.2), whiteLinenMat);
        acUnit.position.set(side * (W / 2 - 0.45), H - 0.9, zPos);
        group.add(acUnit);
      }
    }

    // Overhead maroon & gold ceiling truss + grand chandelier every 2 bays
    const truss = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.35, 0.38), maroonMat);
    truss.position.set(0, 0.4 + H - 0.2, zPos);
    group.add(truss);

    if (i > 0 && i < numSideBays - 1 && i % 2 === 1) {
      const chGroup = new THREE.Group();
      chGroup.position.set(0, 0.4 + H - 0.35, zPos);

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8), goldMat);
      chain.position.y = -0.75;
      chGroup.add(chain);

      const upperRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.08, 10, 28), goldMat);
      upperRing.rotation.x = Math.PI / 2;
      upperRing.position.y = -1.55;
      chGroup.add(upperRing);

      const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.06, 10, 24), goldMat);
      lowerRing.rotation.x = Math.PI / 2;
      lowerRing.position.y = -2.15;
      chGroup.add(lowerRing);

      const crystalDrop = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.32, 0),
        warmGlowMat
      );
      crystalDrop.position.y = -2.55;
      chGroup.add(crystalDrop);

      for (let b = 0; b < 8; b++) {
        const ang = (b / 8) * Math.PI * 2;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), warmGlowMat);
        bulb.position.set(Math.cos(ang) * 1.1, -1.42, Math.sin(ang) * 1.1);
        chGroup.add(bulb);
      }

      group.add(chGroup);
    }
  }

  // 3. ROYAL STAGE: Red Curtains, 2 Royal Chairs, Golden Pillars & Arch
  const stageW = 13.5;
  const stageD = 5.4;
  const stageZ = -D / 2 + stageD / 2 + 0.6;
  const stageTopY = 0.48 + 0.85;

  const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(stageW, 0.85, stageD), maroonMat);
  stageDeck.position.set(0, 0.48 + 0.425, stageZ);
  stageDeck.castShadow = !isSoftwareGl;
  stageDeck.receiveShadow = true;
  group.add(stageDeck);

  const stageFloor = new THREE.Mesh(
    new THREE.BoxGeometry(stageW - 0.3, 0.06, stageD - 0.3),
    goldMat
  );
  stageFloor.position.set(0, stageTopY, stageZ);
  group.add(stageFloor);

  // Red velvet stage curtains left, right & top valance
  for (const side of [-1, 1]) {
    for (let fold = 0; fold < 4; fold++) {
      const drape = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.46, 5.6, 12),
        velvetMat
      );
      drape.position.set(side * (stageW / 2 - 0.7 - fold * 0.52), stageTopY + 2.8, stageZ - 1.9);
      drape.castShadow = !isSoftwareGl;
      group.add(drape);
    }
    // Stage golden pillar framing curtains
    const stPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.8, 12), goldMat);
    stPillar.position.set(side * (stageW / 2 - 0.35), stageTopY + 2.9, stageZ + 1.8);
    group.add(stPillar);
  }
  const valance = new THREE.Mesh(new THREE.BoxGeometry(stageW - 0.4, 0.95, 0.7), velvetMat);
  valance.position.set(0, stageTopY + 5.3, stageZ - 1.75);
  group.add(valance);

  // Ornamental Golden Backdrop Frame
  const backdropArch = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.18, 10, 28, Math.PI),
    goldMat
  );
  backdropArch.position.set(0, stageTopY + 1.9, stageZ - 1.7);
  group.add(backdropArch);

  // Two Royal Chairs on Stage
  for (const side of [-1, 1]) {
    const throne = new THREE.Group();
    throne.position.set(side * 1.15, stageTopY + 0.03, stageZ - 0.3);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.85), velvetMat);
    seat.position.y = 0.25;
    throne.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.22), velvetMat);
    back.position.set(0, 0.98, -0.32);
    throne.add(back);

    const crownFrame = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 16, Math.PI), goldMat);
    crownFrame.position.set(0, 1.7, -0.32);
    throne.add(crownFrame);

    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.8), goldMat);
    armL.position.set(-0.48, 0.55, 0);
    throne.add(armL);
    const armR = armL.clone();
    armR.position.x = 0.48;
    throne.add(armR);

    group.add(throne);
  }

  // 4. SEATING: Round Tables with Gold Chairs (or Rows / U-Shaped) up to 600 seats
  const visualGuests = Math.max(12, Math.min(600, guestCount));
  const chairSeatGeo = new THREE.BoxGeometry(0.36, 0.42, 0.36);
  const chairBackGeo = new THREE.BoxGeometry(0.34, 0.56, 0.07);
  const chairBackMat = goldMat;
  const chairSeatMat = new THREE.MeshStandardMaterial({
    color: '#B88928',
    roughness: 0.35,
    metalness: 0.65,
  });

  const usableZStart = stageZ + stageD / 2 + 2.0;
  const usableZEnd = D / 2 - 1.6;
  const usableD = usableZEnd - usableZStart;

  if (seatingStyle === 'Round Tables') {
    const tableCount = Math.max(4, Math.min(48, Math.ceil(visualGuests / 12)));
    const chairsPerTable = Math.max(6, Math.min(10, Math.round(visualGuests / tableCount)));
    const halfTables = Math.ceil(tableCount / 2);
    const colsPerSide = Math.max(2, Math.min(3, Math.ceil(Math.sqrt(halfTables * 0.6))));
    const rowsPerSide = Math.ceil(halfTables / colsPerSide);

    const tableTopGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.09, 18);
    const tableSkirtGeo = new THREE.CylinderGeometry(0.84, 0.86, 0.68, 16);
    const centerPieceGeo = new THREE.CylinderGeometry(0.14, 0.18, 0.32, 10);

    const topsInst = new THREE.InstancedMesh(tableTopGeo, whiteLinenMat, tableCount);
    const skirtsInst = new THREE.InstancedMesh(tableSkirtGeo, maroonMat, tableCount);
    const centersInst = new THREE.InstancedMesh(centerPieceGeo, goldMat, tableCount);
    const chairsSeatInst = new THREE.InstancedMesh(
      chairSeatGeo,
      chairSeatMat,
      tableCount * chairsPerTable
    );
    const chairsBackInst = new THREE.InstancedMesh(
      chairBackGeo,
      chairBackMat,
      tableCount * chairsPerTable
    );

    topsInst.castShadow = !isSoftwareGl;
    chairsSeatInst.castShadow = !isSoftwareGl;

    let tIdx = 0;
    let cIdx = 0;
    for (const side of [-1, 1]) {
      for (let r = 0; r < rowsPerSide; r++) {
        for (let c = 0; c < colsPerSide; c++) {
          if (tIdx >= tableCount) break;
          const tx = side * (3.4 + c * ((W / 2 - 4.8) / Math.max(1, colsPerSide - 0.5)));
          const tz = usableZStart + (r + 0.5) * (usableD / Math.max(1, rowsPerSide));

          _pos.set(tx, 0.48 + 0.72, tz);
          _quat.identity();
          _mat4.compose(_pos, _quat, _scale);
          topsInst.setMatrixAt(tIdx, _mat4);

          _pos.set(tx, 0.48 + 0.34, tz);
          _mat4.compose(_pos, _quat, _scale);
          skirtsInst.setMatrixAt(tIdx, _mat4);

          _pos.set(tx, 0.48 + 0.92, tz);
          _mat4.compose(_pos, _quat, _scale);
          centersInst.setMatrixAt(tIdx, _mat4);

          for (let ch = 0; ch < chairsPerTable; ch++) {
            const ang = (ch / chairsPerTable) * Math.PI * 2;
            const cx = tx + Math.cos(ang) * 1.15;
            const cz = tz + Math.sin(ang) * 1.15;
            _euler.set(0, -ang + Math.PI / 2, 0);
            _quat.setFromEuler(_euler);

            _pos.set(cx, 0.48 + 0.21, cz);
            _mat4.compose(_pos, _quat, _scale);
            chairsSeatInst.setMatrixAt(cIdx, _mat4);

            _pos.set(tx + Math.cos(ang) * 1.32, 0.48 + 0.64, tz + Math.sin(ang) * 1.32);
            _mat4.compose(_pos, _quat, _scale);
            chairsBackInst.setMatrixAt(cIdx, _mat4);
            cIdx++;
          }
          tIdx++;
        }
      }
    }
    [topsInst, skirtsInst, centersInst, chairsSeatInst, chairsBackInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  } else if (seatingStyle === 'Rows') {
    const chairsTotal = Math.max(16, Math.min(480, Math.round(visualGuests * 0.8)));
    const colsPerSide = 8;
    const rowsCount = Math.max(2, Math.ceil(chairsTotal / (colsPerSide * 2)));
    const totalPlaced = rowsCount * colsPerSide * 2;

    const seatInst = new THREE.InstancedMesh(chairSeatGeo, chairSeatMat, totalPlaced);
    const backInst = new THREE.InstancedMesh(chairBackGeo, chairBackMat, totalPlaced);
    let idx = 0;
    for (let r = 0; r < rowsCount; r++) {
      const z = usableZStart + (r + 0.5) * (usableD / rowsCount);
      for (const side of [-1, 1]) {
        for (let c = 0; c < colsPerSide; c++) {
          const x = side * (2.3 + c * ((W / 2 - 3.7) / colsPerSide));
          _quat.identity();
          _pos.set(x, 0.48 + 0.21, z);
          _mat4.compose(_pos, _quat, _scale);
          seatInst.setMatrixAt(idx, _mat4);

          _pos.set(x, 0.48 + 0.64, z + 0.16);
          _mat4.compose(_pos, _quat, _scale);
          backInst.setMatrixAt(idx, _mat4);
          idx++;
        }
      }
    }
    [seatInst, backInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  } else {
    // U-Shaped royal banquet tables
    const wings = [
      { x: -6.2, z: usableZStart + usableD * 0.45, w: 1.5, d: usableD * 0.72 },
      { x: 6.2, z: usableZStart + usableD * 0.45, w: 1.5, d: usableD * 0.72 },
      { x: 0, z: usableZEnd - 3.0, w: 13.9, d: 1.5 },
    ];
    wings.forEach((wg) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(wg.w, 0.1, wg.d), whiteLinenMat);
      top.position.set(wg.x, 0.48 + 0.72, wg.z);
      group.add(top);
      const skirt = new THREE.Mesh(
        new THREE.BoxGeometry(wg.w - 0.12, 0.68, wg.d - 0.12),
        maroonMat
      );
      skirt.position.set(wg.x, 0.48 + 0.34, wg.z);
      group.add(skirt);
    });
    const chairSpots: [number, number, number][] = [];
    for (let i = 0; i < 10; i++) {
      const cz = usableZStart + 1.5 + i * ((usableD * 0.65) / 9);
      chairSpots.push([-7.5, cz, Math.PI / 2], [7.5, cz, -Math.PI / 2]);
    }
    for (let i = 0; i < 12; i++) {
      const cx = -5.5 + i;
      chairSpots.push([cx, usableZEnd - 1.8, 0]);
    }
    const seatInst = new THREE.InstancedMesh(chairSeatGeo, chairSeatMat, chairSpots.length);
    const backInst = new THREE.InstancedMesh(chairBackGeo, chairBackMat, chairSpots.length);
    chairSpots.forEach(([cx, cz, rot], i) => {
      _euler.set(0, rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(cx, 0.48 + 0.21, cz);
      _mat4.compose(_pos, _quat, _scale);
      seatInst.setMatrixAt(i, _mat4);
      _pos.set(cx - Math.sin(rot) * 0.16, 0.48 + 0.64, cz + Math.cos(rot) * 0.16);
      _mat4.compose(_pos, _quat, _scale);
      backInst.setMatrixAt(i, _mat4);
    });
    [seatInst, backInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  }

  // 5. 8 ROYAL GUEST ROOMS (Left Wing)
  const roomsX = -W / 2 - 6.8;
  const roomsWingFloor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.35, 22), plinthMat);
  roomsWingFloor.position.set(roomsX, 0.175, -1);
  roomsWingFloor.receiveShadow = true;
  group.add(roomsWingFloor);

  const hallCorridor = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.05, 21), velvetMat);
  hallCorridor.position.set(roomsX, 0.38, -1);
  group.add(hallCorridor);

  for (let i = 0; i < 8; i++) {
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const rx = roomsX - 2.8 + col * 5.6;
    const rz = -9.2 + row * 5.4;

    const rBack = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.2), creamWallMat);
    rBack.position.set(rx, 1.6, rz - 2.1);
    group.add(rBack);

    const rSide = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.5, 4.2), maroonMat);
    rSide.position.set(rx + (col === 0 ? -2.0 : 2.0), 1.6, rz);
    group.add(rSide);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 2.1), whiteLinenMat);
    bed.position.set(rx, 0.58, rz);
    group.add(bed);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 0.16), goldMat);
    headboard.position.set(rx, 0.8, rz - 1.0);
    group.add(headboard);
  }

  // 6. LARGE BUFFET DINING HALL (Right Wing)
  const diningX = W / 2 + 7.5;
  const diningFloor = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.35, 22), plinthMat);
  diningFloor.position.set(diningX, 0.175, 0);
  diningFloor.receiveShadow = true;
  group.add(diningFloor);

  const diningMarble = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.06, 21.4), floorMat);
  diningMarble.position.set(diningX, 0.38, 0);
  group.add(diningMarble);

  // Grand Buffet Line
  const buffetBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 16), maroonMat);
  buffetBase.position.set(diningX + 4.0, 0.85, 0);
  group.add(buffetBase);
  const buffetTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 16.2), goldMat);
  buffetTop.position.set(diningX + 4.0, 1.35, 0);
  group.add(buffetTop);

  for (let b = -3; b <= 3; b++) {
    const chafer = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.32, 12), goldMat);
    chafer.position.set(diningX + 4.0, 1.55, b * 2.1);
    group.add(chafer);
  }

  for (let dt = 0; dt < 8; dt++) {
    const c = dt % 2;
    const r = Math.floor(dt / 2);
    const tx = diningX - 3.2 + c * 3.4;
    const tz = -6.8 + r * 4.5;
    const dTable = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.09, 16), whiteLinenMat);
    dTable.position.set(tx, 1.08, tz);
    group.add(dTable);
    const dPed = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.68, 10), goldMat);
    dPed.position.set(tx, 0.72, tz);
    group.add(dPed);
  }

  // 7. 80-CAR ROYAL PARKING (Front Forecourt)
  const parkZ = D / 2 + 10.5;
  const parkLot = new THREE.Mesh(new THREE.BoxGeometry(32, 0.14, 15), asphaltMat);
  parkLot.position.set(0, 0.07, parkZ);
  parkLot.receiveShadow = true;
  group.add(parkLot);

  // Porte-cochère entrance canopy
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 4.2), maroonMat);
  canopy.position.set(0, 4.2, D / 2 + 2.2);
  group.add(canopy);
  for (const sx of [-3.4, 3.4]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 4.2, 10), goldMat);
    p.position.set(sx, 2.1, D / 2 + 3.8);
    group.add(p);
  }

  const carPalette = ['#7D2027', '#C9A25B', '#EAE4DA', '#3B4248', '#5B4636'];
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 10; col++) {
      const cx = -13.5 + col * 3.0;
      const cz = parkZ - 2.6 + row * 6.2;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 3.6), stripeMat);
      stripe.position.set(cx - 1.4, 0.15, cz);
      group.add(stripe);
      addParkedCar(
        group,
        cx,
        0.14,
        cz,
        row === 0 ? 0 : Math.PI,
        carPalette[(row * 10 + col) % carPalette.length],
        glassMat,
        tireMat,
        !isSoftwareGl
      );
    }
  }

  // 8. GARDEN PHOTOSHOOT AREA: Carved Tiered Fountain + Blooming Flower Arch
  const gardenZ = -D / 2 - 10.5;
  const gardenLawn = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 15), lawnMat);
  gardenLawn.position.set(0, 0.07, gardenZ);
  gardenLawn.receiveShadow = true;
  group.add(gardenLawn);

  // Stone Fountain at center-left
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(-2.5, 0.14, gardenZ);
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.55, 24), stoneMat);
  fBase.position.y = 0.275;
  fountainGroup.add(fBase);
  const fWater = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.08, 24), waterMat);
  fWater.position.y = 0.53;
  fountainGroup.add(fWater);
  const fMid = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.5, 1.25, 18), stoneMat);
  fMid.position.y = 1.15;
  fountainGroup.add(fMid);
  const fTopBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.25, 0.9, 16), stoneMat);
  fTopBowl.position.y = 2.1;
  fountainGroup.add(fTopBowl);
  const fSpout = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.9, 12), waterMat);
  fSpout.position.y = 2.9;
  fountainGroup.add(fSpout);
  group.add(fountainGroup);

  // Floral Arch at center-right
  const flowerArch = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.28, 10, 28, Math.PI),
    goldMat
  );
  flowerArch.position.set(4.0, 0.35, gardenZ);
  group.add(flowerArch);
  for (let s = -1; s <= 1; s += 2) {
    const archLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 2.0, 10), stoneMat);
    archLeg.position.set(4.0 + s * 2.6, 1.1, gardenZ);
    group.add(archLeg);
  }
  const flowerMatRed = new THREE.MeshStandardMaterial({ color: '#D92644', roughness: 0.6 });
  const flowerGeo = new THREE.DodecahedronGeometry(0.26, 0);
  const blossoms = new THREE.InstancedMesh(flowerGeo, flowerMatRed, 22);
  for (let b = 0; b < 22; b++) {
    const ang = (b / 21) * Math.PI;
    _pos.set(4.0 + Math.cos(ang) * 2.6, 0.38 + Math.sin(ang) * 2.65, gardenZ + 0.15);
    _quat.identity();
    _mat4.compose(_pos, _quat, _scale);
    blossoms.setMatrixAt(b, _mat4);
  }
  blossoms.instanceMatrix.needsUpdate = true;
  blossoms.computeBoundingSphere();
  group.add(blossoms);

  // Garden Cypress Trees
  const treeCoords: [number, number][] = [
    [-9.5, gardenZ - 4.5],
    [-9.5, gardenZ + 4.0],
    [9.5, gardenZ - 4.5],
    [9.5, gardenZ + 4.0],
  ];
  treeCoords.forEach(([tx, tz]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.4, 8), treeBarkMat);
    trunk.position.set(tx, 1.3, tz);
    group.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.8, 10), foliageMat);
    crown.position.set(tx, 3.8, tz);
    group.add(crown);
  });

  return {
    group,
    skyColor: '#EFE6D8',
    fogDensity: 0.0065,
    maxOrbitDistance: 72,
    areaPresets: {
      main: { target: [0, 2.2, 1], cam: [22, 18, 26] },
      stage: { target: [0, 2.4, stageZ], cam: [8, 6.2, stageZ + 12.5] },
      rooms: { target: [roomsX, 1.5, -1], cam: [roomsX - 15, 13, 12] },
      dining: { target: [diningX, 1.4, 0], cam: [diningX + 16, 13, 14] },
      parking: { target: [0, 1.0, parkZ], cam: [17, 13, parkZ + 18] },
      photoshoot: { target: [0.8, 1.8, gardenZ], cam: [10, 8.5, gardenZ - 16] },
    },
  };
}
