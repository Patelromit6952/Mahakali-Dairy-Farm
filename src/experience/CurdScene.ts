import * as THREE from 'three';
import { AtmosphereState } from '../animations/masterTimeline';
import { FarmMaterialLibrary } from './materials';

export interface CurdSceneHandles {
  group: THREE.Group;
  diyaLight: THREE.PointLight;
  update: (elapsed: number, atmosphere: AtmosphereState) => void;
}

/**
 * Scene 4: Milk to Curd Pavilion (around x=-5.5, z=-10.2).
 * - Traditional Indian dairy Rasoi open verandah with whitewashed arches & clay roof
 * - Earthen chulha warming milk in a brass patila with gentle rising steam wisps
 * - Starter culture (jaman) brass spoon dipping gently
 * - Handmade terracotta earthen handi/matka pots setting overnight under warm diya lamp glow
 * - Earthen lid lifts in morning light to reveal thick, creamy white curd (dahi)
 */
export function createCurdScene(materials: FarmMaterialLibrary): CurdSceneHandles {
  const group = new THREE.Group();
  group.position.set(-5.5, 0, -10.2);

  // Raised stone courtyard platform
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.22, 5.4), materials.sandstone);
  deck.position.y = 0.11;
  deck.receiveShadow = true;
  deck.castShadow = true;
  group.add(deck);

  // Rear limewashed plaster wall with arched alcoves
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.0, 0.34), materials.limePlaster);
  backWall.position.set(0, 1.7, -2.35);
  backWall.receiveShadow = true;
  backWall.castShadow = true;
  group.add(backWall);

  // Timber veranda corner columns & sloped terracotta tile overhang
  const postGeo = new THREE.CylinderGeometry(0.1, 0.12, 2.9, 8);
  for (const [px, pz] of [
    [-2.8, 2.2],
    [2.8, 2.2],
    [-2.8, -2.2],
    [2.8, -2.2],
  ]) {
    const post = new THREE.Mesh(postGeo, materials.teakWood);
    post.position.set(px, 1.65, pz);
    post.castShadow = true;
    group.add(post);
  }

  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.18, 6.2), materials.terracottaTile);
  roof.position.set(0, 3.3, 0);
  roof.rotation.x = 0.08;
  roof.castShadow = true;
  group.add(roof);

  // 1. Left Side: Traditional clay chulha warming milk in a brass patila
  const chulhaGroup = new THREE.Group();
  chulhaGroup.position.set(-1.55, 0.22, 0.35);

  const chulhaBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, 0.44, 16, 1, false, 0, Math.PI * 1.65),
    materials.terracottaPot,
  );
  chulhaBase.rotation.y = 0.9;
  chulhaBase.position.y = 0.22;
  chulhaBase.castShadow = true;
  chulhaGroup.add(chulhaBase);

  const embers = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), materials.emberGlow);
  embers.scale.set(1.1, 0.42, 1.1);
  embers.position.y = 0.1;
  chulhaGroup.add(embers);

  // Heavy brass milk patila
  const patilaPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.32, 0.02),
    new THREE.Vector2(0.36, 0.34),
    new THREE.Vector2(0.39, 0.38),
    new THREE.Vector2(0.34, 0.38),
    new THREE.Vector2(0.3, 0.04),
  ];
  const patila = new THREE.Mesh(new THREE.LatheGeometry(patilaPts, 24), materials.brass);
  patila.position.y = 0.42;
  patila.castShadow = true;
  chulhaGroup.add(patila);

  const warmMilk = new THREE.Mesh(new THREE.CircleGeometry(0.33, 22), materials.milkLiquid);
  warmMilk.rotation.x = -Math.PI / 2;
  warmMilk.position.y = 0.75;
  chulhaGroup.add(warmMilk);

  // Subtle rising steam puffs above warm milk
  const steamGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  materials.materials.push(steamMat);
  const steamPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(steamGeo, steamMat);
    puff.position.set(Math.sin(i * 1.7) * 0.14, 0.85 + i * 0.16, Math.cos(i * 1.3) * 0.12);
    chulhaGroup.add(puff);
    steamPuffs.push(puff);
  }

  group.add(chulhaGroup);

  // 2. Center Stage: Carved teakwood table holding hero terracotta earthen curd handi
  const table = new THREE.Group();
  table.position.set(0.15, 0.22, 0.1);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.1, 1.3), materials.teakWood);
  tableTop.position.y = 0.68;
  tableTop.castShadow = true;
  tableTop.receiveShadow = true;
  table.add(tableTop);

  for (const [lx, lz] of [
    [-1.02, -0.5],
    [1.02, -0.5],
    [-1.02, 0.5],
    [1.02, 0.5],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.68, 0.1), materials.darkWood);
    leg.position.set(lx, 0.34, lz);
    leg.castShadow = true;
    table.add(leg);
  }

  // Hero wide-mouth terracotta earthen curd pot (handi)
  const handiPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.24, 0.02),
    new THREE.Vector2(0.42, 0.18),
    new THREE.Vector2(0.39, 0.36),
    new THREE.Vector2(0.35, 0.44),
    new THREE.Vector2(0.39, 0.48),
    new THREE.Vector2(0.33, 0.48),
    new THREE.Vector2(0.36, 0.35),
    new THREE.Vector2(0.22, 0.04),
  ];
  const heroHandi = new THREE.Mesh(new THREE.LatheGeometry(handiPts, 28), materials.terracottaDecorated);
  heroHandi.position.set(0, 0.73, 0.04);
  heroHandi.castShadow = true;
  heroHandi.receiveShadow = true;
  table.add(heroHandi);

  // Creamy thick curd (dahi) resting inside hero terracotta pot
  const curdSurface = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.34, 0.08, 24), materials.curdThick);
  curdSurface.position.set(0, 1.07, 0.04);
  table.add(curdSurface);

  // Subtle raised curd scoop texture mound
  const curdMound = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), materials.curdThick);
  curdMound.scale.set(1.4, 0.32, 1.2);
  curdMound.position.set(0.04, 1.11, 0.05);
  table.add(curdMound);

  // Terracotta earthen lid that rests closed overnight and lifts open in the morning
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 1.22, 0.04);
  const lidDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.42, 0.055, 24), materials.terracottaPot);
  lidDisk.castShadow = true;
  lidGroup.add(lidDisk);
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), materials.terracottaPot);
  lidKnob.position.y = 0.05;
  lidGroup.add(lidKnob);
  table.add(lidGroup);

  // Starter culture (jaman) brass spoon dipping smoothly into pot during early Scene 4
  const starterSpoon = new THREE.Group();
  starterSpoon.position.set(0.38, 1.44, 0.16);
  const spoonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.42, 8), materials.brass);
  spoonHandle.rotation.z = 0.75;
  starterSpoon.add(spoonHandle);
  const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), materials.brass);
  spoonBowl.scale.set(1.2, 0.45, 0.9);
  spoonBowl.position.set(-0.18, -0.14, 0);
  starterSpoon.add(spoonBowl);
  const cultureDrop = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), materials.curdThick);
  cultureDrop.position.set(-0.18, -0.12, 0);
  starterSpoon.add(cultureDrop);
  table.add(starterSpoon);

  // Companion smaller terracotta dahi pots lined on table
  for (const [px, pz, s] of [
    [-0.78, -0.14, 0.72],
    [0.78, -0.1, 0.78],
  ]) {
    const pot = new THREE.Mesh(new THREE.LatheGeometry(handiPts, 20), materials.terracottaPot);
    pot.position.set(px, 0.73, pz);
    pot.scale.setScalar(s);
    pot.castShadow = true;
    table.add(pot);
  }

  // Traditional glowing earthen oil Diya lamp for overnight incubation ambiance
  const diya = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.06, 12), materials.terracottaPot);
  diya.rotation.x = Math.PI;
  diya.position.set(-0.78, 0.76, 0.42);
  table.add(diya);

  const diyaFlame = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.095, 8), materials.emberGlow);
  diyaFlame.position.set(-0.78, 0.83, 0.42);
  table.add(diyaFlame);

  const diyaLight = new THREE.PointLight(0xffa43b, 0.8, 11, 1.8);
  diyaLight.position.set(-0.6, 1.35, 0.65);
  table.add(diyaLight);

  group.add(table);

  return {
    group,
    diyaLight,
    update: (elapsed: number, atmosphere: AtmosphereState) => {
      // Animate steam puffs rising softly from heated milk
      for (let i = 0; i < steamPuffs.length; i++) {
        const cycle = (elapsed * 0.45 + i / steamPuffs.length) % 1;
        const puff = steamPuffs[i];
        puff.position.y = 0.8 + cycle * 0.9;
        puff.position.x = Math.sin(elapsed * 1.4 + i * 1.9) * 0.14;
        const scale = 0.65 + cycle * 1.3;
        puff.scale.setScalar(scale);
      }

      // Starter culture spoon dips gently at start of Scene 4
      const dip = atmosphere.starterDip;
      starterSpoon.position.y = 1.48 - dip * 0.22;
      starterSpoon.rotation.z = -dip * 0.32;
      starterSpoon.visible = atmosphere.curdLidLift < 0.2;

      // Terracotta lid sits closed during night fermentation and lifts open in the morning
      const lift = atmosphere.curdLidLift;
      lidGroup.position.x = lift * 0.56;
      lidGroup.position.y = 1.22 + Math.sin(lift * Math.PI) * 0.24 - lift * 0.42;
      lidGroup.position.z = 0.04 - lift * 0.25;
      lidGroup.rotation.z = -lift * 0.45;

      // Flickering warm diya flame & light (strongest during overnight transition)
      const flicker = 0.88 + Math.sin(elapsed * 9.5) * 0.08 + Math.cos(elapsed * 14.3) * 0.04;
      diyaFlame.scale.set(1, flicker, 1);
      diyaLight.intensity = (0.65 + atmosphere.nightFactor * 4.2) * flicker;
    },
  };
}
