import * as THREE from 'three';
import { getGateOpenFactor } from './masterTimeline';

export interface GateHandles {
  leftLeafPivot: THREE.Object3D;
  rightLeafPivot: THREE.Object3D;
  latchBar?: THREE.Object3D;
}

/**
 * Smoothly swings the traditional carved teakwood double gates inward as scroll enters Scene 2.
 */
export function updateGateAnimation(
  handles: GateHandles,
  scrollProgress: number,
  delta: number,
  immediate = false,
): void {
  const openFactor = getGateOpenFactor(scrollProgress);
  // Left leaf swings inward (+Y rotation into -Z courtyard), right leaf mirrors
  const maxSwingAngle = 1.46; // ~84 degrees
  const targetLeftY = -openFactor * maxSwingAngle;
  const targetRightY = openFactor * maxSwingAngle;

  if (immediate) {
    handles.leftLeafPivot.rotation.y = targetLeftY;
    handles.rightLeafPivot.rotation.y = targetRightY;
  } else {
    const lambda = 7.5;
    handles.leftLeafPivot.rotation.y = THREE.MathUtils.damp(
      handles.leftLeafPivot.rotation.y,
      targetLeftY,
      lambda,
      Math.min(delta, 0.1),
    );
    handles.rightLeafPivot.rotation.y = THREE.MathUtils.damp(
      handles.rightLeafPivot.rotation.y,
      targetRightY,
      lambda,
      Math.min(delta, 0.1),
    );
  }

  if (handles.latchBar) {
    handles.latchBar.rotation.z = openFactor * 0.75;
  }
}
