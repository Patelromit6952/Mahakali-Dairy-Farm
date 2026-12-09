import * as THREE from 'three';
import { FarmerRig } from '../animations/characterAnimation';
import { createContactShadow } from './FarmEnvironment';
import { FarmMaterialLibrary } from './materials';

export interface FarmerOptions {
  position: [number, number, number];
  rotationY: number;
  posture: 'standing' | 'seated';
  role: FarmerRig['role'];
}

/**
 * Builds a traditional Indian dairy farmer (10+ composite parts):
 * - White cotton kurta & draped dhoti
 * - Traditional folded saffron-orange Saurashtra pagdi (turban)
 * - Articulated torso, head, and left/right arms for tending, milking, churning, and ghee making
 */
export function buildIndianFarmer(
  materials: FarmMaterialLibrary,
  options: FarmerOptions,
): FarmerRig {
  const root = new THREE.Group();
  root.position.set(options.position[0], options.position[1], options.position[2]);
  root.rotation.y = options.rotationY;

  root.add(createContactShadow(materials, 0.45, 0.45));

  const seatedOffset = options.posture === 'seated' ? -0.44 : 0;

  // Lower body: draped white cotton dhoti
  if (options.posture === 'standing') {
    const dhoti = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.84, 12),
      materials.cottonWhite,
    );
    dhoti.position.y = 0.48;
    dhoti.castShadow = true;
    root.add(dhoti);

    for (const sx of [-0.09, 0.09]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.2), materials.darkWood);
      foot.position.set(sx, 0.03, 0.05);
      root.add(foot);
    }
  } else {
    // Seated cross-legged / crouching posture on wooden peedha stool
    const hipBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.34, 12),
      materials.cottonWhite,
    );
    hipBase.position.set(0, 0.46, -0.02);
    hipBase.castShadow = true;
    root.add(hipBase);

    for (const sx of [-0.14, 0.14]) {
      const thigh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.075, 0.28, 5, 8),
        materials.cottonWhite,
      );
      thigh.rotation.x = Math.PI / 2 - 0.15;
      thigh.position.set(sx, 0.38, 0.2);
      root.add(thigh);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.34, 8), materials.farmerSkin);
      shin.position.set(sx, 0.19, 0.34);
      root.add(shin);
    }
  }

  // Torso pivot (for gentle leaning/breathing animation)
  const torso = new THREE.Group();
  torso.position.set(0, 0.92 + seatedOffset, 0);

  const kurta = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.22, 0.62, 12),
    materials.cottonWhite,
  );
  kurta.position.y = 0.3;
  kurta.castShadow = true;
  torso.add(kurta);

  // Subtle folded saffron shoulder shawl (khes / gamcha)
  const shawl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.56, 0.34), materials.saffronFabric);
  shawl.position.set(-0.15, 0.34, 0.01);
  shawl.rotation.z = 0.08;
  torso.add(shawl);

  // Head + traditional folded saffron turban (Pagdi)
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.02);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 8), materials.farmerSkin);
  neck.position.y = -0.04;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 12), materials.farmerSkin);
  cranium.position.y = 0.08;
  cranium.castShadow = true;
  head.add(cranium);

  // Classic Indian moustache detail
  const moustache = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.03), materials.hoofMaterial);
  moustache.position.set(0, 0.035, 0.115);
  head.add(moustache);

  // Layered folded saffron turban (Pagdi)
  const turbanBase = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.052, 8, 16), materials.saffronFabric);
  turbanBase.rotation.x = Math.PI / 2 - 0.15;
  turbanBase.position.set(0, 0.16, -0.01);
  turbanBase.castShadow = true;
  head.add(turbanBase);

  const turbanCrown = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), materials.saffronFabric);
  turbanCrown.scale.set(1.08, 0.72, 1.12);
  turbanCrown.position.set(0, 0.21, -0.015);
  head.add(turbanCrown);

  torso.add(head);

  // Articulated Left & Right Arms (pivoted at shoulders)
  const buildArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.24, 0.54, 0.02);

    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.054, 0.34, 8),
      materials.cottonWhite,
    );
    sleeve.position.y = -0.16;
    sleeve.castShadow = true;
    armPivot.add(sleeve);

    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.046, 0.038, 0.28, 8),
      materials.farmerSkin,
    );
    forearm.position.set(0, -0.4, 0.07);
    forearm.rotation.x = -0.45;
    armPivot.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), materials.farmerSkin);
    hand.position.set(0, -0.52, 0.16);
    armPivot.add(hand);

    return armPivot;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  torso.add(leftArm, rightArm);

  root.add(torso);

  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    role: options.role,
  };
}
