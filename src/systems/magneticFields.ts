import * as THREE from 'three';
import { LineBasicNodeMaterial, MeshBasicNodeMaterial } from 'three/webgpu';
import {
  acos,
  asin,
  atan,
  attribute,
  cos,
  float,
  fract,
  normalize,
  positionLocal,
  sin,
  smoothstep,
  uniform,
  varying,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { tslValueNoise2D, tslValueNoise3D } from '../materials/tsl/commonNodes';
import { Logger } from '../utils/logger';

/**
 * Creates a magnetic field visualization for a celestial body.
 *
 * @param {Object} bodyData - The data object for the planet or moon
 * @param {number} radius - The radius of the body in scene units
 * @returns {THREE.Group} The group containing the magnetic field lines
 */
export function createMagneticField(
  bodyData: { magneticField?: { strength: number; tilt: number; color: number } },
  radius: number
) {
  if (!bodyData.magneticField) return null;

  const { strength, tilt, color } = bodyData.magneticField;
  const group = new THREE.Group();
  group.name = 'MagneticField';

  // Number of field lines
  const numLines = 16;
  const segments = 64;

  // Material for the field lines
  const material = new THREE.LineBasicMaterial({
    color: color,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
  });

  // Generate field lines
  for (let i = 0; i < numLines; i++) {
    const angle = (i / numLines) * Math.PI * 2;

    // Create multiple loops per angle for volume
    for (let scale = 1.5; scale <= 3.0; scale += 0.5) {
      const points = [];

      // Dipole field equation approximation
      // r = L * sin^2(theta)
      // L is the "shell parameter" (distance at equator)

      // Adjust L based on strength parameter
      // Strength now represents the approximate size in planetary radii.
      // We create shells from 50% to 100% of that size.
      // scale goes from 1.5 to 3.0 (4 steps).
      // We map this to 0.5 * strength to 1.0 * strength.
      const normalizedScale = scale / 3.0; // 0.5 to 1.0
      const L = radius * strength * normalizedScale;

      for (let j = 0; j <= segments; j++) {
        // Theta goes from 0 to PI (pole to pole)
        // Avoid exactly 0 and PI to prevent singularities
        const theta = 0.1 + (j / segments) * (Math.PI - 0.2);

        const r = L * Math.sin(theta) ** 2;

        // Convert spherical to cartesian
        // x = r * sin(theta) * cos(phi)
        // y = r * sin(theta) * sin(phi)
        // z = r * cos(theta)
        // We align the dipole axis with Y initially

        const x = r * Math.sin(theta) * Math.cos(angle);
        const z = r * Math.sin(theta) * Math.sin(angle);
        const y = r * Math.cos(theta);

        points.push(new THREE.Vector3(x, y, z));
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, material);
      // Disable raycasting on magnetic field lines so huge magnetospheres (e.g. Jupiter 65x radii)
      // never intercept planet/star hover tooltips or clicks even when invisible.
      line.raycast = () => {};
      group.add(line);
    }
  }

  // Apply tilt
  // Tilt is usually given relative to the rotation axis
  if (tilt) {
    const tiltRadians = tilt * (Math.PI / 180);
    group.rotation.z = tiltRadians; // Tilt around Z axis
  }

  // Initial visibility
  group.visible = false;

  return group;
}

/**
 * Creates a basic dipole magnetic field for the Sun (without solar wind).
 * This represents the Sun's magnetic field in the corona (~5-10 solar radii).
 *
 * @param {THREE.Mesh} sunMesh - The Sun mesh
 * @returns {THREE.Group} The group containing the field lines
 */
export function createSunMagneticFieldBasic(_sunMesh: THREE.Mesh) {
  const group = new THREE.Group();
  group.name = 'SunMagneticFieldBasic';

  const sunRadius = 5.0;

  // Store time offset for animation
  group.userData.timeOffset = Math.random() * 1000;

  // Material with TSL shader for differential rotation and boiling wobble
  const uTime = uniform(0.0);
  group.userData.shaderUniforms = { uTime };
  const tubeMaterial = new MeshBasicNodeMaterial({
    color: 0xffffaa, // Yellow (Lighter)
    transparent: true,
    opacity: 0.9,
  });
  const sphereNormal = normalize(positionLocal);
  const uCoord = float(0.5).add(atan(sphereNormal.z, sphereNormal.x).div(6.2831853));
  const vCoord = float(0.5).add(asin(sphereNormal.y).div(3.14159265));
  const timeScale = uTime.mul(0.15);
  const n1 = tslValueNoise2D(vec2(uCoord.mul(25.0).add(timeScale), vCoord.mul(25.0).add(timeScale))).mul(2.0).sub(1.0);
  const n2 = tslValueNoise2D(vec2(uCoord.mul(30.0).sub(timeScale.mul(0.5)), vCoord.mul(30.0).sub(timeScale.mul(0.5)))).mul(2.0).sub(1.0);
  tubeMaterial.positionNode = positionLocal.add(vec3(n1, n2, n1.mul(n2)).mul(0.05));

  // --- Texture-Based Generation ---

  const sunTexturePath = `${import.meta.env.BASE_URL}assets/textures/midres/sun.webp`;

  // Load texture data for CPU access
  const loadTexturePixelData = (url: string): Promise<ImageData> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, img.width, img.height);
        Logger.log('Sun texture loaded for magnetic fields:', img.width, img.height);
        resolve(imgData);
      };
      img.onerror = (e) => {
        Logger.error('Error loading sun texture:', e);
        reject(e);
      };
      img.src = url;
    });
  };

  // Main generation function (async)
  const generateFields = async () => {
    let imgData: ImageData;
    try {
      imgData = await loadTexturePixelData(sunTexturePath);
    } catch (e) {
      Logger.error('Failed to load sun texture for magnetic fields:', e);
      return;
    }

    const { width, height, data } = imgData;

    // Calculate current simulation time for initial alignment

    // We need debugGeo for generation, so we keep the geometry but don't add the mesh
    const debugGeo = new THREE.SphereGeometry(sunRadius, 64, 64);

    // --- DEBUG: Sampling Points (Geometry Based) ---
    // Use actual geometry vertices to ensure UV match
    // --- Generation Loop (Geometry-Based) ---
    // Use the Debug Sphere's geometry to ensure perfect alignment with the heatmap

    const threshold = 0.45;
    let loopsCreated = 0;

    const positions = debugGeo.attributes.position;
    const uvs = debugGeo.attributes.uv;
    const count = positions.count;

    Logger.log(`[MagneticFields] Starting generation. Vertices: ${count}, Threshold: ${threshold}`);

    // 1. Collect Valid Seeds (High Intensity Points)
    const validSeeds = [];

    for (let i = 0; i < count; i++) {
      const u = uvs.getX(i);
      const v = uvs.getY(i);

      let px = Math.floor(u * width) % width;
      if (px < 0) px += width;

      let py = Math.floor((1 - v) * height);
      if (py < 0) py = 0;
      if (py >= height) py = height - 1;

      const pixelIndex = (py * width + px) * 4;
      const intensity =
        (data[pixelIndex] + data[pixelIndex + 1] + data[pixelIndex + 2]) / (3 * 255);

      if (intensity >= threshold) {
        validSeeds.push({
          index: i,
          pos: new THREE.Vector3(positions.getX(i), positions.getY(i), positions.getZ(i)),
          intensity: intensity,
          uv: { u, v },
        });
      }
    }

    Logger.log(`[MagneticFields] Found ${validSeeds.length} valid seeds.`);

    // Shuffle seeds to randomize connections
    for (let i = validSeeds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [validSeeds[i], validSeeds[j]] = [validSeeds[j], validSeeds[i]];
    }

    // Spatial hashing for collision detection
    const occupiedVoxels = new Set();
    const voxelSize = 0.1 * sunRadius; // Increased to 0.5 units for stricter separation
    const getVoxelKey = (p: THREE.Vector3) => {
      const vx = Math.floor(p.x / voxelSize);
      const vy = Math.floor(p.y / voxelSize);
      const vz = Math.floor(p.z / voxelSize);
      return `${vx},${vy},${vz}`;
    };

    // 2. Connect Seeds to Form Loops
    // For each seed, try to find another seed within a certain distance range
    const minDist = sunRadius * 0.1;
    const maxDist = sunRadius * 0.5;
    const maxLoops = 200; // Reduced from 300 to 200
    let rejections = 0;

    for (let i = 0; i < validSeeds.length; i++) {
      if (loopsCreated >= maxLoops) break;

      const startSeed = validSeeds[i];

      // Find a target
      // Simple linear search for now (can be optimized with spatial index if needed)
      // We look ahead in the shuffled list to avoid re-using pairs too often
      let targetSeed = null;

      // Try next 50 candidates
      for (let j = 1; j < 50; j++) {
        const candidateIdx = (i + j) % validSeeds.length;
        const candidate = validSeeds[candidateIdx];

        const dist = startSeed.pos.distanceTo(candidate.pos);
        if (dist > minDist && dist < maxDist) {
          targetSeed = candidate;
          break;
        }
      }

      if (!targetSeed) continue;

      // 3. Generate Loop Geometry (Bezier Curve)
      const startPos = startSeed.pos;
      const endPos = targetSeed.pos;
      const midPoint = startPos.clone().add(endPos).multiplyScalar(0.5).normalize();

      // Height depends on distance
      const dist = startPos.distanceTo(endPos);
      const heightVal = dist * (0.5 + Math.random() * 0.5); // Height is proportional to length
      const peakPos = midPoint.multiplyScalar(sunRadius + heightVal);

      const curvePoints = [];
      const segments = 16; // Smooth loops
      let collision = false;

      // Check collision along the path
      for (let j = 0; j <= segments; j++) {
        const t = j / segments;
        // Quadratic Bezier: (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
        // P0 = start, P1 = peak (control), P2 = end
        // Actually, let's use CatmullRom with 3 points: Start, Peak, End
        // Or just interpolate manually for a nice arch

        // Simple Quadratic Bezier interpolation
        const p1 = startPos.clone().lerp(peakPos, t);
        const p2 = peakPos.clone().lerp(endPos, t);
        const pt = p1.lerp(p2, t);

        const key = getVoxelKey(pt);
        if (occupiedVoxels.has(key)) {
          collision = true;
          break;
        }
        curvePoints.push(pt);
      }

      if (collision) {
        rejections++;
        continue;
      }

      // Mark voxels as occupied
      for (const pt of curvePoints) {
        occupiedVoxels.add(getVoxelKey(pt));
      }

      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const tubeRadius = 0.008 + Math.random() * 0.007;
      const geometry = new THREE.TubeGeometry(curve, segments, tubeRadius, 4, false);

      const mesh = new THREE.Mesh(geometry, tubeMaterial);
      group.add(mesh);

      loopsCreated++;
    }
    Logger.log(
      `[MagneticFields] Created ${loopsCreated} loops. Rejected ${rejections} due to collision.`
    );
    // 3. Generate Open Field Lines (Red/Green)
    // These represent open field lines extending into space
    // We use the remaining seeds or just sample from validSeeds

    // 3. Generate Open Field Lines (Red/Green)
    // These represent open field lines extending into space

    const numOpenLines = 250; // Increased limit because we filter many out
    const openLineMaterialRed = new THREE.LineBasicMaterial({
      color: 0xff3333,
      transparent: true,
      opacity: 0.6,
    });
    const openLineMaterialGreen = new THREE.LineBasicMaterial({
      color: 0x33ff33,
      transparent: true,
      opacity: 0.6,
    });

    let openLinesCreated = 0;

    // Shuffle seeds again to ensure random sampling
    const openSeeds = [...validSeeds];
    for (let i = openSeeds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [openSeeds[i], openSeeds[j]] = [openSeeds[j], openSeeds[i]];
    }

    for (let i = 0; i < openSeeds.length; i++) {
      if (openLinesCreated >= numOpenLines) break;

      const seed = openSeeds[i];
      const startPos = seed.pos;

      const lat = Math.asin(startPos.y / sunRadius); // -PI/2 to PI/2
      const latDeg = lat * (180 / Math.PI);
      const absLatDeg = Math.abs(latDeg);

      // 1. Reduce density outside polar regions by 90%
      // Polar region defined as > 30 degrees
      const isPolar = absLatDeg > 30;

      if (!isPolar) {
        if (Math.random() < 0.9) continue; // Skip 90% of non-polar lines
      }

      // 2. Strict Hemisphere Colors (100% Separation)
      // North (>= 0) -> Green
      // South (< 0) -> Red
      const isGreen = latDeg >= 0;

      const material = isGreen ? openLineMaterialGreen : openLineMaterialRed;

      // Generate a line extending outwards
      const points = [];
      const length = 5 + Math.random() * 10;
      const segments = 20;

      // Spiral outwards slightly
      const spiralFactor = 0.2;

      for (let j = 0; j <= segments; j++) {
        const t = j / segments;
        const r = sunRadius + t * length;

        // Add some waviness
        const wave = Math.sin(t * 10.0) * 0.1 * t;

        const dir = startPos.clone().normalize();
        // Twist direction slightly
        const axis = new THREE.Vector3(0, 1, 0);
        dir.applyAxisAngle(axis, t * spiralFactor);

        const pos = dir.multiplyScalar(r);
        pos.x += wave;

        points.push(pos);
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, material);
      // Disable raycasting on magnetic field lines so huge magnetospheres (e.g. Jupiter 65x radii)
      // never intercept planet/star hover tooltips or clicks even when invisible.
      line.raycast = () => {};
      group.add(line);

      openLinesCreated++;
    }
  };

  // Start generation
  generateFields();

  // Store active regions for debugging/future use
  // group.userData.activeRegions = activeRegions; // Removed as activeRegions is no longer defined

  // Initial visibility
  group.visible = false;

  return group;
}

/**
 * Creates a realistic, chaotic magnetic field for the Sun using the Parker Spiral model.
 * This represents the solar wind carrying the magnetic field far into space.
 *
 * @param {THREE.Mesh} sunMesh - The Sun mesh
 * @returns {THREE.Group} The group containing the field lines
 */
export function createSunMagneticField(_sunMesh: THREE.Mesh) {
  const group = new THREE.Group();
  group.name = 'MagneticField';

  const numLines = 100; // Reduced from 500 to 100 to avoid "solid ball" look
  const segments = 100; // Segments per line
  const totalVertices = numLines * segments;

  const positions = new Float32Array(totalVertices * 3);
  const lineIndices = new Float32Array(totalVertices);
  const segmentRatios = new Float32Array(totalVertices);

  for (let i = 0; i < numLines; i++) {
    for (let j = 0; j < segments; j++) {
      const index = i * segments + j;

      // We don't need actual positions here, the shader calculates them.
      // But Three.js needs bounding box calculation, so let's put dummy values
      // or just rely on frustum culling being disabled if needed.
      positions[index * 3] = 0;
      positions[index * 3 + 1] = 0;
      positions[index * 3 + 2] = 0;

      lineIndices[index] = i;
      segmentRatios[index] = j / (segments - 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('lineIndex', new THREE.BufferAttribute(lineIndices, 1));
  geometry.setAttribute('segmentRatio', new THREE.BufferAttribute(segmentRatios, 1));

  // Custom TSL Node Material for Parker Spiral turbulent solar wind magnetic field lines
  const uTime = uniform(0.0);
  const uColor = uniform(new THREE.Color(0xffff00));
  const uSunRadius = uniform(5.0);
  const lineIndexAttr = attribute('lineIndex', 'float');
  const segmentRatioAttr = attribute('segmentRatio', 'float');

  const r = uSunRadius.add(segmentRatioAttr.mul(2000.0));
  const phi0 = lineIndexAttr.mul(123.45);
  const theta0 = lineIndexAttr.mul(67.89);
  const phi = phi0.add(r.sub(uSunRadius).mul(0.1));
  const theta = acos(fract(theta0.mul(0.1)).mul(2.0).sub(1.0));
  const x = r.mul(sin(theta)).mul(cos(phi));
  const y = r.mul(cos(theta));
  const z = r.mul(sin(theta)).mul(sin(phi));
  const noisePos = vec3(x.mul(0.05), y.mul(0.05), z.mul(0.05).add(uTime.mul(0.5)));
  const nX = tslValueNoise3D(noisePos).mul(2.0).sub(1.0);
  const nY = tslValueNoise3D(noisePos.add(vec3(100.0))).mul(2.0).sub(1.0);
  const nZ = tslValueNoise3D(noisePos.add(vec3(200.0))).mul(2.0).sub(1.0);
  const spiralPos = vec3(x, y, z).add(vec3(nX, nY, nZ).mul(r.mul(0.05)));
  const fadeStart = smoothstep(0.0, 0.1, segmentRatioAttr);
  const fadeEnd = float(1.0).sub(smoothstep(0.8, 1.0, segmentRatioAttr));
  const vOpacity = varying(float(fadeStart.mul(fadeEnd).mul(0.03)));

  const material = new LineBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }) as LineBasicNodeMaterial & { uniforms: Record<string, { value: unknown }> };
  material.positionNode = spiralPos;
  material.colorNode = vec4(uColor, vOpacity);
  material.uniforms = {
    uTime,
    uColor,
    uSunRadius,
  };

  // Use LineSegments if we wanted disconnected segments, but here we want continuous lines.
  // However, BufferGeometry with 'position' attribute assumes a single continuous line strip
  // unless we use an index buffer or separate objects.
  // To draw multiple separate lines with a single draw call, we can use THREE.LineSegments
  // and duplicate vertices, OR just accept that there's a "jump" line connecting the end
  // of one spiral to the start of the next.
  // Given the chaotic nature and transparency, the jump lines might be visible artifacts.
  // Better approach: Use LineSegments and manually duplicate vertices (start, end) for each segment.

  // Let's rebuild geometry for LineSegments to avoid jump artifacts
  const segmentVertices = new Float32Array(numLines * (segments - 1) * 2 * 3);
  const segmentIndices = new Float32Array(numLines * (segments - 1) * 2);
  const segmentRatiosSeg = new Float32Array(numLines * (segments - 1) * 2);

  let ptrAttr = 0;

  for (let i = 0; i < numLines; i++) {
    for (let j = 0; j < segments - 1; j++) {
      // Vertex 1 (Start of segment)
      segmentIndices[ptrAttr] = i;
      segmentRatiosSeg[ptrAttr] = j / (segments - 1);
      ptrAttr++;

      // Vertex 2 (End of segment)
      segmentIndices[ptrAttr] = i;
      segmentRatiosSeg[ptrAttr] = (j + 1) / (segments - 1);
      ptrAttr++;
    }
  }

  const geometrySegments = new THREE.BufferGeometry();
  geometrySegments.setAttribute('position', new THREE.BufferAttribute(segmentVertices, 3)); // Dummy positions
  geometrySegments.setAttribute('lineIndex', new THREE.BufferAttribute(segmentIndices, 1));
  geometrySegments.setAttribute('segmentRatio', new THREE.BufferAttribute(segmentRatiosSeg, 1));

  const lineSegments = new THREE.LineSegments(geometrySegments, material);
  lineSegments.frustumCulled = false; // Bounds are dynamic/unknown in shader

  group.add(lineSegments);

  // Add userData to access material for updates
  group.userData.material = material;

  return group;
}
