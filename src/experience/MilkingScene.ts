import * as THREE from 'three';
import { BovineRig, FarmerRig } from '../animations/characterAnimation';
import { buildGirCow } from './Cows';
import { buildIndianFarmer } from './Farmer';
import { FarmMaterialLibrary } from './materials';

export interface MilkingSceneHandles {
  group: THREE.Group;
  cowRig: BovineRig;
  farmerRig: FarmerRig;
  update: (elapsed: number) => void;
}

/**
 * Scene 3: Dawn Cow Milking under the open-air Gaushala shed (around x=7.6, z=1.4).
 * Includes calm Gir cow, seated farmer on wooden peedha stool, gleaming stainless-steel
 * balti container, animated milk streams, milk surface ripple, and brushed steel barni cans.
 */
export function createMilkingScene(materials: FarmMaterialLibrary): MilkingSceneHandles {
  const group = new THREE.Group();
  group.position.set(7.6, 0.16, 1.4);

  // Calm Gir cow standing parallel to shed aisle
  const cowRig = buildGirCow(materials, {
    position: [0.65, 0, -0.1],
    rotationY: -0.15,
    scale: 1.02,
    speckled: true,
    behavior: 'milking',
    phaseOffset: 0.7,
  });
  group.add(cowRig.root);

  // Wooden low milking stool (peedha)
  const stool = new THREE.Group();
  stool.position.set(-0.35, 0, -0.35);
  const stoolTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.34), materials.teakWood);
  stoolTop.position.y = 0.28;
  stoolTop.castShadow = true;
  stool.add(stoolTop);
  for (const [lx, lz] of [
    [-0.18, -0.12],
    [0.18, -0.12],
    [-0.18, 0.12],
    [0.18, 0.12],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.28, 6), materials.darkWood);
    leg.position.set(lx, 0.14, lz);
    stool.add(leg);
  }
  group.add(stool);

  // Seated farmer performing rhythmic milking animation
  const farmerRig = buildIndianFarmer(materials, {
    position: [-0.35, 0, -0.35],
    rotationY: Math.PI / 2 - 0.12,
    posture: 'seated',
    role: 'milker',
  });
  group.add(farmerRig.root);

  // Gleaming stainless-steel milking bucket (balti / dolchi) positioned beneath udder
  const bucketGroup = new THREE.Group();
  bucketGroup.position.set(0.32, 0, -0.38);

  const baltiPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.15, 0.01),
    new THREE.Vector2(0.19, 0.34),
    new THREE.Vector2(0.205, 0.37),
    new THREE.Vector2(0.182, 0.37),
    new THREE.Vector2(0.14, 0.04),
  ];
  const baltiMesh = new THREE.Mesh(new THREE.LatheGeometry(baltiPts, 24), materials.polishedSteel);
  baltiMesh.castShadow = true;
  baltiMesh.receiveShadow = true;
  bucketGroup.add(baltiMesh);

  // Arching steel handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.19, 0.34, 0),
    new THREE.Vector3(-0.14, 0.48, -0.14),
    new THREE.Vector3(0.14, 0.48, -0.14),
    new THREE.Vector3(0.19, 0.34, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 16, 0.01, 6, false), materials.polishedSteel);
  bucketGroup.add(handle);

  // Fresh frothy white milk surface inside container
  const milkSurface = new THREE.Mesh(new THREE.CircleGeometry(0.175, 22), materials.milkLiquid);
  milkSurface.rotation.x = -Math.PI / 2;
  milkSurface.position.y = 0.25;
  bucketGroup.add(milkSurface);

  // Subtle concentric foam ring pulsing as milk flows in
  const foamRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 8, 18), materials.milkLiquid);
  foamRing.rotation.x = Math.PI / 2;
  foamRing.position.y = 0.258;
  bucketGroup.add(foamRing);

  // Dual rhythmic streams of fresh white milk flowing from udder into steel vessel
  const streamGeo = new THREE.CylinderGeometry(0.007, 0.01, 0.48, 8);
  const streamA = new THREE.Mesh(streamGeo, materials.milkLiquid);
  streamA.position.set(0.04, 0.49, 0.01);
  streamA.rotation.z = -0.14;
  bucketGroup.add(streamA);

  const streamB = new THREE.Mesh(streamGeo, materials.milkLiquid);
  streamB.position.set(0.08, 0.49, -0.02);
  streamB.rotation.z = -0.18;
  bucketGroup.add(streamB);

  group.add(bucketGroup);

  // Traditional stainless-steel milk collection cans (barni) nearby
  const canPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.2, 0.01),
    new THREE.Vector2(0.21, 0.46),
    new THREE.Vector2(0.14, 0.56),
    new THREE.Vector2(0.14, 0.66),
    new THREE.Vector2(0.16, 0.69),
    new THREE.Vector2(0.01, 0.7),
  ];
  const canGeo = new THREE.LatheGeometry(canPts, 22);
  for (const [cx, cz, s] of [
    [-0.95, 0.55, 1.0],
    [-1.35, 0.22, 0.88],
  ]) {
    const can = new THREE.Mesh(canGeo, materials.polishedSteel);
    can.position.set(cx, 0, cz);
    can.scale.setScalar(s);
    can.castShadow = true;
    group.add(can);
  }

  return {
    group,
    cowRig,
    farmerRig,
    update: (elapsed: number) => {
      const cycle = elapsed * 4.4;
      const pulseA = 0.45 + 0.55 * Math.max(0, Math.sin(cycle));
      const pulseB = 0.45 + 0.55 * Math.max(0, -Math.sin(cycle));
      streamA.scale.set(pulseA, 1, pulseA);
      streamB.scale.set(pulseB, 1, pulseB);

      const ripple = 0.85 + Math.sin(cycle * 2) * 0.25;
      foamRing.scale.set(ripple, ripple, 1);
      milkSurface.position.y = 0.24 + Math.sin(elapsed * 0.6) * 0.015;
    },
  };
}
