import * as THREE from 'three';

export interface FarmMaterialLibrary {
  textures: THREE.Texture[];
  materials: THREE.Material[];
  ground: THREE.MeshStandardMaterial;
  earthPath: THREE.MeshStandardMaterial;
  cobblestone: THREE.MeshStandardMaterial;
  teakWood: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  bamboo: THREE.MeshStandardMaterial;
  sandstone: THREE.MeshStandardMaterial;
  limePlaster: THREE.MeshStandardMaterial;
  terracottaTile: THREE.MeshStandardMaterial;
  terracottaPot: THREE.MeshStandardMaterial;
  terracottaDecorated: THREE.MeshStandardMaterial;
  wroughtIron: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  polishedSteel: THREE.MeshStandardMaterial;
  cottonWhite: THREE.MeshStandardMaterial;
  saffronFabric: THREE.MeshStandardMaterial;
  farmerSkin: THREE.MeshStandardMaterial;
  girCoatRed: THREE.MeshStandardMaterial;
  girCoatSpeckled: THREE.MeshStandardMaterial;
  buffaloCoat: THREE.MeshStandardMaterial;
  hornMaterial: THREE.MeshStandardMaterial;
  hoofMaterial: THREE.MeshStandardMaterial;
  hayMaterial: THREE.MeshStandardMaterial;
  milkLiquid: THREE.MeshPhysicalMaterial;
  curdThick: THREE.MeshStandardMaterial;
  butterMakkhan: THREE.MeshStandardMaterial;
  gheeLiquid: THREE.MeshPhysicalMaterial;
  gheeGranularCore: THREE.MeshStandardMaterial;
  jarGlass: THREE.MeshPhysicalMaterial;
  jarLabel: THREE.MeshStandardMaterial;
  signboard: THREE.MeshStandardMaterial;
  marigoldOrange: THREE.MeshStandardMaterial;
  marigoldGold: THREE.MeshStandardMaterial;
  emberGlow: THREE.MeshStandardMaterial;
  travertine: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function registerTexture(
  textures: THREE.Texture[],
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  textures.push(tex);
  return tex;
}

function createGrassTerrainTexture(textures: THREE.Texture[], anisotropy: number) {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#4e6f35';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle organic patchy grass + warm earth undertones
  for (let i = 0; i < 4200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197 + Math.floor(i / 7) * 31) % 512;
    const r = 2 + (i % 6);
    const tones = ['#5a7e3d', '#43622c', '#6a8944', '#7a7542', '#3f5a28'];
    ctx.fillStyle = tones[i % tones.length];
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return registerTexture(textures, canvas, true, anisotropy, 22, 22);
}

function createEarthPathTexture(textures: THREE.Texture[], anisotropy: number) {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#9c7853';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const x = (i * 89) % 512;
    const y = (i * 149 + (i % 13) * 19) % 512;
    const w = 2 + (i % 5);
    const colors = ['#8b6743', '#ad8860', '#7c5d3d', '#ba966d'];
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x, y, w, w);
  }
  ctx.globalAlpha = 1;
  return registerTexture(textures, canvas, true, anisotropy, 4, 24);
}

function createTeakWoodTextures(textures: THREE.Texture[], anisotropy: number) {
  const [albedoC, ctx] = makeCanvas(512, 512);
  const [bumpC, bCtx] = makeCanvas(512, 512);

  ctx.fillStyle = '#6f472b';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.06) * 8;
    const shade = Math.floor(Math.sin(y * 0.14 + wave * 0.2) * 14);
    ctx.fillStyle = `rgb(${112 + shade}, ${71 + Math.floor(shade * 0.65)}, ${42 + Math.floor(shade * 0.4)})`;
    ctx.fillRect(0, y, 512, 2);

    const g = 128 + shade * 2;
    bCtx.fillStyle = `rgb(${g},${g},${g})`;
    bCtx.fillRect(0, y, 512, 2);
  }

  // Plank join seams
  ctx.fillStyle = 'rgba(38, 22, 12, 0.55)';
  bCtx.fillStyle = '#282828';
  for (let x = 0; x < 512; x += 128) {
    ctx.fillRect(x, 0, 3, 512);
    bCtx.fillRect(x, 0, 3, 512);
  }

  return {
    map: registerTexture(textures, albedoC, true, anisotropy, 2, 2),
    bumpMap: registerTexture(textures, bumpC, false, anisotropy, 2, 2),
  };
}

function createSandstoneTextures(textures: THREE.Texture[], anisotropy: number) {
  const [c, ctx] = makeCanvas(512, 512);
  const [b, bCtx] = makeCanvas(512, 512);

  ctx.fillStyle = '#c8aa82';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, 512, 512);

  const rowH = 64;
  for (let row = 0; row < 8; row++) {
    const y = row * rowH;
    const offset = (row % 2) * 64;
    for (let col = -1; col < 5; col++) {
      const x = col * 128 + offset;
      const tone = ((row * 5 + col * 3) % 5) * 6 - 12;
      ctx.fillStyle = `rgb(${202 + tone}, ${172 + tone}, ${130 + Math.floor(tone * 0.7)})`;
      ctx.fillRect(x + 3, y + 3, 122, rowH - 6);
      bCtx.fillStyle = `rgb(${155 + tone}, ${155 + tone}, ${155 + tone})`;
      bCtx.fillRect(x + 3, y + 3, 122, rowH - 6);
    }
    // Mortar line
    ctx.fillStyle = '#8b7458';
    ctx.fillRect(0, y, 512, 3);
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(0, y, 512, 3);
  }

  // Fine sandstone speckle
  for (let i = 0; i < 2400; i++) {
    const px = (i * 113) % 512;
    const py = (i * 199) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90,65,40,0.12)' : 'rgba(255,244,222,0.14)';
    ctx.fillRect(px, py, 2, 2);
  }

  return {
    map: registerTexture(textures, c, true, anisotropy, 2, 3),
    bumpMap: registerTexture(textures, b, false, anisotropy, 2, 3),
  };
}

function createTerracottaTileTextures(textures: THREE.Texture[], anisotropy: number) {
  const [c, ctx] = makeCanvas(512, 512);
  const [b, bCtx] = makeCanvas(512, 512);

  ctx.fillStyle = '#a44a2b';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  // Mangalore corrugated terracotta roof tiles
  for (let row = 0; row < 8; row++) {
    const y = row * 64;
    for (let col = 0; col < 16; col++) {
      const x = col * 32;
      const grad = ctx.createLinearGradient(x, y, x + 32, y);
      const vary = ((row * 7 + col * 11) % 5) * 5 - 10;
      grad.addColorStop(0, `rgb(${135 + vary}, ${58 + vary}, ${33 + vary})`);
      grad.addColorStop(0.5, `rgb(${182 + vary}, ${86 + vary}, ${50 + vary})`);
      grad.addColorStop(1, `rgb(${120 + vary}, ${49 + vary}, ${27 + vary})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y + 4, 31, 60);

      const bGrad = bCtx.createLinearGradient(x, y, x + 32, y);
      bGrad.addColorStop(0, '#444444');
      bGrad.addColorStop(0.5, '#e8e8e8');
      bGrad.addColorStop(1, '#444444');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(x, y + 4, 31, 60);
    }
    ctx.fillStyle = 'rgba(42, 16, 8, 0.5)';
    ctx.fillRect(0, y, 512, 5);
    bCtx.fillStyle = '#222222';
    bCtx.fillRect(0, y, 512, 5);
  }

  return {
    map: registerTexture(textures, c, true, anisotropy, 4, 3),
    bumpMap: registerTexture(textures, b, false, anisotropy, 4, 3),
  };
}

function createDecoratedTerracottaTexture(textures: THREE.Texture[], anisotropy: number) {
  const [c, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#b45a36';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle clay horizontal lathe bands
  for (let y = 0; y < 512; y += 3) {
    const alpha = 0.05 + (y % 9) * 0.008;
    ctx.fillStyle = y % 2 === 0 ? `rgba(70,25,10,${alpha})` : `rgba(230,155,105,${alpha})`;
    ctx.fillRect(0, y, 512, 2);
  }

  // Traditional Indian white chalk folk band near shoulder of matka
  ctx.strokeStyle = 'rgba(246, 238, 222, 0.78)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 140);
  ctx.lineTo(512, 140);
  ctx.moveTo(0, 195);
  ctx.lineTo(512, 195);
  ctx.stroke();

  // Geometric folk diamond motifs
  ctx.fillStyle = 'rgba(246, 238, 222, 0.82)';
  for (let x = 16; x < 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 148);
    ctx.lineTo(x + 11, 168);
    ctx.lineTo(x, 188);
    ctx.lineTo(x - 11, 168);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, 168, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  return registerTexture(textures, c, true, anisotropy, 1, 1);
}

function createGirSpeckledTexture(textures: THREE.Texture[], anisotropy: number) {
  const [c, ctx] = makeCanvas(512, 512);
  // Warm chestnut/mahogany Indian Gir cow base
  ctx.fillStyle = '#8b3b1e';
  ctx.fillRect(0, 0, 512, 512);

  // Soft painterly mottled auburn-cream patches typical of Gir cattle
  for (let i = 0; i < 42; i++) {
    const x = (i * 113 + 35) % 512;
    const y = (i * 179 + 20) % 512;
    const rx = 18 + (i % 5) * 9;
    const ry = 12 + (i % 4) * 7;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, rx);
    if (i % 3 === 0) {
      grad.addColorStop(0, 'rgba(232, 214, 188, 0.72)');
      grad.addColorStop(1, 'rgba(232, 214, 188, 0)');
    } else {
      grad.addColorStop(0, 'rgba(116, 46, 20, 0.45)');
      grad.addColorStop(1, 'rgba(116, 46, 20, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 6) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine organic fur grain
  for (let i = 0; i < 1800; i++) {
    const x = (i * 137) % 512;
    const y = (i * 211) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(92, 34, 14, 0.22)' : 'rgba(238, 222, 198, 0.14)';
    ctx.fillRect(x, y, 5, 2);
  }

  return registerTexture(textures, c, true, anisotropy, 1, 1);
}

function createSignboardTexture(textures: THREE.Texture[], anisotropy: number) {
  const [c, ctx] = makeCanvas(1024, 256);

  // Carved dark teak wood background
  ctx.fillStyle = '#3b2414';
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle gold inner border
  ctx.strokeStyle = '#d4a653';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, 988, 220);

  ctx.strokeStyle = 'rgba(212, 166, 83, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 964, 196);

  // Devanagari & English heritage lettering
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#f3d9a4';
  ctx.font = '600 50px Georgia, serif';
  ctx.fillText('महाकाली डेयरी', 512, 92);

  ctx.fillStyle = '#fbf4e4';
  ctx.font = '700 62px Georgia, serif';
  ctx.fillText('MAHAKALI DAIRY', 512, 170);

  return registerTexture(textures, c, true, anisotropy, 1, 1);
}

function createJarLabelTexture(textures: THREE.Texture[], anisotropy: number) {
  const [c, ctx] = makeCanvas(1024, 512);

  // Warm textured cotton paper cream
  ctx.fillStyle = '#f4efe3';
  ctx.fillRect(0, 0, 1024, 512);

  // Fine paper fiber
  for (let i = 0; i < 1800; i++) {
    const x = (i * 97) % 1024;
    const y = (i * 151) % 512;
    ctx.fillStyle = 'rgba(130, 115, 92, 0.08)';
    ctx.fillRect(x, y, 3, 2);
  }

  // Gold hairline frame
  ctx.strokeStyle = '#b6822a';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, 952, 440);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Brand line
  ctx.fillStyle = '#8b6520';
  ctx.font = '600 32px Georgia, serif';
  ctx.fillText('MAHAKALI DAIRY', 512, 108);

  // Divider
  ctx.fillStyle = '#b6822a';
  ctx.fillRect(412, 144, 200, 2);

  // Main title
  ctx.fillStyle = '#1d3b2a';
  ctx.font = '700 84px Georgia, serif';
  ctx.fillText('PURE DESI GHEE', 512, 232);

  // Size line
  ctx.fillStyle = '#1a1d1a';
  ctx.font = '600 40px Georgia, serif';
  ctx.fillText('1 Litre', 512, 326);

  // Method line
  ctx.fillStyle = '#5c615a';
  ctx.font = '500 24px sans-serif';
  ctx.fillText('Traditional Wooden Bilona  ·  Small-Batch Harvest', 512, 396);

  return registerTexture(textures, c, true, anisotropy, 1, 1);
}

function createContactShadowTexture(textures: THREE.Texture[]) {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(16, 14, 10, 0.56)');
  grad.addColorStop(0.55, 'rgba(16, 14, 10, 0.25)');
  grad.addColorStop(1, 'rgba(16, 14, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textures.push(tex);
  return tex;
}

export function createFarmMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): FarmMaterialLibrary {
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const track = <T extends THREE.Material>(mat: T): T => {
    materials.push(mat);
    return mat;
  };

  const grassMap = createGrassTerrainTexture(textures, anisotropy);
  const earthMap = createEarthPathTexture(textures, anisotropy);
  const teak = createTeakWoodTextures(textures, anisotropy);
  const sandstone = createSandstoneTextures(textures, anisotropy);
  const tile = createTerracottaTileTextures(textures, anisotropy);
  const decoratedClayMap = createDecoratedTerracottaTexture(textures, anisotropy);
  const girSpeckledMap = createGirSpeckledTexture(textures, anisotropy);
  const signboardMap = createSignboardTexture(textures, anisotropy);
  const jarLabelMap = createJarLabelTexture(textures, anisotropy);
  const contactShadowMap = createContactShadowTexture(textures);

  return {
    textures,
    materials,
    ground: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: grassMap,
        roughness: 0.94,
        metalness: 0.0,
      }),
    ),
    earthPath: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: earthMap,
        roughness: 0.92,
        metalness: 0.0,
      }),
    ),
    cobblestone: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: sandstone.map,
        bumpMap: sandstone.bumpMap,
        bumpScale: 0.04,
        roughness: 0.86,
        metalness: 0.04,
      }),
    ),
    teakWood: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: teak.map,
        bumpMap: teak.bumpMap,
        bumpScale: 0.03,
        roughness: 0.62,
        metalness: 0.05,
      }),
    ),
    darkWood: track(
      new THREE.MeshStandardMaterial({
        color: 0x4b2e1b,
        bumpMap: teak.bumpMap,
        bumpScale: 0.025,
        roughness: 0.72,
        metalness: 0.04,
      }),
    ),
    bamboo: track(
      new THREE.MeshStandardMaterial({
        color: 0xb79b5b,
        roughness: 0.65,
        metalness: 0.02,
      }),
    ),
    sandstone: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: sandstone.map,
        bumpMap: sandstone.bumpMap,
        bumpScale: 0.045,
        roughness: 0.85,
        metalness: 0.02,
      }),
    ),
    limePlaster: track(
      new THREE.MeshStandardMaterial({
        color: 0xede5d4,
        roughness: 0.9,
        metalness: 0.0,
      }),
    ),
    terracottaTile: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tile.map,
        bumpMap: tile.bumpMap,
        bumpScale: 0.05,
        roughness: 0.78,
        metalness: 0.02,
      }),
    ),
    terracottaPot: track(
      new THREE.MeshStandardMaterial({
        color: 0xb55934,
        roughness: 0.82,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    ),
    terracottaDecorated: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: decoratedClayMap,
        roughness: 0.8,
        metalness: 0.02,
        side: THREE.DoubleSide,
      }),
    ),
    wroughtIron: track(
      new THREE.MeshStandardMaterial({
        color: 0x262829,
        roughness: 0.42,
        metalness: 0.82,
      }),
    ),
    brass: track(
      new THREE.MeshStandardMaterial({
        color: 0xc99a3e,
        roughness: 0.24,
        metalness: 0.92,
      }),
    ),
    polishedSteel: track(
      new THREE.MeshStandardMaterial({
        color: 0xdce2e8,
        roughness: 0.18,
        metalness: 0.94,
      }),
    ),
    cottonWhite: track(
      new THREE.MeshStandardMaterial({
        color: 0xf4f0e4,
        roughness: 0.92,
        metalness: 0.0,
      }),
    ),
    saffronFabric: track(
      new THREE.MeshStandardMaterial({
        color: 0xd86b24,
        roughness: 0.86,
        metalness: 0.0,
      }),
    ),
    farmerSkin: track(
      new THREE.MeshStandardMaterial({
        color: 0x9c6644,
        roughness: 0.74,
        metalness: 0.0,
      }),
    ),
    girCoatRed: track(
      new THREE.MeshStandardMaterial({
        color: 0x8e3e21,
        roughness: 0.78,
        metalness: 0.02,
      }),
    ),
    girCoatSpeckled: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: girSpeckledMap,
        roughness: 0.78,
        metalness: 0.02,
      }),
    ),
    buffaloCoat: track(
      new THREE.MeshStandardMaterial({
        color: 0x212023,
        roughness: 0.46,
        metalness: 0.08,
      }),
    ),
    hornMaterial: track(
      new THREE.MeshStandardMaterial({
        color: 0x423830,
        roughness: 0.45,
        metalness: 0.08,
      }),
    ),
    hoofMaterial: track(
      new THREE.MeshStandardMaterial({
        color: 0x2a2521,
        roughness: 0.6,
        metalness: 0.05,
      }),
    ),
    hayMaterial: track(
      new THREE.MeshStandardMaterial({
        color: 0xc8a454,
        roughness: 0.95,
        metalness: 0.0,
      }),
    ),
    milkLiquid: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xfcf9f0,
        roughness: 0.14,
        metalness: 0.0,
        clearcoat: 0.65,
        clearcoatRoughness: 0.15,
      }),
    ),
    curdThick: track(
      new THREE.MeshStandardMaterial({
        color: 0xf6eedb,
        roughness: 0.42,
        metalness: 0.0,
      }),
    ),
    butterMakkhan: track(
      new THREE.MeshStandardMaterial({
        color: 0xfbf0cc,
        roughness: 0.32,
        metalness: 0.0,
      }),
    ),
    gheeLiquid: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xe6a119,
        emissive: 0x6b3f04,
        emissiveIntensity: 0.25,
        roughness: 0.12,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
    ),
    gheeGranularCore: track(
      new THREE.MeshStandardMaterial({
        color: 0xd98a0e,
        emissive: 0x4f2800,
        emissiveIntensity: 0.14,
        roughness: 0.34,
        metalness: 0.04,
      }),
    ),
    jarGlass: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff8ea,
        roughness: 0.06,
        metalness: 0.0,
        transmission: isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: isSoftwareGl ? 0.22 : 1.0,
        ior: 1.52,
        thickness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        depthWrite: false,
      }),
    ),
    jarLabel: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: jarLabelMap,
        roughness: 0.82,
        metalness: 0.0,
      }),
    ),
    signboard: track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: signboardMap,
        roughness: 0.65,
        metalness: 0.08,
      }),
    ),
    marigoldOrange: track(
      new THREE.MeshStandardMaterial({
        color: 0xe66f18,
        roughness: 0.78,
        metalness: 0.0,
      }),
    ),
    marigoldGold: track(
      new THREE.MeshStandardMaterial({
        color: 0xf2b526,
        roughness: 0.74,
        metalness: 0.0,
      }),
    ),
    emberGlow: track(
      new THREE.MeshStandardMaterial({
        color: 0xff6a1a,
        emissive: 0xff4500,
        emissiveIntensity: 1.8,
        roughness: 0.5,
      }),
    ),
    travertine: track(
      new THREE.MeshStandardMaterial({
        color: 0xe5dac5,
        bumpMap: sandstone.bumpMap,
        bumpScale: 0.015,
        roughness: 0.72,
        metalness: 0.02,
      }),
    ),
    contactShadow: track(
      new THREE.MeshBasicMaterial({
        map: contactShadowMap,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    ),
    dispose: () => {
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
