/**
 * @file aliceCockpitInstruments.ts
 * @description High-resolution aviation-grade Canvas 2D instrument renderers mapped live onto
 * the 3D screens & gauges of `alice_cockpit.glb`:
 *  1. `drawAttitudePfd`          -> `SCREEN_PFD`       (Artificial Horizon + Airspeed/Alt Tapes + Stick Pip)
 *  2. `drawNavRadarScope`        -> `SCREEN_RADAR`     (Phosphor Bearing Radar + Interactive Autopilot Softkeys)
 *  3. `drawRabbitCopilotCrt`     -> `SCREEN_CRT_ALICE` (Neon-Green Astronaut Rabbit Emblem + ALICE Status & Tips)
 *  4. `drawMiniLeftMfd`          -> `SCREEN_MINI_LEFT` (Dual Ion-Power/Speed Bars + Mode & Scale Softkeys)
 *  5. `drawBrassChronometerDial` -> `SCREEN_CHRONO`    (Horological Brass Chronometer Dial + Live Warp)
 *  6. `drawAliceNameplate`       -> `SCREEN_ALICE_BADGE` (Brushed Titanium Engraved ALICE Plaque)
 *  7. `drawGazetteFrontPage`     -> `SCREEN_GAZETTE`   (Vintage Folded Broadsheet Front Page)
 */

export interface AttitudePfdState {
  pitchRad: number; // -pi/2 .. +pi/2
  rollRad: number; // -pi .. +pi
  headingDeg: number; // 0 .. 360
  steerX: number; // -1 .. 1 manual virtual stick X
  steerY: number; // -1 .. 1 manual virtual stick Y
  throttle: number; // -1 .. 1
  speedStr: string;
  altStr: string;
  mode: string;
}

export interface RadarBlip {
  /** Normalized horizontal angle (-1 = 90° left, +1 = 90° right) */
  x: number;
  /** Normalized forward/back (-1 = ahead top of scope, +1 = behind bottom of scope) */
  y: number;
  kind: 'sun' | 'target' | 'planet';
  label: string;
}

export interface NavRadarState {
  sweepRad: number;
  blips: readonly RadarBlip[];
  targetName: string;
  targetDistStr: string;
  sunBearingDeg: number;
  destLabel?: string;
  destBadge?: string;
  isGerman?: boolean;
}

export interface RabbitCrtState {
  animClock: number;
  mood: 'curious' | 'excited' | 'calm' | 'alert';
  isThrusting: boolean;
  isWarp: boolean;
  title: string;
  body: string;
  headlampActive: boolean;
  scannerActive: boolean;
}

export interface MiniLeftMfdState {
  throttle: number; // -1..1
  speedNorm: number; // 0..1
  speedStr: string;
  mode: string; // 'orbit' | 'freefly' | 'surface'
  isRealScale: boolean;
  isGerman: boolean;
}

export interface ChronometerDialState {
  dateStr: string; // YYYY-MM-DD
  timeStr: string; // HH:MM:SS
  secondsFrac: number; // 0..60 for analog sweep marker
  warpStr: string;
  paused: boolean;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

/**
 * 1. Primary Flight Display / Artificial Horizon (supports both compact and wide 512x320 3D MFD).
 */
export function drawAttitudePfd(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: AttitudePfdState
): void {
  ctx.clearRect(0, 0, w, h);

  const isWide = w >= 300;
  const cx = w * 0.5;
  const topTapeH = isWide ? 36 : 20;
  const botBarH = isWide ? 34 : 0;
  const cy = topTapeH + (h - topTapeH - botBarH) * 0.5;
  const r = Math.min(w * (isWide ? 0.28 : 0.45), (h - topTapeH - botBarH) * 0.45);

  // Recessed deep aviation navy glass backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#07101c');
  bg.addColorStop(1, '#03080f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Top Heading Compass Tape
  ctx.fillStyle = 'rgba(10, 22, 38, 0.94)';
  ctx.fillRect(0, 0, w, topTapeH);
  ctx.strokeStyle = 'rgba(92, 210, 255, 0.34)';
  ctx.lineWidth = isWide ? 1.5 : 1;
  ctx.beginPath();
  ctx.moveTo(0, topTapeH);
  ctx.lineTo(w, topTapeH);
  ctx.stroke();

  const hdg = ((state.headingDeg % 360) + 360) % 360;
  ctx.font = `700 ${isWide ? 14 : 9.5}px ui-monospace, Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(176, 232, 255, 0.95)';
  const pxPerDeg = isWide ? 3.2 : 1.65;
  const startDeg = Math.floor((hdg - 65) / 15) * 15;
  for (let d = startDeg; d <= hdg + 65; d += 15) {
    const x = cx + (d - hdg) * pxPerDeg;
    if (x < 10 || x > w - 10) continue;
    const norm = ((d % 360) + 360) % 360;
    const lbl =
      norm === 0
        ? 'N'
        : norm === 90
          ? 'E'
          : norm === 180
            ? 'S'
            : norm === 270
              ? 'W'
              : norm % 30 === 0
                ? String(norm).padStart(3, '0')
                : '';
    ctx.strokeStyle = 'rgba(110, 218, 255, 0.5)';
    ctx.beginPath();
    ctx.moveTo(x, topTapeH - 1);
    ctx.lineTo(x, topTapeH - (lbl ? (isWide ? 10 : 6) : isWide ? 6 : 3));
    ctx.stroke();
    if (lbl) ctx.fillText(lbl, x, isWide ? 20 : 11);
  }

  // Center heading readout box
  const boxW = isWide ? 62 : 34;
  const boxH = isWide ? 26 : 15;
  ctx.fillStyle = '#051220';
  ctx.fillRect(cx - boxW * 0.5, isWide ? 4 : 1, boxW, boxH);
  ctx.strokeStyle = '#62e8ff';
  ctx.lineWidth = isWide ? 1.8 : 1;
  ctx.strokeRect(cx - boxW * 0.5, isWide ? 4 : 1, boxW, boxH);
  ctx.fillStyle = '#ebfcff';
  ctx.fillText(String(Math.round(hdg) % 360).padStart(3, '0') + (isWide ? '°' : ''), cx, isWide ? 22 : 12);

  // Side Airspeed/Thrust & Altitude/Distance Tapes (on wide 3D MFD matching reference!)
  if (isWide) {
    const tapeW = 84;
    const tapeY = topTapeH + 14;
    const tapeH = h - topTapeH - botBarH - 28;

    // Left Tape: Speed & Throttle
    ctx.fillStyle = 'rgba(8, 20, 36, 0.78)';
    roundRectPath(ctx, 12, tapeY, tapeW, tapeH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 210, 255, 0.30)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = 'rgba(130, 215, 245, 0.95)';
    ctx.font = '700 11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('VEL', 20, tapeY + 18);
    ctx.fillStyle = '#8ef0ff';
    ctx.font = '700 13px ui-monospace, Consolas, monospace';
    ctx.fillText(state.speedStr.slice(0, 9), 20, tapeY + 38);

    // Vertical thrust gauge strip inside left tape
    const barX = 24;
    const barY = tapeY + 52;
    const barH = tapeH - 72;
    ctx.fillStyle = 'rgba(20, 46, 72, 0.65)';
    ctx.fillRect(barX, barY, 12, barH);
    const midY = barY + barH * 0.5;
    const fillH = -state.throttle * (barH * 0.48);
    ctx.fillStyle = state.throttle < 0 ? '#ff7654' : Math.abs(state.throttle) > 0.75 ? '#66ffd2' : '#42dcff';
    ctx.fillRect(barX + 1, midY, 10, fillH);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(barX - 3, midY);
    ctx.lineTo(barX + 15, midY);
    ctx.stroke();
    ctx.fillStyle = 'rgba(185, 232, 255, 0.95)';
    ctx.font = '700 11px ui-monospace, Consolas, monospace';
    ctx.fillText(`${Math.round(state.throttle * 100)}%`, 42, midY + 4);

    // Right Tape: Altitude / Range & Mode
    const rx = w - tapeW - 12;
    ctx.fillStyle = 'rgba(8, 20, 36, 0.78)';
    roundRectPath(ctx, rx, tapeY, tapeW, tapeH, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 210, 255, 0.30)';
    ctx.stroke();

    ctx.fillStyle = 'rgba(130, 215, 245, 0.95)';
    ctx.font = '700 11px ui-monospace, Consolas, monospace';
    ctx.fillText('DIST', rx + 8, tapeY + 18);
    ctx.fillStyle = '#ffe08a';
    ctx.font = '700 13px ui-monospace, Consolas, monospace';
    ctx.fillText(state.altStr.slice(0, 9), rx + 8, tapeY + 38);

    // Scale tick marks
    ctx.strokeStyle = 'rgba(110, 215, 255, 0.35)';
    for (let i = 0; i < 7; i++) {
      const ty = tapeY + 56 + i * ((tapeH - 86) / 6);
      ctx.beginPath();
      ctx.moveTo(rx + 8, ty);
      ctx.lineTo(rx + (i % 2 === 0 ? 26 : 18), ty);
      ctx.stroke();
    }
    ctx.fillStyle = '#7effd4';
    ctx.font = '700 11px ui-monospace, Consolas, monospace';
    ctx.fillText(state.mode.slice(0, 8), rx + 8, tapeY + tapeH - 12);
  }

  // Circular Artificial Horizon Ball
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.translate(cx, cy);
  ctx.rotate(-state.rollRad);
  const pitchOffset = Math.max(-r * 1.1, Math.min(r * 1.1, (state.pitchRad / (Math.PI * 0.5)) * r * 1.45));

  // Upper celestial cobalt sky & lower warm ochre-umber ecliptic ground (matching reference colors!)
  const skyGrad = ctx.createLinearGradient(0, -r * 1.6 + pitchOffset, 0, pitchOffset);
  skyGrad.addColorStop(0, '#0c3562');
  skyGrad.addColorStop(1, '#2678b2');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-r * 1.6, -r * 2.2 + pitchOffset, r * 3.2, r * 2.2);

  const groundGrad = ctx.createLinearGradient(0, pitchOffset, 0, r * 1.6 + pitchOffset);
  groundGrad.addColorStop(0, '#8a5926');
  groundGrad.addColorStop(1, '#2c190a');
  ctx.fillStyle = groundGrad;
  ctx.fillRect(-r * 1.6, pitchOffset, r * 3.2, r * 2.2);

  // Luminous horizon equator line
  ctx.strokeStyle = '#ffdf88';
  ctx.lineWidth = isWide ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 1.4, pitchOffset);
  ctx.lineTo(r * 1.4, pitchOffset);
  ctx.stroke();

  // Pitch ladder ticks
  ctx.strokeStyle = 'rgba(235, 248, 255, 0.82)';
  ctx.fillStyle = 'rgba(235, 248, 255, 0.85)';
  ctx.font = `700 ${isWide ? 11.5 : 8.5}px ui-monospace, Consolas, monospace`;
  ctx.lineWidth = isWide ? 1.5 : 1.1;
  for (const deg of [-30, -15, 15, 30]) {
    const py = pitchOffset - (deg / 90) * r * 1.45;
    const halfW = Math.abs(deg) === 30 ? r * 0.36 : r * 0.24;
    ctx.beginPath();
    ctx.moveTo(-halfW, py);
    ctx.lineTo(-8, py);
    ctx.moveTo(8, py);
    ctx.lineTo(halfW, py);
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(`${deg > 0 ? '+' : ''}${deg}`, -halfW - 4, py + 4);
  }
  ctx.restore();

  // Outer dial bezel ring & roll bank ticks
  ctx.strokeStyle = 'rgba(130, 224, 255, 0.55)';
  ctx.lineWidth = isWide ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  for (const bankDeg of [-45, -30, -15, 0, 15, 30, 45]) {
    const a = (-90 + bankDeg) * (Math.PI / 180);
    const inner = bankDeg === 0 ? r - (isWide ? 11 : 7) : r - (isWide ? 7 : 4.5);
    ctx.strokeStyle = bankDeg === 0 ? '#ffd479' : 'rgba(195, 238, 255, 0.72)';
    ctx.lineWidth = bankDeg === 0 ? (isWide ? 2.6 : 1.8) : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }

  // Fixed center ALICE aircraft wing reference symbol
  const wSpan = isWide ? 34 : 22;
  const wGap = isWide ? 11 : 7;
  ctx.strokeStyle = '#ffcb57';
  ctx.lineWidth = isWide ? 3.2 : 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - wSpan, cy);
  ctx.lineTo(cx - wGap, cy);
  ctx.lineTo(cx - wGap, cy + (isWide ? 8 : 5));
  ctx.moveTo(cx + wSpan, cy);
  ctx.lineTo(cx + wGap, cy);
  ctx.lineTo(cx + wGap, cy + (isWide ? 8 : 5));
  ctx.stroke();
  ctx.fillStyle = '#ffcb57';
  ctx.beginPath();
  ctx.arc(cx, cy, isWide ? 3.4 : 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Interactive Virtual Flight-Stick deflection indicator when dragging on the PFD!
  if (Math.abs(state.steerX) > 0.02 || Math.abs(state.steerY) > 0.02) {
    const sx = cx + state.steerX * r * 0.72;
    const sy = cy + state.steerY * r * 0.72;
    ctx.strokeStyle = 'rgba(94, 230, 255, 0.9)';
    ctx.lineWidth = isWide ? 2 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.fillStyle = '#5ee6ff';
    ctx.beginPath();
    ctx.arc(sx, sy, isWide ? 6.5 : 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bottom softkey strip on wide 3D PFD (Q Roll / Level / E Roll / Drag Hint)
  if (isWide) {
    const by = h - botBarH;
    ctx.fillStyle = 'rgba(8, 18, 32, 0.95)';
    ctx.fillRect(0, by, w, botBarH);
    ctx.strokeStyle = 'rgba(92, 210, 255, 0.30)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, by);
    ctx.lineTo(w, by);
    ctx.stroke();

    const keys = ['↺ ROLL L', '═ LEVEL', 'ROLL R ↻', 'DRAG STEER'];
    const kw = w / keys.length;
    ctx.font = '700 11px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < keys.length; i++) {
      const kx = i * kw;
      if (i > 0) {
        ctx.strokeStyle = 'rgba(92, 210, 255, 0.22)';
        ctx.beginPath();
        ctx.moveTo(kx, by + 5);
        ctx.lineTo(kx, h - 5);
        ctx.stroke();
      }
      ctx.fillStyle = i === 3 ? 'rgba(130, 220, 255, 0.95)' : '#d4f6ff';
      ctx.fillText(keys[i], kx + kw * 0.5, by + 21);
    }
  }

  // Subtle curved aviation glass sheen
  const sheen = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.5, cy + r * 0.3);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.13)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 2. Astrogation Bearing Radar Scope + Interactive Autopilot Softkeys (supports compact & wide 512x320 3D MFD).
 */
export function drawNavRadarScope(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: NavRadarState
): void {
  ctx.clearRect(0, 0, w, h);

  const isWide = w >= 280;
  const botBarH = isWide ? 44 : 0;
  const cx = isWide ? w * 0.36 : w * 0.5;
  const cy = isWide ? (h - botBarH) * 0.5 : h * 0.5;
  const r = isWide ? Math.min(w * 0.31, (h - botBarH) * 0.43) : Math.min(w, h) * 0.45;

  if (isWide) {
    const bgRect = ctx.createLinearGradient(0, 0, 0, h);
    bgRect.addColorStop(0, '#041410');
    bgRect.addColorStop(1, '#020b09');
    ctx.fillStyle = bgRect;
    ctx.fillRect(0, 0, w, h);
  }

  // Phosphor-green radar circle backdrop
  const bg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
  bg.addColorStop(0, '#082b20');
  bg.addColorStop(1, '#02100d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Concentric range circles & crosshairs
  ctx.strokeStyle = 'rgba(72, 238, 174, 0.28)';
  ctx.lineWidth = isWide ? 1.3 : 1;
  for (const frac of [0.34, 0.68, 1.0]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r * frac, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();

  // Rotating phosphor sweep wedge
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.rotate(state.sweepRad);
  const sweepGrad = ctx.createLinearGradient(0, 0, r, 0);
  sweepGrad.addColorStop(0, 'rgba(84, 255, 194, 0.28)');
  sweepGrad.addColorStop(1, 'rgba(84, 255, 194, 0.02)');
  ctx.fillStyle = sweepGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r, -0.38, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 255, 206, 0.78)';
  ctx.lineWidth = isWide ? 1.8 : 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(r, 0);
  ctx.stroke();
  ctx.restore();

  // Center ALICE nose marker
  const ns = isWide ? 7 : 5;
  ctx.fillStyle = '#a8ffe4';
  ctx.beginPath();
  ctx.moveTo(cx, cy - ns);
  ctx.lineTo(cx - ns * 0.7, cy + ns * 0.8);
  ctx.lineTo(cx + ns * 0.7, cy + ns * 0.8);
  ctx.closePath();
  ctx.fill();

  // Live celestial blips (Sun, Locked Target, Planets)
  ctx.font = `700 ${isWide ? 11 : 8}px ui-monospace, Consolas, monospace`;
  ctx.textAlign = 'center';
  for (const b of state.blips) {
    const bx = cx + Math.max(-0.92, Math.min(0.92, b.x)) * (r - (isWide ? 10 : 6));
    const by = cy + Math.max(-0.92, Math.min(0.92, b.y)) * (r - (isWide ? 10 : 6));
    if (b.kind === 'sun') {
      ctx.fillStyle = '#ffd36b';
      ctx.beginPath();
      ctx.arc(bx, by, isWide ? 5.5 : 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffeab3';
      ctx.fillText('☉', bx, by - (isWide ? 9 : 6));
    } else if (b.kind === 'target') {
      const d = isWide ? 7.5 : 5;
      ctx.strokeStyle = '#5ee6ff';
      ctx.lineWidth = isWide ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(bx, by - d);
      ctx.lineTo(bx + d, by);
      ctx.lineTo(bx, by + d);
      ctx.lineTo(bx - d, by);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#b8f6ff';
      ctx.fillText(b.label.slice(0, 7).toUpperCase(), bx, by + (isWide ? 18 : 13));
    } else {
      ctx.fillStyle = 'rgba(116, 250, 190, 0.78)';
      ctx.beginPath();
      ctx.arc(bx, by, isWide ? 3 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Outer radar scope ring
  ctx.strokeStyle = 'rgba(92, 238, 184, 0.62)';
  ctx.lineWidth = isWide ? 2.2 : 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // Wide 3D MFD: Right Telemetry Column + Bottom Interactive Autopilot Softkey Bar!
  if (isWide) {
    const tx = w * 0.70;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(110, 245, 190, 0.95)';
    ctx.font = '700 11px ui-monospace, Consolas, monospace';
    ctx.fillText('ASTROGATION', tx, 26);

    ctx.strokeStyle = 'rgba(84, 236, 178, 0.30)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, 33);
    ctx.lineTo(w - 14, 33);
    ctx.stroke();

    const rows: Array<[string, string, string]> = [
      ['LOCK', state.targetName.slice(0, 11).toUpperCase(), '#98f6ff'],
      ['DIST', state.targetDistStr.slice(0, 11), '#82ffd4'],
      ['SUN BRG', `${String(Math.round(state.sunBearingDeg) % 360).padStart(3, '0')}°`, '#ffd876'],
    ];
    let ry = 56;
    for (const [k, v, col] of rows) {
      ctx.fillStyle = 'rgba(120, 224, 184, 0.95)';
      ctx.font = '700 10.5px ui-monospace, Consolas, monospace';
      ctx.fillText(k, tx, ry);
      ctx.fillStyle = col;
      ctx.font = '700 15px ui-monospace, Consolas, monospace';
      ctx.fillText(v, tx, ry + 18);
      ry += 46;
    }

    // Selected autopilot course box
    const destLbl = (state.destLabel || state.targetName).slice(0, 12);
    const badge = (state.destBadge || 'NAV').slice(0, 6);
    ctx.fillStyle = 'rgba(10, 40, 32, 0.9)';
    roundRectPath(ctx, tx - 4, ry - 4, w - tx - 10, 44, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 238, 184, 0.48)';
    ctx.stroke();
    ctx.fillStyle = '#6cf4ff';
    ctx.font = '700 10px ui-monospace, Consolas, monospace';
    ctx.fillText(`COURSE · ${badge}`, tx + 4, ry + 12);
    ctx.fillStyle = '#e8fff6';
    ctx.font = '700 14px ui-monospace, Consolas, monospace';
    ctx.fillText(`${destLbl} ▾`, tx + 4, ry + 31);

    // Bottom Interactive Softkey Strip (exact UV zones: 0..0.14 '<', 0.14..0.54 PICKER, 0.54..0.68 '>', 0.68..0.88 FLY, 0.88..1.0 '✨')
    const by = h - botBarH;
    ctx.fillStyle = 'rgba(4, 20, 16, 0.96)';
    ctx.fillRect(0, by, w, botBarH);
    ctx.strokeStyle = 'rgba(84, 240, 180, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, by);
    ctx.lineTo(w, by);
    ctx.stroke();

    const de = Boolean(state.isGerman);
    const segs: Array<[number, number, string, string, string]> = [
      [0.0, 0.14, '‹', '#b8ffe4', 'rgba(16, 54, 42, 0.8)'],
      [0.14, 0.54, `${destLbl.toUpperCase()} ▾`, '#e8fff6', 'rgba(10, 40, 34, 0.9)'],
      [0.54, 0.68, '›', '#b8ffe4', 'rgba(16, 54, 42, 0.8)'],
      [0.68, 0.88, de ? '▶ FLIEGEN' : '▶ FLY', '#ffffff', 'rgba(18, 128, 178, 0.85)'],
      [0.88, 1.0, '✨', '#fff2ff', 'rgba(108, 62, 188, 0.85)'],
    ];
    ctx.textAlign = 'center';
    for (const [u0, u1, lbl, fg, bgFill] of segs) {
      const x0 = u0 * w + 3;
      const sw = (u1 - u0) * w - 6;
      ctx.fillStyle = bgFill;
      roundRectPath(ctx, x0, by + 6, sw, botBarH - 12, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(108, 245, 200, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = fg;
      ctx.font = '700 13px ui-monospace, Consolas, monospace';
      ctx.fillText(lbl, x0 + sw * 0.5, by + 27);
    }
  }
}

/**
 * 3. Retro Phosphor-Green Astronaut White Rabbit & ALICE System CRT (`SCREEN_CRT_ALICE`).
 */
export function drawRabbitCopilotCrt(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: RabbitCrtState
): void {
  ctx.clearRect(0, 0, w, h);

  const isHiRes = w >= 300;
  const s = isHiRes ? 1.85 : 1.0;

  // Deep emerald phosphor CRT backdrop
  const bg = ctx.createRadialGradient(w * 0.45, h * 0.45, 8, w * 0.5, h * 0.5, w * 0.72);
  bg.addColorStop(0, '#0c361e');
  bg.addColorStop(1, '#03120a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle CRT phosphor scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
  const step = isHiRes ? 4 : 3;
  for (let y = 0; y < h; y += step) {
    ctx.fillRect(0, y, w, 1);
  }

  // Glowing Astronaut White Rabbit vector emblem on the left (matching reference CRT!)
  const rx = 38 * s;
  const ry = h * 0.56;
  const earTwitch = Math.sin(state.animClock * (state.isWarp ? 14 : state.isThrusting ? 7 : 2.2)) * 0.12;
  const bob = Math.sin(state.animClock * 2.6) * (1.5 * s);

  ctx.save();
  ctx.translate(rx, ry + bob);
  ctx.scale(s, s);
  ctx.strokeStyle = '#7affb2';
  ctx.fillStyle = 'rgba(78, 255, 158, 0.16)';
  ctx.lineWidth = 1.7;

  // Helmet circle
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, Math.PI * 2);
  ctx.stroke();

  // Ears
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 6, -12);
    ctx.rotate(side * (0.18 + earTwitch));
    ctx.beginPath();
    ctx.ellipse(0, -10, 4.2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head
  ctx.beginPath();
  ctx.arc(0, 2, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  const eyeR = state.isWarp ? 2.6 : 1.9;
  ctx.fillStyle = '#c8ffe0';
  ctx.beginPath();
  ctx.arc(-4.5, 0, eyeR, 0, Math.PI * 2);
  ctx.arc(4.5, 0, eyeR, 0, Math.PI * 2);
  ctx.fill();

  // Tiny nose & smile
  ctx.beginPath();
  ctx.moveTo(-2, 4.5);
  ctx.lineTo(0, 6.2);
  ctx.lineTo(2, 4.5);
  ctx.stroke();
  ctx.restore();

  // Right side: Bold "ALICE" signature title + status + wrapped tip
  const tx = isHiRes ? 138 : 72;
  ctx.textAlign = 'left';

  if (isHiRes) {
    ctx.fillStyle = '#b4ffd6';
    ctx.font = '800 34px "Inter", system-ui, sans-serif';
    ctx.fillText('ALICE', tx, 48);

    ctx.fillStyle = '#72ffa8';
    ctx.font = '700 14px ui-monospace, Consolas, monospace';
    ctx.fillText(state.title.slice(0, 24), tx, 72);

    ctx.strokeStyle = 'rgba(104, 255, 168, 0.36)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tx, 82);
    ctx.lineTo(w - 14, 82);
    ctx.stroke();

    ctx.fillStyle = 'rgba(196, 255, 222, 0.92)';
    ctx.font = '500 15px "Source Sans 3", system-ui, sans-serif';
    const words = state.body.split(' ');
    const maxW = w - tx - 14;
    let line = '';
    let y = 104;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, tx, y);
        line = word;
        y += 20;
        if (y > h - 34) break;
      } else {
        line = test;
      }
    }
    if (line && y <= h - 34) ctx.fillText(line, tx, y);

    ctx.fillStyle = 'rgba(116, 255, 178, 0.8)';
    ctx.font = '700 13px ui-monospace, Consolas, monospace';
    const statusStr = `${state.headlampActive ? 'LAMP:ON' : 'LAMP:--'}  ·  ${state.scannerActive ? 'SCAN:ON' : 'SCAN:--'}`;
    ctx.fillText(statusStr, tx, h - 14);
  } else {
    ctx.fillStyle = '#86ffba';
    ctx.font = '700 9.5px ui-monospace, Consolas, monospace';
    ctx.fillText(state.title.slice(0, 22), tx, 17);
    ctx.strokeStyle = 'rgba(104, 255, 168, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, 22);
    ctx.lineTo(w - 8, 22);
    ctx.stroke();

    ctx.fillStyle = 'rgba(182, 255, 212, 0.9)';
    ctx.font = '500 9.6px "Source Sans 3", system-ui, sans-serif';
    const words = state.body.split(' ');
    const maxW = w - tx - 8;
    let line = '';
    let y = 33;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, tx, y);
        line = word;
        y += 11.5;
        if (y > h - 20) break;
      } else {
        line = test;
      }
    }
    if (line && y <= h - 20) ctx.fillText(line, tx, y);
    ctx.fillStyle = 'rgba(104, 255, 168, 0.95)';
    ctx.font = '700 8.5px ui-monospace, Consolas, monospace';
    ctx.fillText(`${state.headlampActive ? 'LAMP:ON' : 'LAMP:--'} · ${state.scannerActive ? 'SCAN:ON' : 'SCAN:--'}`, tx, h - 6);
  }
}

/**
 * 4. Mid-Left Auxiliary Power, Speed & Flight-Mode Mini-MFD (`SCREEN_MINI_LEFT`).
 */
export function drawMiniLeftMfd(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: MiniLeftMfdState
): void {
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#071424');
  bg.addColorStop(1, '#030a14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = 'rgba(130, 220, 255, 0.95)';
  ctx.font = '700 13px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.isGerman ? 'ANTRIEB & MODUS' : 'DRIVE & MODE', 14, 24);
  ctx.strokeStyle = 'rgba(84, 206, 255, 0.30)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(12, 32);
  ctx.lineTo(w - 12, 32);
  ctx.stroke();

  // Left half: Twin Vertical Glowing Cyan Power/Speed Bars (iconic reference visual!)
  const barTop = 44;
  const barH = h - 84;
  const barW = 36;
  const vals = [Math.min(1, Math.abs(state.throttle)), Math.min(1, Math.max(0.18, state.speedNorm))];
  const lbls = ['THR', 'SPD'];
  for (let i = 0; i < 2; i++) {
    const bx = 22 + i * 58;
    ctx.fillStyle = 'rgba(12, 32, 54, 0.85)';
    roundRectPath(ctx, bx, barTop, barW, barH, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 212, 255, 0.45)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    const fillH = Math.max(6, (barH - 8) * vals[i]);
    const grad = ctx.createLinearGradient(0, barTop + barH, 0, barTop);
    grad.addColorStop(0, '#1aa8e8');
    grad.addColorStop(0.7, '#5aeaff');
    grad.addColorStop(1, '#7cffd4');
    ctx.fillStyle = grad;
    roundRectPath(ctx, bx + 4, barTop + barH - 4 - fillH, barW - 8, fillH, 3);
    ctx.fill();

    ctx.fillStyle = '#b4ecff';
    ctx.font = '700 12px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lbls[i], bx + barW * 0.5, barTop + barH + 20);
  }

  // Right half: Interactive Mode & Scale Soft-Tiles
  const rx = 152;
  const rw = w - rx - 14;
  const modes: Array<[string, string, string]> = [
    ['orbit', 'ORBIT', '#4ee4ff'],
    ['freefly', state.isGerman ? 'FREIFLUG' : 'FREE-FLY', '#ffd25c'],
    ['surface', state.isGerman ? 'LANDUNG' : 'LAND', '#52f69c'],
  ];
  for (let i = 0; i < modes.length; i++) {
    const [mKey, mLbl, col] = modes[i];
    const active = state.mode === mKey;
    const my = 44 + i * 38;
    ctx.fillStyle = active ? 'rgba(26, 98, 146, 0.78)' : 'rgba(10, 26, 46, 0.82)';
    roundRectPath(ctx, rx, my, rw, 30, 6);
    ctx.fill();
    ctx.strokeStyle = active ? col : 'rgba(92, 196, 240, 0.30)';
    ctx.lineWidth = active ? 2 : 1.1;
    ctx.stroke();

    ctx.fillStyle = active ? '#ffffff' : 'rgba(190, 228, 250, 0.78)';
    ctx.font = '700 13px ui-monospace, Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(mLbl, rx + rw * 0.5, my + 20);
  }

  // Bottom Scale & Cruise Speed readout
  const sy = 162;
  ctx.fillStyle = state.isRealScale ? 'rgba(22, 122, 76, 0.78)' : 'rgba(16, 36, 62, 0.85)';
  roundRectPath(ctx, rx, sy, rw, 34, 6);
  ctx.fill();
  ctx.strokeStyle = state.isRealScale ? '#52f69c' : 'rgba(110, 210, 255, 0.40)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#e8fbff';
  ctx.font = '700 12.5px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    state.isRealScale ? (state.isGerman ? '1:1 ECHT' : '1:1 REAL') : state.isGerman ? '500× ÜBERS.' : '500× SCALE',
    rx + rw * 0.5,
    sy + 21
  );
}

/**
 * 5. Round Horological Brass Chronometer Dial (`SCREEN_CHRONO`).
 */
export function drawBrassChronometerDial(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: ChronometerDialState
): void {
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.5;
  const r = Math.min(w, h) * 0.49;

  // Deep obsidian horological watch face
  const bg = ctx.createRadialGradient(cx, cy - r * 0.15, 6, cx, cy, r);
  bg.addColorStop(0, '#141b24');
  bg.addColorStop(0.75, '#090d14');
  bg.addColorStop(1, '#04060a');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Fine gilded chapter ring ticks (60 seconds)
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI * 0.5;
    const isMajor = i % 5 === 0;
    const r0 = r * (isMajor ? 0.82 : 0.88);
    const r1 = r * 0.94;
    ctx.strokeStyle = isMajor ? 'rgba(235, 202, 132, 0.88)' : 'rgba(195, 170, 120, 0.40)';
    ctx.lineWidth = isMajor ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Animated luminous amber seconds pip around the chapter ring
  const secA = (state.secondsFrac / 60) * Math.PI * 2 - Math.PI * 0.5;
  ctx.fillStyle = state.paused ? '#ff7066' : '#ffd164';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(secA) * r * 0.78, cy + Math.sin(secA) * r * 0.78, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Top Warp factor pill
  ctx.textAlign = 'center';
  ctx.fillStyle = state.paused ? '#ff8b80' : '#7effd4';
  ctx.font = '700 17px ui-monospace, Consolas, monospace';
  ctx.fillText(state.warpStr, cx, cy - 36);

  // Center digital chronometer window (matching reference `00:29:45`!)
  roundRectPath(ctx, cx - 76, cy - 22, 152, 42, 7);
  ctx.fillStyle = 'rgba(4, 10, 18, 0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(224, 186, 112, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#fff0c4';
  ctx.font = '800 24px ui-monospace, Consolas, monospace';
  ctx.fillText(state.timeStr.slice(0, 8), cx, cy + 7);

  // Date & UTC below
  ctx.fillStyle = 'rgba(176, 224, 248, 0.85)';
  ctx.font = '700 15px ui-monospace, Consolas, monospace';
  ctx.fillText(state.dateStr, cx, cy + 44);

  ctx.fillStyle = 'rgba(220, 190, 128, 0.65)';
  ctx.font = '700 11px ui-monospace, Consolas, monospace';
  ctx.fillText('⏪  ⏸/▶  ⏩', cx, cy + 68);
}

/**
 * 6. Brushed-Aluminum Engraved "ALICE" Center Chin Nameplate (`SCREEN_ALICE_BADGE`).
 */
export function drawAliceNameplate(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#b9c3cf');
  grad.addColorStop(0.5, '#dde5ee');
  grad.addColorStop(1, '#98a4b4');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal brushed-metal hairline streaks
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  for (let y = 2; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  ctx.strokeStyle = 'rgba(30, 42, 58, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  ctx.fillStyle = '#1b2432';
  ctx.font = '800 32px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A L I C E', w * 0.5, h * 0.53);
}

/**
 * 7. Folded 3D Broadsheet Front Page ("THE COSMIC GAZETTE", `SCREEN_GAZETTE`).
 */
export function drawGazetteFrontPage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dateStr: string
): void {
  // Warm vintage newsprint ivory base
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#eee6d4');
  grad.addColorStop(0.5, '#e2d8c2');
  grad.addColorStop(1, '#d4c9b2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Outer double broadsheet rule
  ctx.strokeStyle = '#2d2720';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 12, w - 28, h - 24);
  ctx.lineWidth = 1;
  ctx.strokeRect(19, 17, w - 38, h - 34);

  // Masthead
  ctx.fillStyle = '#1b1712';
  ctx.font = '900 34px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE COSMIC GAZETTE', w * 0.5, 56);

  // Sub-banner rule
  ctx.strokeStyle = '#332c24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(26, 68);
  ctx.lineTo(w - 26, 68);
  ctx.moveTo(26, 92);
  ctx.lineTo(w - 26, 92);
  ctx.stroke();

  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = '#3a3126';
  ctx.fillText(`TONIGHT IN THE SOLAR SYSTEM  ·  ${dateStr}`, w * 0.5, 84);

  // Left vintage woodcut crescent Moon box (matching reference!)
  ctx.fillStyle = '#172334';
  ctx.fillRect(28, 106, 152, 118);
  ctx.fillStyle = '#f2e8cf';
  ctx.beginPath();
  ctx.arc(96, 165, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#172334';
  ctx.beginPath();
  ctx.arc(112, 157, 34, 0, Math.PI * 2);
  ctx.fill();

  // Crisp newspaper columns & headlines
  ctx.fillStyle = '#221d17';
  ctx.textAlign = 'left';
  ctx.font = '800 18px Georgia, serif';
  ctx.fillText('SOLAR SYSTEM DISPATCH', 196, 124);

  ctx.fillStyle = '#4c4337';
  for (let row = 0; row < 6; row++) {
    const y = 140 + row * 14;
    ctx.fillRect(196, y, row === 5 ? 210 : 284, 5);
  }
  for (let row = 0; row < 5; row++) {
    const y = 240 + row * 14;
    ctx.fillRect(28, y, 152, 5);
    ctx.fillRect(196, y, 134, 5);
    ctx.fillRect(346, y, 134, 5);
  }
}

/** Clickable/display zones of the overhead status strip (fractions of the strip width, left -> right). */
export type OverheadZoneKey = 'ship' | 'target' | 'dist' | 'time' | 'gazette' | 'deck' | 'exit';

export const OVERHEAD_ZONES: ReadonlyArray<{ key: OverheadZoneKey; x0: number; x1: number }> = [
  { key: 'ship', x0: 0.0, x1: 0.155 },
  { key: 'target', x0: 0.155, x1: 0.36 },
  { key: 'dist', x0: 0.36, x1: 0.5 },
  { key: 'time', x0: 0.5, x1: 0.61 },
  { key: 'gazette', x0: 0.61, x1: 0.765 },
  { key: 'deck', x0: 0.765, x1: 0.825 },
  { key: 'exit', x0: 0.825, x1: 1.0 },
];

export function overheadZoneAt(u: number): OverheadZoneKey | null {
  for (const z of OVERHEAD_ZONES) {
    if (u >= z.x0 && u < z.x1) return z.key;
  }
  return null;
}

export interface OverheadStatusState {
  ship: string;
  target: string;
  dist: string;
  time: string;
  gazette: string;
  exit: string;
  deckActive: boolean;
  hoverZone?: OverheadZoneKey | null;
}

/**
 * 8. Overhead canopy status strip (`SCREEN_OVERHEAD`) — the flight status bar integrated into the
 * 3D ceiling pod, styled like the design: dark glass with rounded segment pills.
 */
export function drawOverheadStatus(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  state: OverheadStatusState
): void {
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0b1018');
  bg.addColorStop(1, '#060a10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const values: Record<OverheadZoneKey, string> = {
    ship: state.ship,
    target: state.target,
    dist: state.dist,
    time: state.time,
    gazette: state.gazette,
    deck: '⊞',
    exit: state.exit,
  };
  const pad = Math.max(3, h * 0.12);
  const fontPx = Math.round(h * 0.42);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const z of OVERHEAD_ZONES) {
    const x0 = z.x0 * w + pad * 0.5;
    const x1 = z.x1 * w - pad * 0.5;
    const hovered = state.hoverZone === z.key;
    let fill = 'rgba(22, 34, 50, 0.92)';
    let stroke = 'rgba(110, 170, 220, 0.30)';
    let text = '#cfe6f8';
    if (z.key === 'gazette') {
      fill = hovered ? 'rgba(120, 92, 30, 0.95)' : 'rgba(70, 54, 18, 0.9)';
      stroke = 'rgba(255, 206, 110, 0.6)';
      text = '#ffe3a6';
    } else if (z.key === 'exit') {
      fill = hovered ? 'rgba(140, 34, 48, 0.95)' : 'rgba(84, 20, 30, 0.9)';
      stroke = 'rgba(255, 120, 136, 0.6)';
      text = '#ffd3d9';
    } else if (z.key === 'deck') {
      fill = state.deckActive ? 'rgba(30, 110, 160, 0.95)' : hovered ? 'rgba(30, 70, 104, 0.95)' : 'rgba(20, 44, 66, 0.9)';
      stroke = 'rgba(110, 215, 255, 0.55)';
      text = '#d6f4ff';
    } else if (z.key === 'dist') {
      text = '#9fe8ff';
    } else if (z.key === 'time') {
      text = '#ffd98a';
    } else if (z.key === 'ship') {
      text = '#ffffff';
    }
    roundRectPath(ctx, x0, pad, x1 - x0, h - pad * 2, (h - pad * 2) * 0.32);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = Math.max(1, h * 0.03);
    ctx.strokeStyle = stroke;
    ctx.stroke();

    ctx.fillStyle = text;
    ctx.font = `700 ${fontPx}px ui-monospace, "Cascadia Code", Consolas, monospace`;
    let label = values[z.key];
    const maxW = x1 - x0 - pad * 2;
    while (label.length > 2 && ctx.measureText(label).width > maxW) {
      label = label.slice(0, -1);
    }
    if (z.key === 'ship') {
      ctx.fillStyle = '#4cf59b';
      ctx.beginPath();
      ctx.arc(x0 + pad * 2.2, h * 0.5, h * 0.09, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = text;
      ctx.fillText(label, (x0 + x1) * 0.5 + pad, h * 0.52);
    } else {
      ctx.fillText(label, (x0 + x1) * 0.5, h * 0.52);
    }
  }
}
