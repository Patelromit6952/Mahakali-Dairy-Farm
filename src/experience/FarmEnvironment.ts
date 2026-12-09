import * as THREE from 'three';
import { FarmMaterialLibrary } from './materials';

/**
 * Continuous terrain height function.
 * Keeps the central farm corridor & courtyard flat (y = 0) so every structure,
 * animal, and prop sits flush, while surrounding pastures rise into soft hills.
 */
export function groundHeightAt(x: number, z: number): number {
  const corridorHalfW = 16;
  const distFromCorridorX = Math.max(0, Math.abs(x) - corridorHalfW);
  const distFromEndZ = Math.max(0, z > 40 ? z - 40 : z < -54 ? -54 - z : 0);
  const edge = Math.hypot(distFromCorridorX, distFromEndZ);
  if (edge <= 0.01) return 0;
  const ramp = Math.min(1, edge / 26);
  const hills =
    (Math.sin(x * 0.055) * 2.1 + Math.cos(z * 0.048) * 1.9 + Math.sin((x + z) * 0.03) * 1.4) *
      ramp *
      ramp +
    ramp * 2.2;
  return Math.max(0, hills);
}

export interface FarmEnvironmentHandles {
  group: THREE.Group;
  starField: THREE.Points;
  starMaterial: THREE.PointsMaterial;
  dispose: () => void;
}

export function createContactShadow(
  materials: FarmMaterialLibrary,
  radiusX: number,
  radiusZ = radiusX,
): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, materials.contactShadow);
  mesh.position.y = 0.018;
  return mesh;
}

/**
 * Builds a traditional Indian lime-washed courtyard farmhouse with Mangalore terracotta roof,
 * carved teak veranda columns, timber roof rafters, wooden framed doors, and clay matkas.
 */
function buildIndianFarmhouse(materials: FarmMaterialLibrary): THREE.Group {
  const house = new THREE.Group();

  // Raised stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 9.2), materials.sandstone);
  plinth.position.y = 0.225;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  house.add(plinth);

  // Main lime-washed plaster house body
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 6.4), materials.limePlaster);
  mainBody.position.set(0, 2.25, -0.9);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  house.add(mainBody);

  // Warm ochre dado base trim (authentic Indian village limewash detail)
  const dado = new THREE.Mesh(new THREE.BoxGeometry(9.66, 0.65, 6.46), materials.terracottaPot);
  dado.position.set(0, 0.78, -0.9);
  house.add(dado);

  // Carved wooden entrance doorway framed solidly into front facade
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.45, 0.22), materials.darkWood);
  doorFrame.position.set(0, 1.68, 2.34);
  house.add(doorFrame);

  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.25, 0.16), materials.teakWood);
  doorLeaf.position.set(0, 1.62, 2.39);
  house.add(doorLeaf);

  // Symmetrical teak-shuttered windows
  for (const wx of [-3.0, 3.0]) {
    const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.25, 0.18), materials.darkWood);
    winFrame.position.set(wx, 2.15, 2.34);
    house.add(winFrame);
    const winInner = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.0, 0.14), materials.teakWood);
    winInner.position.set(wx, 2.15, 2.38);
    house.add(winInner);
  }

  // Veranda wooden pillars with sandstone bases & carved capitals
  const pillarGeo = new THREE.CylinderGeometry(0.11, 0.14, 2.75, 10);
  const baseGeo = new THREE.BoxGeometry(0.38, 0.32, 0.38);
  const capGeo = new THREE.BoxGeometry(0.42, 0.2, 0.42);
  for (const px of [-4.8, -2.4, 0, 2.4, 4.8]) {
    const base = new THREE.Mesh(baseGeo, materials.sandstone);
    base.position.set(px, 0.61, 3.8);
    house.add(base);

    const post = new THREE.Mesh(pillarGeo, materials.teakWood);
    post.position.set(px, 2.14, 3.8);
    post.castShadow = true;
    house.add(post);

    const cap = new THREE.Mesh(capGeo, materials.darkWood);
    cap.position.set(px, 3.55, 3.8);
    house.add(cap);
  }

  // Veranda timber beam
  const beam = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.24, 0.28), materials.darkWood);
  beam.position.set(0, 3.68, 3.8);
  house.add(beam);

  // Pitched Mangalore terracotta clay-tile hipped roof (primary + veranda overhang)
  const roofMain = new THREE.Mesh(new THREE.ConeGeometry(7.9, 2.9, 4), materials.terracottaTile);
  roofMain.rotation.y = Math.PI / 4;
  roofMain.scale.set(1.15, 1.0, 0.85);
  roofMain.position.set(0, 5.4, -0.5);
  roofMain.castShadow = true;
  roofMain.receiveShadow = true;
  house.add(roofMain);

  // Veranda sloped tiled awning
  const verandaRoof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.18, 2.8), materials.terracottaTile);
  verandaRoof.position.set(0, 3.92, 3.2);
  verandaRoof.rotation.x = 0.24;
  verandaRoof.castShadow = true;
  house.add(verandaRoof);

  // Clay water matkas resting on veranda edge
  const potPoints = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.16, 0.04),
    new THREE.Vector2(0.24, 0.22),
    new THREE.Vector2(0.18, 0.38),
    new THREE.Vector2(0.11, 0.44),
    new THREE.Vector2(0.14, 0.49),
  ];
  const potGeo = new THREE.LatheGeometry(potPoints, 18);
  for (const [mx, mz, s] of [
    [-3.7, 3.2, 1.0],
    [-3.15, 3.35, 0.82],
    [3.85, 3.15, 0.95],
  ]) {
    const pot = new THREE.Mesh(potGeo, materials.terracottaDecorated);
    pot.position.set(mx, 0.45, mz);
    pot.scale.setScalar(s);
    pot.castShadow = true;
    house.add(pot);
  }

  return house;
}

/**
 * Builds the rustic open-air Indian Gaushala (cattle shed) with timber posts,
 * sloped Mangalore tile roof, stone feeding trough, and golden hay bales.
 */
function buildCattleShed(materials: FarmMaterialLibrary): THREE.Group {
  const shed = new THREE.Group();

  // Packed stone floor pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 13.5), materials.sandstone);
  pad.position.set(0, 0.08, 0);
  pad.receiveShadow = true;
  shed.add(pad);

  // Timber columns (2 rows x 4 bays)
  const postGeo = new THREE.CylinderGeometry(0.11, 0.13, 3.1, 8);
  for (const px of [-3.7, 3.7]) {
    for (const pz of [-5.8, -1.9, 1.9, 5.8]) {
      const h = px > 0 ? 2.75 : 3.35;
      const post = new THREE.Mesh(postGeo, materials.darkWood);
      post.scale.y = h / 3.1;
      post.position.set(px, 0.16 + h / 2, pz);
      post.castShadow = true;
      shed.add(post);
    }
  }

  // Horizontal ridge & eave beams
  const beamL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 12.6), materials.darkWood);
  beamL.position.set(-3.7, 3.55, 0);
  shed.add(beamL);

  const beamR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 12.6), materials.darkWood);
  beamR.position.set(3.7, 2.95, 0);
  shed.add(beamR);

  // Cross rafters
  for (const pz of [-5.8, -1.9, 1.9, 5.8]) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.16, 0.16), materials.teakWood);
    rafter.position.set(0, 3.32, pz);
    rafter.rotation.z = -0.085;
    shed.add(rafter);
  }

  // Sloped terracotta clay roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.18, 13.8), materials.terracottaTile);
  roof.position.set(0, 3.48, 0);
  roof.rotation.z = -0.085;
  roof.castShadow = true;
  roof.receiveShadow = true;
  shed.add(roof);

  // Stone fodder trough (charani) along rear edge
  const troughWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 9.6), materials.sandstone);
  troughWall.position.set(2.9, 0.45, 0);
  troughWall.castShadow = true;
  troughWall.receiveShadow = true;
  shed.add(troughWall);

  const hayFill = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.25, 9.2), materials.hayMaterial);
  hayFill.position.set(2.9, 0.82, 0);
  shed.add(hayFill);

  // Stacked golden hay bales near far corner
  for (const [bx, by, bz, ry] of [
    [2.3, 0.42, 5.1, 0.15],
    [1.1, 0.42, 5.3, -0.2],
    [1.7, 0.96, 5.2, 0.08],
  ]) {
    const bale = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.56, 0.68), materials.hayMaterial);
    bale.position.set(bx, by, bz);
    bale.rotation.y = ry;
    bale.castShadow = true;
    shed.add(bale);
  }

  return shed;
}

/**
 * Instanced Neem & Banyan trees surrounding the farm + distant tree grove horizon
 * so the outdoor world feels lush, organic, and completely bounded by nature.
 */
function buildInstancedTrees(group: THREE.Group, materials: FarmMaterialLibrary): THREE.BufferGeometry[] {
  const geometries: THREE.BufferGeometry[] = [];
  const treeCoords: Array<[number, number, number]> = [
    // Flanking the entrance & farmhouse
    [-10.5, 25.5, 1.18],
    [-16.5, 21.0, 1.32],
    [10.8, 25.2, 1.15],
    [16.2, 20.5, 1.28],
    [-19.0, 11.0, 1.4],
    [17.5, 10.5, 1.25],
    // Along pasture & courtyard perimeter
    [-14.5, 1.5, 1.22],
    [-18.0, -7.5, 1.35],
    [15.8, -5.5, 1.3],
    [14.2, -14.0, 1.18],
    [-14.8, -19.0, 1.26],
    [15.6, -26.5, 1.34],
    [-14.5, -31.5, 1.24],
    [13.5, -38.0, 1.28],
    [-12.5, -42.0, 1.32],
    // Backdrop grove behind Scene 7 Final Product pavilion
    [-15.0, -53.0, 1.42],
    [-8.5, -56.5, 1.25],
    [0.5, -59.5, 1.35],
    [9.0, -56.0, 1.3],
    [15.5, -52.0, 1.38],
    // Outer ring framing distant hills
    [-26.0, 16.0, 1.45],
    [25.5, 14.0, 1.4],
    [-27.5, -4.0, 1.5],
    [26.0, -10.0, 1.48],
    [-25.0, -25.0, 1.42],
    [24.5, -30.0, 1.46],
    [-23.0, -45.0, 1.5],
    [23.5, -46.0, 1.45],
    [-6.5, 31.5, 0.92],
    [8.2, 31.0, 0.98],
  ];

  const count = treeCoords.length;

  // Tapered organic curved trunk geometry
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.44, 4.4, 8);
  trunkGeo.translate(0, 2.2, 0);
  geometries.push(trunkGeo);

  // Layered lush Neem/Banyan crown using merged multi-lobe spheres via 3 instanced layers
  const crownMainGeo = new THREE.IcosahedronGeometry(2.45, 2);
  const crownUpperGeo = new THREE.IcosahedronGeometry(1.75, 2);
  const crownSideGeo = new THREE.IcosahedronGeometry(1.65, 2);
  geometries.push(crownMainGeo, crownUpperGeo, crownSideGeo);

  const foliageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.0,
  });
  materials.materials.push(foliageMat);

  const trunks = new THREE.InstancedMesh(trunkGeo, materials.darkWood, count);
  const crownsA = new THREE.InstancedMesh(crownMainGeo, foliageMat, count);
  const crownsB = new THREE.InstancedMesh(crownUpperGeo, foliageMat, count);
  const crownsC = new THREE.InstancedMesh(crownSideGeo, foliageMat, count);

  trunks.castShadow = true;
  crownsA.castShadow = true;
  crownsA.receiveShadow = true;
  crownsB.castShadow = true;
  crownsC.castShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const leafPalette = [0x3c682b, 0x4b7934, 0x345b25, 0x58843b, 0x456e30];

  for (let i = 0; i < count; i++) {
    const [tx, tz, scale] = treeCoords[i];
    const ty = groundHeightAt(tx, tz);
    const yaw = (i * 1.9) % (Math.PI * 2);

    dummy.position.set(tx, ty - 0.15, tz);
    dummy.rotation.set(0, yaw, ((i % 3) - 1) * 0.04);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    // Main lower canopy
    dummy.position.set(tx, ty + 4.5 * scale, tz);
    dummy.scale.set(scale * 1.15, scale * 0.86, scale * 1.15);
    dummy.updateMatrix();
    crownsA.setMatrixAt(i, dummy.matrix);
    color.setHex(leafPalette[i % leafPalette.length]);
    crownsA.setColorAt(i, color);

    // Upper crown
    dummy.position.set(tx + Math.cos(yaw) * 0.65 * scale, ty + 5.95 * scale, tz + Math.sin(yaw) * 0.65 * scale);
    dummy.scale.set(scale * 1.0, scale * 0.82, scale * 1.0);
    dummy.updateMatrix();
    crownsB.setMatrixAt(i, dummy.matrix);
    color.setHex(leafPalette[(i + 2) % leafPalette.length]);
    crownsB.setColorAt(i, color);

    // Asymmetric side bough
    dummy.position.set(tx - Math.cos(yaw) * 1.35 * scale, ty + 4.15 * scale, tz - Math.sin(yaw) * 1.35 * scale);
    dummy.scale.set(scale * 0.95, scale * 0.78, scale * 0.95);
    dummy.updateMatrix();
    crownsC.setMatrixAt(i, dummy.matrix);
    color.setHex(leafPalette[(i + 3) % leafPalette.length]);
    crownsC.setColorAt(i, color);
  }

  for (const im of [trunks, crownsA, crownsB, crownsC]) {
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
    group.add(im);
  }

  return geometries;
}

/**
 * Instanced sunlit grass tufts lining the pasture and earthen path.
 */
function buildInstancedGrass(
  group: THREE.Group,
  materials: FarmMaterialLibrary,
  count: number,
): THREE.BufferGeometry {
  // Multi-blade crossed grass tuft built from clean low-poly BufferGeometry blades
  const bladePositions = new Float32Array([
    // Blade 1 (center lean)
    -0.06, 0, 0, 0.06, 0, 0, 0.01, 0.38, 0.04,
    // Blade 2 (crossed X-axis)
    0, 0, -0.06, 0, 0, 0.06, -0.05, 0.34, 0.01,
    // Blade 3 (diagonal outer sprout)
    -0.05, 0, -0.04, 0.05, 0, 0.04, 0.11, 0.29, -0.06,
  ]);
  const tuftGeo = new THREE.BufferGeometry();
  tuftGeo.setAttribute('position', new THREE.BufferAttribute(bladePositions, 3));
  tuftGeo.computeVertexNormals();

  const grassMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  materials.materials.push(grassMat);

  const instanced = new THREE.InstancedMesh(tuftGeo, grassMat, count);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const greens = [0x4c762f, 0x5d8738, 0x416628, 0x6f9240, 0x527a32];

  // Deterministic scatter excluding central dirt path, buildings, and all 4 courtyard plinths
  let placed = 0;
  let seed = 17;
  while (placed < count) {
    seed = (seed * 16807) % 2147483647;
    const rx = (seed / 2147483647) * 54 - 27;
    seed = (seed * 16807) % 2147483647;
    const rz = (seed / 2147483647) * 90 - 52;

    if (Math.abs(rx) < 2.6 && rz > -45 && rz < 38) continue;
    // Farmhouse & Gaushala shed
    if (rx > 4.6 && rx < 14.5 && rz > -6.0 && rz < 9.0) continue;
    if (rx < -5.8 && rx > -19.0 && rz > 6.0 && rz < 18.0) continue;
    // Curd pavilion (-5.5, -10.2)
    if (rx > -9.5 && rx < -1.5 && rz > -13.8 && rz < -6.8) continue;
    // Bilona stone pad (5.4, -21.0)
    if (Math.hypot(rx - 5.4, rz + 21.0) < 3.9) continue;
    // Ghee hearth pad (-4.8, -33.0)
    if (Math.hypot(rx + 4.8, rz + 33.0) < 4.1) continue;
    // Final product pavilion (0, -47.0)
    if (Math.hypot(rx, rz + 47.0) < 4.4) continue;

    const ry = groundHeightAt(rx, rz);
    const s = 0.78 + ((placed * 29) % 100) * 0.0065;
    dummy.position.set(rx, ry, rz);
    dummy.rotation.set(0, (placed * 1.1) % (Math.PI * 2), 0);
    dummy.scale.set(s * 1.15, s, s * 1.15);
    dummy.updateMatrix();
    instanced.setMatrixAt(placed, dummy.matrix);

    color.setHex(greens[placed % greens.length]);
    instanced.setColorAt(placed, color);
    placed++;
  }

  instanced.instanceMatrix.needsUpdate = true;
  if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true;
  instanced.computeBoundingSphere();
  group.add(instanced);

  return tuftGeo;
}

/**
 * Rustic wooden pasture fence posts along the farm entrance approach and outer pasture.
 */
function buildPastureFences(group: THREE.Group, materials: FarmMaterialLibrary): void {
  const fenceGroup = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.07, 0.085, 1.18, 6);
  const railGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.75, 6);
  railGeo.rotateZ(Math.PI / 2);

  // Fence runs flanking the sandstone entrance gate walls
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = side * (6.2 + i * 2.6);
      const z = 24.0;
      const y = groundHeightAt(x, z);
      const post = new THREE.Mesh(postGeo, materials.darkWood);
      post.position.set(x, y + 0.56, z);
      post.castShadow = true;
      fenceGroup.add(post);

      if (i < 5) {
        const railTop = new THREE.Mesh(railGeo, materials.teakWood);
        railTop.position.set(x + side * 1.3, y + 0.92, z);
        fenceGroup.add(railTop);
        const railMid = new THREE.Mesh(railGeo, materials.teakWood);
        railMid.position.set(x + side * 1.3, y + 0.52, z);
        fenceGroup.add(railMid);
      }
    }
  }

  // Low stone water trough outside the left gate pillar (inspired by authentic Indian farm entrance)
  const troughBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.72, 0.85), materials.sandstone);
  troughBase.position.set(-6.4, 0.36, 26.8);
  troughBase.castShadow = true;
  troughBase.receiveShadow = true;
  fenceGroup.add(troughBase);

  const waterSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 0.58),
    new THREE.MeshStandardMaterial({
      color: 0x3b6670,
      roughness: 0.14,
      metalness: 0.25,
    }),
  );
  waterSurface.rotation.x = -Math.PI / 2;
  waterSurface.position.set(-6.4, 0.73, 26.8);
  fenceGroup.add(waterSurface);

  group.add(fenceGroup);
}

export function createFarmEnvironment(
  materials: FarmMaterialLibrary,
  grassCount: number,
): FarmEnvironmentHandles {
  const group = new THREE.Group();
  const localGeos: THREE.BufferGeometry[] = [];

  // 1. Continuous undulating Indian farmland ground (160m x 160m)
  const terrainGeo = new THREE.PlaneGeometry(170, 170, 64, 64);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    posAttr.setY(i, groundHeightAt(x, z));
  }
  terrainGeo.computeVertexNormals();
  localGeos.push(terrainGeo);

  const terrainMesh = new THREE.Mesh(terrainGeo, materials.ground);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Central earthen footpath winding from outside the gate through all scenes (y = 0.025)
  const pathGeo = new THREE.PlaneGeometry(4.2, 90, 8, 48);
  pathGeo.rotateX(-Math.PI / 2);
  const pathPos = pathGeo.attributes.position;
  for (let i = 0; i < pathPos.count; i++) {
    const z = pathPos.getZ(i);
    // Gentle organic S-curve along farm path
    const curveOffset = Math.sin((z + 10) * 0.07) * 0.95;
    pathPos.setX(i, pathPos.getX(i) + curveOffset);
  }
  pathGeo.computeVertexNormals();
  localGeos.push(pathGeo);

  const pathMesh = new THREE.Mesh(pathGeo, materials.earthPath);
  pathMesh.position.set(0, 0.024, -4.5);
  pathMesh.receiveShadow = true;
  group.add(pathMesh);

  // Cobblestone threshold apron at the wooden farm gate
  const apronGeo = new THREE.PlaneGeometry(6.8, 5.2);
  apronGeo.rotateX(-Math.PI / 2);
  localGeos.push(apronGeo);
  const apronMesh = new THREE.Mesh(apronGeo, materials.cobblestone);
  apronMesh.position.set(0, 0.036, 24.0);
  apronMesh.receiveShadow = true;
  group.add(apronMesh);

  // 3. Traditional Indian Farmhouse on the left beyond the gate
  const farmhouse = buildIndianFarmhouse(materials);
  farmhouse.position.set(-12.2, 0, 12.2);
  farmhouse.rotation.y = 0.42;
  group.add(farmhouse);

  // 4. Open-Air Gaushala Cattle Shed on the right (houses Scene 3 milking bay too)
  const shed = buildCattleShed(materials);
  shed.position.set(9.6, 0, 1.8);
  shed.rotation.y = -0.06;
  group.add(shed);

  // 5. Instanced Neem & Banyan trees + Instanced grass tufts + Fences
  localGeos.push(...buildInstancedTrees(group, materials));
  localGeos.push(buildInstancedGrass(group, materials, grassCount));
  buildPastureFences(group, materials);

  // 6. Night sky stars (revealed during Scene 4 overnight curd setting)
  const starCount = 320;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = ((i * 137.5) % 360) * (Math.PI / 180);
    const phi = Math.acos(0.2 + ((i * 37) % 100) * 0.0075);
    const radius = 85;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi) + 8;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 10;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  localGeos.push(starGeo);

  const starMaterial = new THREE.PointsMaterial({
    color: 0xfff6dc,
    size: 0.45,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  materials.materials.push(starMaterial);

  const starField = new THREE.Points(starGeo, starMaterial);
  group.add(starField);

  return {
    group,
    starField,
    starMaterial,
    dispose: () => {
      localGeos.forEach((g) => g.dispose());
    },
  };
}
