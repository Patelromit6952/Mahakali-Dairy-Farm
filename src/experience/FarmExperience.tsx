import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FarmCameraRig } from '../animations/cameraAnimation';
import {
  BovineRig,
  FarmerRig,
  animateBovine,
  animateFarmer,
} from '../animations/characterAnimation';
import { updateGateAnimation } from '../animations/gateAnimation';
import {
  SCENE_CHAPTERS,
  evaluateMasterTimeline,
} from '../animations/masterTimeline';
import { product } from '../config/product';
import { detectDevicePerformance } from '../hooks/useDevicePerformance';
import { createMurrahHerd } from './Buffaloes';
import { ButterSceneHandles, createButterScene } from './ButterScene';
import { createGirHerd } from './Cows';
import { CurdSceneHandles, createCurdScene } from './CurdScene';
import { createFarmEnvironment } from './FarmEnvironment';
import { buildIndianFarmer } from './Farmer';
import { createFarmGate } from './FarmGate';
import { GheeSceneHandles, createGheeScene } from './GheeScene';
import { createFarmMaterials } from './materials';
import { MilkingSceneHandles, createMilkingScene } from './MilkingScene';
import { ProductSceneHandles, createProductScene } from './ProductScene';

interface FarmExperienceProps {
  progressRef: React.MutableRefObject<number>;
  onReady: () => void;
  onProgressStage: (percent: number, stageLabel: string) => void;
  onShopNow: () => void;
}

const SKY_DAY = new THREE.Color('#d7e6ed');
const SKY_GOLDEN = new THREE.Color('#efc78d');
const SKY_NIGHT = new THREE.Color('#10192b');

const SUN_DAY = new THREE.Color('#fff1d6');
const SUN_GOLDEN = new THREE.Color('#ffbd6b');
const SUN_NIGHT = new THREE.Color('#3b5582');

const HEMI_SKY_DAY = new THREE.Color('#a8d3f0');
const HEMI_SKY_NIGHT = new THREE.Color('#1d2e52');
const HEMI_GND_DAY = new THREE.Color('#6b5b3d');
const HEMI_GND_NIGHT = new THREE.Color('#14171f');

export const FarmExperience: React.FC<FarmExperienceProps> = ({
  progressRef,
  onReady,
  onProgressStage,
  onShopNow,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onReadyRef = useRef(onReady);
  const onProgressStageRef = useRef(onProgressStage);
  onReadyRef.current = onReady;
  onProgressStageRef.current = onProgressStage;

  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const perf = detectDevicePerformance();
    if (!perf.webglSupported) {
      setWebglUnavailable(true);
      onReadyRef.current();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !perf.isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      onReadyRef.current();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(perf.pixelRatio);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = perf.enableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('data-testid', 'farm-webgl-canvas');
    container.innerHTML = '';
    container.appendChild(canvas);

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.background = SKY_GOLDEN.clone();
    const fog = new THREE.FogExp2(SKY_GOLDEN.getHex(), 0.0135);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight),
      0.15,
      190,
    );

    // Procedural Studio Environment Reflections (RoomEnvironment) on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.52;
    pmremGenerator.dispose();

    // Warm/Cool Outdoor Sunlight Rig (1 primary shadow caster)
    const hemiLight = new THREE.HemisphereLight(HEMI_SKY_DAY.getHex(), HEMI_GND_DAY.getHex(), 0.82);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(SUN_GOLDEN.getHex(), 2.35);
    sunLight.position.set(22, 26, 20);
    sunLight.castShadow = perf.enableShadows;
    if (perf.enableShadows) {
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 110;
      const d = 34;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    // Subtle warm backlight/rim sun fill (unshadowed)
    const fillLight = new THREE.DirectionalLight(0xffdfb0, 0.48);
    fillLight.position.set(-18, 12, -24);
    scene.add(fillLight);

    // Build shared PBR materials & textures
    const materials = createFarmMaterials(renderer, perf.isSoftwareGl);

    // Stage 1 (Immediate): Environment + Farm Entrance Gate so Scene 1 renders right away!
    onProgressStageRef.current(35, 'Preparing sunlit dairy farm entrance');
    const envHandles = createFarmEnvironment(materials, perf.grassCount);
    scene.add(envHandles.group);

    const gateAssembly = createFarmGate(materials);
    scene.add(gateAssembly.group);

    const cameraRig = new FarmCameraRig();
    cameraRig.update(camera, progressRef.current, 0.016, 0, 0, 0, true);
    updateGateAnimation(gateAssembly.handles, progressRef.current, 0.016, true);

    // Dynamic collections populated progressively across stages 2 & 3
    const bovineRigs: BovineRig[] = [];
    const farmerRigs: FarmerRig[] = [];
    let milkingScene: MilkingSceneHandles | null = null;
    let curdScene: CurdSceneHandles | null = null;
    let butterScene: ButterSceneHandles | null = null;
    let gheeScene: GheeSceneHandles | null = null;
    let productScene: ProductSceneHandles | null = null;

    let disposed = false;
    const progressiveTimers: number[] = [];

    // Stage 2: Herd (Gir cows, Murrah buffaloes, caretaker farmer) + Milking Bay
    progressiveTimers.push(
      window.setTimeout(() => {
        if (disposed) return;
        onProgressStageRef.current(68, 'Bringing Gir cows & Murrah buffaloes to pasture');

        const girHerd = createGirHerd(materials);
        scene.add(girHerd.group);
        bovineRigs.push(...girHerd.rigs);

        const murrahHerd = createMurrahHerd(materials);
        scene.add(murrahHerd.group);
        bovineRigs.push(...murrahHerd.rigs);

        const caretaker = buildIndianFarmer(materials, {
          position: [1.85, 0, 10.1],
          rotationY: 0.72,
          posture: 'standing',
          role: 'caretaker',
        });
        scene.add(caretaker.root);
        farmerRigs.push(caretaker);

        milkingScene = createMilkingScene(materials);
        scene.add(milkingScene.group);
        bovineRigs.push(milkingScene.cowRig);
        farmerRigs.push(milkingScene.farmerRig);
      }, 25),
    );

    // Stage 3: Curd, Bilona Butter, Golden Ghee & Final 1 Litre Product Pavilion
    progressiveTimers.push(
      window.setTimeout(() => {
        if (disposed) return;
        onProgressStageRef.current(100, 'Lighting the hearth & final 1 Litre showcase');

        curdScene = createCurdScene(materials);
        scene.add(curdScene.group);

        butterScene = createButterScene(materials);
        scene.add(butterScene.group);
        farmerRigs.push(butterScene.farmerRig);

        gheeScene = createGheeScene(materials);
        scene.add(gheeScene.group);
        farmerRigs.push(gheeScene.farmerRig);

        productScene = createProductScene(materials);
        scene.add(productScene.group);

        if (!perf.isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        onReadyRef.current();
      }, 75),
    );

    // Scratch colors (zero GC inside animation loop)
    const scratchSky = new THREE.Color();
    const scratchSun = new THREE.Color();
    const scratchHemiSky = new THREE.Color();
    const scratchHemiGnd = new THREE.Color();

    // Pointer parallax tracking
    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Resize listener
    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // WebGL context loss / restoration safety
    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    // Render loop with software-WebGL fenceSync pacing (`afterDraw`) so headless browsers never stall
    let frameId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function tick() {
      if (disposed) return;

      const now = performance.now();
      const delta = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      const progress = progressRef.current;
      const atmosphere = evaluateMasterTimeline(progress);

      // 1. Update scroll-controlled camera rail & gate
      cameraRig.update(camera, progress, delta, elapsed, pointerX, pointerY, false);
      updateGateAnimation(gateAssembly.handles, progress, delta, false);

      // 2. Dynamic atmosphere: morning -> dusk -> starlit night (Scene 4) -> golden dawn -> sunset
      scratchSky.copy(SKY_DAY).lerp(SKY_GOLDEN, atmosphere.goldenFactor).lerp(SKY_NIGHT, atmosphere.nightFactor);
      (scene.background as THREE.Color).copy(scratchSky);
      fog.color.copy(scratchSky);
      fog.density = 0.012 + atmosphere.nightFactor * 0.008;

      scratchSun.copy(SUN_DAY).lerp(SUN_GOLDEN, atmosphere.goldenFactor).lerp(SUN_NIGHT, atmosphere.nightFactor);
      sunLight.color.copy(scratchSun);
      sunLight.intensity = THREE.MathUtils.lerp(2.45, 0.32, atmosphere.nightFactor);
      sunLight.position.set(
        22,
        Math.max(4, Math.sin(atmosphere.sunElevation) * 44 + 8),
        18 - progress * 48,
      );

      scratchHemiSky.copy(HEMI_SKY_DAY).lerp(HEMI_SKY_NIGHT, atmosphere.nightFactor);
      scratchHemiGnd.copy(HEMI_GND_DAY).lerp(HEMI_GND_NIGHT, atmosphere.nightFactor);
      hemiLight.color.copy(scratchHemiSky);
      hemiLight.groundColor.copy(scratchHemiGnd);
      hemiLight.intensity = THREE.MathUtils.lerp(0.85, 0.34, atmosphere.nightFactor);

      // Reveal stars overhead during Scene 4 overnight fermentation
      envHandles.starMaterial.opacity = Math.max(0, (atmosphere.nightFactor - 0.15) * 1.15);

      // 3. Animate living farm actors & dairy process stations
      for (let i = 0; i < bovineRigs.length; i++) {
        animateBovine(bovineRigs[i], elapsed);
      }
      for (let i = 0; i < farmerRigs.length; i++) {
        animateFarmer(farmerRigs[i], elapsed);
      }

      milkingScene?.update(elapsed);
      curdScene?.update(elapsed, atmosphere);
      butterScene?.update(elapsed, atmosphere);
      gheeScene?.update(elapsed, atmosphere);
      productScene?.update(elapsed);

      renderer.render(scene, camera);

      if (perf.isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      progressiveTimers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      envHandles.dispose();
      materials.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [progressRef]);

  if (webglUnavailable) {
    return (
      <div className="min-h-screen bg-[#141712] text-[#FBF8F1] pt-24 pb-20 px-6">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="relative overflow-hidden rounded-xl border border-white/10">
            <img
              src={product.fallbackHeroImage}
              alt="Mahakali Dairy carved wooden entrance gate and pasture"
              referrerPolicy="no-referrer"
              className="w-full h-[380px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141712] via-[#141712]/55 to-transparent flex flex-col justify-end p-8">
              <p className="text-xs tracking-widest text-[#D9A94E]">
                Traditional Indian Heritage Dairy
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold mt-2 text-[#FBF8F1]">
                Welcome to Mahakali Dairy
              </h1>
              <p className="text-sm text-[#E5DFD2] max-w-2xl mt-3">
                Your device browser currently does not support interactive 3D WebGL rendering. Explore our seven-stage Vedic Bilona craft below or visit the shop directly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SCENE_CHAPTERS.map((chapter) => (
              <div
                key={chapter.id}
                className="p-6 rounded-xl bg-[#1E231B] border border-white/10 space-y-2"
              >
                <p className="text-xs text-[#D9A94E] font-mono">
                  {chapter.numberLabel} · {chapter.shortTitle}
                </p>
                <h2 className="font-serif text-2xl text-[#FBF8F1]">{chapter.title}</h2>
                <p className="text-sm text-[#CFC8B9] leading-relaxed">{chapter.description}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={onShopNow}
              className="px-8 py-3.5 rounded-lg bg-[#B6822A] hover:bg-[#C99438] text-[#141712] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Shop Pure Desi Ghee (1 Litre)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full overflow-hidden bg-[#181C15]"
      aria-label="Interactive 3D Mahakali Dairy storytelling environment"
    />
  );
};
