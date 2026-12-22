import { CONSTELLATION_NAMES } from '../../data/constellationNames';
import { sunData } from '../../data/sun';
import {
  formatFleetCategoryLabel,
  formatSurfaceCoords,
} from '../../features/spacecraftFleets';
import { t } from '../../i18n';
import type {
  CelestialBodyData,
  DeepSkyObjectData,
  MoonData,
  ObjectHitResult,
  SpacecraftTooltipData,
  StarData,
} from '../../types';
import { formatDecimal, formatGravity, formatScientific } from '../../utils/formatting';
import { Logger } from '../../utils/logger';
import { escapeHtml } from '../../utils/safeHtml';
import { calculatePlanetLiveData, calculateSunLiveData } from './calculations';
import type { LiveData } from './types';

/**
 * HTML Formatting functions for tooltips.
 */

/**
 * Builds HTML tooltip from structured data
 * @param {string} title - Tooltip title
 * @param {Array<{label: string, value: string}>} fields - Array of field objects
 * @param {string} [liveSection] - Optional HTML for live data section
 * @returns {string} HTML string
 */
export function buildTooltip(
  title: string,
  fields: { label: string; value: string }[],
  liveSection: string | null = null
): string {
  let html = `<div class="tooltip-container">`;
  html += `<div class="tooltip-header">${title}</div>`;
  html += `<div class="tooltip-content">`;

  if (fields.length > 0) {
    for (const field of fields) {
      html += `
        <div class="tooltip-row">
          <span class="tooltip-label">${field.label}</span>
          <span class="tooltip-value">${field.value}</span>
        </div>`;
    }
  }

  if (liveSection) {
    html += liveSection;
  }

  html += `</div></div>`;
  return html;
}

function formatLiveDataSection(liveData: LiveData): string {
  let html = `<div class="tooltip-live-section"><span class="tooltip-live-title">Live Data</span>`;

  if (liveData.trueAnomaly) {
    html += `<div class="tooltip-row"><span class="tooltip-label">True Anomaly</span><span class="tooltip-value">${liveData.trueAnomaly}°</span></div>`;
  }
  if (liveData.velocity) {
    html += `<div class="tooltip-row"><span class="tooltip-label">Helio Velocity</span><span class="tooltip-value">${liveData.velocity} km/s</span></div>`;
  }
  if (liveData.distanceAU) {
    html += `<div class="tooltip-row"><span class="tooltip-label">Dist to Earth</span><span class="tooltip-value">${liveData.distanceAU} AU</span></div>`;
  }
  if (liveData.lightTime) {
    html += `<div class="tooltip-row"><span class="tooltip-label">Light Time</span><span class="tooltip-value">${liveData.lightTime} min</span></div>`;
  }

  html += `</div>`;
  return html;
}

/**
 * Formats tooltip for the Sun
 * @returns {string} HTML string
 */
export function formatSunTooltip(): string {
  const fields = sunData.fields;

  const liveData = calculateSunLiveData();
  const liveSection = liveData ? formatLiveDataSection(liveData) : null;

  return buildTooltip('Sun', fields, liveSection);
}

/** Known IAU/NASA natural satellite counts for Solar System planets & dwarf planets. */
const KNOWN_MOON_COUNTS: Record<string, number> = {
  Mercury: 0,
  Venus: 0,
  Earth: 1,
  Mars: 2,
  Jupiter: 95,
  Saturn: 146,
  Uranus: 28,
  Neptune: 16,
  Ceres: 0,
  Vesta: 0,
  Pluto: 5,
  Haumea: 2,
  Makemake: 1,
  Eris: 1,
  Sedna: 0,
  Quaoar: 1,
  Gonggong: 1,
  Orcus: 1,
};

export function formatPlanetMoonsSummary(data: CelestialBodyData, compact = false): string {
  const simMoons = Array.isArray(data.moons) ? data.moons : [];
  const totalCount = Math.max(simMoons.length, KNOWN_MOON_COUNTS[data.name] ?? simMoons.length);
  if (totalCount === 0) return '0';
  if (simMoons.length === 0) return String(totalCount);
  const maxNames = compact ? 2 : 4;
  const shown = simMoons
    .slice(0, maxNames)
    .map((m) => m.name)
    .join(', ');
  const suffix = totalCount > maxNames ? ', …' : '';
  return `${totalCount} (${shown}${suffix})`;
}

/**
 * Formats tooltip for a planet
 * @param {Object} data - Planet data object
 * @returns {string} HTML string
 */
export function formatPlanetTooltip(data: CelestialBodyData): string {
  let typeStr = 'Planet';
  if (data.type === 'dwarf') {
    typeStr = 'Dwarf Planet';
  } else if (data.category) {
    typeStr = `Planet (${data.category})`;
  }

  const fields = [{ label: 'Type', value: typeStr }];

  // Calculate Radius in km (1 Earth Radius = 6371 km)
  const radiusKm = data.radius * 6371;
  let radiusStr = `${formatDecimal(radiusKm)} km`;
  if (data.name !== 'Earth') {
    radiusStr += ` (${formatDecimal(data.radius)} x Earth)`;
  }

  // Calculate Mass in Earths (1 Earth Mass = 5.97e24 kg)
  let massStr = '';
  if (data.details && typeof data.details.mass === 'number') {
    const earthMass = 5.97e24;
    const massInEarths = data.details.mass / earthMass;
    const massInKg = formatScientific(data.details.mass);

    massStr = `${massInKg} kg`;

    if (data.name !== 'Earth') {
      let relativeStr = `${formatDecimal(massInEarths)} x Earth`;
      if (massInEarths < 0.01) {
        relativeStr = `${formatScientific(massInEarths)} x Earth`;
      }
      massStr += ` (${relativeStr})`;
    }
  }

  // Add detailed fields if available
  if (data.details) {
    fields.push(
      { label: 'Year', value: `${formatDecimal(data.period)} days` },
      { label: 'Radius', value: radiusStr },
      { label: 'Mass', value: massStr },
      { label: 'Density', value: data.details.density || 'N/A' },
      { label: 'Surface Gravity', value: formatGravity(data.details.gravity) },
      { label: 'Albedo', value: data.details.albedo || 'N/A' },
      { label: 'Surface Temp', value: data.details.temp || 'N/A' }
    );

    fields.push({ label: 'Surface Pressure', value: data.details.pressure || 'N/A' });

    fields.push(
      { label: 'Solar Day', value: data.details.solarDay || 'N/A' },
      { label: 'Sidereal Day', value: data.details.siderealDay || 'N/A' },
      { label: 'Axial Tilt', value: `${data.axialTilt}°` },
      { label: 'Eccentricity', value: data.details.eccentricity || 'N/A' },
      { label: 'Inclination', value: data.details.inclination || 'N/A' },
      { label: 'Moons', value: formatPlanetMoonsSummary(data, false) }
    );
  } else {
    fields.push({ label: 'Moons', value: formatPlanetMoonsSummary(data, false) });
  }

  const liveData = calculatePlanetLiveData(data);
  const liveSection = liveData ? formatLiveDataSection(liveData) : null;

  return buildTooltip(data.name, fields, liveSection);
}

/**
 * Formats tooltip for a moon
 * @param {Object} data - Moon data object
 * @param {string} parentName - Name of the parent planet
 * @returns {string} HTML string
 */
export function formatMoonTooltip(data: MoonData, parentName: string): string {
  const fields = [
    { label: 'Type', value: 'Moon' },
    { label: 'Orbiting', value: parentName || 'Unknown' },
  ];

  if (data.diameter) {
    fields.push({ label: 'Diameter', value: `${formatDecimal(data.diameter)} km` });
  }

  if (data.mass) {
    const massStr = typeof data.mass === 'number' ? formatScientific(data.mass) : data.mass;
    fields.push({ label: 'Mass', value: `${massStr} kg` });
  }

  if (data.gravity) {
    fields.push({ label: 'Surface Gravity', value: formatGravity(data.gravity) });
  }

  if (data.meanTemp) {
    fields.push({ label: 'Mean Temp', value: `${data.meanTemp} K` });
  }

  fields.push({ label: 'Orbital Period', value: `${data.period.toFixed(2)} days` });

  if (data.discoveryYear) {
    fields.push({ label: 'Discovered', value: `${data.discoveryYear} (${data.discoveredBy})` });
  }

  return buildTooltip(data.name, fields);
}

/**
 * Formats tooltip for a star
 * @param {Object} data - Star data object
 * @returns {string} HTML string
 */
export function formatStarTooltip(data: StarData): string {
  const distance = data.distance
    ? (data.distance * 3.26156).toLocaleString('en-US', { maximumFractionDigits: 1 })
    : 'N/A';
  const luminosity = data.luminosity
    ? data.luminosity.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : 'N/A';

  let name = data.name;
  if (!name) {
    if (data.hd) name = `HD ${data.hd}`;
    else if (data.hip) name = `HIP ${data.hip}`;
    else name = `HR ${data.id}`;
  }

  const type = data.spectralType || 'Unknown';

  const fields = [
    { label: 'Distance', value: `${distance} LY` },
    { label: 'Type', value: type },
    { label: 'Luminosity', value: `${luminosity} L☉` },
  ];

  if (data.constellation) {
    const conName =
      CONSTELLATION_NAMES[data.constellation as keyof typeof CONSTELLATION_NAMES] ||
      data.constellation;
    fields.push({ label: 'Constellation', value: `${conName} (${data.constellation})` });
  }

  if (data.temperature) {
    fields.push({
      label: 'Temp',
      value: `${Math.round(data.temperature).toLocaleString('en-US')} K`,
    });
  }

  if (data.mass) {
    fields.push({
      label: 'Mass',
      value: `${data.mass.toLocaleString('en-US', { maximumFractionDigits: 2 })} M☉`,
    });
  }

  if (data.radius) {
    fields.push({
      label: 'Radius',
      value: `${data.radius.toLocaleString('en-US', { maximumFractionDigits: 2 })} R☉`,
    });
  }

  if (data.mag !== undefined) {
    fields.push({ label: 'Apparent Mag', value: data.mag.toFixed(2) });
  } else if (data.luminosity && data.distance) {
    const M = 4.83 - 2.5 * Math.log10(data.luminosity);
    const m = M + 5 * (Math.log10(data.distance) - 1);
    fields.push({ label: 'Apparent Mag (Est)', value: m.toFixed(2) });
  }

  if (data.hip) {
    fields.push({ label: 'Hipparcos ID', value: `${data.hip}` });
  }
  if (data.hd) {
    fields.push({ label: 'HD ID', value: `${data.hd}` });
  }

  if (!data.hip && !data.hd) {
    fields.push({ label: 'Catalog ID', value: `${data.id}` });
  }

  return buildTooltip(name, fields);
}

/**
 * Formats tooltip for an asterism
 * @param {Object} data - Asterism/Constellation data
 * @returns {string} HTML string
 */
export function formatAsterismTooltip(data: {
  id: string;
  type?: string;
  [key: string]: unknown;
}): string {
  const code = data.id;
  const CONSTELLATION_NAMES_ANY = CONSTELLATION_NAMES as Record<string, string>;
  const fullName = CONSTELLATION_NAMES_ANY[code] || code;

  const fields = [
    { label: 'Code', value: code },
    { label: 'Full Name', value: fullName },
  ];

  if (data.type === 'constellation') {
    fields.push({ label: 'Type', value: 'Constellation Boundary' });
  } else {
    fields.push({ label: 'Type', value: 'Asterism' });
  }

  return buildTooltip(fullName, fields);
}

/**
 * Formats tooltip for a Deep-Sky Object (Messier 110 + Galactic landmarks)
 */
export function formatDSOTooltip(data: DeepSkyObjectData): string {
  const distStr =
    data.distLy >= 1_000_000
      ? `${(data.distLy / 1_000_000).toLocaleString('en-US', { maximumFractionDigits: 2 })} MLY`
      : `${data.distLy.toLocaleString('en-US')} LY`;

  const fields = [
    { label: 'Catalog ID', value: data.desig ? `${data.id} (${data.desig})` : data.id },
    { label: 'Type', value: data.type },
    { label: 'Distance', value: distStr },
    { label: 'Apparent Mag', value: data.mag.toFixed(1) },
    { label: 'Angular Size', value: `${data.sizeArcmin}'` },
    { label: 'RA / Dec (J2000)', value: `${data.ra.toFixed(2)}° / ${data.dec >= 0 ? '+' : ''}${data.dec.toFixed(2)}°` },
  ];

  const title = data.name && data.name !== data.id ? `${data.id} — ${data.name}` : data.id;
  return buildTooltip(title, fields);
}

/**
 * Formats tooltip for active spacecraft, rovers, launchpads, and NASA DSN complexes
 */
export function formatSpacecraftTooltip(data: SpacecraftTooltipData): string {
  const categoryLabel = t(formatFleetCategoryLabel(data.category));
  const parentName = t(data.parentBody);
  const fields: { label: string; value: string }[] = [
    { label: t('Type'), value: escapeHtml(categoryLabel) },
  ];

  if (data.surface) {
    const location = data.country ? `${parentName} · ${data.country}` : parentName;
    fields.push({ label: t('Location'), value: escapeHtml(location) });
    fields.push({
      label: t('Coordinates'),
      value: escapeHtml(formatSurfaceCoords(data.surface.latDeg, data.surface.lonDeg)),
    });
  } else {
    fields.push({
      label: t('Orbit'),
      value: escapeHtml(t('Orbiting {body}').replace('{body}', parentName)),
    });
    if (data.agency) {
      fields.push({ label: t('Agency'), value: escapeHtml(data.agency) });
    }
  }

  const hintHtml = `<div class="tooltip-live-section"><span class="tooltip-live-title">${escapeHtml(t('Click for details · Double-click to focus'))}</span></div>`;
  return buildTooltip(escapeHtml(data.name), fields, hintHtml);
}

/**
 * Formats the tooltip HTML based on the object type
 * @param {Object} closestObject - Object containing data and type
 * @returns {string} HTML string for the tooltip
 */
export function formatTooltip(closestObject: ObjectHitResult): string {
  try {
    const data = closestObject.data;

    switch (closestObject.type) {
      case 'sun':
        return formatSunTooltip();
      case 'planet':
        return formatPlanetTooltip(data as CelestialBodyData);
      case 'moon':
        return formatMoonTooltip(data as MoonData, closestObject.parentName || 'Unknown');
      case 'star':
        return formatStarTooltip(data as StarData);
      case 'dso':
        return formatDSOTooltip(data as DeepSkyObjectData);
      case 'asterism':
        return formatAsterismTooltip(data as { id: string; type?: string; [key: string]: unknown });
      case 'spacecraft':
        return formatSpacecraftTooltip(data as SpacecraftTooltipData);
      default:
        return '';
    }
  } catch (error) {
    Logger.error('Error formatting tooltip:', error);
    return 'Error loading data';
  }
}
