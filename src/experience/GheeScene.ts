import * as THREE from 'three';
import { AtmosphereState } from '../animations/masterTimeline';
import { FarmerRig } from '../animations/characterAnimation';
import { buildIndianFarmer } from './Farmer';
import { FarmMaterialLibrary } from './materials';

export interface GheeSceneHandles {
  group: THREE.Group;
  farmerRig: FarmerRig;
  hearthLight: THREE.PointLight;
  update: (elapsed: number, atmosphere: AtmosphereState) => void;
}

/**
 * Scene 6: Butter to Golden Ghee Hearth (around x=-4.8, z=-33.0).
 * - Traditional earthen wood-fired chulha with glowing logs, flickering embers, and warm hearth light
 * - Wide hammered brass kadhai where fresh butter melts into luminous golden Desi Ghee
 * - Animated simmering bubbles rising across the liquid gold surface + curling translucent steam
 * - Farmer tending and filtering finished golden ghee through a white muslin-draped brass strainer
 */
export function createGheeScene(materials: FarmMaterialLibrary): GheeSceneHandles {
  const group = new THREE.Group();
  group.position.set(-4.8, 0, -33.0);

  // Stone hearth pavilion pad
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.55, 0.18, 28), materials.sandstone);
  pad.position.y = 0.09;
  pad.receiveShadow = true;
  group.add(pad);

  // Low mud-plaster windscreen wall behind chulha
  const hearthWall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.55, 0.28), materials.limePlaster);
  hearthWall.position.set(-0.6, 0.95, -1.65);
  hearthWall.castShadow = true;
  hearthWall.receiveShadow = true;
  group.add(hearthWall);

  // Traditional horseshoe-shaped earthen mud chulha
  const chulhaBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.78, 0.56, 20, 1, false, 0.35, Math.PI * 1.6),
    materials.terracottaPot,
  );
  chulhaBody.position.set(0, 0.46, 0);
  chulhaBody.castShadow = true;
  chulhaBody.receiveShadow = true;
  group.add(chulhaBody);

  // Firewood logs & glowing amber embers inside hearth
  const logGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.78, 8);
  logGeo.rotateZ(Math.PI / 2);
  for (const [lz, ry] of [
    [0.24, 0.28],
    [0.32, -0.22],
    [0.18, 0.04],
  ]) {
    const log = new THREE.Mesh(logGeo, materials.darkWood);
    log.position.set(0.18, 0.28, lz);
    log.rotation.y = ry;
    group.add(log);
  }

  const emberBed = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), materials.emberGlow);
  emberBed.scale.set(1.1, 0.35, 1.1);
  emberBed.position.set(0, 0.24, 0.05);
  group.add(emberBed);

  // Animated dancing flames under the kadhai
  const flameMeshes: THREE.Mesh[] = [];
  const flameGeo = new THREE.ConeGeometry(0.09, 0.32, 8);
  for (let i = 0; i < 4; i++) {
    const flame = new THREE.Mesh(flameGeo, materials.emberGlow);
    const ang = (i / 4) * Math.PI * 2;
    flame.position.set(Math.cos(ang) * 0.14, 0.42, Math.sin(ang) * 0.14);
    group.add(flame);
    flameMeshes.push(flame);
  }

  const hearthLight = new THREE.PointLight(0xff8e2b, 3.2, 12, 1.7);
  hearthLight.position.set(0.15, 0.75, 0.45);
  group.add(hearthLight);

  // Wide hammered brass Kadhai resting squarely on chulha
  const kadhaiPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.38, 0.04),
    new THREE.Vector2(0.68, 0.24),
    new THREE.Vector2(0.76, 0.38),
    new THREE.Vector2(0.81, 0.41),
    new THREE.Vector2(0.73, 0.41),
    new THREE.Vector2(0.62, 0.22),
    new THREE.Vector2(0.32, 0.06),
  ];
  const kadhai = new THREE.Mesh(new THREE.LatheGeometry(kadhaiPts, 32), materials.brass);
  kadhai.position.set(0, 0.7, 0);
  kadhai.castShadow = true;
  kadhai.receiveShadow = true;
  group.add(kadhai);

  // Heavy iron kadhai ring handles
  for (const side of [-1, 1]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 16), materials.wroughtIron);
    ring.position.set(side * 0.82, 1.04, 0);
    ring.rotation.y = Math.PI / 2;
    group.add(ring);
  }

  // Luminous clarified liquid golden ghee surface inside kadhai
  const gheePool = new THREE.Mesh(new THREE.CircleGeometry(0.68, 28), materials.gheeLiquid);
  gheePool.rotation.x = -Math.PI / 2;
  gheePool.position.set(0, 1.0, 0);
  group.add(gheePool);

  // Melting white butter core in center that shrinks as ghee clarifies
  const meltingButter = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), materials.butterMakkhan);
  meltingButter.scale.set(1.2, 0.38, 1.2);
  meltingButter.position.set(-0.08, 1.02, 0.04);
  group.add(meltingButter);

  // Simmering golden ghee bubbles popping gently across the surface
  const bubbles: THREE.Mesh[] = [];
  const bubbleGeo = new THREE.SphereGeometry(0.032, 8, 8);
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(bubbleGeo, materials.gheeLiquid);
    const angle = (i * 2.39996) % (Math.PI * 2);
    const rad = 0.14 + (i % 5) * 0.11;
    b.position.set(Math.cos(angle) * rad, 1.01, Math.sin(angle) * rad);
    group.add(b);
    bubbles.push(b);
  }

  // Translucent curling steam plumes rising from simmering ghee
  const steamGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xfff5dc,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
  });
  materials.materials.push(steamMat);
  const steamWisps: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const wisp = new THREE.Mesh(steamGeo, steamMat);
    wisp.position.set(Math.cos(i) * 0.25, 1.15 + i * 0.16, Math.sin(i) * 0.2);
    group.add(wisp);
    steamWisps.push(wisp);
  }

  // Filtration station right beside hearth: muslin-draped brass strainer + pouring golden ribbon
  const filterStation = new THREE.Group();
  filterStation.position.set(1.28, 0.18, 0.35);

  const vesselPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.24, 0.02),
    new THREE.Vector2(0.28, 0.36),
    new THREE.Vector2(0.23, 0.46),
    new THREE.Vector2(0.27, 0.5),
    new THREE.Vector2(0.21, 0.5),
    new THREE.Vector2(0.22, 0.05),
  ];
  const brassVessel = new THREE.Mesh(new THREE.LatheGeometry(vesselPts, 24), materials.brass);
  brassVessel.castShadow = true;
  filterStation.add(brassVessel);

  // Fine white cotton muslin filter cloth draped cleanly over vessel rim
  const muslinCloth = new THREE.Mesh(
    new THREE.ConeGeometry(0.29, 0.16, 20, 1, true),
    materials.cottonWhite,
  );
  muslinCloth.rotation.x = Math.PI;
  muslinCloth.position.y = 0.48;
  filterStation.add(muslinCloth);

  // Tilted brass ladle pouring a luminous golden ghee stream through the muslin strainer
  const ladleGroup = new THREE.Group();
  ladleGroup.position.set(-0.22, 0.94, 0);
  const ladleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 8), materials.brass);
  ladleStem.rotation.z = 0.95;
  ladleStem.position.set(-0.18, 0.14, 0);
  ladleGroup.add(ladleStem);

  const ladleCup = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), materials.brass);
  ladleCup.rotation.z = -0.52;
  ladleGroup.add(ladleCup);
  filterStation.add(ladleGroup);

  const goldenStream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.02, 0.44, 10),
    materials.gheeLiquid,
  );
  goldenStream.position.set(-0.12, 0.68, 0);
  goldenStream.rotation.z = 0.18;
  filterStation.add(goldenStream);

  group.add(filterStation);

  // Farmer tending & filtering the finished golden ghee
  const farmerRig = buildIndianFarmer(materials, {
    position: [0.65, 0.18, -0.78],
    rotationY: -0.42,
    posture: 'standing',
    role: 'gheeMaker',
  });
  group.add(farmerRig.root);

  return {
    group,
    farmerRig,
    hearthLight,
    update: (elapsed: number, atmosphere: AtmosphereState) => {
      // Flickering embers & flames
      const flicker = 0.85 + Math.sin(elapsed * 11.2) * 0.1 + Math.cos(elapsed * 17.5) * 0.06;
      hearthLight.intensity = (2.4 + atmosphere.hearthGlow * 2.2) * flicker;

      for (let i = 0; i < flameMeshes.length; i++) {
        const f = flameMeshes[i];
        const wave = 0.78 + Math.sin(elapsed * 9.5 + i * 1.6) * 0.28;
        f.scale.set(1, wave, 1);
      }

      // Fresh butter melts smoothly away as ghee clarifies
      const melt = 1 - atmosphere.gheeClarify * 0.78;
      meltingButter.scale.set(1.2 * melt, 0.36 * melt, 1.2 * melt);

      // Animated simmering bubbles popping softly across the liquid gold
      for (let i = 0; i < bubbles.length; i++) {
        const cycle = (elapsed * 1.45 + i * 0.27) % 1;
        const b = bubbles[i];
        const popScale = Math.sin(cycle * Math.PI);
        b.scale.setScalar(0.3 + popScale * 1.15);
        b.position.y = 1.0 + popScale * 0.028;
      }

      // Curling translucent steam plumes
      for (let i = 0; i < steamWisps.length; i++) {
        const cycle = (elapsed * 0.38 + i / steamWisps.length) % 1;
        const w = steamWisps[i];
        w.position.y = 1.08 + cycle * 1.2;
        w.position.x = Math.sin(elapsed * 1.2 + i * 1.7) * 0.26;
        w.scale.setScalar(0.65 + cycle * 1.45);
      }

      // Gentle rhythmic pouring ribbon of golden ghee
      const pourPulse = 0.85 + Math.sin(elapsed * 3.8) * 0.15;
      goldenStream.scale.set(pourPulse, 1, pourPulse);
      ladleGroup.rotation.z = Math.sin(elapsed * 1.5) * 0.06;
    },
  };
}
