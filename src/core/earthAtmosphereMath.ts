/**
 * Relative optical air mass X (dimensionless), geometric elevation h in degrees.
 * Young (1994), Applied Optics 33, 1108-1110, doi:10.1364/AO.33.001108.
 * Valid on [0,90]. Clamp outside the domain before taking sin(h) = cos(z_true).
 * X = (1.002432 c^2 + 0.148386 c + 0.0096467) /
 *     (c^3 + 0.149864 c^2 + 0.0102963 c + 0.000303978), c = sin(h).
 * Refraction is implicit in this fit. Never feed it apparent coordinates.
 */
export function earthAirmassYoung1994(hTrueDeg: number): number {
  if (!Number.isFinite(hTrueDeg)) return 1;
  const c = Math.sin(Math.max(0, Math.min(90, hTrueDeg)) * Math.PI / 180);
  return ((1.002432 * c + 0.148386) * c + 0.0096467) /
    (((c + 0.149864) * c + 0.0102963) * c + 0.000303978);
}

/**
 * Relative X for APPARENT elevation in degrees, valid and clamped to [0,90].
 * Kasten & Young (1989), Applied Optics 28, 4735-4738, doi:10.1364/AO.28.004735.
 * X = 1 / [sin(h pi/180) + 0.50572 (h + 6.07995)^(-1.6364)].
 * Only the sine takes radians. The empirical offset is in degrees.
 */
export function earthAirmassKastenYoung1989(hAppDeg: number): number {
  if (!Number.isFinite(hAppDeg)) return 1;
  const h = Math.max(0, Math.min(90, hAppDeg));
  return 1 / (Math.sin(h * Math.PI / 180) + 0.50572 * (h + 6.07995) ** -1.6364);
}

/**
 * Relative air column P/P0 for nonnegative station pressure (hPa).
 * Fallback for terrestrial sites (altitude in m) is the isothermal barometric
 * law H = R_specific T/g at 288.15 K, approximately 8434.5 m. Sea-level
 * reference 1013.25 hPa (ISO 2533 standard atmosphere). Ignores lapse rate.
 */
export function earthPressureScale(altMeters = 0, pressureHpa?: number): number {
  if (pressureHpa !== undefined && Number.isFinite(pressureHpa)) return Math.max(0, pressureHpa) / 1013.25;
  return Number.isFinite(altMeters) ? Math.exp(-Math.max(0, altMeters) / 8434.5) : 1;
}

/** Linear V-band extinction in mag, kV in mag per sea-level air mass.
 * deltaMag = kV (P/P0) (X - 1) for relative X >= 1.
 * Default subtracts one vertical column. Set zenithRelative=false for total loss.
 */
export function earthExtinctionMag(x: number, pressureScale = 1, kV = 0.20, zenithRelative = true): number {
  if (!Number.isFinite(x) || !Number.isFinite(pressureScale) || !Number.isFinite(kV)) return 0;
  return kV * pressureScale * (zenithRelative ? x - 1 : x);
}

/** Flux ratio 10^(-0.4 deltaMag), Pogson (1856), MNRAS 17, 12-15, doi:10.1093/mnras/17.1.12. */
export function pogsonTransmission(deltaMag: number): number {
  if (!Number.isFinite(deltaMag)) return 1;
  return Math.exp(-0.4 * Math.LN10 * deltaMag);
}

/** Artistic sky palette coordinate only. The Young fit is slightly above 1 at zenith. */
export function earthAirmassToHorizonGradient(airmass: number): number {
  if (!Number.isFinite(airmass) || airmass <= 0) return 0;
  return Math.max(0, Math.min(1, Math.log10(airmass / earthAirmassYoung1994(90))));
}

/** Separate artistic optical depths, expressed as equivalent horizon dimming in mag.
 * Looking Glass types 2 Mars, 3 Titan, 4 Venus, 5 Pluto/Triton. No Earth fit.
 */
export function planetaryHorizonMag(atmoType: number): number {
  switch (atmoType) {
    case 2: return 1.5;
    case 3: return 5;
    case 4: return 8;
    case 5: return 0.25;
    default: return 0;
  }
}
