/**
 * @file proceduralSpacecraft.ts
 * @description Museum-grade procedural 3D PBR spacecraft models for crewed historic & modern missions:
 *   - `procedural:apollo_csm_lm` — Docked Apollo Command/Service Module + Lunar Module Stack (Apollo 11, 13, 17)
 *   - `procedural:apollo_csm`    — Solo Apollo Command & Service Module (Apollo 8)
 *   - `procedural:orion_esm`     — NASA Artemis Orion + Airbus/ESA European Service Module & 4 X-Wing Solar Arrays
 *   - `procedural:crew_dragon`   — SpaceX Crew Dragon + Trunk (SuperDraco pods, IDA docking ring, solar trunk & fins)
 *   - `procedural:space_shuttle` — NASA Space Shuttle Orbiter (double-delta wings, black TPS belly, 3 SSME bells)
 *   - `procedural:vostok`        — Vostok 3KA (spherical reentry module, nitrogen-sphere belt, biconical instrument bay)
 *
 * Works identically in both `ModelPreview` (Missions tab 3D viewer) and `probes.ts` (live 3D trajectories),
 * using 100% WebGPU/TSL-safe `MeshStandardMaterial` + CanvasTextures (zero legacy GLSL, zero network fetches).
 */
import * as THREE from 'three';

export const PROCEDURAL_SPACECRAFT_PREFIX = 'procedural:';

export function isProceduralSpacecraftPath(path: string | undefined | null): boolean {
  return typeof path === 'string' && path.startsWith(PROCEDURAL_SPACECRAFT_PREFIX);
}

let cachedSolarTex: THREE.CanvasTexture | null = null;
let cachedGoldFoilTex: THREE.CanvasTexture | null = null;

function getSolarPanelTexture(): THREE.CanvasTexture | null {
  if (cachedSolarTex) return cachedSolarTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Deep photovoltaic navy-indigo silicon wafers
  ctx.fillStyle = '#0c1f48';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle alternating cell sheen
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 4; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#11295c' : '#0e2350';
      ctx.fillRect(x * 64 + 3, y * 32 + 2, 58, 28);
    }
  }
  // Fine metallic silver collector traces
  ctx.strokeStyle = 'rgba(165, 208, 255, 0.34)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 256; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  // Major panel busbars (silver-gold)
  ctx.strokeStyle = 'rgba(218, 200, 145, 0.65)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedSolarTex = tex;
  return tex;
}

function getGoldFoilTexture(): THREE.CanvasTexture | null {
  if (cachedGoldFoilTex) return cachedGoldFoilTex;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#c89628';
  ctx.fillRect(0, 0, 128, 128);
  // Crinkled Kapton MLI facets
  let s = 19690720;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 240; i++) {
    const x = rand() * 128;
    const y = rand() * 128;
    const r = 4 + rand() * 14;
    const lum = 140 + Math.floor(rand() * 100);
    ctx.fillStyle = `rgb(${Math.min(255, lum + 42)}, ${Math.min(230, lum)}, ${Math.max(15, Math.floor(lum * 0.25))})`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * r * 2, y + (rand() - 0.5) * r * 2);
    ctx.lineTo(x + (rand() - 0.5) * r * 2, y + (rand() - 0.5) * r * 2);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedGoldFoilTex = tex;
  return tex;
}

function createMaterials() {
  const solarTex = getSolarPanelTexture();
  const goldTex = getGoldFoilTexture();
  return {
    whiteHull: new THREE.MeshStandardMaterial({
      color: 0xf0f3f7,
      roughness: 0.36,
      metalness: 0.14,
    }),
    silverMetal: new THREE.MeshStandardMaterial({
      color: 0xc9d2dc,
      roughness: 0.28,
      metalness: 0.78,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x303640,
      roughness: 0.48,
      metalness: 0.62,
    }),
    heatShield: new THREE.MeshStandardMaterial({
      color: 0x1b1e24,
      roughness: 0.82,
      metalness: 0.12,
    }),
    goldFoil: new THREE.MeshStandardMaterial({
      color: 0xe3b13a,
      ...(goldTex ? { map: goldTex } : {}),
      roughness: 0.34,
      metalness: 0.82,
    }),
    solarBlue: new THREE.MeshStandardMaterial({
      color: 0x4a78c8,
      ...(solarTex ? { map: solarTex } : {}),
      roughness: 0.24,
      metalness: 0.45,
      side: THREE.DoubleSide,
    }),
    glassDark: new THREE.MeshStandardMaterial({
      color: 0x0d1b2c,
      roughness: 0.12,
      metalness: 0.88,
      emissive: new THREE.Color(0x143356),
      emissiveIntensity: 0.35,
    }),
    engineBell: new THREE.MeshStandardMaterial({
      color: 0x3b3532,
      roughness: 0.42,
      metalness: 0.75,
      side: THREE.DoubleSide,
    }),
    accentBlue: new THREE.MeshStandardMaterial({
      color: 0x2f74d0,
      roughness: 0.4,
      metalness: 0.25,
    }),
  };
}

/** Builds the Apollo Command & Service Module aligned along +Y (nose at +Y, SPS bell at -Y). */
function buildApolloCSM(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const csm = new THREE.Group();
  csm.name = 'ApolloCSM';

  // 1. Cylindrical Service Module (SM)
  const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.15, 28), mats.silverMetal);
  sm.position.y = -0.35;
  csm.add(sm);

  // 4 dark radiator panels around SM circumference
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const rad = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.35, 0.04), mats.darkMetal);
    rad.position.set(Math.cos(a) * 0.945, -0.35, Math.sin(a) * 0.945);
    rad.rotation.y = -a + Math.PI / 2;
    csm.add(rad);
  }

  // 4 quad RCS thruster clusters around upper SM
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const pod = new THREE.Group();
    pod.position.set(Math.cos(a) * 1.0, 0.28, Math.sin(a) * 1.0);
    pod.rotation.y = -a;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.28, 0.14), mats.darkMetal);
    pod.add(base);
    // 4 mini thruster cones
    const dirs: Array<[number, number, number, number, number]> = [
      [0, 0.16, 0, 0, 0],
      [0, -0.16, 0, Math.PI, 0],
      [0, 0, 0.11, Math.PI / 2, 0],
      [0, 0, -0.11, -Math.PI / 2, 0],
    ];
    for (const [x, y, z, rx, rz] of dirs) {
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8), mats.silverMetal);
      nozzle.position.set(x, y, z);
      nozzle.rotation.set(rx, 0, rz);
      pod.add(nozzle);
    }
    csm.add(pod);
  }

  // Aft heat-shield ring + large flared SPS main engine bell
  const aftPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.78, 0.18, 28), mats.darkMetal);
  aftPlate.position.y = -1.5;
  csm.add(aftPlate);

  const bellPts = [
    new THREE.Vector2(0.18, 0.0),
    new THREE.Vector2(0.26, -0.22),
    new THREE.Vector2(0.44, -0.68),
    new THREE.Vector2(0.58, -1.15),
  ];
  const spsBell = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 28), mats.engineBell);
  spsBell.position.y = -1.55;
  csm.add(spsBell);

  // Iconic 4-dish S-Band High-Gain Antenna boom mounted on SM aft rim
  const hgaGroup = new THREE.Group();
  hgaGroup.position.set(0.78, -1.42, 0.32);
  hgaGroup.rotation.set(0.45, 0.2, -0.85);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), mats.silverMetal);
  boom.position.y = -0.45;
  hgaGroup.add(boom);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const dish = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), mats.silverMetal);
    dish.position.set(Math.cos(a) * 0.22, -0.95, Math.sin(a) * 0.22);
    dish.rotation.x = Math.PI;
    hgaGroup.add(dish);
  }
  csm.add(hgaGroup);

  // 2. Conical Command Module (CM)
  const cmHeatShield = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.95, 0.14, 28), mats.heatShield);
  cmHeatShield.position.y = 0.78;
  csm.add(cmHeatShield);

  const cmCone = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.97, 1.38, 28), mats.silverMetal);
  cmCone.position.y = 1.54;
  csm.add(cmCone);

  // Crew hatch + 2 angled cockpit windows
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.4, 0.05), mats.darkMetal);
  hatch.position.set(0, 1.38, 0.72);
  hatch.rotation.x = -0.44;
  csm.add(hatch);
  for (const sx of [-0.26, 0.26]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.04), mats.glassDark);
    win.position.set(sx, 1.65, 0.56);
    win.rotation.set(-0.44, sx > 0 ? 0.35 : -0.35, 0);
    csm.add(win);
  }

  // Forward docking tunnel & probe tip
  const dockCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.22, 20), mats.darkMetal);
  dockCollar.position.y = 2.3;
  csm.add(dockCollar);
  const dockProbe = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 12), mats.silverMetal);
  dockProbe.position.y = 2.52;
  csm.add(dockProbe);

  return csm;
}

/** Builds the Apollo Lunar Module (LM) with Ascent Stage, crinkled gold-foil Descent Stage & 4 landing legs. */
function buildApolloLM(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const lm = new THREE.Group();
  lm.name = 'ApolloLM';

  // Octagonal crinkled gold-foil Descent Stage
  const descent = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.92, 0.82, 8), mats.goldFoil);
  descent.position.y = 0.72;
  lm.add(descent);

  // Descent engine bell pointing away (+Y in docked nose-to-nose configuration)
  const descBell = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.16, 0.45, 18), mats.engineBell);
  descBell.position.y = 1.32;
  lm.add(descBell);

  // 4 splayed landing gear struts + circular footpads
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const legGroup = new THREE.Group();
    legGroup.rotation.y = a;
    const mainStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 8), mats.goldFoil);
    mainStrut.position.set(1.12, 1.15, 0);
    mainStrut.rotation.z = -0.58;
    legGroup.add(mainStrut);
    const diagStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.92, 6), mats.silverMetal);
    diagStrut.position.set(0.95, 0.72, 0);
    diagStrut.rotation.z = 0.72;
    legGroup.add(diagStrut);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 14), mats.goldFoil);
    pad.position.set(1.52, 1.66, 0);
    legGroup.add(pad);
    lm.add(legGroup);
  }

  // Faceted Ascent Stage (dark grey + silver thermal panels + triangular windows)
  const ascentCore = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.76, 0.88, 8), mats.darkMetal);
  ascentCore.position.y = -0.14;
  lm.add(ascentCore);
  const ascentCabin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.78), mats.silverMetal);
  ascentCabin.position.set(0, -0.16, 0.16);
  lm.add(ascentCabin);
  for (const sx of [-0.22, 0.22]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.05), mats.glassDark);
    win.position.set(sx, -0.14, 0.56);
    lm.add(win);
  }

  // Rendezvous radar dish on ascent stage
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.06, 0.1, 14), mats.whiteHull);
  dish.position.set(0, -0.58, 0.42);
  dish.rotation.x = Math.PI / 2;
  lm.add(dish);

  // Docking tunnel matching CM nose
  const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.22, 16), mats.darkMetal);
  tunnel.position.y = -0.68;
  lm.add(tunnel);

  return lm;
}

/** Builds NASA Artemis Orion Crew Module + Airbus/ESA European Service Module with 4 canted X-Wing solar arrays. */
function buildOrionESM(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const root = new THREE.Group();
  root.name = 'ArtemisOrionESM';

  // 1. European Service Module (cylindrical dark silver + white radiator ribs)
  const esm = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 1.55, 28), mats.darkMetal);
  esm.position.y = -0.55;
  root.add(esm);

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const rad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 0.05), mats.whiteHull);
    rad.position.set(Math.cos(a) * 1.02, -0.55, Math.sin(a) * 1.02);
    rad.rotation.y = -a + Math.PI / 2;
    root.add(rad);
  }

  // Main AJ10 Orbital Maneuvering Engine bell + 8 auxiliary thrusters
  const mainBell = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.38, 0.72, 20), mats.engineBell);
  mainBell.position.y = -1.65;
  root.add(mainBell);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const aux = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.22, 10), mats.silverMetal);
    aux.position.set(Math.cos(a) * 0.72, -1.4, Math.sin(a) * 0.72);
    root.add(aux);
  }

  // 2. Iconic 4 Canted X-Wing Solar Arrays (swept ~22° aft like Artemis I & II!)
  const wingAngles = [0.55, Math.PI - 0.55, Math.PI + 0.55, Math.PI * 2 - 0.55];
  for (const a of wingAngles) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(Math.cos(a) * 1.04, -0.45, Math.sin(a) * 1.04);
    wingPivot.rotation.y = -a;
    wingPivot.rotation.z = -0.32; // Signature Artemis swept-back X angle

    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), mats.silverMetal);
    boom.rotation.z = Math.PI / 2;
    boom.position.x = 0.25;
    wingPivot.add(boom);

    // 3 articulated solar panel segments per wing
    for (let s = 0; s < 3; s++) {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.68), mats.solarBlue);
      seg.position.x = 0.96 + s * 1.01;
      wingPivot.add(seg);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.022, 0.71), mats.silverMetal);
      frame.position.x = seg.position.x;
      wingPivot.add(frame);
    }
    root.add(wingPivot);
  }

  // 3. Crew Module Adapter + Avcoat Heat Shield + Conical Orion Crew Module
  const adapter = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.04, 0.36, 28), mats.silverMetal);
  adapter.position.y = 0.4;
  root.add(adapter);

  const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.16, 0.14, 28), mats.heatShield);
  heatShield.position.y = 0.64;
  root.add(heatShield);

  const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.18, 1.32, 28), mats.silverMetal);
  cm.position.y = 1.36;
  root.add(cm);

  // Subtle NASA blue stripe & 4 cockpit windows
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.82, 0.12, 28), mats.accentBlue);
  stripe.position.y = 1.44;
  root.add(stripe);

  for (let i = 0; i < 4; i++) {
    const a = (i - 1.5) * 0.42;
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.04), mats.glassDark);
    win.position.set(Math.sin(a) * 0.72, 1.56, Math.cos(a) * 0.72);
    win.rotation.set(-0.48, a, 0);
    root.add(win);
  }

  // Forward Docking System ring
  const dockRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 10, 24), mats.whiteHull);
  dockRing.position.y = 2.08;
  dockRing.rotation.x = Math.PI / 2;
  root.add(dockRing);

  return root;
}

/** Builds SpaceX Crew Dragon Endeavour + Solar/Radiator Trunk with SuperDraco pods & 4 fins. */
function buildCrewDragon(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const root = new THREE.Group();
  root.name = 'SpaceXCrewDragon';

  // 1. Cylindrical Trunk (white radiator front half + dark-blue solar panels back half)
  const trunkWhite = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 1.0, 1.85, 28, 1, false, -Math.PI / 2, Math.PI),
    mats.whiteHull
  );
  trunkWhite.position.y = -0.82;
  root.add(trunkWhite);

  const trunkSolar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.015, 1.015, 1.82, 28, 1, false, Math.PI / 2, Math.PI),
    mats.solarBlue
  );
  trunkSolar.position.y = -0.82;
  root.add(trunkSolar);

  const trunkRim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.035, 10, 32), mats.darkMetal);
  trunkRim.position.y = -1.74;
  trunkRim.rotation.x = Math.PI / 2;
  root.add(trunkRim);

  // 4 aerodynamic launch-abort stability fins on Trunk
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.55, 0.045), mats.whiteHull);
    fin.position.set(Math.cos(a) * 1.14, -0.85, Math.sin(a) * 1.14);
    fin.rotation.y = -a;
    root.add(fin);
  }

  // 2. PICA-X Black Heat Shield Skirt
  const heatShield = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 1.01, 0.22, 32), mats.heatShield);
  heatShield.position.y = 0.2;
  root.add(heatShield);

  // 3. Sculpted Ogive Crew Dragon Pressure Hull (LatheGeometry)
  const capsuleProfile = [
    new THREE.Vector2(1.03, 0.0),
    new THREE.Vector2(1.02, 0.35),
    new THREE.Vector2(0.95, 0.78),
    new THREE.Vector2(0.82, 1.25),
    new THREE.Vector2(0.64, 1.68),
    new THREE.Vector2(0.45, 1.98),
    new THREE.Vector2(0.36, 2.08),
  ];
  const capsule = new THREE.Mesh(new THREE.LatheGeometry(capsuleProfile, 32), mats.whiteHull);
  capsule.position.y = 0.3;
  root.add(capsule);

  // 4 sleek SuperDraco thruster nacelles around lower capsule
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.72, 12), mats.whiteHull);
    pod.position.set(Math.cos(a) * 0.99, 0.68, Math.sin(a) * 0.99);
    pod.rotation.z = Math.cos(a) * 0.14;
    pod.rotation.x = -Math.sin(a) * 0.14;
    root.add(pod);
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), mats.heatShield);
    port.position.set(Math.cos(a) * 1.07, 0.42, Math.sin(a) * 1.07);
    port.rotation.y = -a + Math.PI / 2;
    root.add(port);
  }

  // Crew Dragon black stripe + tinted windows
  const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.05), mats.darkMetal);
  hatch.position.set(0, 1.12, 0.91);
  hatch.rotation.x = -0.22;
  root.add(hatch);
  for (const a of [-0.55, 0.55]) {
    const win = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 14), mats.glassDark);
    win.position.set(Math.sin(a) * 0.88, 1.38, Math.cos(a) * 0.88);
    win.rotation.set(Math.PI / 2 - 0.28, 0, -a);
    root.add(win);
  }

  // Exposed IDA Docking Ring + Hinged Nosecone Cap (open orbital configuration!)
  const idaRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 24), mats.silverMetal);
  idaRing.position.y = 2.42;
  idaRing.rotation.x = Math.PI / 2;
  root.add(idaRing);

  const noseCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.37, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    mats.whiteHull
  );
  noseCap.position.set(0, 2.55, -0.42);
  noseCap.rotation.x = -1.65;
  root.add(noseCap);

  return root;
}

/** Builds NASA Space Shuttle Orbiter (STS-1 Columbia) with double-delta wings, black TPS belly & 3 SSME bells. */
function buildSpaceShuttle(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const root = new THREE.Group();
  root.name = 'SpaceShuttleOrbiter';

  // Fuselage body (+Z nose, -Z engines, +Y dorsal)
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 2.85, 20), mats.whiteHull);
  fuselage.rotation.x = Math.PI / 2;
  root.add(fuselage);

  // Black TPS thermal belly
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.2, 2.8), mats.heatShield);
  belly.position.set(0, -0.36, 0.0);
  root.add(belly);

  // Nose cone + carbon nose cap + cockpit windows
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.95, 20), mats.whiteHull);
  nose.rotation.x = Math.PI / 2;
  nose.position.z = 1.9;
  root.add(nose);
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), mats.heatShield);
  noseTip.position.z = 2.34;
  root.add(noseTip);
  const cockpit = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.24), mats.glassDark);
  cockpit.position.set(0, 0.28, 1.56);
  cockpit.rotation.x = 0.42;
  root.add(cockpit);

  // Double-delta wings sweeping cleanly aft toward the tail (ExtrudeGeometry in XY -> rotated onto XZ)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0.42, 0.9);
  wingShape.lineTo(0.75, 0.25);
  wingShape.lineTo(1.95, -0.95);
  wingShape.lineTo(1.95, -1.32);
  wingShape.lineTo(0.42, -1.36);
  wingShape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.08, bevelEnabled: false });
  for (const sx of [1, -1]) {
    const w = new THREE.Mesh(wingGeo, mats.whiteHull);
    w.rotation.x = Math.PI / 2;
    w.scale.x = sx;
    w.position.y = -0.24;
    root.add(w);
    const wUnder = new THREE.Mesh(wingGeo, mats.heatShield);
    wUnder.rotation.x = Math.PI / 2;
    wUnder.scale.x = sx;
    wUnder.position.y = -0.27;
    root.add(wUnder);
  }

  // Vertical tail stabilizer
  const tailShape = new THREE.Shape();
  tailShape.moveTo(0, 0);
  tailShape.lineTo(-0.78, 0);
  tailShape.lineTo(-1.12, 1.15);
  tailShape.lineTo(-0.72, 1.15);
  tailShape.closePath();
  const tail = new THREE.Mesh(
    new THREE.ExtrudeGeometry(tailShape, { depth: 0.07, bevelEnabled: false }),
    mats.whiteHull
  );
  tail.rotation.y = Math.PI / 2;
  tail.position.set(-0.035, 0.36, -0.58);
  root.add(tail);

  // 3 SSME Main Engine Bells + 2 OMS Pods
  const engineOffsets: Array<[number, number]> = [
    [0, 0.14],
    [-0.22, -0.14],
    [0.22, -0.14],
  ];
  for (const [ex, ey] of engineOffsets) {
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.4, 14), mats.engineBell);
    bell.rotation.x = Math.PI / 2;
    bell.position.set(ex, ey, -1.58);
    root.add(bell);
  }
  for (const ox of [-0.36, 0.36]) {
    const oms = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.62, 12), mats.whiteHull);
    oms.rotation.x = Math.PI / 2;
    oms.position.set(ox, 0.28, -1.25);
    root.add(oms);
  }

  // Rotate so nose points along +Y (consistent with our capsules & ModelPreview framing)
  root.rotation.x = -Math.PI / 2;
  const wrapper = new THREE.Group();
  wrapper.add(root);
  return wrapper;
}

/** Builds Vostok 3KA (Yuri Gagarin / Valentina Tereshkova) spherical capsule + biconical instrument module. */
function buildVostok3KA(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const root = new THREE.Group();
  root.name = 'Vostok3KA';

  // Iconic spherical reentry capsule
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 22), mats.silverMetal);
  sphere.position.y = 0.78;
  root.add(sphere);

  // Porthole Vzor optical orientator + hatch
  const porthole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.08, 16), mats.glassDark);
  porthole.position.set(0, 0.92, 0.92);
  porthole.rotation.x = Math.PI / 2;
  root.add(porthole);

  // Ring of 12 pressurized nitrogen/oxygen gas spheres around the waist
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mats.whiteHull);
    tank.position.set(Math.cos(a) * 0.88, -0.15, Math.sin(a) * 0.88);
    root.add(tank);
  }

  // Biconical Instrument Module + TDU-1 retro-rocket nozzle
  const coneUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 1.02, 0.55, 24), mats.darkMetal);
  coneUpper.position.y = -0.52;
  root.add(coneUpper);
  const coneLower = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.52, 0.88, 24), mats.silverMetal);
  coneLower.position.y = -1.22;
  root.add(coneLower);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.42, 16), mats.engineBell);
  nozzle.position.y = -1.82;
  root.add(nozzle);

  // 4 signature sweeping telemetry whip antennas
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 1.45, 6), mats.silverMetal);
    ant.position.set(Math.cos(a) * 1.15, 0.18, Math.sin(a) * 1.15);
    ant.rotation.z = -Math.cos(a) * 0.62;
    ant.rotation.x = Math.sin(a) * 0.62;
    root.add(ant);
  }

  return root;
}

/**
 * Builds NASA New Horizons (Pluto & Arrokoth flyby probe):
 * iconic triangular gold-foil "grand piano" bus, large 2.1m white High-Gain Antenna dish on +Y,
 * black finned GPHS-RTG power boom, LORRI telescope aperture, and SWAP/PEPSSI instruments.
 */
function buildNewHorizons(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const root = new THREE.Group();
  root.name = 'NewHorizons';

  // 1. Iconic triangular gold-foil Kapton "grand piano" spacecraft bus
  const busShape = new THREE.Shape();
  busShape.moveTo(0, 1.12);
  busShape.lineTo(1.18, -0.78);
  busShape.lineTo(-1.18, -0.78);
  busShape.closePath();
  const busGeo = new THREE.ExtrudeGeometry(busShape, {
    depth: 0.68,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  const bus = new THREE.Mesh(busGeo, mats.goldFoil);
  bus.rotation.x = -Math.PI / 2;
  bus.position.y = -0.34;
  root.add(bus);

  // Structural silver side ribs & thermal louvers
  const louver = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.08), mats.silverMetal);
  louver.position.set(0, 0, -0.82);
  root.add(louver);

  // 2. Massive 2.1m White High-Gain Antenna (HGA) parabolic dish on +Y (DoubleSide so visible from every angle!)
  const dishMat = mats.whiteHull.clone();
  dishMat.side = THREE.DoubleSide;
  const dishPts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.45, 0.06),
    new THREE.Vector2(0.92, 0.22),
    new THREE.Vector2(1.26, 0.44),
  ];
  const dish = new THREE.Mesh(new THREE.LatheGeometry(dishPts, 36), dishMat);
  dish.position.y = 0.42;
  root.add(dish);

  // Dish collar & sub-reflector tripod feed horn
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.22, 20), mats.darkMetal);
  collar.position.y = 0.38;
  root.add(collar);

  const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.26, 16), mats.silverMetal);
  feedHorn.position.y = 1.24;
  root.add(feedHorn);

  const lga = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.32, 10), mats.whiteHull);
  lga.position.y = 1.52;
  root.add(lga);

  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.96, 6), mats.silverMetal);
    strut.position.set(Math.cos(a) * 0.44, 0.9, Math.sin(a) * 0.44);
    strut.rotation.z = Math.cos(a) * 0.45;
    strut.rotation.x = -Math.sin(a) * 0.45;
    root.add(strut);
  }

  // 3. Signature black finned GPHS-RTG nuclear power cylinder projecting from the triangle apex
  const rtgGroup = new THREE.Group();
  rtgGroup.position.set(0, -0.05, 1.38);
  rtgGroup.rotation.x = Math.PI / 2 - 0.14;
  const rtgMount = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.36, 12), mats.silverMetal);
  rtgMount.position.y = -0.58;
  rtgGroup.add(rtgMount);
  const rtgBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.28, 16), mats.heatShield);
  rtgBody.position.y = 0.2;
  rtgGroup.add(rtgBody);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.18, 0.025), mats.darkMetal);
    fin.position.set(Math.cos(a) * 0.27, 0.2, Math.sin(a) * 0.27);
    fin.rotation.y = -a;
    rtgGroup.add(fin);
  }
  root.add(rtgGroup);

  // 4. LORRI long-range optical telescope + Ralph/Alice/SWAP science suite
  const lorri = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.52, 18), mats.darkMetal);
  lorri.position.set(-0.68, 0.12, -0.45);
  lorri.rotation.z = Math.PI / 2;
  root.add(lorri);
  const lorriLens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 16), mats.glassDark);
  lorriLens.position.set(-0.95, 0.12, -0.45);
  lorriLens.rotation.z = Math.PI / 2;
  root.add(lorriLens);

  const swap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.28), mats.silverMetal);
  swap.position.set(0.74, 0.16, -0.48);
  root.add(swap);

  // Aft Star-48 adapter ring (-Y)
  const aftRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 24), mats.silverMetal);
  aftRing.position.y = -0.38;
  aftRing.rotation.x = Math.PI / 2;
  root.add(aftRing);

  return root;
}

/**
 * Builds NASA Project Mercury spacecraft (Friendship 7 / Mercury-Atlas 6):
 * iconic matte-dark corrugated titanium conical capsule, recovery/antenna tower (+Y),
 * strapped silver retropack across the blunt heat shield (-Y), and pilot viewport.
 */
function buildMercuryCapsule(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const root = new THREE.Group();
  root.name = 'MercuryCapsule';

  // Blunt fiberglass/resin ablative heat shield (-Y)
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.88, 0.18, 28), mats.heatShield);
  shield.position.y = -0.95;
  root.add(shield);

  // Strapped silver retropack + 3 titanium retaining straps
  const retro = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.28, 18), mats.silverMetal);
  retro.position.y = -1.16;
  root.add(retro);
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3;
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.96), mats.silverMetal);
    strap.position.set(Math.sin(a) * 0.46, -1.07, Math.cos(a) * 0.46);
    strap.rotation.y = a;
    strap.rotation.x = -0.18;
    root.add(strap);
  }

  // Main René 41 dark corrugated titanium conical cabin
  const cabin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.95, 1.56, 28), mats.darkMetal);
  cabin.position.y = -0.08;
  root.add(cabin);

  // Vertical metallic corrugation ribs around lower cone
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.48, 0.03), mats.silverMetal);
    rib.position.set(Math.cos(a) * 0.66, -0.08, Math.sin(a) * 0.66);
    rib.rotation.y = -a;
    rib.rotation.z = 0.36;
    root.add(rib);
  }

  // Pilot trapezoidal window & white "UNITED STATES" roll band
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.06), mats.glassDark);
  win.position.set(0, 0.12, 0.63);
  win.rotation.x = -0.36;
  root.add(win);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.51, 0.16, 28), mats.whiteHull);
  band.position.y = 0.42;
  root.add(band);

  // Upper recovery compartment + antenna canister (+Y)
  const recovery = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.62, 24), mats.darkMetal);
  recovery.position.y = 0.98;
  root.add(recovery);
  const antCanister = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.48, 20), mats.whiteHull);
  antCanister.position.y = 1.52;
  root.add(antCanister);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.28, 12), mats.silverMetal);
  beacon.position.y = 1.88;
  root.add(beacon);

  return root;
}

/**
 * Builds CNSA Shenzhou 3-module crewed spacecraft (Shenzhou 5):
 * forward cylindrical orbital module (+Y) with small solar wings, bell-shaped reentry module,
 * and aft propulsion/service module (-Y) with dual large photovoltaic wings.
 */
function buildShenzhou(mats: ReturnType<typeof createMaterials>): THREE.Group {
  const root = new THREE.Group();
  root.name = 'ShenzhouSpacecraft';

  // 1. Aft Propulsion / Service Module (-Y)
  const service = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 1.38, 28), mats.darkMetal);
  service.position.y = -1.25;
  root.add(service);
  const aftRing = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.78, 0.24, 28), mats.whiteHull);
  aftRing.position.y = -1.85;
  root.add(aftRing);

  // 4 main orbital maneuvering engine nozzles
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 0.24, 12), mats.engineBell);
    bell.position.set(Math.cos(a) * 0.32, -2.06, Math.sin(a) * 0.32);
    root.add(bell);
  }

  // Dual large main solar wings on Service Module
  for (const sx of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8), mats.silverMetal);
    strut.rotation.z = Math.PI / 2;
    strut.position.set(sx * 1.05, -1.25, 0);
    root.add(strut);
    for (let s = 0; s < 3; s++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.03, 0.82), mats.solarBlue);
      panel.position.set(sx * (1.72 + s * 0.94), -1.25, 0);
      root.add(panel);
    }
  }

  // 2. Central Bell-Shaped Reentry Module
  const reentryPts = [
    new THREE.Vector2(0.78, 0.0),
    new THREE.Vector2(0.76, 0.38),
    new THREE.Vector2(0.64, 0.82),
    new THREE.Vector2(0.46, 1.08),
  ];
  const reentry = new THREE.Mesh(new THREE.LatheGeometry(reentryPts, 28), mats.whiteHull);
  reentry.position.y = -0.55;
  root.add(reentry);

  const viewport = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 14), mats.glassDark);
  viewport.position.set(0, -0.05, 0.72);
  viewport.rotation.x = Math.PI / 2;
  root.add(viewport);

  // 3. Forward Cylindrical Orbital Module (+Y) + secondary solar wings
  const orbital = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 1.18, 28), mats.whiteHull);
  orbital.position.y = 1.15;
  root.add(orbital);
  const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.66, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.45), mats.silverMetal);
  noseCap.position.y = 1.62;
  root.add(noseCap);
  const dockRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 10, 20), mats.darkMetal);
  dockRing.position.y = 2.24;
  dockRing.rotation.x = Math.PI / 2;
  root.add(dockRing);

  for (const sx of [-1, 1]) {
    const miniWing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.025, 0.44), mats.solarBlue);
    miniWing.position.set(sx * 1.28, 1.15, 0);
    root.add(miniWing);
  }

  return root;
}

/**
 * Synchronously builds a named procedural 3D spacecraft Group for `'procedural:<id>'` paths.
 */
export function buildProceduralSpacecraft(modelPath: string): THREE.Group | null {
  if (!isProceduralSpacecraftPath(modelPath)) return null;
  const key = modelPath.slice(PROCEDURAL_SPACECRAFT_PREFIX.length).trim().toLowerCase();
  const mats = createMaterials();

  switch (key) {
    case 'apollo_csm_lm': {
      const stack = new THREE.Group();
      stack.name = 'ApolloCSMLMStack';
      const csm = buildApolloCSM(mats);
      csm.position.y = -1.35;
      const lm = buildApolloLM(mats);
      lm.position.y = 1.98;
      stack.add(csm);
      stack.add(lm);
      return stack;
    }
    case 'apollo_csm':
      return buildApolloCSM(mats);
    case 'orion_esm':
      return buildOrionESM(mats);
    case 'crew_dragon':
      return buildCrewDragon(mats);
    case 'space_shuttle':
      return buildSpaceShuttle(mats);
    case 'vostok':
      return buildVostok3KA(mats);
    case 'new_horizons':
      return buildNewHorizons(mats);
    case 'mercury_capsule':
      return buildMercuryCapsule(mats);
    case 'shenzhou':
      return buildShenzhou(mats);
    default:
      return null;
  }
}
