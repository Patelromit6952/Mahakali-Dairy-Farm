import * as THREE from 'three';
import { AtmosphereState } from '../animations/masterTimeline';
import { FarmerRig } from '../animations/characterAnimation';
import { buildIndianFarmer } from './Farmer';
import { FarmMaterialLibrary } from './materials';

export interface ButterSceneHandles {
  group: THREE.Group;
  farmerRig: FarmerRig;
  update: (elapsed: number, atmosphere: AtmosphereState) => void;
}

/**
 * Scene 5: Traditional Wooden Bilona Churning (Curd to Butter) at x=5.4, z=-21.0.
 * - Large decorated terracotta matka braced against a carved teak pillar
 * - Wooden Bilona (Madhani) hand-churner with ribbed star-shaped paddle spinning bi-directionally
 * - Braided cotton rope pulled alternately by farmer
 * - Swirling buttermilk surface with fresh velvety ivory makkhan (butter) mounds separating
 * - Freshly scooped butter bowl beside the matka
 */
export function createButterScene(materials: FarmMaterialLibrary): ButterSceneHandles {
  const group = new THREE.Group();
  group.position.set(5.4, 0, -21.0);

  // Sunlit stone courtyard plinth
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.35, 0.16, 28), materials.sandstone);
  floor.position.y = 0.08;
  floor.receiveShadow = true;
  group.add(floor);

  // Carved wooden churning post (khunta) bracing the matka & Bilona shaft
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.35, 10), materials.darkWood);
  post.position.set(0.42, 1.32, -0.58);
  post.castShadow = true;
  group.add(post);

  // Wooden crossbar bracket holding Bilona shaft vertical
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.72), materials.teakWood);
  bracket.position.set(0.22, 1.62, -0.32);
  bracket.rotation.y = 0.58;
  group.add(bracket);

  // Large decorated terracotta Bilona matka (churning earthen pot)
  const matkaPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.28, 0.03),
    new THREE.Vector2(0.56, 0.34),
    new THREE.Vector2(0.52, 0.66),
    new THREE.Vector2(0.36, 0.84),
    new THREE.Vector2(0.41, 0.91),
    new THREE.Vector2(0.34, 0.91),
    new THREE.Vector2(0.44, 0.64),
    new THREE.Vector2(0.26, 0.06),
  ];
  const matka = new THREE.Mesh(new THREE.LatheGeometry(matkaPts, 30), materials.terracottaDecorated);
  matka.position.set(0, 0.16, 0);
  matka.castShadow = true;
  matka.receiveShadow = true;
  group.add(matka);

  // Creamy buttermilk swirl surface inside matka
  const swirlGroup = new THREE.Group();
  swirlGroup.position.set(0, 0.93, 0);

  const chaasSurface = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24), materials.milkLiquid);
  chaasSurface.rotation.x = -Math.PI / 2;
  swirlGroup.add(chaasSurface);

  // Buoyant fresh ivory makkhan (butter) mounds separating & floating as churning progresses
  const butterClusters: THREE.Mesh[] = [];
  const butterGeo = new THREE.DodecahedronGeometry(0.065, 1);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const radius = 0.1 + (i % 3) * 0.075;
    const lump = new THREE.Mesh(butterGeo, materials.butterMakkhan);
    lump.position.set(Math.cos(angle) * radius, 0.018, Math.sin(angle) * radius);
    lump.scale.set(1.2, 0.65, 1.0);
    swirlGroup.add(lump);
    butterClusters.push(lump);
  }
  group.add(swirlGroup);

  // Authentic wooden Bilona (Madhani) vertical churner shaft + ribbed star paddle
  const bilonaGroup = new THREE.Group();
  bilonaGroup.position.set(0, 0.65, 0);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.55, 12), materials.teakWood);
  shaft.position.y = 0.66;
  shaft.castShadow = true;
  bilonaGroup.add(shaft);

  // Turned decorative wood finial on top of Bilona
  const topKnob = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), materials.darkWood);
  topKnob.position.y = 1.46;
  bilonaGroup.add(topKnob);

  // Ribbed star-shaped wooden churning blades (partially visible at milk level)
  for (let b = 0; b < 6; b++) {
    const angle = (b / 6) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.032), materials.teakWood);
    blade.position.y = 0.22;
    blade.rotation.y = angle;
    bilonaGroup.add(blade);
  }

  // Wrapped cotton rope coil around Bilona shaft
  for (let r = 0; r < 4; r++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 6, 14), materials.hayMaterial);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.64 + r * 0.025;
    bilonaGroup.add(coil);
  }
  group.add(bilonaGroup);

  // Left & right pulling rope segments connecting Bilona shaft to farmer's hands
  const ropeGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.92, 6);
  ropeGeo.rotateX(Math.PI / 2);
  const leftRope = new THREE.Mesh(ropeGeo, materials.hayMaterial);
  leftRope.position.set(-0.18, 1.32, 0.44);
  leftRope.rotation.y = -0.34;
  group.add(leftRope);

  const rightRope = new THREE.Mesh(ropeGeo, materials.hayMaterial);
  rightRope.position.set(0.18, 1.32, 0.44);
  rightRope.rotation.y = 0.34;
  group.add(rightRope);

  // Farmer standing/leaning at Bilona pulling the ropes alternately
  const farmerRig = buildIndianFarmer(materials, {
    position: [-0.08, 0.16, 1.05],
    rotationY: Math.PI,
    posture: 'standing',
    role: 'churner',
  });
  group.add(farmerRig.root);

  // Gleaming brass collection bowl brimming with fresh white hand-churned butter (Makkhan)
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(-0.88, 0.16, 0.22);

  const bowlPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.18, 0.02),
    new THREE.Vector2(0.29, 0.16),
    new THREE.Vector2(0.31, 0.22),
    new THREE.Vector2(0.27, 0.22),
    new THREE.Vector2(0.16, 0.04),
  ];
  const brassBowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 24), materials.brass);
  brassBowl.castShadow = true;
  bowlGroup.add(brassBowl);

  // Mound of fresh velvety butter inside brass bowl
  const mainButterMound = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), materials.butterMakkhan);
  mainButterMound.scale.set(1.08, 0.72, 1.08);
  mainButterMound.position.y = 0.21;
  mainButterMound.castShadow = true;
  bowlGroup.add(mainButterMound);

  const topButterScoop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), materials.butterMakkhan);
  topButterScoop.position.set(0.04, 0.33, -0.02);
  bowlGroup.add(topButterScoop);

  group.add(bowlGroup);

  return {
    group,
    farmerRig,
    update: (elapsed: number, atmosphere: AtmosphereState) => {
      // Authentic bi-directional Bilona rotation synced with alternating rope pull
      const pull = Math.sin(elapsed * 3.4);
      bilonaGroup.rotation.y = pull * Math.PI * 1.45;
      swirlGroup.rotation.y = pull * 0.45 + elapsed * 0.35;

      // Rope tension moves forward/backward with alternating pulls
      leftRope.position.z = 0.44 + pull * 0.1;
      rightRope.position.z = 0.44 - pull * 0.1;

      // Fresh butter lumps surface & grow fuller as butterSeparation progresses
      const sep = 0.45 + atmosphere.butterSeparation * 0.65;
      for (let i = 0; i < butterClusters.length; i++) {
        const lump = butterClusters[i];
        const bob = Math.sin(elapsed * 3.0 + i) * 0.008;
        lump.position.y = 0.015 + bob;
        lump.scale.set(1.15 * sep, 0.62 * sep, 0.98 * sep);
      }

      const bowlScale = 0.7 + atmosphere.butterSeparation * 0.38;
      mainButterMound.scale.set(1.08 * bowlScale, 0.72 * bowlScale, 1.08 * bowlScale);
      topButterScoop.scale.setScalar(bowlScale);
    },
  };
}
