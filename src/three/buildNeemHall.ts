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
 * HALL 3: NEEM COURTYARD HALL (Traditional Open-Air Style)
 * - Open courtyard with NO roof, brick-red walls, stone floor and green plants
 * - Large neem tree in one corner, wooden stage with a tiled roof
 * - Rows of wooden chairs with pedestal fans (180 seats, Non-AC, no chandeliers)
 * - 2 rooms, outdoor dining under a thatched roof, parking for 20 cars
 * - Photoshoot area: decorated wooden swing with marigold flowers
 */
export function buildNeemCourtyardHall({
  guestCount,
  seatingStyle,
  isSoftwareGl,
  maxAnisotropy,
}: HallBuilderParams): HallBuildResult {
  const group = new THREE.Group();

  const W = 19;
  const D = 23;

  // Procedural flagstone courtyard floor texture
  const stoneFloorTex = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#C9BFA9';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9E937E';
      ctx.lineWidth = 4;
      for (let r = 0; r < 4; r++) {
        const y = r * 64;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        const offset = (r % 2) * 32;
        for (let c = 0; c <= 4; c++) {
          ctx.beginPath();
          ctx.moveTo((c * 64 + offset) % w, y);
          ctx.lineTo((c * 64 + offset) % w, y + 64);
          ctx.stroke();
        }
      }
    },
    maxAnisotropy,
    [6, 7]
  );

  // Materials — Brick-Red, Cut Stone, Rich Teak Wood, Terracotta Tile, Lush Greens & Marigold
  const brickMat = new THREE.MeshStandardMaterial({ color: '#A14633', roughness: 0.85 });
  const terracottaTileMat = new THREE.MeshStandardMaterial({ color: '#B85032', roughness: 0.72 });
  const stoneFloorMat = new THREE.MeshStandardMaterial({ map: stoneFloorTex, roughness: 0.88 });
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: '#DFD2BD', roughness: 0.8 });
  const teakWoodMat = new THREE.MeshStandardMaterial({ color: '#6E4223', roughness: 0.64 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: '#4E2D16', roughness: 0.68 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: '#C79F56', roughness: 0.94 });
  const neemLeafMat = new THREE.MeshStandardMaterial({ color: '#3E7A38', roughness: 0.82 });
  const neemLightLeafMat = new THREE.MeshStandardMaterial({ color: '#569448', roughness: 0.8 });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: '#D4D8DC',
    roughness: 0.25,
    metalness: 0.82,
  });
  const marigoldOrangeMat = new THREE.MeshStandardMaterial({ color: '#F97316', roughness: 0.65 });
  const marigoldYellowMat = new THREE.MeshStandardMaterial({ color: '#FACC15', roughness: 0.65 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#D4A13B',
    roughness: 0.3,
    metalness: 0.78,
  });
  const gravelMat = new THREE.MeshStandardMaterial({ color: '#7D756A', roughness: 0.95 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#FDE047', roughness: 0.6 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#D5E7F2',
    roughness: 0.14,
    transparent: true,
    opacity: 0.55,
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#1F1E1D', roughness: 0.9 });
  const lawnMat = new THREE.MeshStandardMaterial({ color: '#608E49', roughness: 0.9 });

  // 1. OPEN-AIR COURTYARD STONE FLOOR & BRICK-RED PERIMETER WALLS (ZERO ROOF / ZERO CHANDELIERS!)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 1.0, 0.28, D + 1.0), sandstoneMat);
  plinth.position.y = 0.14;
  plinth.receiveShadow = true;
  group.add(plinth);

  const stoneFloor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.08, D), stoneFloorMat);
  stoneFloor.position.y = 0.32;
  stoneFloor.receiveShadow = true;
  group.add(stoneFloor);

  // Brick-red courtyard perimeter walls (low open front wall with gateway arch)
  const wallH = 3.0;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, 0.42), brickMat);
  backWall.position.set(0, 0.28 + wallH / 2, -D / 2);
  backWall.castShadow = !isSoftwareGl;
  group.add(backWall);

  const backCoping = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.22, 0.58), sandstoneMat);
  backCoping.position.set(0, 0.28 + wallH + 0.1, -D / 2);
  group.add(backCoping);

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.42, wallH, D), brickMat);
    sideWall.position.set(side * (W / 2), 0.28 + wallH / 2, 0);
    sideWall.castShadow = !isSoftwareGl;
    group.add(sideWall);

    const sideCoping = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, D + 0.3), sandstoneMat);
    sideCoping.position.set(side * (W / 2), 0.28 + wallH + 0.1, 0);
    group.add(sideCoping);
  }

  // Front entrance pillars flanking open entrance
  for (const sx of [-3.2, 3.2]) {
    const gatePillar = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.4, 0.85), brickMat);
    gatePillar.position.set(sx, 0.28 + 1.7, D / 2);
    group.add(gatePillar);
  }

  // Green Potted Courtyard Plants along walls
  for (let p = 0; p < 8; p++) {
    const side = p < 4 ? -1 : 1;
    const pz = -8 + (p % 4) * 5.2;
    const px = side * (W / 2 - 1.1);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.55, 10), terracottaTileMat);
    pot.position.set(px, 0.62, pz);
    group.add(pot);
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 1), neemLightLeafMat);
    bush.position.set(px, 1.25, pz);
    group.add(bush);
  }

  // 2. LARGE NEEM TREE IN THE RIGHT-BACK CORNER OF THE COURTYARD
  const treeX = W / 2 - 2.6;
  const treeZ = -D / 2 + 2.8;
  const katta = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.55, 16), brickMat);
  katta.position.set(treeX, 0.58, treeZ);
  group.add(katta);

  const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.56, 3.8, 10), darkWoodMat);
  mainTrunk.position.set(treeX, 2.5, treeZ);
  mainTrunk.castShadow = !isSoftwareGl;
  group.add(mainTrunk);

  const canopyParts: [number, number, number, number][] = [
    [0, 5.2, 0, 2.3],
    [-1.4, 4.7, 0.8, 1.6],
    [1.3, 4.9, -0.7, 1.7],
    [0.2, 5.8, 1.1, 1.5],
    [-0.9, 4.8, -1.2, 1.4],
  ];
  canopyParts.forEach(([ox, oy, oz, rad], idx) => {
    const puff = new THREE.Mesh(
      new THREE.DodecahedronGeometry(rad, 1),
      idx % 2 === 0 ? neemLeafMat : neemLightLeafMat
    );
    puff.position.set(treeX + ox, oy, treeZ + oz);
    puff.castShadow = !isSoftwareGl;
    group.add(puff);
  });

  // 3. WOODEN STAGE WITH A TILED ROOF (Shifted left of the corner neem tree, or centered forward)
  const stageX = -1.2;
  const stageZ = -D / 2 + 3.4;
  const stageW = 9.5;
  const stageD = 4.6;
  const stageDeckY = 0.36 + 0.65;

  const woodenStage = new THREE.Mesh(new THREE.BoxGeometry(stageW, 0.65, stageD), teakWoodMat);
  woodenStage.position.set(stageX, 0.36 + 0.325, stageZ);
  woodenStage.castShadow = !isSoftwareGl;
  woodenStage.receiveShadow = true;
  group.add(woodenStage);

  // 4 carved wooden posts supporting a pitched Terracotta Tiled Roof!
  const postCoords: [number, number][] = [
    [stageX - stageW / 2 + 0.45, stageZ - stageD / 2 + 0.45],
    [stageX + stageW / 2 - 0.45, stageZ - stageD / 2 + 0.45],
    [stageX - stageW / 2 + 0.45, stageZ + stageD / 2 - 0.45],
    [stageX + stageW / 2 - 0.45, stageZ + stageD / 2 - 0.45],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.8, 10), darkWoodMat);
    post.position.set(px, stageDeckY + 1.9, pz);
    post.castShadow = !isSoftwareGl;
    group.add(post);
  });

  // Sloped 4-sided terracotta tiled roof over stage
  const tiledRoof = new THREE.Mesh(
    new THREE.ConeGeometry(stageW * 0.72, 2.1, 4),
    terracottaTileMat
  );
  tiledRoof.rotation.y = Math.PI / 4;
  tiledRoof.scale.set(1.1, 1, 0.65);
  tiledRoof.position.set(stageX, stageDeckY + 4.85, stageZ);
  tiledRoof.castShadow = !isSoftwareGl;
  group.add(tiledRoof);

  // Marigold festoon across stage front beam
  for (let m = 0; m < 13; m++) {
    const mx = stageX - stageW / 2 + 0.7 + m * ((stageW - 1.4) / 12);
    const garland = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      m % 2 === 0 ? marigoldOrangeMat : marigoldYellowMat
    );
    garland.position.set(mx, stageDeckY + 3.6, stageZ + stageD / 2 - 0.45);
    group.add(garland);
  }

  // 4. PEDESTAL FANS (Non-AC cooling — 6 standing pedestal fans along sides!)
  for (let f = 0; f < 6; f++) {
    const side = f < 3 ? -1 : 1;
    const fz = -3.0 + (f % 3) * 5.2;
    const fx = side * (W / 2 - 1.5);
    const fan = new THREE.Group();
    fan.position.set(fx, 0.36, fz);
    fan.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.1, 12), darkWoodMat);
    base.position.y = 0.05;
    fan.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.8, 8), chromeMat);
    pole.position.y = 0.95;
    fan.add(pole);
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 8, 20), chromeMat);
    cage.position.y = 1.95;
    fan.add(cage);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), darkWoodMat);
    hub.position.y = 1.95;
    fan.add(hub);
    group.add(fan);
  }

  // 5. SEATING: Rows of Wooden Chairs (Default, 180 seats) OR Round Tables / U-Shaped
  const visualGuests = Math.max(10, Math.min(180, guestCount));
  const chairSeatGeo = new THREE.BoxGeometry(0.38, 0.4, 0.38);
  const chairBackGeo = new THREE.BoxGeometry(0.38, 0.5, 0.07);

  const zStart = stageZ + stageD / 2 + 2.0;
  const zEnd = D / 2 - 1.8;
  const usableD = zEnd - zStart;

  if (seatingStyle === 'Rows') {
    const totalSeats = Math.max(12, Math.min(180, visualGuests));
    const colsPerSide = 6;
    const rows = Math.max(2, Math.ceil(totalSeats / (colsPerSide * 2)));
    const placed = rows * colsPerSide * 2;
    const seatInst = new THREE.InstancedMesh(chairSeatGeo, teakWoodMat, placed);
    const backInst = new THREE.InstancedMesh(chairBackGeo, darkWoodMat, placed);

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      const z = zStart + (r + 0.5) * (usableD / rows);
      for (const side of [-1, 1]) {
        for (let c = 0; c < colsPerSide; c++) {
          const x = side * (1.2 + c * 1.15);
          _quat.identity();
          _pos.set(x, 0.36 + 0.2, z);
          _mat4.compose(_pos, _quat, _scale);
          seatInst.setMatrixAt(idx, _mat4);
          _pos.set(x, 0.36 + 0.58, z + 0.16);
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
  } else if (seatingStyle === 'Round Tables') {
    const tableCount = Math.max(3, Math.min(18, Math.ceil(visualGuests / 10)));
    const chairsPerTable = Math.max(5, Math.min(8, Math.round(visualGuests / tableCount)));
    const cols = 3;
    const rows = Math.ceil(tableCount / cols);

    const topGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.08, 16);
    const pedGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.68, 10);
    const topsInst = new THREE.InstancedMesh(topGeo, teakWoodMat, tableCount);
    const pedsInst = new THREE.InstancedMesh(pedGeo, darkWoodMat, tableCount);
    const seatsInst = new THREE.InstancedMesh(
      chairSeatGeo,
      teakWoodMat,
      tableCount * chairsPerTable
    );
    const backsInst = new THREE.InstancedMesh(
      chairBackGeo,
      darkWoodMat,
      tableCount * chairsPerTable
    );

    let tIdx = 0;
    let cIdx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (tIdx >= tableCount) break;
        const tx = -4.8 + c * 4.8;
        const tz = zStart + 1.0 + r * ((usableD - 2.0) / Math.max(1, rows - 0.4));
        _quat.identity();
        _pos.set(tx, 0.36 + 0.7, tz);
        _mat4.compose(_pos, _quat, _scale);
        topsInst.setMatrixAt(tIdx, _mat4);

        _pos.set(tx, 0.36 + 0.34, tz);
        _mat4.compose(_pos, _quat, _scale);
        pedsInst.setMatrixAt(tIdx, _mat4);

        for (let ch = 0; ch < chairsPerTable; ch++) {
          const ang = (ch / chairsPerTable) * Math.PI * 2;
          _euler.set(0, -ang + Math.PI / 2, 0);
          _quat.setFromEuler(_euler);
          _pos.set(tx + Math.cos(ang) * 1.1, 0.36 + 0.2, tz + Math.sin(ang) * 1.1);
          _mat4.compose(_pos, _quat, _scale);
          seatsInst.setMatrixAt(cIdx, _mat4);
          _pos.set(tx + Math.cos(ang) * 1.26, 0.36 + 0.58, tz + Math.sin(ang) * 1.26);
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
    // U-Shaped wooden tables
    const wings = [
      { x: -4.8, z: zStart + usableD * 0.42, w: 1.2, d: usableD * 0.72 },
      { x: 4.8, z: zStart + usableD * 0.42, w: 1.2, d: usableD * 0.72 },
      { x: 0, z: zEnd - 2.0, w: 10.8, d: 1.2 },
    ];
    wings.forEach((wg) => {
      const top = new THREE.Mesh(new THREE.BoxGeometry(wg.w, 0.1, wg.d), teakWoodMat);
      top.position.set(wg.x, 0.36 + 0.7, wg.z);
      group.add(top);
    });
    const chairSpots: [number, number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const cz = zStart + 1.0 + i * 1.1;
      chairSpots.push([-5.8, cz, Math.PI / 2], [5.8, cz, -Math.PI / 2]);
    }
    for (let i = 0; i < 9; i++) {
      chairSpots.push([-4.0 + i, zEnd - 1.0, 0]);
    }
    const seatsInst = new THREE.InstancedMesh(chairSeatGeo, teakWoodMat, chairSpots.length);
    const backsInst = new THREE.InstancedMesh(chairBackGeo, darkWoodMat, chairSpots.length);
    chairSpots.forEach(([cx, cz, rot], i) => {
      _euler.set(0, rot, 0);
      _quat.setFromEuler(_euler);
      _pos.set(cx, 0.36 + 0.2, cz);
      _mat4.compose(_pos, _quat, _scale);
      seatsInst.setMatrixAt(i, _mat4);
      _pos.set(cx - Math.sin(rot) * 0.16, 0.36 + 0.58, cz + Math.cos(rot) * 0.16);
      _mat4.compose(_pos, _quat, _scale);
      backsInst.setMatrixAt(i, _mat4);
    });
    [seatsInst, backsInst].forEach((m) => {
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
      group.add(m);
    });
  }

  // 6. 2 TRADITIONAL BRICK & WOOD ROOMS (Left Wing)
  const roomsX = -W / 2 - 5.0;
  const roomsBase = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 10.5), sandstoneMat);
  roomsBase.position.set(roomsX, 0.15, 0);
  group.add(roomsBase);

  for (let r = 0; r < 2; r++) {
    const rz = -2.6 + r * 5.2;
    const roomWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.5, 0.22), brickMat);
    roomWall.position.set(roomsX, 1.55, rz - 2.1);
    group.add(roomWall);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 1.2), teakWoodMat);
    bed.position.set(roomsX - 1.0, 0.52, rz);
    group.add(bed);
  }
  const roomsRoof = new THREE.Mesh(
    new THREE.ConeGeometry(6.8, 1.6, 4),
    terracottaTileMat
  );
  roomsRoof.rotation.y = Math.PI / 4;
  roomsRoof.scale.set(0.85, 1, 1.1);
  roomsRoof.position.set(roomsX, 3.55, 0);
  group.add(roomsRoof);

  // 7. OUTDOOR DINING UNDER A THATCHED ROOF (Right Wing)
  const diningX = W / 2 + 5.6;
  const diningBase = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.25, 13.0), sandstoneMat);
  diningBase.position.set(diningX, 0.125, 0);
  diningBase.receiveShadow = true;
  group.add(diningBase);

  // Bamboo/Teak pillars holding a warm Straw Thatched Roof
  const dPostCoords: [number, number][] = [
    [diningX - 3.6, -5.6],
    [diningX + 3.6, -5.6],
    [diningX - 3.6, 5.6],
    [diningX + 3.6, 5.6],
  ];
  dPostCoords.forEach(([px, pz]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 3.2, 8), darkWoodMat);
    p.position.set(px, 1.8, pz);
    group.add(p);
  });

  const thatchedRoof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 2.3, 4), thatchMat);
  thatchedRoof.rotation.y = Math.PI / 4;
  thatchedRoof.scale.set(0.85, 1, 1.15);
  thatchedRoof.position.set(diningX, 4.45, 0);
  thatchedRoof.castShadow = !isSoftwareGl;
  group.add(thatchedRoof);

  // Rustic wooden dining tables + brass handis underneath
  for (let dt = 0; dt < 4; dt++) {
    const tz = -4.2 + dt * 2.8;
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.1), teakWoodMat);
    table.position.set(diningX - 0.6, 0.96, tz);
    group.add(table);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.68, 0.2), darkWoodMat);
    leg.position.set(diningX - 0.6, 0.58, tz);
    group.add(leg);
  }
  const buffetTable = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.88, 9.5), teakWoodMat);
  buffetTable.position.set(diningX + 2.8, 0.68, 0);
  group.add(buffetTable);

  // 8. 20-CAR PARKING (Front Courtyard)
  const parkZ = D / 2 + 7.8;
  const parkLot = new THREE.Mesh(new THREE.BoxGeometry(19, 0.12, 10), gravelMat);
  parkLot.position.set(0, 0.06, parkZ);
  parkLot.receiveShadow = true;
  group.add(parkLot);

  const carColors = ['#B85D3B', '#EFECE6', '#4A5D4E', '#6E5544'];
  for (let col = 0; col < 5; col++) {
    const cx = -6.8 + col * 3.4;
    const cz = parkZ;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 3.4), stripeMat);
    stripe.position.set(cx - 1.6, 0.13, cz);
    group.add(stripe);
    addParkedCar(
      group,
      cx,
      0.12,
      cz,
      0,
      carColors[col % carColors.length],
      glassMat,
      tireMat,
      !isSoftwareGl
    );
  }

  // 9. PHOTOSHOOT AREA: Decorated Wooden Swing with Marigold Flowers (Rear Lawn)
  const gardenZ = -D / 2 - 7.5;
  const gardenLawn = new THREE.Mesh(new THREE.BoxGeometry(17, 0.14, 10), lawnMat);
  gardenLawn.position.set(0, 0.07, gardenZ);
  gardenLawn.receiveShadow = true;
  group.add(gardenLawn);

  // Wooden Swing A-Frame Pergola
  const swX = 0;
  const swPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.22, 3.6), sandstoneMat);
  swPlinth.position.set(swX, 0.22, gardenZ);
  group.add(swPlinth);

  for (const sx of [-2.1, 2.1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.4, 8), darkWoodMat);
    post.position.set(swX + sx, 1.9, gardenZ);
    group.add(post);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.24, 0.28), darkWoodMat);
  topBeam.position.set(swX, 3.6, gardenZ);
  group.add(topBeam);

  // Brass suspension chains & wooden swing bench
  for (const cx of [-1.15, 1.15]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), brassMat);
    chain.position.set(swX + cx, 2.3, gardenZ);
    group.add(chain);
  }
  const swingSeat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.9), teakWoodMat);
  swingSeat.position.set(swX, 1.1, gardenZ);
  group.add(swingSeat);
  const swingBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 0.12), teakWoodMat);
  swingBack.position.set(swX, 1.5, gardenZ - 0.4);
  group.add(swingBack);

  // Marigold flowers decorating the swing posts & beam
  const mGeo = new THREE.DodecahedronGeometry(0.2, 0);
  const mInst = new THREE.InstancedMesh(mGeo, marigoldOrangeMat, 24);
  let mi = 0;
  for (let i = 0; i < 10; i++) {
    _pos.set(swX - 1.9 + i * 0.42, 3.5, gardenZ + 0.18);
    _quat.identity();
    _mat4.compose(_pos, _quat, _scale);
    mInst.setMatrixAt(mi++, _mat4);
  }
  for (const sx of [-2.1, 2.1]) {
    for (let h = 0; h < 7; h++) {
      _pos.set(swX + sx, 0.8 + h * 0.4, gardenZ + 0.18);
      _quat.identity();
      _mat4.compose(_pos, _quat, _scale);
      mInst.setMatrixAt(mi++, _mat4);
    }
  }
  mInst.instanceMatrix.needsUpdate = true;
  mInst.computeBoundingSphere();
  group.add(mInst);

  return {
    group,
    skyColor: '#E8F0E6',
    fogDensity: 0.007,
    maxOrbitDistance: 56,
    areaPresets: {
      main: { target: [0, 1.6, 0], cam: [17, 15, 20] },
      stage: { target: [stageX, 2.2, stageZ], cam: [stageX + 6.5, 5.2, stageZ + 10.5] },
      rooms: { target: [roomsX, 1.5, 0], cam: [roomsX - 11.5, 8.5, 8.5] },
      dining: { target: [diningX, 1.6, 0], cam: [diningX + 12.5, 9.0, 9.5] },
      parking: { target: [0, 0.9, parkZ], cam: [12, 9.5, parkZ + 12] },
      photoshoot: { target: [0, 1.7, gardenZ], cam: [6.8, 4.8, gardenZ + 8.5] },
    },
  };
}
