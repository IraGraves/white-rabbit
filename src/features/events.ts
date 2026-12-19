import * as THREE from 'three';
import { config } from '../config';
import type { OriginAwareControls, PlanetWrapper } from '../types';
import { Logger } from '../utils/logger';
import { focusOnObject } from './focusMode';

// Window extension interface for UI state
interface WindowWithUIState {
  uiState?: {
    updateSpeedometer?: () => void;
  };
}

export interface SolarEclipseEvent {
  type: 'Total' | 'Annular';
  date: Date;
  region: string;
  duration: string;
  saros: number;
  highlight: string;
}

/**
 * Solar Eclipse Events (2020-2030) with real NASA/Espenak eclipse metadata
 */
export const events: SolarEclipseEvent[] = [
  // Total Solar Eclipses
  {
    type: 'Total',
    date: new Date('2020-12-14T16:13:00Z'),
    region: 'Chile · Argentina · South Atlantic',
    duration: '2m 10s',
    saros: 142,
    highlight: 'Swept across northern Patagonia under clear Andean skies.',
  },
  {
    type: 'Total',
    date: new Date('2021-12-04T07:33:00Z'),
    region: 'Antarctica · Southern Ocean',
    duration: '1m 54s',
    saros: 152,
    highlight: 'Rare west-to-east totality path across West Antarctica.',
  },
  {
    type: 'Total',
    date: new Date('2023-04-20T04:17:00Z'),
    region: 'Western Australia · Timor-Leste · Papua',
    duration: '1m 16s',
    saros: 129,
    highlight: 'Rare hybrid solar eclipse peaking as total over Exmouth, Australia.',
  },
  {
    type: 'Total',
    date: new Date('2024-04-08T18:17:00Z'),
    region: 'Mexico · United States · Eastern Canada',
    duration: '4m 28s',
    saros: 139,
    highlight: 'Great North American Eclipse viewed by tens of millions along totality.',
  },
  {
    type: 'Total',
    date: new Date('2026-08-12T17:46:00Z'),
    region: 'Greenland · Iceland · Spain · Balearics',
    duration: '2m 18s',
    saros: 126,
    highlight: 'First total solar eclipse visible from mainland Europe since 1999.',
  },
  {
    type: 'Total',
    date: new Date('2027-08-02T10:07:00Z'),
    region: 'Spain · Morocco · Egypt (Luxor) · Saudi Arabia',
    duration: '6m 23s',
    saros: 136,
    highlight: 'Longest totality on land of the 21st century, peaking over Luxor, Egypt.',
  },
  {
    type: 'Total',
    date: new Date('2028-07-22T02:56:00Z'),
    region: 'Australia (Sydney) · New Zealand',
    duration: '5m 10s',
    saros: 146,
    highlight: 'Totality crosses central Australia directly over downtown Sydney.',
  },
  {
    type: 'Total',
    date: new Date('2030-11-25T06:51:00Z'),
    region: 'Namibia · Botswana · South Africa · Australia',
    duration: '3m 44s',
    saros: 133,
    highlight: 'Spans southern Africa, the Indian Ocean, and southern Australia.',
  },
  // Annular Solar Eclipses
  {
    type: 'Annular',
    date: new Date('2020-06-21T06:40:00Z'),
    region: 'Central Africa · Arabian Peninsula · India · China',
    duration: '0m 38s',
    saros: 137,
    highlight: 'Ultra-thin summer solstice Ring of Fire covering 99.4% of the solar disc.',
  },
  {
    type: 'Annular',
    date: new Date('2021-06-10T10:42:00Z'),
    region: 'Canada · Greenland · North Pole · Siberia',
    duration: '3m 51s',
    saros: 147,
    highlight: 'Arctic Ring of Fire crossing directly over the geographic North Pole.',
  },
  {
    type: 'Annular',
    date: new Date('2023-10-14T18:00:00Z'),
    region: 'United States · Central America · Colombia · Brazil',
    duration: '5m 17s',
    saros: 134,
    highlight: 'Crossed the US Southwest, Yucatan Peninsula, and Amazon Basin.',
  },
  {
    type: 'Annular',
    date: new Date('2024-10-02T18:45:00Z'),
    region: 'Easter Island · Southern Chile · Argentina',
    duration: '7m 25s',
    saros: 144,
    highlight: 'Long Pacific Ring of Fire passing directly over Rapa Nui (Easter Island).',
  },
  {
    type: 'Annular',
    date: new Date('2026-02-17T12:12:00Z'),
    region: 'Antarctica · Southern Ocean',
    duration: '2m 20s',
    saros: 121,
    highlight: 'Remote polar annular eclipse visible over Concordia Research Station.',
  },
  {
    type: 'Annular',
    date: new Date('2027-02-06T16:00:00Z'),
    region: 'Chile · Argentina · South Atlantic · West Africa',
    duration: '7m 51s',
    saros: 131,
    highlight: 'Exceptionally long nearly-8-minute annularity across Patagonia and the Atlantic.',
  },
  {
    type: 'Annular',
    date: new Date('2028-01-26T15:08:00Z'),
    region: 'Galapagos · Ecuador · Brazil · Spain (Sunset)',
    duration: '10m 27s',
    saros: 141,
    highlight: 'One of the longest annular solar eclipses of the century (over 10 minutes).',
  },
  {
    type: 'Annular',
    date: new Date('2030-06-01T06:28:00Z'),
    region: 'North Africa · Greece · Turkey · Russia · Japan',
    duration: '5m 21s',
    saros: 128,
    highlight: 'Wide Eurasian Ring of Fire path from the Mediterranean to Hokkaido.',
  },
];

/**
 * Navigate to a specific event
 */
export function navigateToEvent(
  event: { type: string; date: Date },
  camera: THREE.Camera,
  controls: OriginAwareControls,
  planets: PlanetWrapper[]
): void {
  // Set the date to the event time
  config.date = new Date(event.date);
  config.simulationSpeed = 1;

  const uiState = (window as WindowWithUIState).uiState;
  if (uiState?.updateSpeedometer) {
    uiState.updateSpeedometer();
  }

  // Wait for planets to update
  setTimeout(() => {
    const earth = planets.find((p) => p.data.name === 'Earth');

    if (!earth) {
      Logger.error('Earth not found');
      return;
    }

    // Position camera on the sunlit eclipse side of Earth: during a solar eclipse, Earth -> Moon
    // points directly along the Sun-Earth eclipse axis in every coordinate system & Floating Origin!
    earth.mesh.updateWorldMatrix(true, false);
    const earthPos = new THREE.Vector3().setFromMatrixPosition(earth.mesh.matrixWorld);
    const moon = earth.moons?.find((m) => m.data.name === 'Moon');
    let toSun: THREE.Vector3;
    if (moon?.mesh) {
      moon.mesh.updateWorldMatrix(true, false);
      const moonPos = new THREE.Vector3().setFromMatrixPosition(moon.mesh.matrixWorld);
      toSun = moonPos.sub(earthPos);
    } else {
      // Fallback: Earth's local position relative to heliocentric origin (Sun at 0,0,0)
      toSun = earth.mesh.position.clone().negate();
    }
    let viewDir: THREE.Vector3 | undefined;
    if (toSun.lengthSq() > 1e-12) {
      toSun.normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3().crossVectors(up, toSun).normalize();
      // Gently offset ~20 deg sideways & ~10 deg up so the Moon sits gracefully off-center
      // while the sunlit continents, clouds, and dark lunar eclipse shadow are framed dead center!
      viewDir = toSun
        .clone()
        .addScaledVector(side, 0.36)
        .addScaledVector(up, 0.18)
        .normalize();
    }

    // Use existing focus mode to center on Earth at 0.72 screen coverage for eclipse shadow viewing
    focusOnObject({ ...earth, type: 'planet' }, camera, controls, 0.72, viewDir);

    Logger.log(`Navigating to event: ${event.type} - ${event.date.toISOString()}`);
  }, 100);
}

export function formatEventName(event: { type: string; date: Date }): string {
  const dateStr = event.date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  return `${event.type} Solar Eclipse — ${dateStr}`;
}
