/**
 * Generate Star Data (V3 — AT-HYG v4.0 + HYG v4.4 + IAU WGSN)
 *
 * Produces compact WRST v2 binary chunks (16 bytes/star) and sparse string-table
 * metadata JSONs for White Rabbit's chunked starfield renderer.
 *
 * Data sources:
 * 1. AT-HYG v4.0 reduced_m11 (Gaia DR3 3D positions & parallaxes, ~875k stars to mag 11
 *    plus all nearby stars within 100 LY).
 * 2. HYG v4.4 (Johnson V apparent magnitudes & B-V color indices for bright Hipparcos stars).
 * 3. IAU WGSN official proper star names (iau_proper_stars.csv).
 *
 * Usage:
 *   node scripts/generate_star_data.js [--cache-dir E:\Stars]
 */

import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '../public/assets');
const ASSETS_DIR = path.join(__dirname, '../public/assets');
const PATCH_FILE = path.join(__dirname, 'patched_distances.json');

// Default cache directory: prefer E:\Stars on Windows if it exists to keep repo lean
const cliCacheIdx = process.argv.indexOf('--cache-dir');
const DEFAULT_CACHE = fs.existsSync('E:\\Stars')
  ? 'E:\\Stars'
  : path.join(__dirname, '.star_cache');
const CACHE_DIR =
  cliCacheIdx !== -1 && process.argv[cliCacheIdx + 1]
    ? path.resolve(process.argv[cliCacheIdx + 1])
    : DEFAULT_CACHE;

const SOURCES = {
  athyg: {
    url: 'https://codeberg.org/astronexus/athyg/media/branch/main/data/subsets/athyg_40_reduced_m11.csv.gz',
    file: path.join(CACHE_DIR, 'athyg_40_reduced_m11.csv.gz'),
  },
  hyg: {
    url: 'https://codeberg.org/astronexus/hyg/media/branch/main/data/hyg/CURRENT/hyg_v44.csv.gz',
    file: path.join(CACHE_DIR, 'hyg_v44.csv.gz'),
  },
  iau: {
    url: 'https://raw.githubusercontent.com/cyschneck/iau-star-names/main/iau_proper_stars.csv',
    file: path.join(CACHE_DIR, 'iau_proper_stars.csv'),
  },
};

// Binary format constants (WRST v2)
const WRST_MAGIC = 0x54535257; // 'WRST'
const WRST_VERSION = 2;
const WRST_HEADER_BYTES = 16;
const WRST_STRIDE_BASE = 16;
const WRST_STRIDE_VEL = 24;
const WRST_FLAG_HAS_VELOCITY = 1;
const CI_UNKNOWN = -32768;

// Chunk definitions (strictly sorted by mag inside each chunk)
const CHUNK_CONFIG = [
  { id: 0, maxMag: 6.5, hasVelocity: true, description: 'Naked Eye + Asterisms + IAU Named + Nearby (<=5 pc)' },
  { id: 1, maxMag: 8.0, hasVelocity: true, description: 'Binocular (6.5 - 8.0 mag)' },
  { id: 2, maxMag: 9.5, hasVelocity: true, description: 'Small Telescope (8.0 - 9.5 mag)' },
  { id: 3, maxMag: 10.5, hasVelocity: false, description: 'Deep Sky (9.5 - 10.5 mag)' },
  { id: 4, maxMag: 99.0, hasVelocity: false, description: 'Ultra Deep (10.5 - 11.0 mag + Nearby <=100 LY)' },
];

// Patch missing or mismatched HR numbers for specific stars required by asterisms_lines_all.json
const HR_MISSING_PATCH = {
  111365: 8559, // Kappa Aquarii
  8832: 545, // Gamma1 Arietis
  71795: 5478, // Kappa2 Bootis
  8964: 596, // Xi2 Ceti
  36848: 2949, // k1 Puppis
};

const MAX_VALID_DIST_PC = 25000.0; // Allow real Gaia DR3 distances across the Milky Way, reject 100k pc sentinels
const NEARBY_CHUNK0_PC = 5.0; // Include iconic solar neighbors (Proxima, Barnard's Star, etc.) in Chunk 0

/**
 * Simple RFC-4180 CSV line parser (handles quoted commas cleanly)
 */
function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

/**
 * Download with redirect support
 */
async function downloadFile(url, dest) {
  if (fs.existsSync(dest)) {
    return;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  console.log(`Downloading ${url} -> ${dest}`);

  const fetchWithRedirect = (currentUrl, depth = 0) =>
    new Promise((resolve, reject) => {
      if (depth > 5) return reject(new Error('Too many redirects'));
      https
        .get(currentUrl, { headers: { 'User-Agent': 'white-rabbit-star-catalog' } }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            res.resume();
            return resolve(fetchWithRedirect(res.headers.location, depth + 1));
          }
          if (res.statusCode !== 200) {
            res.resume();
            return reject(new Error(`HTTP ${res.statusCode} for ${currentUrl}`));
          }
          const tmp = `${dest}.part`;
          const out = fs.createWriteStream(tmp);
          res.pipe(out);
          out.on('finish', () => {
            out.close(() => {
              fs.renameSync(tmp, dest);
              resolve();
            });
          });
          out.on('error', (err) => {
            fs.rmSync(tmp, { force: true });
            reject(err);
          });
        })
        .on('error', reject);
    });

  await fetchWithRedirect(url);
}

/**
 * Estimate Johnson B-V color index from spectral type string when photometric B-V is absent
 */
function spectralTypeToBV(spect) {
  if (!spect) return Number.NaN;
  const s = spect.trim().toUpperCase();
  if (!s) return Number.NaN;
  if (s.startsWith('D')) return 0.1;

  const match = s.match(/([OBAFGKM])\s*([0-9](?:\.[0-9])?)?/);
  if (!match) return Number.NaN;

  const cls = match[1];
  const sub = match[2] !== undefined ? Math.min(9.9, Math.max(0, parseFloat(match[2]))) : 5.0;
  const t = sub / 10.0;

  const anchors = {
    O: [-0.33, -0.3],
    B: [-0.3, -0.02],
    A: [-0.02, 0.28],
    F: [0.3, 0.56],
    G: [0.58, 0.8],
    K: [0.81, 1.38],
    M: [1.4, 2.05],
  };

  const [lo, hi] = anchors[cls] ?? [0.58, 0.8];
  let bv = lo + (hi - lo) * t;
  if ((cls === 'G' || cls === 'K' || cls === 'M') && (s.includes('I') || s.includes('III'))) {
    if (s.includes('IA') || s.includes('IB') || /\bI\b/.test(s)) bv += 0.25;
    else if (s.includes('III') || s.includes('II')) bv += 0.12;
  }
  return Math.max(-0.35, Math.min(2.2, bv));
}

/**
 * Stream a CSV or CSV.GZ file line by line
 */
async function streamCsv(filePath, onRow) {
  const input = filePath.endsWith('.gz')
    ? fs.createReadStream(filePath).pipe(zlib.createGunzip())
    : fs.createReadStream(filePath, 'utf8');

  const rl = readline.createInterface({ input, crlfDelay: Infinity });
  let headers = null;

  for await (const line of rl) {
    if (!line) continue;
    if (!headers) {
      headers = parseCsvLine(line).map((h) => h.trim().toLowerCase());
      continue;
    }
    const cols = parseCsvLine(line);
    onRow(cols, headers);
  }
}

/**
 * Load official IAU WGSN proper star names (by HIP, HR, HD)
 */
async function loadIauNames(filePath) {
  const byHip = new Map();
  const byHr = new Map();
  const byHd = new Map();

  let colMap = null;
  await streamCsv(filePath, (cols, headers) => {
    if (!colMap) {
      colMap = {
        name: headers.indexOf('proper names'),
        des: headers.indexOf('designation'),
        hip: headers.indexOf('hip'),
      };
    }
    const name = (cols[colMap.name] || '').trim();
    if (!name) return;

    const hipStr = (cols[colMap.hip] || '').trim();
    if (/^\d+$/.test(hipStr)) {
      byHip.set(parseInt(hipStr, 10), name);
    }

    const des = (cols[colMap.des] || '').trim();
    const hdMatch = des.match(/^HD\s+(\d+)/i);
    if (hdMatch) byHd.set(parseInt(hdMatch[1], 10), name);
    const hrMatch = des.match(/^HR\s+(\d+)/i);
    if (hrMatch) byHr.set(parseInt(hrMatch[1], 10), name);
  });

  console.log(`Loaded IAU WGSN names: ${byHip.size} HIP, ${byHr.size} HR, ${byHd.size} HD`);
  return { byHip, byHr, byHd };
}

/**
 * Load HYG v4.4 Johnson V magnitudes, B-V color indices, and spectral types by HIP / HYG ID
 */
async function loadHygPhotometry(filePath) {
  const byHip = new Map();
  const byHygId = new Map();

  let colMap = null;
  await streamCsv(filePath, (cols, headers) => {
    if (!colMap) {
      colMap = {
        id: headers.indexOf('id'),
        hip: headers.indexOf('hip'),
        mag: headers.indexOf('mag'),
        ci: headers.indexOf('ci'),
        spect: headers.indexOf('spect'),
        proper: headers.indexOf('proper'),
      };
    }

    const mag = parseFloat(cols[colMap.mag]);
    if (Number.isNaN(mag) || mag < -20) return;

    const ci = parseFloat(cols[colMap.ci]);
    const rec = {
      mag,
      ci: Number.isNaN(ci) ? Number.NaN : ci,
      spect: (cols[colMap.spect] || '').trim(),
      proper: (cols[colMap.proper] || '').trim(),
    };

    const hip = parseInt(cols[colMap.hip], 10);
    if (!Number.isNaN(hip) && hip > 0) byHip.set(hip, rec);

    const id = parseInt(cols[colMap.id], 10);
    if (!Number.isNaN(id) && id > 0) byHygId.set(id, rec);
  });

  console.log(`Loaded HYG v4.4 photometry: ${byHip.size} HIP, ${byHygId.size} HYG IDs`);
  return { byHip, byHygId };
}

/**
 * Write one chunk as WRST v2 binary (16 bytes/star) + sparse string-table metadata JSON
 */
function writeChunk(chunk, index) {
  const count = chunk.length;
  const hasVelocity = Boolean(CHUNK_CONFIG[index]?.hasVelocity);
  const stride = hasVelocity ? WRST_STRIDE_VEL : WRST_STRIDE_BASE;
  const flags = hasVelocity ? WRST_FLAG_HAS_VELOCITY : 0;

  // 1. WRST v2 Binary Buffer (16 B/star base, or 24 B/star with 3D velocity in 0.1 km/s)
  const binBuf = Buffer.allocUnsafe(WRST_HEADER_BYTES + count * stride);
  binBuf.writeUInt32LE(WRST_MAGIC, 0);
  binBuf.writeUInt16LE(WRST_VERSION, 4);
  binBuf.writeUInt16LE(stride, 6);
  binBuf.writeUInt32LE(count, 8);
  binBuf.writeUInt32LE(flags, 12);

  // 2. Sparse + String-Table Metadata
  const conTable = [''];
  const conMap = new Map([['', 0]]);
  const specTable = [''];
  const specMap = new Map([['', 0]]);

  const conIndices = new Uint8Array(count);
  const specIndices = new Uint16Array(count);
  let nonEmptySpecCount = 0;
  const named = [];
  const hipPairs = [];
  const hdPairs = [];

  let off = WRST_HEADER_BYTES;
  for (let i = 0; i < count; i++) {
    const s = chunk[i];

    binBuf.writeFloatLE(s.x, off);
    binBuf.writeFloatLE(s.y, off + 4);
    binBuf.writeFloatLE(s.z, off + 8);

    const magMilli = Math.max(-32767, Math.min(32767, Math.round(s.mag * 1000)));
    const ciMilli = Number.isFinite(s.ci)
      ? Math.max(-32767, Math.min(32767, Math.round(s.ci * 1000)))
      : CI_UNKNOWN;

    binBuf.writeInt16LE(magMilli, off + 12);
    binBuf.writeInt16LE(ciMilli, off + 14);
    if (hasVelocity) {
      const vx10 = Math.max(-32767, Math.min(32767, Math.round(s.vx * 10)));
      const vy10 = Math.max(-32767, Math.min(32767, Math.round(s.vy * 10)));
      const vz10 = Math.max(-32767, Math.min(32767, Math.round(s.vz * 10)));
      binBuf.writeInt16LE(vx10, off + 16);
      binBuf.writeInt16LE(vy10, off + 18);
      binBuf.writeInt16LE(vz10, off + 20);
      binBuf.writeUInt16LE(0, off + 22);
    }
    off += stride;

    // Constellation index (0..89 -> uint8)
    let conIdx = conMap.get(s.con);
    if (conIdx === undefined) {
      conIdx = conTable.length;
      conTable.push(s.con);
      conMap.set(s.con, conIdx);
    }
    conIndices[i] = conIdx;

    // Spectral type index (uint16)
    if (s.spect) {
      let spIdx = specMap.get(s.spect);
      if (spIdx === undefined) {
        spIdx = specTable.length;
        specTable.push(s.spect);
        specMap.set(s.spect, spIdx);
      }
      specIndices[i] = spIdx;
      nonEmptySpecCount++;
    }

    if (s.hip > 0) {
      hipPairs.push(i, s.hip);
    }
    if (s.hd > 0) {
      hdPairs.push(i, s.hd);
    }

    // Sparse named entry: only emit if star has HR id, proper name, Bayer, or Flamsteed
    if (s.hasHr || s.name || s.bayer || s.flam) {
      const tuple = [i, s.hasHr ? s.id : 0, s.name || '', s.bayer || '', s.flam || ''];
      while (tuple.length > 2 && (tuple[tuple.length - 1] === '' || tuple[tuple.length - 1] === 0)) {
        tuple.pop();
      }
      named.push(tuple);
    }
  }

  const meta = {
    v: 2,
    count,
    conTable,
    specTable,
    conB64: Buffer.from(conIndices.buffer).toString('base64'),
    named,
  };

  if (hipPairs.length > 0) {
    meta.hipPairsB64 = Buffer.from(new Uint32Array(hipPairs).buffer).toString('base64');
  }
  if (hdPairs.length > 0) {
    meta.hdPairsB64 = Buffer.from(new Uint32Array(hdPairs).buffer).toString('base64');
  }

  // Use dense Uint16 base64 when >20% stars have spectral types; sparse index list otherwise
  if (nonEmptySpecCount > count * 0.2) {
    meta.specB64 = Buffer.from(specIndices.buffer).toString('base64');
  } else {
    const specSparse = [];
    for (let i = 0; i < count; i++) {
      if (specIndices[i] !== 0) {
        specSparse.push(i, specIndices[i]);
      }
    }
    meta.specSparse = specSparse;
  }

  const binPath = path.join(OUTPUT_DIR, `stars_data_${index}.bin`);
  const metaPath = path.join(OUTPUT_DIR, `stars_meta_${index}.json`);
  fs.writeFileSync(binPath, binBuf);
  fs.writeFileSync(metaPath, JSON.stringify(meta));

  return {
    id: index,
    count,
    minMag: Number(chunk[0].mag.toFixed(3)),
    maxMag: Number(chunk[count - 1].mag.toFixed(3)),
    binBytes: binBuf.byteLength,
    metaBytes: fs.statSync(metaPath).size,
    namedEntries: named.length,
    hipCount: hipPairs.length / 2,
    hdCount: hdPairs.length / 2,
  };
}

async function generate() {
  const t0 = Date.now();
  fs.mkdirSync(CACHE_DIR, { recursive: true });

  // 1. Ensure upstream source files exist
  for (const src of Object.values(SOURCES)) {
    await downloadFile(src.url, src.file);
  }

  // 2. Load asterism star requirements & optional distance patches
  const asterismLinesPath = path.join(ASSETS_DIR, 'asterisms_lines_all.json');
  if (!fs.existsSync(asterismLinesPath)) {
    throw new Error(`Asterism lines file not found: ${asterismLinesPath}`);
  }
  const asterismData = JSON.parse(fs.readFileSync(asterismLinesPath, 'utf8'));
  const requiredIDs = new Set();
  for (const lines of Object.values(asterismData)) {
    for (const segment of lines) {
      for (const id of segment) requiredIDs.add(id);
    }
  }
  const patchedDistances = fs.existsSync(PATCH_FILE)
    ? JSON.parse(fs.readFileSync(PATCH_FILE, 'utf8'))
    : {};
  console.log(
    `Required asterism stars: ${requiredIDs.size} | Distance patches: ${Object.keys(patchedDistances).length}`
  );

  // 3. Load IAU WGSN proper names & HYG v4.4 Johnson V / B-V overlay
  const [iauNames, hygPhoto] = await Promise.all([
    loadIauNames(SOURCES.iau.file),
    loadHygPhotometry(SOURCES.hyg.file),
  ]);

  // 4. Stream AT-HYG v4.0 (Gaia DR3)
  console.log(`Streaming AT-HYG v4.0 from ${SOURCES.athyg.file}...`);
  const allStars = [];
  let skippedSun = 0;
  let skippedBadDist = 0;
  let iauNamedCount = 0;
  let hygPhotometryUsed = 0;
  let gaiaDistCount = 0;
  let distBeyond1000 = 0;

  let col = null;
  await streamCsv(SOURCES.athyg.file, (c, headers) => {
    if (!col) {
      col = {
        id: headers.indexOf('id'),
        hyg: headers.indexOf('hyg'),
        hip: headers.indexOf('hip'),
        hd: headers.indexOf('hd'),
        hr: headers.indexOf('hr'),
        bayer: headers.indexOf('bayer'),
        flam: headers.indexOf('flam'),
        con: headers.indexOf('con'),
        proper: headers.indexOf('proper'),
        dist: headers.indexOf('dist'),
        x0: headers.indexOf('x0'),
        y0: headers.indexOf('y0'),
        z0: headers.indexOf('z0'),
        vx: headers.indexOf('vx'),
        vy: headers.indexOf('vy'),
        vz: headers.indexOf('vz'),
        distSrc: headers.indexOf('dist_src'),
        mag: headers.indexOf('mag'),
        ci: headers.indexOf('ci'),
        spect: headers.indexOf('spect'),
      };
    }

    const rawMag = parseFloat(c[col.mag]);
    if (Number.isNaN(rawMag) || rawMag < -20.0) {
      skippedSun++;
      return;
    }

    const athygId = parseInt(c[col.id], 10);
    const hygId = c[col.hyg] ? parseInt(c[col.hyg], 10) : 0;
    const hip = c[col.hip] ? parseInt(c[col.hip], 10) : 0;
    const hd = c[col.hd] ? parseInt(c[col.hd], 10) : 0;
    let hr = c[col.hr] ? parseInt(c[col.hr], 10) : 0;

    if (hip && HR_MISSING_PATCH[hip]) {
      hr = HR_MISSING_PATCH[hip];
    }

    const hasHr = hr > 0;
    const finalId = hasHr ? hr : 100000 + athygId;
    const isRequired = hasHr && requiredIDs.has(finalId);

    // Coordinates (J2000 equatorial parsecs)
    let x = parseFloat(c[col.x0]);
    let y = parseFloat(c[col.y0]);
    let z = parseFloat(c[col.z0]);
    if (Number.isNaN(x) || Number.isNaN(y) || Number.isNaN(z)) {
      skippedBadDist++;
      return;
    }

    const distSrc = (c[col.distSrc] || '').trim();
    let dist = Math.hypot(x, y, z);

    // Apply distance patch only if AT-HYG lacks a real Gaia/Hipparcos parallax
    if ((distSrc === 'N' || dist <= 0 || dist >= MAX_VALID_DIST_PC) && hip && patchedDistances[hip]) {
      if (dist > 0.1) {
        const scale = patchedDistances[hip] / dist;
        x *= scale;
        y *= scale;
        z *= scale;
        dist = patchedDistances[hip];
      }
    }

    if (!isRequired && (distSrc === 'N' || dist <= 0 || dist >= MAX_VALID_DIST_PC)) {
      skippedBadDist++;
      return;
    }
    if (distSrc === 'G_R3' || distSrc === 'G_R2') gaiaDistCount++;
    if (dist > 1000.0) distBeyond1000++;

    // Photometry: prefer HYG v4.4 Johnson V & B-V for bright/Hipparcos stars when available
    const hygRec = (hip && hygPhoto.byHip.get(hip)) || (hygId && hygPhoto.byHygId.get(hygId)) || null;
    let mag = rawMag;
    let ci = parseFloat(c[col.ci]);
    let spect = (c[col.spect] || '').trim();

    if (hygRec) {
      if (rawMag <= 7.5 || !Number.isFinite(rawMag)) {
        mag = hygRec.mag;
        hygPhotometryUsed++;
      }
      if (Number.isFinite(hygRec.ci) && (Number.isNaN(ci) || rawMag <= 7.5)) {
        ci = hygRec.ci;
      }
      if (!spect && hygRec.spect) spect = hygRec.spect;
    }

    // Fallback B-V from spectral type if still missing (e.g. bright saturated stars)
    if (Number.isNaN(ci) && spect) {
      ci = spectralTypeToBV(spect);
    }

    // Official IAU proper name priority: AT-HYG proper -> IAU WGSN lookup -> HYG proper
    let name = (c[col.proper] || '').trim();
    if (!name && hip && iauNames.byHip.has(hip)) name = iauNames.byHip.get(hip);
    if (!name && hr && iauNames.byHr.has(hr)) name = iauNames.byHr.get(hr);
    if (!name && hd && iauNames.byHd.has(hd)) name = iauNames.byHd.get(hd);
    if (!name && hygRec?.proper) name = hygRec.proper;
    if (name) iauNamedCount++;

    const vx = parseFloat(c[col.vx]) || 0;
    const vy = parseFloat(c[col.vy]) || 0;
    const vz = parseFloat(c[col.vz]) || 0;

    allStars.push({
      id: finalId,
      hasHr,
      name,
      bayer: (c[col.bayer] || '').trim(),
      flam: (c[col.flam] || '').trim(),
      con: (c[col.con] || '').trim(),
      hip,
      hd,
      spect,
      mag,
      ci,
      dist,
      x,
      y,
      z,
      vx,
      vy,
      vz,
      isRequired,
      forceChunk0: isRequired || Boolean(name) || dist <= NEARBY_CHUNK0_PC,
    });
  });

  console.log(
    `Parsed ${allStars.length.toLocaleString()} valid stars (skipped ${skippedSun} Sun/invalid, ${skippedBadDist} missing-parallax)`
  );
  console.log(
    `  Gaia DR2/DR3 distances: ${gaiaDistCount.toLocaleString()} | Stars > 1000 pc: ${distBeyond1000.toLocaleString()}`
  );
  console.log(
    `  Named stars (IAU/proper): ${iauNamedCount} | HYG v4.4 Johnson V overlays: ${hygPhotometryUsed.toLocaleString()}`
  );

  // Verify 100% asterism coverage
  const foundReq = new Set();
  for (const s of allStars) {
    if (s.isRequired) foundReq.add(s.id);
  }
  const missingReq = [...requiredIDs].filter((id) => !foundReq.has(id));
  if (missingReq.length > 0) {
    console.warn(`WARNING: ${missingReq.length} asterism stars missing: ${missingReq.join(', ')}`);
  } else {
    console.log(`SUCCESS: All ${requiredIDs.size} asterism stars matched!`);
  }

  // 5. Sort strictly ascending by apparent magnitude
  allStars.sort((a, b) => a.mag - b.mag);

  // 6. Partition into 5 chunks (each chunk remains strictly sorted by mag)
  const chunks = CHUNK_CONFIG.map(() => []);
  for (const s of allStars) {
    if (s.forceChunk0 || s.mag <= CHUNK_CONFIG[0].maxMag) {
      chunks[0].push(s);
    } else if (s.mag <= CHUNK_CONFIG[1].maxMag) {
      chunks[1].push(s);
    } else if (s.mag <= CHUNK_CONFIG[2].maxMag) {
      chunks[2].push(s);
    } else if (s.mag <= CHUNK_CONFIG[3].maxMag) {
      chunks[3].push(s);
    } else {
      chunks[4].push(s);
    }
  }

  // 7. Write all chunks
  const stats = [];
  let totalBin = 0;
  let totalMeta = 0;

  for (let i = 0; i < chunks.length; i++) {
    if (chunks[i].length === 0) continue;
    const st = writeChunk(chunks[i], i);
    stats.push(st);
    totalBin += st.binBytes;
    totalMeta += st.metaBytes;
    console.log(
      `  Chunk ${i}: ${st.count.toLocaleString().padStart(7)} stars | mag [${st.minMag.toFixed(2)}..${st.maxMag.toFixed(2)}] | bin ${(st.binBytes / 1e6).toFixed(2)} MB | meta ${(st.metaBytes / 1e6).toFixed(2)} MB (${st.namedEntries.toLocaleString()} cataloged)`
    );
  }

  // 8. Write manifest for diagnostics & automated tests
  const manifest = {
    version: WRST_VERSION,
    format: 'WRST-v2',
    strideBytes: { withVelocity: WRST_STRIDE_VEL, base: WRST_STRIDE_BASE },
    sources: ['AT-HYG v4.0 (Gaia DR3)', 'HYG v4.4 (Johnson V/B-V)', 'IAU WGSN Proper Names'],
    generatedAt: new Date().toISOString(),
    totalStars: allStars.length,
    namedStars: iauNamedCount,
    gaiaDistances: gaiaDistCount,
    starsBeyond1000Pc: distBeyond1000,
    chunks: stats,
  };
  fs.writeFileSync(path.join(OUTPUT_DIR, 'stars_manifest.json'), JSON.stringify(manifest, null, 2));

  console.log(
    `Done in ${((Date.now() - t0) / 1000).toFixed(1)}s! Total: ${allStars.length.toLocaleString()} stars | bin ${(totalBin / 1e6).toFixed(2)} MB + meta ${(totalMeta / 1e6).toFixed(2)} MB = ${((totalBin + totalMeta) / 1e6).toFixed(2)} MB`
  );
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
