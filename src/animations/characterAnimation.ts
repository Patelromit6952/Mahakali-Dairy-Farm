import * as THREE from 'three';

export interface BovineRig {
  root: THREE.Group;
  headGroup: THREE.Group;
  tailGroup: THREE.Group;
  legs: THREE.Object3D[];
  basePosition: THREE.Vector3;
  baseRotationY: number;
  behavior: 'grazing' | 'walking' | 'idle' | 'milking';
  phaseOffset: number;
  walkRadius?: number;
}

export interface FarmerRig {
  root: THREE.Group;
  torso: THREE.Object3D;
  head: THREE.Object3D;
  leftArm: THREE.Object3D;
  rightArm: THREE.Object3D;
  role: 'caretaker' | 'milker' | 'churner' | 'gheeMaker';
}

export function animateBovine(rig: BovineRig, elapsed: number): void {
  const t = elapsed + rig.phaseOffset;

  // Tail gently swishes flies
  rig.tailGroup.rotation.z = Math.sin(t * 2.1) * 0.24;
  rig.tailGroup.rotation.x = 0.12 + Math.sin(t * 1.4) * 0.08;

  if (rig.behavior === 'grazing') {
    // Head dips down to graze grass then rises slowly to chew
    const grazeWave = Math.sin(t * 0.55);
    rig.headGroup.rotation.x = 0.42 + grazeWave * 0.22;
    rig.headGroup.rotation.y = Math.sin(t * 0.85) * 0.18;
    rig.root.position.y = rig.basePosition.y + Math.sin(t * 1.8) * 0.012;
  } else if (rig.behavior === 'walking') {
    const walkSpeed = 0.42;
    const r = rig.walkRadius ?? 1.8;
    const angle = t * walkSpeed * 0.35;
    const x = rig.basePosition.x + Math.cos(angle) * r;
    const z = rig.basePosition.z + Math.sin(angle) * (r * 0.65);
    rig.root.position.set(x, rig.basePosition.y + Math.abs(Math.sin(t * 2.6)) * 0.025, z);
    // Face tangent of elliptical pasture stroll
    const dx = -Math.sin(angle) * r;
    const dz = Math.cos(angle) * (r * 0.65);
    rig.root.rotation.y = Math.atan2(dx, dz);

    // Alternating four-legged gait
    const stride = 0.28;
    if (rig.legs.length >= 4) {
      rig.legs[0].rotation.x = Math.sin(t * 2.6) * stride;
      rig.legs[1].rotation.x = -Math.sin(t * 2.6) * stride;
      rig.legs[2].rotation.x = -Math.sin(t * 2.6) * stride;
      rig.legs[3].rotation.x = Math.sin(t * 2.6) * stride;
    }
    rig.headGroup.rotation.x = 0.06 + Math.sin(t * 2.6) * 0.05;
    rig.headGroup.rotation.y = Math.sin(t * 0.7) * 0.1;
  } else if (rig.behavior === 'milking') {
    // Calm standing cow occasionally chewing cud & turning ear/head gently
    rig.headGroup.rotation.x = 0.08 + Math.sin(t * 1.1) * 0.04;
    rig.headGroup.rotation.y = -0.18 + Math.sin(t * 0.5) * 0.12;
    rig.root.position.y = rig.basePosition.y + Math.sin(t * 1.4) * 0.008;
  } else {
    // Idle calm breathing & gentle head look-around
    rig.headGroup.rotation.x = 0.05 + Math.sin(t * 0.9) * 0.06;
    rig.headGroup.rotation.y = Math.sin(t * 0.45) * 0.25;
    rig.root.position.y = rig.basePosition.y + Math.sin(t * 1.3) * 0.01;
  }
}

export function animateFarmer(rig: FarmerRig, elapsed: number): void {
  if (rig.role === 'caretaker') {
    // Gentle hand patting/tending motion toward the Gir cow
    rig.torso.rotation.x = 0.06 + Math.sin(elapsed * 1.2) * 0.03;
    rig.head.rotation.y = Math.sin(elapsed * 0.6) * 0.16;
    rig.rightArm.rotation.x = -0.58 + Math.sin(elapsed * 2.1) * 0.14;
    rig.rightArm.rotation.z = -0.12 + Math.cos(elapsed * 1.6) * 0.06;
    rig.leftArm.rotation.x = -0.18 + Math.sin(elapsed * 1.1) * 0.06;
  } else if (rig.role === 'milker') {
    // Rhythmic alternating milking arm motion
    const cycle = elapsed * 4.4;
    rig.torso.rotation.x = 0.22 + Math.sin(cycle * 0.5) * 0.025;
    rig.head.rotation.x = 0.18;
    rig.leftArm.rotation.x = -0.82 + Math.sin(cycle) * 0.16;
    rig.rightArm.rotation.x = -0.82 - Math.sin(cycle) * 0.16;
    rig.leftArm.rotation.z = 0.15;
    rig.rightArm.rotation.z = -0.15;
  } else if (rig.role === 'churner') {
    // Alternating rope-pulling motion for traditional wooden Bilona churning
    const pull = Math.sin(elapsed * 3.4);
    rig.torso.rotation.y = pull * 0.1;
    rig.leftArm.rotation.x = -0.78 + pull * 0.32;
    rig.rightArm.rotation.x = -0.78 - pull * 0.32;
    rig.head.rotation.x = 0.15 + Math.abs(pull) * 0.04;
  } else if (rig.role === 'gheeMaker') {
    // Slow stirring & straining motion over the simmering ghee kadhai
    rig.torso.rotation.x = 0.16 + Math.sin(elapsed * 1.3) * 0.03;
    rig.rightArm.rotation.x = -0.75 + Math.sin(elapsed * 1.9) * 0.12;
    rig.rightArm.rotation.z = -0.15 + Math.cos(elapsed * 1.9) * 0.1;
    rig.leftArm.rotation.x = -0.45 + Math.sin(elapsed * 1.0) * 0.05;
  }
}
