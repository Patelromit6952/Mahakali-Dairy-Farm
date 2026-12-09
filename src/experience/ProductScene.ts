import * as THREE from 'three';
import { createContactShadow } from './FarmEnvironment';
import { FarmMaterialLibrary } from './materials';

export interface ProductSceneHandles {
  group: THREE.Group;
  jarPivot: THREE.Group;
  rimLight: THREE.PointLight;
  update: (elapsed: number) => void;
}

/**
 * Scene 7: Final 1 Litre Pure Desi Ghee Product Showcase at (x=0, z=-47.0).
 * - Circular sandstone & pale travertine showcase plinth set in an open farm pavilion
 * - Hero rotating 1 Litre heavy clear glass jar with granular golden ghee core,
 *   embossed brushed antique brass screw lid, neck ribbon, and heritage cream cotton label
 * - Dedicated warm golden rim highlight separating the jar crisply against the sunlit farm backdrop
 */
export function createProductScene(materials: FarmMaterialLibrary): ProductSceneHandles {
  const group = new THREE.Group();
  group.position.set(0, 0, -47.0);

  // Circular travertine & sandstone showcase pavilion terrace
  const terraceLower = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 3.85, 0.24, 36),
    materials.sandstone,
  );
  terraceLower.position.y = 0.12;
  terraceLower.receiveShadow = true;
  group.add(terraceLower);

  const terraceUpper = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.75, 0.18, 36),
    materials.travertine,
  );
  terraceUpper.position.y = 0.33;
  terraceUpper.receiveShadow = true;
  group.add(terraceUpper);

  // Carved fluted pedestal supporting the 1 Litre Ghee Jar
  const pedestalBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.88, 0.18, 28),
    materials.travertine,
  );
  pedestalBase.position.y = 0.51;
  pedestalBase.castShadow = true;
  pedestalBase.receiveShadow = true;
  group.add(pedestalBase);

  const pedestalColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.64, 0.44, 28),
    materials.travertine,
  );
  pedestalColumn.position.y = 0.82;
  pedestalColumn.castShadow = true;
  pedestalColumn.receiveShadow = true;
  group.add(pedestalColumn);

  const teakPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.66, 0.08, 32),
    materials.teakWood,
  );
  teakPlinth.position.y = 1.08;
  teakPlinth.castShadow = true;
  teakPlinth.receiveShadow = true;
  group.add(teakPlinth);

  // Brass inlay ring around teak plinth
  const brassInlay = new THREE.Mesh(
    new THREE.TorusGeometry(0.635, 0.012, 8, 36),
    materials.brass,
  );
  brassInlay.rotation.x = Math.PI / 2;
  brassInlay.position.y = 1.115;
  group.add(brassInlay);

  // Subtle decorative terracotta & brass accents framing the pavilion edge (never blocking center)
  for (const side of [-1, 1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.1, 12), materials.sandstone);
    pillar.position.set(side * 2.55, 1.85, -1.55);
    pillar.castShadow = true;
    group.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.46), materials.sandstone);
    cap.position.set(side * 2.55, 3.45, -1.55);
    group.add(cap);
  }

  // Hero 1 Litre Pure Desi Ghee Glass Jar Assembly (slowly rotating)
  const jarPivot = new THREE.Group();
  jarPivot.position.set(0, 1.12, 0);

  // Soft contact shadow right under jar base
  const jarShadow = createContactShadow(materials, 0.36, 0.36);
  jarShadow.position.y = 0.006;
  jarPivot.add(jarShadow);

  // 1. Rich luminous granular golden Desi Ghee core inside the glass jar
  const gheeCorePts = [
    new THREE.Vector2(0.01, 0.04),
    new THREE.Vector2(0.245, 0.045),
    new THREE.Vector2(0.278, 0.1),
    new THREE.Vector2(0.278, 0.56),
    new THREE.Vector2(0.24, 0.62),
    new THREE.Vector2(0.01, 0.625),
  ];
  const gheeCore = new THREE.Mesh(
    new THREE.LatheGeometry(gheeCorePts, 36),
    materials.gheeGranularCore,
  );
  gheeCore.castShadow = true;
  jarPivot.add(gheeCore);

  // 2. Heavy curved clear glass jar outer vessel (LatheGeometry, renderOrder > core)
  const glassJarPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.26, 0.0),
    new THREE.Vector2(0.305, 0.06),
    new THREE.Vector2(0.308, 0.58),
    new THREE.Vector2(0.265, 0.65),
    new THREE.Vector2(0.232, 0.69),
    new THREE.Vector2(0.232, 0.77),
    new THREE.Vector2(0.248, 0.785),
    new THREE.Vector2(0.222, 0.785),
  ];
  const glassJar = new THREE.Mesh(
    new THREE.LatheGeometry(glassJarPts, 36),
    materials.jarGlass,
  );
  glassJar.renderOrder = 4;
  jarPivot.add(glassJar);

  // 3. Curved wrap-around heritage cream cotton-paper label ("MAHAKALI DAIRY · PURE DESI GHEE · 1 Litre")
  // Centered facing +Z camera (-Math.PI/2 offset so front faces camera nicely)
  const labelGeo = new THREE.CylinderGeometry(
    0.312,
    0.312,
    0.33,
    32,
    1,
    true,
    -Math.PI * 0.42,
    Math.PI * 0.84,
  );
  const labelMesh = new THREE.Mesh(labelGeo, materials.jarLabel);
  labelMesh.position.y = 0.34;
  labelMesh.renderOrder = 5;
  jarPivot.add(labelMesh);

  // 4. Brushed antique brass screw lid with stepped knurled rim
  const lidMain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.258, 0.258, 0.105, 36),
    materials.brass,
  );
  lidMain.position.y = 0.805;
  lidMain.castShadow = true;
  jarPivot.add(lidMain);

  const lidBevel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.258, 0.025, 36),
    materials.brass,
  );
  lidBevel.position.y = 0.868;
  jarPivot.add(lidBevel);

  // Subtle brass grip band on lid
  const lidRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.26, 0.009, 8, 36),
    materials.brass,
  );
  lidRing.rotation.x = Math.PI / 2;
  lidRing.position.y = 0.77;
  jarPivot.add(lidRing);

  group.add(jarPivot);

  // Decorative brass ghee tasting spoon & marigold petals resting quietly beside plinth
  const spoon = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.36, 8), materials.brass);
  spoon.rotation.z = Math.PI / 2;
  spoon.rotation.y = 0.55;
  spoon.position.set(0.46, 1.135, 0.26);
  group.add(spoon);

  for (const [mx, mz, mat] of [
    [-0.45, 0.32, materials.marigoldOrange],
    [-0.38, 0.4, materials.marigoldGold],
    [0.44, -0.34, materials.marigoldGold],
  ] as const) {
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mat);
    bloom.scale.set(1.1, 0.72, 1.1);
    bloom.position.set(mx, 1.15, mz);
    group.add(bloom);
  }

  // Dedicated golden showcase rim light
  const rimLight = new THREE.PointLight(0xffcb6b, 2.2, 8, 1.6);
  rimLight.position.set(1.35, 2.35, -1.1);
  group.add(rimLight);

  const keyAccent = new THREE.PointLight(0xfff1d4, 0.85, 7, 1.6);
  keyAccent.position.set(-1.3, 2.15, 1.75);
  group.add(keyAccent);

  return {
    group,
    jarPivot,
    rimLight,
    update: (elapsed: number) => {
      // Gentle elegant showcase rotation so the front label sweeps gracefully toward the camera
      jarPivot.rotation.y = Math.sin(elapsed * 0.48) * 0.58;
    },
  };
}
