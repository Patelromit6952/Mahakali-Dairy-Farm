import * as THREE from 'three';
import { clamp01 } from './masterTimeline';

export interface CameraKeyframe {
  progress: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

/**
 * Continuous cinematic camera rail flowing seamlessly through all 7 Indian dairy farm scenes.
 * Every waypoint maintains clear sightlines (no wall clipping, grounded heights).
 */
export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  // Scene 1: Outside carved wooden farm entrance gate
  { progress: 0.0, position: [0.0, 3.1, 36.8], lookAt: [0.0, 2.3, 20.0], fov: 44 },
  { progress: 0.12, position: [0.0, 2.45, 29.2], lookAt: [0.0, 2.1, 15.0], fov: 44 },

  // Scene 2: Glide through opening gate into pasture with Gir cows, Murrah buffaloes & farmer
  { progress: 0.20, position: [0.2, 2.55, 21.0], lookAt: [-0.4, 1.6, 10.5], fov: 46 },
  { progress: 0.28, position: [1.4, 2.35, 13.8], lookAt: [-0.8, 1.35, 6.2], fov: 45 },

  // Scene 3: Approach cattle shed veranda for close-up hand-milking
  { progress: 0.36, position: [3.8, 1.55, 4.1], lookAt: [7.6, 1.02, 1.35], fov: 40 },
  { progress: 0.43, position: [5.15, 1.32, 2.95], lookAt: [7.6, 0.92, 1.3], fov: 36 },

  // Scene 4: Milk heating, starter culture, terracotta curd pots & overnight day-to-night-to-dawn
  { progress: 0.49, position: [-1.8, 1.92, -6.4], lookAt: [-5.45, 1.15, -10.2], fov: 40 },
  { progress: 0.58, position: [-2.85, 1.68, -7.55], lookAt: [-5.45, 1.1, -10.2], fov: 37 },

  // Scene 5: Traditional wooden Bilona churning curd to butter
  { progress: 0.65, position: [2.1, 1.88, -17.5], lookAt: [5.35, 1.15, -21.0], fov: 38 },
  { progress: 0.72, position: [2.95, 1.65, -18.5], lookAt: [5.35, 1.08, -21.0], fov: 35 },

  // Scene 6: Butter simmering into golden ghee over earthen chulha + muslin filtration
  { progress: 0.79, position: [-1.55, 1.82, -29.6], lookAt: [-4.65, 1.05, -33.0], fov: 38 },
  { progress: 0.85, position: [-2.35, 1.58, -30.6], lookAt: [-4.65, 1.0, -33.0], fov: 35 },

  // Scene 7: Final 1 Litre Pure Desi Ghee glass jar hero showcase against sunlit farm horizon
  { progress: 0.92, position: [0.0, 1.68, -44.2], lookAt: [0.0, 1.48, -47.0], fov: 34 },
  { progress: 1.0, position: [0.0, 1.62, -45.15], lookAt: [0.0, 1.52, -47.0], fov: 31 },
];

export class FarmCameraRig {
  private readonly targetPos = new THREE.Vector3();
  private readonly targetLook = new THREE.Vector3();
  private readonly currentPos = new THREE.Vector3();
  private readonly currentLook = new THREE.Vector3();
  private readonly aPos = new THREE.Vector3();
  private readonly bPos = new THREE.Vector3();
  private readonly aLook = new THREE.Vector3();
  private readonly bLook = new THREE.Vector3();
  private currentFov = 44;
  private initialized = false;

  /**
   * Smooth piecewise interpolation across keyframes without spline overshoot,
   * guaranteeing each of the 7 farm stations stays dead-center in frame.
   */
  private sampleKeyframes(progress: number): number {
    const p = clamp01(progress);
    const n = CAMERA_KEYFRAMES.length - 1;
    for (let i = 0; i < n; i++) {
      const a = CAMERA_KEYFRAMES[i];
      const b = CAMERA_KEYFRAMES[i + 1];
      if (p <= b.progress || i === n - 1) {
        const span = Math.max(0.0001, b.progress - a.progress);
        const rawT = clamp01((p - a.progress) / span);
        const t = rawT * rawT * (3 - 2 * rawT);

        this.aPos.set(a.position[0], a.position[1], a.position[2]);
        this.bPos.set(b.position[0], b.position[1], b.position[2]);
        this.targetPos.lerpVectors(this.aPos, this.bPos, t);

        this.aLook.set(a.lookAt[0], a.lookAt[1], a.lookAt[2]);
        this.bLook.set(b.lookAt[0], b.lookAt[1], b.lookAt[2]);
        this.targetLook.lerpVectors(this.aLook, this.bLook, t);

        return THREE.MathUtils.lerp(a.fov, b.fov, t);
      }
    }
    const last = CAMERA_KEYFRAMES[n];
    this.targetPos.set(last.position[0], last.position[1], last.position[2]);
    this.targetLook.set(last.lookAt[0], last.lookAt[1], last.lookAt[2]);
    return last.fov;
  }

  public update(
    camera: THREE.PerspectiveCamera,
    progress: number,
    delta: number,
    elapsed: number,
    pointerOffsetX: number,
    pointerOffsetY: number,
    immediate = false,
  ): void {
    const baseFov = this.sampleKeyframes(progress);
    const portraitBoost =
      camera.aspect < 0.85
        ? THREE.MathUtils.clamp((0.85 - camera.aspect) * 38, 6, 15)
        : 0;
    const fov = baseFov + portraitBoost;

    // Subtle organic breathing + gentle parallax from cursor
    const swayX = Math.sin(elapsed * 0.45) * 0.035 + pointerOffsetX * 0.14;
    const swayY = Math.cos(elapsed * 0.35) * 0.02 + pointerOffsetY * 0.08;
    this.targetPos.x += swayX;
    this.targetPos.y += swayY;

    if (!this.initialized || immediate) {
      this.currentPos.copy(this.targetPos);
      this.currentLook.copy(this.targetLook);
      this.currentFov = fov;
      this.initialized = true;
    } else {
      const alpha = 1 - Math.exp(-9.5 * Math.min(delta, 0.1));
      this.currentPos.lerp(this.targetPos, alpha);
      this.currentLook.lerp(this.targetLook, alpha);
      this.currentFov = THREE.MathUtils.lerp(this.currentFov, fov, alpha);
    }

    camera.position.copy(this.currentPos);
    camera.lookAt(this.currentLook);

    if (Math.abs(camera.fov - this.currentFov) > 0.02) {
      camera.fov = this.currentFov;
      camera.updateProjectionMatrix();
    }
  }
}
