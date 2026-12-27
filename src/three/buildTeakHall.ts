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
 * HALL 4: TEAK STUDIO HALL (Small Meeting & Workshop Style)
 * - Small square hall with wooden walls and glass windows
 * - Projector screen, whiteboard and a small platform instead of a big stage
 * - U-shaped tables with extra chairs (80 seats, AC)
 * - 1 room, small snack counter dining, parking for 10 cars
 * - Photoshoot area: plain backdrop with studio lights
 */
export function buildTeakStudioHall({
  guestCount,
  seatingStyle,
  isSoftwareGl,
  maxAnisotropy,
}: HallBuilderParams): HallBuildResult {
  const group = new THREE.Group();

  const S = 13.0; // Compact square hall (13 x 13)
  const H = 4.6;

  // Procedural projector slide texture & whiteboard sketch texture
  const projectorSlideTex = createCanvasTexture(
    512,
    288,
    (ctx, w, h) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#6F4423';
      ctx.fillRect(0, 0, w, 46);
      ctx.fillStyle = '#FAF8F2';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('NEIGHBORHOOD WORKSHOP AGENDA', 22, 30);
      ctx.fillStyle = '#332215';
      ctx.font = '16px sans-serif';
      ctx.fillText('• Civic Design & Acoustics Session', 28, 95);
      ctx.fillText('• Community Commons Planning', 28, 130);
      ctx.fillText('• Interactive Q&A & Breakout Tables', 28, 165);
      ctx.fillStyle = '#FCD34D';
      ctx.fillRect(28, 200, 140, 50);
      ctx.fillStyle = '#8C5A32';
      ctx.fillRect(190, 200, 140, 50);
      ctx.fillStyle = '#6F4423';
      ctx.fillRect(352, 200, 130, 50);
    },
    maxAnisotropy
  );

  const whiteboardTex = createCanvasTexture(
    320,
    220,
    (ctx, w, h) => {
      ctx.fillStyle = '#FAFAFA';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#6F4423';
      ctx.lineWidth = 3;
      ctx.strokeRect(22, 26, 110, 62);
      ctx.strokeStyle = '#2563EB';
      ctx.beginPath();
      ctx.arc(220, 72, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#16A34A';
      ctx.beginPath();
      ctx.moveTo(30, 140);
      ctx.lineTo(280, 140);
      ctx.moveTo(45, 175);
      ctx.lineTo(210, 175);
      ctx.stroke();
    },
    maxAnisotropy
  );

  // Materials — Warm Teak Timber, Charcoal Studio Aluminum, Glass, Oak Parquet
  const plinthMat = new THREE.MeshStandardMaterial({ color: '#D4CBC0', roughness: 0.72 });
  const oakFloorMat = new THREE.MeshStandardMaterial({ color: '#C89968', roughness: 0.45 });
  const teakWallMat = new THREE.MeshStandardMaterial({ color: '#8A5630', roughness: 0.62 });
  const teakSlatMat = new THREE.MeshStandardMaterial({ color: '#6E4122', roughness: 0.58 });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#2D2A28',
    roughness: 0.35,
    metalness: 0.65,
  });
  const whiteBoardMat = new THREE.MeshStandardMaterial({ map: whiteboardTex, roughness: 0.3 });
  const screenMat = new THREE.MeshStandardMaterial({
    map: projectorSlideTex,
    emissive: '#FFFDF8',
    emissiveIntensity: 0.16,
    roughness: 0.35,
  });
  const chairCushionMat = new THREE.MeshStandardMaterial({ color: '#4B3629', roughness: 0.75 });
  const glassWindowMat = new THREE.MeshPhysicalMaterial({
    color: '#D8EEFB',
    roughness: 0.08,
    transparent: true,
    opacity: 0.42,
  });
  const studioGlowMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    emissive: '#FFF6E5',
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });
  const studioBackdropMat = new THREE.MeshStandardMaterial({ color: '#F5F2EB', roughness: 0.85 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: '#505052', roughness: 0.9 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#FCD34D', roughness: 0.5 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1F1E1E', roughness: 0.9 });
  const acWhiteMat = new THREE.MeshStandardMaterial({ color: '#F4F4F2', roughness: 0.45 });

  // 1. COMPACT SQUARE PLINTH & HONEY OAK FLOOR
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(S + 0.8, 0.3, S + 0.8), plinthMat);
  plinth.position.y = 0.15;
  plinth.receiveShadow = true;
  group.add(plinth);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(S, 0.08, S), oakFloorMat);
  floor.position.y = 0.34;
  floor.receiveShadow = true;
  group.add(floor);

  // 2. WOODEN WALLS & LARGE GLASS WINDOWS (Cutaway front wall open for viewing)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(S, H, 0.32), teakWallMat);
  backWall.position.set(0, 0.34 + H / 2, -S / 2);
  backWall.castShadow = !isSoftwareGl;
  group.add(backWall);

  // Acoustic vertical teak slats on back wall
  for (let sl = -5; sl <= 5; sl++) {
    if (Math.abs(sl) <= 2) continue;
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, H - 0.4, 0.1), teakSlatMat);
    slat.position.set(sl * 1.05, 0.34 + H / 2, -S / 2 + 0.18);
    group.add(slat);
  }

  // Left & Right wooden walls with large floor-to-ceiling glass window bays
  for (const side of [-1, 1]) {
    const lowSill = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.85, S), teakWallMat);
    lowSill.position.set(side * (S / 2), 0.34 + 0.425, 0);
    group.add(lowSill);

    const topHeader = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.75, S), teakWallMat);
    topHeader.position.set(side * (S / 2), 0.34 + H - 0.375, 0);
    group.add(topHeader);

    const winPane = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, H - 1.6, S - 1.2),
      glassWindowMat
    );
    winPane.position.set(side * (S / 2), 0.34 + 0.85 + (H - 1.6) / 2, 0);
    group.add(winPane);

    // Window mullions
    for (let mz = -4; mz <= 4; mz += 4) {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, H - 0.4, 0.22),
        teakSlatMat
      );
      mullion.position.set(side * (S / 2), 0.34 + H / 2, mz);
      group.add(mullion);
    }
  }

  // Track lighting rail + Split AC unit overhead
  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 0.32), acWhiteMat);
  acUnit.position.set(0, 0.34 + H - 0.55, -S / 2 + 0.35);
  group.add(acUnit);

  const trackRail = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.08, 0.12), darkMetalMat);
  trackRail.position.set(0, 0.34 + H - 0.2, 0);
  group.add(trackRail);

  // 3. PRESENTATION ZONE: Small Platform, Projector Screen & Whiteboard (NOT a big stage)
  const platZ = -S / 2 + 1.5;
  const platTopY = 0.38 + 0.24;
  const smallPlatform = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 2.1), teakSlatMat);
  smallPlatform.position.set(0, 0.38 + 0.12, platZ);
  smallPlatform.receiveShadow = true;
  group.add(smallPlatform);

  // Pull-down Projector Screen on center-left of back wall
  const projScreen = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.4, 0.08), screenMat);
  projScreen.position.set(-1.3, 2.55, -S / 2 + 0.24);
  group.add(projScreen);

  const screenCasing = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 0.18), darkMetalMat);
  screenCasing.position.set(-1.3, 3.82, -S / 2 + 0.24);
  group.add(screenCasing);

  // Ceiling Projector pointing at screen
  const projectorBox = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.65), darkMetalMat);
  projectorBox.position.set(-1.3, 0.34 + H - 0.55, -0.5);
  group.add(projectorBox);

  // Whiteboard on right side of presentation wall
  const wbFrame = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.85, 0.1), darkMetalMat);
  wbFrame.position.set(3.2, 2.45, -S / 2 + 0.24);
  group.add(wbFrame);
  const wbSurface = new THREE.Mesh(new THREE.BoxGeometry(2.62, 1.68, 0.12), whiteBoardMat);
  wbSurface.position.set(3.2, 2.45, -S / 2 + 0.25);
  group.add(wbSurface);

  // Compact speaker lectern
  const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.08, 0.48), teakWallMat);
  lectern.position.set(-3.4, platTopY + 0.54, platZ + 0.35);
  group.add(lectern);

  // 4. SEATING: U-Shaped Tables with Extra Chairs (Default, up to 80 seats) or Rows / Round Tables
  const visualGuests = Math.max(8, Math.min(80, guestCount));
  const chairSeatGeo = new THREE.BoxGeometry(0.38, 0.42, 0.38);
  const chairBackGeo = new THREE.BoxGeometry(0.36, 0.48, 0.07);

  if (seatingStyle === 'U-Shaped') {
    // Classic U-shaped conference & workshop tables facing the projector screen & whiteboard
    const deskWings = [
      { x: -3.2, z: 0.7, w: 1.05, d: 5.8 },
      { x: 3.2, z: 0.7, w: 1.05, d: 5.8 },
      { x: 0, z: 3.1, w: 7.45, d: 1.05 },
    ];
    deskWings.forEach((dw) => {
      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(dw.w, 0.08, dw.d), teakWallMat);
      deskTop.position.set(dw.x, 0.38 + 0.72, dw.z);
      deskTop.castShadow = !isSoftwareGl;
      group.add(deskTop);

      const deskPanel = new THREE.Mesh(
        new THREE.BoxGeometry(dw.w - 0.18, 0.68, dw.d - 0.18),
        darkMetalMat
      );
      deskPanel.position.set(dw.x, 0.38 + 0.34, dw.z);
      group.add(deskPanel);
    });

    // Outer & inner chairs + extra chairs scaled by guestCount
    const chairSpots: [number, number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const cz = -1.7 + i * 0.9;
      chairSpots.push([-4.15, cz, Math.PI / 2], [4.15, cz, -Math.PI / 2]);
    }
    for (let i = 0; i < 7; i++) {
      chairSpots.push([-2.7 + i * 0.9, 4.05, 0]);
    }
    // Extra perimeter workshop chairs if guestCount > 24
    const extraTarget = Math.min(48, Math.max(0, visualGuests - 19));
    for (let e = 0; e < extraTarget; e++) {
      const rowSide = e % 2 === 0 ? -1 : 1;
      const idx = Math.floor(e / 2);
      if (idx < 7) {
        chairSpots.push([rowSide * 5.05, -2.0 + idx * 0.95, rowSide === -1 ? Math.PI / 2 : -Math.PI / 2]);
      } else {
        chairSpots.push([-3.6 + ((idx - 7) % 9) * 0.9, 4.95 + Math.floor((idx - 7) / 9) * 0.85, 0]);
      }
    }

    const seatInst = new THREE.InstancedMesh(chairSeatGeo, chairCushionMat, chairSpots.length);
    const backInst = new THREE.InstancedMesh(chairBackGeo, teakSlatMat, chairSpots.length);
    chairSpots.forEach(([cx, cz, rot], i) => {
      _euler.set(0, rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(cx, 0.38 + 0.21, cz);
      _mat4.compose(_pos, _quat, _scale);
      seatInst.setMatrixAt(i, _mat4);
      _pos.set(cx - Math.sin(rot) * 0.16, 0.38 + 0.6, cz + Math.cos(rot) * 0.16);
      _mat4.compose(_pos, _quat, _scale);
      backInst.setMatrixAt(i, _mat4);
    });
    [seatInst, backInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  } else if (seatingStyle === 'Round Tables') {
    const tableCount = Math.max(2, Math.min(9, Math.ceil(visualGuests / 9)));
    const chairsPerTable = Math.max(4, Math.min(8, Math.round(visualGuests / tableCount)));
    const cols = tableCount <= 4 ? 2 : 3;
    const rows = Math.ceil(tableCount / cols);

    const topGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.07, 16);
    const pedGeo = new THREE.CylinderGeometry(0.1, 0.2, 0.68, 10);
    const topsInst = new THREE.InstancedMesh(topGeo, teakWallMat, tableCount);
    const pedsInst = new THREE.InstancedMesh(pedGeo, darkMetalMat, tableCount);
    const seatsInst = new THREE.InstancedMesh(
      chairSeatGeo,
      chairCushionMat,
      tableCount * chairsPerTable
    );
    const backsInst = new THREE.InstancedMesh(
      chairBackGeo,
      teakSlatMat,
      tableCount * chairsPerTable
    );

    let tIdx = 0;
    let cIdx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (tIdx >= tableCount) break;
        const tx = cols === 2 ? -2.4 + c * 4.8 : -3.4 + c * 3.4;
        const tz = -0.8 + r * 3.1;
        _quat.identity();
        _pos.set(tx, 0.38 + 0.72, tz);
        _mat4.compose(_pos, _quat, _scale);
        topsInst.setMatrixAt(tIdx, _mat4);
        _pos.set(tx, 0.38 + 0.34, tz);
        _mat4.compose(_pos, _quat, _scale);
        pedsInst.setMatrixAt(tIdx, _mat4);

        for (let ch = 0; ch < chairsPerTable; ch++) {
          const ang = (ch / chairsPerTable) * Math.PI * 2;
          _euler.set(0, -ang + Math.PI / 2, 0);
          _quat.setFromEuler(_euler);
          _pos.set(tx + Math.cos(ang) * 0.98, 0.38 + 0.21, tz + Math.sin(ang) * 0.98);
          _mat4.compose(_pos, _quat, _scale);
          seatsInst.setMatrixAt(cIdx, _mat4);
          _pos.set(tx + Math.cos(ang) * 1.14, 0.38 + 0.6, tz + Math.sin(ang) * 1.14);
          _mat4.compose(_pos, _quat, _scale);
          backsInst.setMatrixAt(cIdx, _mat4);
          cIdx++;
        }
        tIdx++;
      }
    }
    [topsInst, pedsInst, seatsInst, backsInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  } else {
    // Classroom Rows facing projector
    const colsPerSide = 4;
    const rowsCount = Math.max(2, Math.min(8, Math.ceil(visualGuests / 8)));
    const placed = rowsCount * colsPerSide * 2;
    const seatInst = new THREE.InstancedMesh(chairSeatGeo, chairCushionMat, placed);
    const backInst = new THREE.InstancedMesh(chairBackGeo, teakSlatMat, placed);

    let idx = 0;
    for (let r = 0; r < rowsCount; r++) {
      const z = -1.6 + r * 0.95;
      for (const side of [-1, 1]) {
        for (let c = 0; c < colsPerSide; c++) {
          const x = side * (0.9 + c * 1.05);
          _quat.identity();
          _pos.set(x, 0.38 + 0.21, z);
          _mat4.compose(_pos, _quat, _scale);
          seatInst.setMatrixAt(idx, _mat4);
          _pos.set(x, 0.38 + 0.6, z + 0.16);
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
  }

  // 5. 1 GREEN ROOM (Left Side)
  const roomsX = -S / 2 - 3.6;
  const roomFloor = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.28, 5.2), plinthMat);
  roomFloor.position.set(roomsX, 0.14, 0);
  group.add(roomFloor);

  const roomWall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.4, 0.18), teakWallMat);
  roomWall.position.set(roomsX, 1.48, -2.3);
  group.add(roomWall);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.72, 0.8), teakSlatMat);
  desk.position.set(roomsX - 0.8, 0.64, -1.2);
  group.add(desk);

  const armchair = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.95), chairCushionMat);
  armchair.position.set(roomsX + 0.9, 0.6, 0.8);
  group.add(armchair);

  // 6. SMALL SNACK COUNTER DINING (Right Side)
  const diningX = S / 2 + 3.6;
  const snackFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.28, 6.2), plinthMat);
  snackFloor.position.set(diningX, 0.14, 0);
  group.add(snackFloor);

  const snackCounter = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 4.4), teakSlatMat);
  snackCounter.position.set(diningX + 1.4, 0.75, 0);
  group.add(snackCounter);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 4.5), acWhiteMat);
  counterTop.position.set(diningX + 1.4, 1.25, 0);
  group.add(counterTop);

  // Coffee dispenser & 3 bar stools
  const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.45), darkMetalMat);
  espresso.position.set(diningX + 1.4, 1.54, -1.2);
  group.add(espresso);

  for (let s = 0; s < 3; s++) {
    const stool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.68, 12),
      chairCushionMat
    );
    stool.position.set(diningX + 0.1, 0.62, -1.2 + s * 1.2);
    group.add(stool);
  }

  // 7. 10-CAR PARKING (Front Bay)
  const parkZ = S / 2 + 5.8;
  const parkLot = new THREE.Mesh(new THREE.BoxGeometry(13, 0.12, 7.6), asphaltMat);
  parkLot.position.set(0, 0.06, parkZ);
  parkLot.receiveShadow = true;
  group.add(parkLot);

  const carTints = ['#EFECE6', '#4E5861', '#8C5A32'];
  for (let col = 0; col < 3; col++) {
    const cx = -3.4 + col * 3.4;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 3.3), stripeMat);
    stripe.position.set(cx - 1.6, 0.13, parkZ);
    group.add(stripe);
    addParkedCar(
      group,
      cx,
      0.12,
      parkZ,
      0,
      carTints[col],
      glassWindowMat,
      tireMat,
      !isSoftwareGl
    );
  }

  // 8. PHOTOSHOOT AREA: Plain Backdrop with Studio Lights (Rear Studio Alcove)
  const studioZ = -S / 2 - 5.5;
  const studioFloor = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.14, 6.8), plinthMat);
  studioFloor.position.set(0, 0.07, studioZ);
  studioFloor.receiveShadow = true;
  group.add(studioFloor);

  // Plain cyclorama backdrop & stand
  const backdrop = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.0, 0.12), studioBackdropMat);
  backdrop.position.set(0, 1.64, studioZ - 2.1);
  group.add(backdrop);
  const backdropFloorCurve = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.04, 2.2),
    studioBackdropMat
  );
  backdropFloorCurve.position.set(0, 0.16, studioZ - 1.0);
  group.add(backdropFloorCurve);

  // Twin Tripod Studio Softbox Lights
  for (const sx of [-2.4, 2.4]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 2.3, 8), darkMetalMat);
    pole.position.set(sx, 1.28, studioZ + 0.7);
    group.add(pole);

    const softboxHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.65, 0.35),
      darkMetalMat
    );
    softboxHousing.position.set(sx, 2.45, studioZ + 0.7);
    softboxHousing.rotation.y = sx < 0 ? 0.55 : -0.55;
    softboxHousing.rotation.x = -0.15;
    group.add(softboxHousing);

    const diffuser = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.56), studioGlowMat);
    diffuser.position.set(
      sx + (sx < 0 ? 0.1 : -0.1),
      2.42,
      studioZ + 0.51
    );
    diffuser.rotation.y = sx < 0 ? 0.55 + Math.PI : -0.55 + Math.PI;
    group.add(diffuser);
  }

  // Posing stool
  const poseStool = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.55, 12),
    teakSlatMat
  );
  poseStool.position.set(0, 0.44, studioZ - 1.1);
  group.add(poseStool);

  return {
    group,
    skyColor: '#ECE9E2',
    fogDensity: 0.008,
    maxOrbitDistance: 44,
    areaPresets: {
      main: { target: [0, 1.4, 0], cam: [11.5, 10.5, 14] },
      stage: { target: [0.6, 2.0, -S / 2 + 1.0], cam: [2.2, 3.2, 2.5] },
      rooms: { target: [roomsX, 1.1, 0], cam: [roomsX - 8.5, 6.2, 6.5] },
      dining: { target: [diningX, 1.1, 0], cam: [diningX + 8.5, 6.2, 6.5] },
      parking: { target: [0, 0.8, parkZ], cam: [9.0, 6.8, parkZ + 9.0] },
      photoshoot: { target: [0, 1.5, studioZ - 0.6], cam: [5.5, 4.2, studioZ + 6.8] },
    },
  };
}
