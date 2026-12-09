import * as THREE from 'three';
import { BovineRig } from '../animations/characterAnimation';
import { createContactShadow } from './FarmEnvironment';
import { FarmMaterialLibrary } from './materials';

/**
 * Builds a realistic Indian Murrah Buffalo (11+ composite parts):
 * - Heavy deep-barrel jet-black glossy coat
 * - Broad strong shoulders and level back
 * - Iconic tightly curled backward-spiraling Murrah horns (TubeGeometry)
 * - Broad flat muzzle, alert horizontal ears, sturdy legs, swishing tail
 */
export function buildMurrahBuffalo(
  materials: FarmMaterialLibrary,
  options: {
    position: [number, number, number];
    rotationY: number;
    scale?: number;
    behavior: BovineRig['behavior'];
    phaseOffset: number;
    walkRadius?: number;
  },
): BovineRig {
  const root = new THREE.Group();
  const s = options.scale ?? 1.08;
  root.position.set(options.position[0], options.position[1], options.position[2]);
  root.rotation.y = options.rotationY;
  root.scale.setScalar(s);

  const coatMat = materials.buffaloCoat;

  // Ground contact shadow
  root.add(createContactShadow(materials, 1.05, 1.42));

  // Heavy deep-barrel buffalo torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.49, 1.02, 8, 16), coatMat);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(1.06, 1.0, 1.05);
  torso.position.set(0, 1.14, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  root.add(torso);

  // Broad muscular chest & neck
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 12), coatMat);
  chest.position.set(0, 1.16, 0.5);
  chest.castShadow = true;
  root.add(chest);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.48, 12), coatMat);
  neck.position.set(0, 1.22, 0.78);
  neck.rotation.x = 0.82;
  neck.castShadow = true;
  root.add(neck);

  // Articulated Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.32, 0.96);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.36), coatMat);
  skull.position.set(0, 0.02, 0.14);
  skull.castShadow = true;
  headGroup.add(skull);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.32, 12), coatMat);
  muzzle.rotation.x = Math.PI / 2 + 0.2;
  muzzle.position.set(0, -0.06, 0.36);
  headGroup.add(muzzle);

  // Horizontal alert ears
  const earGeo = new THREE.CapsuleGeometry(0.036, 0.14, 4, 8);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, coatMat);
    ear.position.set(side * 0.24, 0.02, 0.08);
    ear.rotation.z = side * 1.15;
    headGroup.add(ear);
  }

  // Signature tightly curled Murrah spiral horns
  for (const side of [-1, 1]) {
    const spiralCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.15, 0.14, 0.08),
      new THREE.Vector3(side * 0.34, 0.13, -0.06),
      new THREE.Vector3(side * 0.38, 0.26, -0.18),
      new THREE.Vector3(side * 0.24, 0.34, -0.14),
      new THREE.Vector3(side * 0.2, 0.26, -0.04),
    ]);
    const hornGeo = new THREE.TubeGeometry(spiralCurve, 18, 0.038, 8, false);
    const horn = new THREE.Mesh(hornGeo, materials.hornMaterial);
    headGroup.add(horn);
  }

  root.add(headGroup);

  // 4 Sturdy Legs
  const legs: THREE.Object3D[] = [];
  const legOffsets: Array<[number, number]> = [
    [-0.26, 0.52],
    [0.26, 0.52],
    [-0.26, -0.54],
    [0.26, -0.54],
  ];

  const legUpperGeo = new THREE.CylinderGeometry(0.11, 0.085, 0.52, 8);
  const legLowerGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.44, 8);
  const hoofGeo = new THREE.CylinderGeometry(0.068, 0.078, 0.09, 8);

  for (const [lx, lz] of legOffsets) {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.96, lz);

    const upper = new THREE.Mesh(legUpperGeo, coatMat);
    upper.position.y = -0.24;
    upper.castShadow = true;
    legPivot.add(upper);

    const lower = new THREE.Mesh(legLowerGeo, coatMat);
    lower.position.y = -0.68;
    lower.castShadow = true;
    legPivot.add(lower);

    const hoof = new THREE.Mesh(hoofGeo, materials.hoofMaterial);
    hoof.position.y = -0.92;
    legPivot.add(hoof);

    root.add(legPivot);
    legs.push(legPivot);
  }

  // Tail
  const tailGroup = new THREE.Group();
  tailGroup.position.set(0, 1.2, -0.88);
  const tailCord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, 0.72, 6), coatMat);
  tailCord.position.set(0, -0.35, -0.04);
  tailCord.rotation.x = 0.12;
  tailGroup.add(tailCord);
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

export function createMurrahHerd(materials: FarmMaterialLibrary): {
  group: THREE.Group;
  rigs: BovineRig[];
} {
  const group = new THREE.Group();
  const rigs: BovineRig[] = [
    buildMurrahBuffalo(materials, {
      position: [5.6, 0, 14.2],
      rotationY: -0.75,
      scale: 1.06,
      behavior: 'grazing',
      phaseOffset: 0.9,
    }),
    buildMurrahBuffalo(materials, {
      position: [8.2, 0, 11.4],
      rotationY: -1.35,
      scale: 1.1,
      behavior: 'idle',
      phaseOffset: 2.6,
    }),
    buildMurrahBuffalo(materials, {
      position: [5.8, 0, 9.8],
      rotationY: -0.45,
      scale: 1.02,
      behavior: 'grazing',
      phaseOffset: 4.1,
    }),
  ];

  for (const rig of rigs) {
    group.add(rig.root);
  }

  return { group, rigs };
}
