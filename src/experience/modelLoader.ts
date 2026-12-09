import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

/**
 * Progressive GLB asset pipeline ready for optional Blender-exported Draco-compressed
 * `.glb` assets. By default, the farm uses zero-404 procedural Indian composite models
 * so the experience renders instantaneously without missing asset errors.
 *
 * Expected optional Blender GLB manifest if a studio swaps in custom assets:
 *  - /assets/models/gir-cow.glb (Draco compressed)
 *  - /assets/models/murrah-buffalo.glb (Draco compressed)
 *  - /assets/models/farmer.glb (Draco compressed)
 *  - /assets/models/bilona-pot.glb (Draco compressed)
 *  - /assets/models/ghee-jar-1l.glb (Draco compressed)
 */
export interface OptionalGlbManifest {
  girCow?: string;
  murrahBuffalo?: string;
  farmer?: string;
  bilonaPot?: string;
  gheeJar?: string;
}

export function createDracoGltfLoader(dracoDecoderPath?: string): GLTFLoader {
  const loader = new GLTFLoader();
  if (dracoDecoderPath) {
    const draco = new DRACOLoader();
    draco.setDecoderPath(dracoDecoderPath);
    loader.setDRACOLoader(draco);
  }
  return loader;
}

export async function loadOptionalGlbOrFallback(
  url: string | undefined,
  buildFallback: () => THREE.Group,
  loader?: GLTFLoader,
): Promise<THREE.Group> {
  if (!url || !loader) {
    return buildFallback();
  }
  try {
    const gltf = await loader.loadAsync(url);
    return gltf.scene;
  } catch {
    return buildFallback();
  }
}
