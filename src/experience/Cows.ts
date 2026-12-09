import * as THREE from 'three';
import { BovineRig } from '../animations/characterAnimation';
import { createContactShadow } from './FarmEnvironment';
import { FarmMaterialLibrary } from './materials';

/**
 * Builds an anatomically distinct Indian Gir Cow (12+ composite parts):
 * - Barrel torso + pronounced rounded Gir shoulder hump (Surya Ketu Nadi)
 * - Hanging pleated neck dewlap
 * - Domed convex forehead + long pendulous leaf-like drooping ears
 * - Sweeping curved lyre horns (TubeGeometry)
 * - 4 articulated legs with hooves + udder + swishing tufted tail + contact shadow
 */
export function buildGirCow(
  materials: FarmMaterialLibrary,
  options: {
    position: [number, number, number];
    rotationY: number;
    scale?: number;
    speckled?: boolean;
    behavior: BovineRig['behavior'];
    phaseOffset: number;
    walkRadius?: number;
  },
): BovineRig {
  const root = new THREE.Group();
  const s = options.scale ?? 1.0;
  root.position.set(options.position[0], options.position[1], options.position[2]);
  root.rotation.y = options.rotationY;
  root.scale.setScalar(s);

  const coatMat = options.speckled ? materials.girCoatSpeckled : materials.girCoatRed;

  // Ground contact shadow
  root.add(createContactShadow(materials, 0.95, 1.35));

  // Primary barrel torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.96, 8, 16), coatMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 1.15, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Distinctive Gir cow shoulder hump
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), coatMat);
  hump.scale.set(0.76, 1.08, 1.12);
  hump.position.set(0, 1.56, 0.34);
  hump.castShadow = true;
  root.add(hump);

  // Neck & hanging pleated dewlap
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.56, 12), coatMat);
  neck.position.set(0, 1.28, 0.68);
  neck.rotation.x = 0.62;
  neck.castShadow = true;
  root.add(neck);

  const dewlap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.48), coatMat);
  dewlap.position.set(0, 0.98, 0.64);
  dewlap.rotation.x = 0.38;
  root.add(dewlap);

  // Articulated Head Group (pivots at poll/neck joint)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.42, 0.88);

  // Domed convex Gir forehead
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), coatMat);
  skull.scale.set(0.88, 1.08, 1.15);
  skull.position.set(0, 0.04, 0.14);
  skull.castShadow = true;
  headGroup.add(skull);

  // Elongated muzzle
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.32, 12), coatMat);
  muzzle.rotation.x = Math.PI / 2 + 0.25;
  muzzle.position.set(0, -0.07, 0.34);
  headGroup.add(muzzle);

  const nosePad = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), materials.hoofMaterial);
  nosePad.scale.set(1.05, 0.72, 0.65);
  nosePad.position.set(0, -0.11, 0.49);
  headGroup.add(nosePad);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.028, 8, 8);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(eyeGeo, materials.hoofMaterial);
    eye.position.set(side * 0.15, 0.05, 0.24);
    headGroup.add(eye);
  }

  // Signature Gir pendulous long drooping ears
  const earGeo = new THREE.CapsuleGeometry(0.042, 0.24, 5, 8);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, coatMat);
    ear.position.set(side * 0.22, -0.09, 0.08);
    ear.rotation.z = side * 0.28;
    ear.rotation.x = 0.12;
    headGroup.add(ear);
  }

  // Curved backward-sweeping Gir lyre horns via TubeGeometry
  for (const side of [-1, 1]) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.11, 0.16, 0.06),
      new THREE.Vector3(side * 0.26, 0.19, -0.06),
      new THREE.Vector3(side * 0.29, 0.34, -0.02),
      new THREE.Vector3(side * 0.22, 0.46, 0.06),
    ]);
    const hornGeo = new THREE.TubeGeometry(hornCurve, 14, 0.03, 7, false);
    const horn = new THREE.Mesh(hornGeo, materials.hornMaterial);
    headGroup.add(horn);
  }

  // Decorative sacred saffron/gold neck bell collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 6, 16), materials.marigoldOrange);
  collar.position.set(0, -0.1, -0.16);
  collar.rotation.x = 0.6;
  headGroup.add(collar);

  const bell = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 8), materials.brass);
  bell.position.set(0, -0.34, -0.08);
  headGroup.add(bell);

  root.add(headGroup);

  // Udder (visible underside near rear legs)
  const udder = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), materials.curdThick);
  udder.scale.set(1.0, 0.78, 1.12);
  udder.position.set(0, 0.78, -0.34);
  root.add(udder);

  // 4 Articulated Legs with hooves (pivoted at hip/shoulder)
  const legs: THREE.Object3D[] = [];
  const legOffsets: Array<[number, number]> = [
    [-0.22, 0.48], // front left
    [0.22, 0.48], // front right
    [-0.22, -0.52], // back left
    [0.22, -0.52], // back right
  ];

  const upperLegGeo = new THREE.CylinderGeometry(0.085, 0.065, 0.56, 8);
  const lowerLegGeo = new THREE.CylinderGeometry(0.058, 0.048, 0.46, 8);
  const hoofGeo = new THREE.CylinderGeometry(0.052, 0.062, 0.09, 8);

  for (const [lx, lz] of legOffsets) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.98, lz);

    const upper = new THREE.Mesh(upperLegGeo, coatMat);
    upper.position.y = -0.26;
    upper.castShadow = true;
    legPivot.add(upper);

    const lower = new THREE.Mesh(lowerLegGeo, coatMat);
    lower.position.y = -0.71;
    lower.castShadow = true;
    legPivot.add(lower);

    const hoof = new THREE.Mesh(hoofGeo, materials.hoofMaterial);
    hoof.position.y = -0.94;
    legPivot.add(hoof);

    root.add(legPivot);
    legs.push(legPivot);
  }

  // Swishing tail with dark switch tuft
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 1.24, -0.82);

  const tailCord = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.74, 6), coatMat);
  tailCord.position.set(0, -0.36, -0.05);
  tailCord.rotation.x = 0.14;
  tailGroup.add(tailCord);

  const tailTuft = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 7), materials.hoofMaterial);
  tailTuft.rotation.x = Math.PI;
  tailTuft.position.set(0, -0.74, -0.1);
  tailGroup.add(tailTuft);

  root.add(tailGroup);

  return {
    root,
    headGroup,
    tailGroup,
    legs,
    basePosition: new THREE.Vector3(options.position[0], options.position[1], options.position[2]),
    baseRotationY: options.rotationY,
    behavior: options.behavior,
    phaseOffset: options.phaseOffset,
    walkRadius: options.walkRadius,
  };
}

export function createGirHerd(materials: FarmMaterialLibrary): {
  group: THREE.Group;
  rigs: BovineRig[];
} {
  const group = new THREE.Group();
  const rigs: BovineRig[] = [
    // Pasture grazing & walking Gir cows revealed in Scene 2
    buildGirCow(materials, {
      position: [-4.6, 0, 14.5],
      rotationY: 0.95,
      scale: 1.04,
      speckled: true,
      behavior: 'grazing',
      phaseOffset: 0.4,
    }),
    buildGirCow(materials, {
      position: [-2.8, 0, 8.8],
      rotationY: 0.4,
      scale: 0.98,
      speckled: false,
      behavior: 'walking',
      phaseOffset: 2.1,
      walkRadius: 1.8,
    }),
    buildGirCow(materials, {
      position: [-7.2, 0, 6.2],
      rotationY: 1.4,
      scale: 1.06,
      speckled: true,
      behavior: 'grazing',
      phaseOffset: 3.7,
    }),
    buildGirCow(materials, {
      position: [2.8, 0, 10.6],
      rotationY: -0.9,
      scale: 1.0,
      speckled: false,
      behavior: 'idle',
      phaseOffset: 1.3,
    }),
  ];

  for (const rig of rigs) {
    group.add(rig.root);
  }

  return { group, rigs };
}
