import * as THREE from 'three';
import { GateHandles } from '../animations/gateAnimation';
import { FarmMaterialLibrary } from './materials';

export interface FarmGateAssembly {
  group: THREE.Group;
  handles: GateHandles;
  lanternLights: THREE.PointLight[];
}

/**
 * Builds a realistic carved Indian teakwood double-leaf dairy farm gate
 * framed by carved sandstone pillars with kalash finials, hanging brass lanterns,
 * marigold toran garland, and Devanagari + English farm signboard.
 */
export function createFarmGate(materials: FarmMaterialLibrary): FarmGateAssembly {
  const group = new THREE.Group();
  group.position.set(0, 0, 24.0);

  const lanternLights: THREE.PointLight[] = [];

  // 1. Twin carved sandstone entrance pillars with stepped bases & lotus kalash finials
  for (const side of [-1, 1]) {
    const px = side * 3.1;
    const pillar = new THREE.Group();
    pillar.position.set(px, 0, 0);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 1.18), materials.sandstone);
    base.position.y = 0.26;
    base.castShadow = true;
    base.receiveShadow = true;
    pillar.add(base);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.92, 3.1, 0.92), materials.sandstone);
    shaft.position.y = 2.05;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    pillar.add(shaft);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 1.16), materials.sandstone);
    cornice.position.y = 3.72;
    cornice.castShadow = true;
    pillar.add(cornice);

    // Traditional kalash finial via LatheGeometry
    const finialPts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.28, 0.05),
      new THREE.Vector2(0.16, 0.18),
      new THREE.Vector2(0.24, 0.36),
      new THREE.Vector2(0.12, 0.56),
      new THREE.Vector2(0.02, 0.72),
    ];
    const finial = new THREE.Mesh(new THREE.LatheGeometry(finialPts, 16), materials.sandstone);
    finial.position.y = 3.84;
    finial.castShadow = true;
    pillar.add(finial);

    // Hanging antique brass lantern mounted on inner front face
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.42), materials.wroughtIron);
    bracket.position.set(-side * 0.2, 2.72, 0.56);
    pillar.add(bracket);

    const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.34, 6), materials.brass);
    lanternBody.position.set(-side * 0.2, 2.48, 0.72);
    pillar.add(lanternBody);

    const lanternGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 10),
      materials.emberGlow,
    );
    lanternGlow.position.set(-side * 0.2, 2.48, 0.72);
    pillar.add(lanternGlow);

    // Side wrought-iron decorative panel wing connecting to fence
    const wingWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 0.42), materials.sandstone);
    wingWall.position.set(side * 1.55, 0.425, 0);
    wingWall.castShadow = true;
    pillar.add(wingWall);

    for (let bar = 0; bar < 5; bar++) {
      const ironBar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.55, 6), materials.wroughtIron);
      ironBar.position.set(side * (0.85 + bar * 0.35), 1.62, 0);
      pillar.add(ironBar);
    }
    const wingTopBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.06, 0.06), materials.wroughtIron);
    wingTopBar.position.set(side * 1.55, 2.4, 0);
    pillar.add(wingTopBar);

    group.add(pillar);
  }

  // 2. Tall carved teakwood archway frame rising from behind pillars
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.7, 0.28), materials.teakWood);
    post.position.set(side * 2.55, 2.35, -0.1);
    post.castShadow = true;
    group.add(post);
  }

  // Overhead carved teak lintel beam with extended finials
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.32, 0.34), materials.teakWood);
  lintel.position.set(0, 4.62, -0.1);
  lintel.castShadow = true;
  group.add(lintel);

  for (const side of [-1, 1]) {
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), materials.darkWood);
    knob.position.set(side * 3.35, 4.62, -0.1);
    group.add(knob);
  }

  // Overhead wooden signboard suspended cleanly under lintel
  const signboard = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.92, 0.1), materials.signboard);
  signboard.position.set(0, 3.92, -0.05);
  signboard.castShadow = true;
  group.add(signboard);

  // Festive Indian marigold flower toran draped in a gentle catenary under the signboard
  const marigoldGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const toranCount = 19;
  for (let i = 0; i < toranCount; i++) {
    const t = i / (toranCount - 1);
    const x = THREE.MathUtils.lerp(-2.3, 2.3, t);
    const sag = Math.sin(t * Math.PI) * 0.36;
    const mat = i % 3 === 0 ? materials.marigoldGold : materials.marigoldOrange;
    const bloom = new THREE.Mesh(marigoldGeo, mat);
    bloom.position.set(x, 3.42 - sag, 0.04);
    group.add(bloom);
  }

  // 3. Articulated double teakwood gate leaves (pivoted cleanly at outer jambs)
  const buildGateLeaf = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 2.38, 0, -0.1);

    const leafW = 2.32;
    const leaf = new THREE.Group();
    // Shift mesh geometry inward from pivot
    const dir = -side;

    // Bottom carved solid wooden panel
    const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW, 1.15, 0.1), materials.teakWood);
    lowerPanel.position.set(dir * (leafW / 2), 0.72, 0);
    lowerPanel.castShadow = true;
    lowerPanel.receiveShadow = true;
    leaf.add(lowerPanel);

    // Inset recessed dark wood trim molding
    const molding = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.32, 0.72, 0.13), materials.darkWood);
    molding.position.set(dir * (leafW / 2), 0.72, 0);
    leaf.add(molding);

    // Middle & top cross rails
    const midRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.14, 0.12), materials.darkWood);
    midRail.position.set(dir * (leafW / 2), 1.32, 0);
    leaf.add(midRail);

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.14, 0.12), materials.darkWood);
    topRail.position.set(dir * (leafW / 2), 2.32, 0);
    leaf.add(topRail);

    // Vertical outer & inner stiles
    const outerStile = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 0.13), materials.darkWood);
    outerStile.position.set(dir * 0.08, 1.24, 0);
    leaf.add(outerStile);

    const innerStile = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.52, 0.13), materials.darkWood);
    innerStile.position.set(dir * (leafW - 0.08), 1.32, 0);
    leaf.add(innerStile);

    // Turned vertical wooden spindles in upper half
    const spindleGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.96, 8);
    for (let s = 0; s < 7; s++) {
      const sx = dir * (0.32 + s * 0.28);
      const spindle = new THREE.Mesh(spindleGeo, materials.teakWood);
      spindle.position.set(sx, 1.82, 0);
      spindle.castShadow = true;
      leaf.add(spindle);
    }

    // Brass decorative studs along middle rail
    const studGeo = new THREE.SphereGeometry(0.032, 8, 8);
    for (let b = 0; b < 5; b++) {
      const stud = new THREE.Mesh(studGeo, materials.brass);
      stud.position.set(dir * (0.4 + b * 0.38), 1.32, 0.07);
      leaf.add(stud);
    }

    pivot.add(leaf);
    return pivot;
  };

  const leftLeafPivot = buildGateLeaf(-1);
  const rightLeafPivot = buildGateLeaf(1);

  // Brass latch bar on left leaf
  const latchBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.05), materials.brass);
  latchBar.position.set(2.22, 1.32, 0.09);
  leftLeafPivot.add(latchBar);

  group.add(leftLeafPivot, rightLeafPivot);

  return {
    group,
    handles: {
      leftLeafPivot,
      rightLeafPivot,
      latchBar,
    },
    lanternLights,
  };
}
