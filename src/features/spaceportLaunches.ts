/**
 * @file spaceportLaunches.ts
 * @description Spaceport Launch Manifest (Upcoming & Past) combining curated historic milestones
 * for all 8 orbital launch sites with live on-demand upcoming & recent launches from
 * Launch Library 2 (`ll.thespacedevs.com/2.2.0/`, CORS=*, zero API key, 30-min cache).
 */

export interface SpaceportLaunchRecord {
  id: string;
  dateIso: string;
  dateLabel: string;
  rocket: string;
  mission: string;
  status: string;
  statusKind: 'go' | 'tbc' | 'tbd' | 'success' | 'historic' | 'partial';
  source: 'live' | 'curated';
  /** Optional linked 3D Mission ID in `src/data/missions.ts` (opens directly in Missions tab) */
  missionId?: string;
  /** Optional linked live 3D Fleet ID in `src/features/spacecraftFleets.ts` (e.g. 'iss', 'jwst', 'tiangong') */
  fleetId?: string;
}

/**
 * Resolves a Spaceport launch record (curated OR live Launch Library 2) to a matching
 * 3D Mission or live 3D Fleet spacecraft so users can jump straight from any launch row into 3D!
 */
export function resolveLaunchMissionLink(
  record: Pick<SpaceportLaunchRecord, 'mission' | 'rocket' | 'missionId' | 'fleetId'>
): { missionId?: string; fleetId?: string } {
  if (record.missionId || record.fleetId) {
    return { missionId: record.missionId, fleetId: record.fleetId };
  }
  const text = `${record.mission} ${record.rocket}`.toLowerCase();
  if (text.includes('apollo 11')) return { missionId: 'apollo11' };
  if (text.includes('apollo 8')) return { missionId: 'apollo8' };
  if (text.includes('apollo 13')) return { missionId: 'apollo13' };
  if (text.includes('apollo 17')) return { missionId: 'apollo17' };
  if (text.includes('artemis ii') || text.includes('artemis 2') || text.includes('artemis iii') || text.includes('artemis 3') || text.includes('artemis i')) {
    return { missionId: 'artemis2' };
  }
  if (text.includes('europa clipper')) return { missionId: 'europaClipper' };
  if (text.includes('juice')) return { missionId: 'juice' };
  if (text.includes('rosetta')) return { missionId: 'rosetta' };
  if (text.includes('hayabusa2') || text.includes('hayabusa 2')) return { missionId: 'hayabusa2' };
  if (text.includes('vostok 1')) return { missionId: 'vostok1' };
  if (text.includes('vostok 6')) return { missionId: 'vostok6' };
  if (text.includes('shenzhou 5')) return { missionId: 'shenzhou5' };
  if (text.includes('sts-1')) return { missionId: 'sts1' };
  if (text.includes('sts-31') || text.includes('hubble')) return { missionId: 'sts31', fleetId: 'hubble' };
  if (text.includes('demo-2') || text.includes('crew dragon') || text.includes('crew-')) {
    return { missionId: 'crewDemo2', fleetId: 'iss' };
  }
  if (text.includes('james webb') || text.includes('jwst')) return { fleetId: 'jwst' };
  if (text.includes('tiangong') || text.includes('shenzhou') || text.includes('tianzhou')) {
    return { fleetId: 'tiangong' };
  }
  if (text.includes('iss') || text.includes('soyuz ms') || text.includes('progress ms') || text.includes('cygnus') || text.includes('crs-')) {
    return { fleetId: 'iss' };
  }
  return {};
}

export interface SpaceportManifestResult {
  upcoming: SpaceportLaunchRecord[];
  past: SpaceportLaunchRecord[];
  liveLoaded: boolean;
  liveError: boolean;
}

/** Official Launch Library 2 location IDs for our 8 spaceports in orbital_fleets.json. */
export const SPACEPORT_LL2_LOCATION_IDS: Record<string, number> = {
  ksc: 27,
  kourou: 13,
  baikonur: 15,
  starbase: 143,
  vandenberg: 11,
  tanegashima: 26,
  jiuquan: 17,
  sriharikota: 14,
};

/** Curated historic milestones + notable planned fallback launches (100% offline-safe). */
export const CURATED_SPACEPORT_LAUNCHES: Record<
  string,
  { upcoming: SpaceportLaunchRecord[]; past: SpaceportLaunchRecord[] }
> = {
  ksc: {
    upcoming: [
      {
        id: 'ksc-artemis3',
        dateIso: '2027-06-01T12:00:00Z',
        dateLabel: '2027 (Plan)',
        rocket: 'SLS Block 1',
        mission: 'Artemis III — Lunar South Pole',
        status: 'TBD',
        statusKind: 'tbd',
        source: 'curated',
        missionId: 'artemis2',
      },
      {
        id: 'ksc-griffin1',
        dateIso: '2027-01-31T00:00:00Z',
        dateLabel: '2027-01',
        rocket: 'Falcon Heavy',
        mission: 'Astrobotic Griffin Mission One',
        status: 'TBD',
        statusKind: 'tbd',
        source: 'curated',
      },
      {
        id: 'ksc-crew',
        dateIso: '2027-03-15T12:00:00Z',
        dateLabel: '2027 Q1',
        rocket: 'Falcon 9',
        mission: 'ISS Commercial Crew Rotation',
        status: 'TBC',
        statusKind: 'tbc',
        source: 'curated',
        fleetId: 'iss',
      },
    ],
    past: [
      {
        id: 'ksc-artemis2',
        dateIso: '2026-04-01T12:00:00Z',
        dateLabel: '2026-04-01',
        rocket: 'SLS Block 1',
        mission: 'Artemis II — Crewed Orion Lunar Flyby',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'artemis2',
      },
      {
        id: 'ksc-europa',
        dateIso: '2024-10-14T16:06:00Z',
        dateLabel: '2024-10-14',
        rocket: 'Falcon Heavy',
        mission: 'Europa Clipper (NASA)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'europaClipper',
      },
      {
        id: 'ksc-artemis1',
        dateIso: '2022-11-16T06:47:44Z',
        dateLabel: '2022-11-16',
        rocket: 'SLS Block 1',
        mission: 'Artemis I — Orion Lunar Flyby',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'artemis2',
      },
      {
        id: 'ksc-demo2',
        dateIso: '2020-05-30T19:22:45Z',
        dateLabel: '2020-05-30',
        rocket: 'Falcon 9',
        mission: 'Crew Dragon Demo-2 (ISS)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'crewDemo2',
      },
      {
        id: 'ksc-hubble',
        dateIso: '1990-04-24T12:33:51Z',
        dateLabel: '1990-04-24',
        rocket: 'Space Shuttle Discovery',
        mission: 'STS-31 — Hubble Space Telescope',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'sts31',
        fleetId: 'hubble',
      },
      {
        id: 'ksc-sts1',
        dateIso: '1981-04-12T12:00:03Z',
        dateLabel: '1981-04-12',
        rocket: 'Space Shuttle Columbia',
        mission: 'STS-1 — First Orbital Shuttle Flight',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'sts1',
      },
      {
        id: 'ksc-apollo11',
        dateIso: '1969-07-16T13:32:00Z',
        dateLabel: '1969-07-16',
        rocket: 'Saturn V',
        mission: 'Apollo 11 — First Crewed Moon Landing',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'apollo11',
      },
    ],
  },
  kourou: {
    upcoming: [
      {
        id: 'kourou-plato',
        dateIso: '2027-01-15T12:00:00Z',
        dateLabel: '2027 (Plan)',
        rocket: 'Ariane 62',
        mission: 'ESA PLATO Exoplanet Observatory',
        status: 'TBD',
        statusKind: 'tbd',
        source: 'curated',
      },
      {
        id: 'kourou-galileo',
        dateIso: '2027-04-01T12:00:00Z',
        dateLabel: '2027',
        rocket: 'Ariane 62',
        mission: 'Galileo L14 Navigation Satellites',
        status: 'TBC',
        statusKind: 'tbc',
        source: 'curated',
      },
    ],
    past: [
      {
        id: 'kourou-a6',
        dateIso: '2024-07-09T19:00:00Z',
        dateLabel: '2024-07-09',
        rocket: 'Ariane 62',
        mission: 'Ariane 6 Maiden Flight (VA262)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'kourou-juice',
        dateIso: '2023-04-14T12:14:36Z',
        dateLabel: '2023-04-14',
        rocket: 'Ariane 5 ECA',
        mission: 'ESA JUICE — Jupiter Icy Moons Explorer',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'juice',
      },
      {
        id: 'kourou-jwst',
        dateIso: '2021-12-25T12:20:00Z',
        dateLabel: '2021-12-25',
        rocket: 'Ariane 5 ECA',
        mission: 'James Webb Space Telescope (JWST)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        fleetId: 'jwst',
      },
      {
        id: 'kourou-rosetta',
        dateIso: '2004-03-02T07:17:44Z',
        dateLabel: '2004-03-02',
        rocket: 'Ariane 5 G+',
        mission: 'Rosetta & Philae (Comet 67P)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'rosetta',
      },
      {
        id: 'kourou-ariane1',
        dateIso: '1979-12-24T17:14:38Z',
        dateLabel: '1979-12-24',
        rocket: 'Ariane 1',
        mission: 'L01 — First European Ariane Launch',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
    ],
  },
  baikonur: {
    upcoming: [
      {
        id: 'baikonur-soyuz',
        dateIso: '2027-03-20T12:00:00Z',
        dateLabel: '2027 Q1',
        rocket: 'Soyuz 2.1a',
        mission: 'Soyuz MS — ISS Crew Rotation',
        status: 'TBC',
        statusKind: 'tbc',
        source: 'curated',
        fleetId: 'iss',
      },
      {
        id: 'baikonur-progress',
        dateIso: '2027-02-15T12:00:00Z',
        dateLabel: '2027 Q1',
        rocket: 'Soyuz 2.1a',
        mission: 'Progress MS — ISS Cargo Resupply',
        status: 'TBC',
        statusKind: 'tbc',
        source: 'curated',
        fleetId: 'iss',
      },
    ],
    past: [
      {
        id: 'baikonur-zarya',
        dateIso: '1998-11-20T06:40:00Z',
        dateLabel: '1998-11-20',
        rocket: 'Proton-K',
        mission: 'ISS Zarya — First ISS Module',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'issExp1',
        fleetId: 'iss',
      },
      {
        id: 'baikonur-mir',
        dateIso: '1986-02-19T21:28:23Z',
        dateLabel: '1986-02-19',
        rocket: 'Proton-K',
        mission: 'Mir Space Station Core Module',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'baikonur-vostok6',
        dateIso: '1963-06-16T09:29:52Z',
        dateLabel: '1963-06-16',
        rocket: 'Vostok-K',
        mission: 'Vostok 6 — Valentina Tereshkova',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'vostok6',
      },
      {
        id: 'baikonur-vostok1',
        dateIso: '1961-04-12T06:07:00Z',
        dateLabel: '1961-04-12',
        rocket: 'Vostok-K',
        mission: 'Vostok 1 — Yuri Gagarin (First Human in Space)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'vostok1',
      },
      {
        id: 'baikonur-sputnik1',
        dateIso: '1957-10-04T19:28:34Z',
        dateLabel: '1957-10-04',
        rocket: 'Sputnik 8K71PS',
        mission: 'Sputnik 1 — First Artificial Satellite',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
    ],
  },
  starbase: {
    upcoming: [
      {
        id: 'starbase-next',
        dateIso: '2027-01-25T14:00:00Z',
        dateLabel: '2027',
        rocket: 'Starship / Super Heavy',
        mission: 'Orbital Propellant Transfer & Catch Test',
        status: 'TBD',
        statusKind: 'tbd',
        source: 'curated',
      },
    ],
    past: [
      {
        id: 'starbase-ift5',
        dateIso: '2024-10-13T12:25:00Z',
        dateLabel: '2024-10-13',
        rocket: 'Starship / Super Heavy',
        mission: 'Flight 5 — First Mechazilla Booster Catch',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'starbase-ift4',
        dateIso: '2024-06-06T12:50:00Z',
        dateLabel: '2024-06-06',
        rocket: 'Starship / Super Heavy',
        mission: 'Flight 4 — First Full Soft Splashdown',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'starbase-ift1',
        dateIso: '2023-04-20T13:33:09Z',
        dateLabel: '2023-04-20',
        rocket: 'Starship / Super Heavy',
        mission: 'Flight 1 — First Integrated Starship Launch',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
    ],
  },
  vandenberg: {
    upcoming: [
      {
        id: 'vandenberg-sl',
        dateIso: '2027-01-12T12:00:00Z',
        dateLabel: '2027',
        rocket: 'Falcon 9',
        mission: 'Polar / Sun-Synchronous Starlink & Rideshare',
        status: 'TBC',
        statusKind: 'tbc',
        source: 'curated',
      },
    ],
    past: [
      {
        id: 'vandenberg-spherex',
        dateIso: '2025-03-12T03:10:00Z',
        dateLabel: '2025-03-12',
        rocket: 'Falcon 9',
        mission: 'NASA SPHEREx Infrared Sky Survey & PUNCH',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'vandenberg-swot',
        dateIso: '2022-12-16T11:46:47Z',
        dateLabel: '2022-12-16',
        rocket: 'Falcon 9',
        mission: 'SWOT — Global Ocean & Surface Water Radar',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'vandenberg-dart',
        dateIso: '2021-11-24T06:21:02Z',
        dateLabel: '2021-11-24',
        rocket: 'Falcon 9',
        mission: 'DART — Dimorphos Asteroid Deflection Test',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'vandenberg-insight',
        dateIso: '2018-05-05T11:05:01Z',
        dateLabel: '2018-05-05',
        rocket: 'Atlas V 401',
        mission: 'NASA InSight Mars Seismic Lander',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
    ],
  },
  tanegashima: {
    upcoming: [
      {
        id: 'tanegashima-mmx',
        dateIso: '2027-09-01T12:00:00Z',
        dateLabel: '2027 (Plan)',
        rocket: 'H3-24L',
        mission: 'JAXA MMX — Martian Moons Phobos Sample Return',
        status: 'TBD',
        statusKind: 'tbd',
        source: 'curated',
      },
    ],
    past: [
      {
        id: 'tanegashima-h3',
        dateIso: '2024-02-17T00:22:55Z',
        dateLabel: '2024-02-17',
        rocket: 'H3-22S',
        mission: 'H3 Test Flight 2 — First Orbital Success',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'tanegashima-slim',
        dateIso: '2023-09-06T23:42:11Z',
        dateLabel: '2023-09-06',
        rocket: 'H-IIA 202',
        mission: 'SLIM Moon Sniper & XRISM X-Ray Telescope',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'tanegashima-hope',
        dateIso: '2020-07-19T21:58:14Z',
        dateLabel: '2020-07-19',
        rocket: 'H-IIA 202',
        mission: 'Emirates Mars Mission (Hope / Al-Amal)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'tanegashima-hayabusa2',
        dateIso: '2014-12-03T04:22:04Z',
        dateLabel: '2014-12-03',
        rocket: 'H-IIA 202',
        mission: 'Hayabusa2 — Asteroid Ryugu Sample Return',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'hayabusa2',
      },
      {
        id: 'tanegashima-kaguya',
        dateIso: '2007-09-14T01:31:01Z',
        dateLabel: '2007-09-14',
        rocket: 'H-IIA 2022',
        mission: 'Kaguya (SELENE) Lunar Orbiter',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
    ],
  },
  jiuquan: {
    upcoming: [
      {
        id: 'jiuquan-shenzhou',
        dateIso: '2027-04-20T12:00:00Z',
        dateLabel: '2027 Q2',
        rocket: 'Long March 2F',
        mission: 'Shenzhou Crewed Mission to Tiangong (CSS)',
        status: 'TBC',
        statusKind: 'tbc',
        source: 'curated',
        fleetId: 'tiangong',
      },
    ],
    past: [
      {
        id: 'jiuquan-micius',
        dateIso: '2016-08-15T17:40:04Z',
        dateLabel: '2016-08-15',
        rocket: 'Long March 2D',
        mission: 'Micius — First Quantum Comms Satellite',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'jiuquan-tiangong1',
        dateIso: '2011-09-29T13:16:03Z',
        dateLabel: '2011-09-29',
        rocket: 'Long March 2F/G',
        mission: 'Tiangong-1 — China’s First Space Station Lab',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        fleetId: 'tiangong',
      },
      {
        id: 'jiuquan-shenzhou5',
        dateIso: '2003-10-15T01:00:03Z',
        dateLabel: '2003-10-15',
        rocket: 'Long March 2F',
        mission: 'Shenzhou 5 — Yang Liwei (First Taikonaut)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
        missionId: 'shenzhou5',
      },
      {
        id: 'jiuquan-dfh1',
        dateIso: '1970-04-24T13:35:45Z',
        dateLabel: '1970-04-24',
        rocket: 'Long March 1',
        mission: 'Dong Fang Hong 1 — China’s First Satellite',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
    ],
  },
  sriharikota: {
    upcoming: [
      {
        id: 'sriharikota-gaganyaan',
        dateIso: '2027-06-01T12:00:00Z',
        dateLabel: '2027 (Plan)',
        rocket: 'HLVM3',
        mission: 'ISRO Gaganyaan Crewed Orbital Flight',
        status: 'TBD',
        statusKind: 'tbd',
        source: 'curated',
      },
    ],
    past: [
      {
        id: 'sriharikota-aditya',
        dateIso: '2023-09-02T06:20:00Z',
        dateLabel: '2023-09-02',
        rocket: 'PSLV-XL',
        mission: 'Aditya-L1 — India’s First Solar Observatory',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'sriharikota-ch3',
        dateIso: '2023-07-14T09:05:17Z',
        dateLabel: '2023-07-14',
        rocket: 'LVM3 M4',
        mission: 'Chandrayaan-3 — First Lunar South Pole Landing',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'sriharikota-pslvc37',
        dateIso: '2017-02-15T03:58:00Z',
        dateLabel: '2017-02-15',
        rocket: 'PSLV-XL',
        mission: 'PSLV-C37 — 104 Satellites Single-Launch Record',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'sriharikota-mom',
        dateIso: '2013-11-05T09:08:00Z',
        dateLabel: '2013-11-05',
        rocket: 'PSLV-XL',
        mission: 'Mars Orbiter Mission (Mangalyaan)',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
      {
        id: 'sriharikota-ch1',
        dateIso: '2008-10-22T00:52:11Z',
        dateLabel: '2008-10-22',
        rocket: 'PSLV-XL',
        mission: 'Chandrayaan-1 — Lunar Water Discovery',
        status: '★',
        statusKind: 'historic',
        source: 'curated',
      },
    ],
  },
};

interface Ll2LaunchItem {
  id?: string;
  name?: string;
  net?: string;
  status?: { abbrev?: string };
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const manifestCache = new Map<string, { ts: number; data: SpaceportManifestResult }>();

function parseLl2Item(item: Ll2LaunchItem, isPast: boolean): SpaceportLaunchRecord | null {
  const fullName = (item.name || '').trim();
  if (!fullName) return null;
  const parts = fullName.split('|').map((p) => p.trim());
  const rocket = parts.length > 1 ? parts[0] : 'Orbital Vehicle';
  const mission = parts.length > 1 ? parts.slice(1).join(' · ') : fullName;
  const rawNet = item.net || '';
  const parsedDate = rawNet ? new Date(rawNet) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
  const dateIso = validDate ? validDate.toISOString() : new Date().toISOString();
  const dateLabel = validDate ? dateIso.slice(0, 10) : 'TBD';
  const abbrev = (item.status?.abbrev || (isPast ? 'Success' : 'TBD')).trim();
  const low = abbrev.toLowerCase();

  let statusKind: SpaceportLaunchRecord['statusKind'] = isPast ? 'success' : 'tbd';
  let statusText = abbrev;
  if (low.includes('go') || low.includes('in flight')) {
    statusKind = 'go';
    statusText = 'GO';
  } else if (low.includes('tbc')) {
    statusKind = 'tbc';
    statusText = 'TBC';
  } else if (low.includes('tbd') || low.includes('hold')) {
    statusKind = 'tbd';
    statusText = low.includes('hold') ? 'HOLD' : 'TBD';
  } else if (low.includes('success')) {
    statusKind = 'success';
    statusText = '✓';
  } else if (low.includes('partial') || low.includes('fail')) {
    statusKind = 'partial';
    statusText = low.includes('partial') ? '~' : '✕';
  }

  const link = resolveLaunchMissionLink({ mission, rocket });
  return {
    id: `ll2:${item.id || `${dateIso}:${mission}`}`,
    dateIso,
    dateLabel,
    rocket,
    mission,
    status: statusText,
    statusKind,
    source: 'live',
    ...(link.missionId ? { missionId: link.missionId } : {}),
    ...(link.fleetId ? { fleetId: link.fleetId } : {}),
  };
}

function normalizeSpaceportId(launchpadId: string): string {
  return launchpadId.replace(/^launch_/, '').toLowerCase();
}

/**
 * Returns the instant offline/curated launch manifest for a spaceport (0 ms latency).
 */
export function getCuratedSpaceportManifest(launchpadId: string): SpaceportManifestResult {
  const key = normalizeSpaceportId(launchpadId);
  const curated = CURATED_SPACEPORT_LAUNCHES[key];
  return {
    upcoming: curated ? [...curated.upcoming] : [],
    past: curated ? [...curated.past] : [],
    liveLoaded: false,
    liveError: false,
  };
}

/**
 * Fetches live upcoming & recent launches from Launch Library 2 (`ll.thespacedevs.com/2.2.0/`)
 * and merges them cleanly with our curated historic milestones (30-min cache, graceful fallback).
 */
export async function fetchSpaceportLaunchManifest(
  launchpadId: string
): Promise<SpaceportManifestResult> {
  const key = normalizeSpaceportId(launchpadId);
  const cached = manifestCache.get(key);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  const curated = CURATED_SPACEPORT_LAUNCHES[key] ?? { upcoming: [], past: [] };
  const locId = SPACEPORT_LL2_LOCATION_IDS[key];
  if (!locId) {
    return { upcoming: [...curated.upcoming], past: [...curated.past], liveLoaded: false, liveError: false };
  }

  try {
    const base = 'https://ll.thespacedevs.com/2.2.0/launch';
    const [upRes, prevRes] = await Promise.all([
      fetch(`${base}/upcoming/?location__ids=${locId}&limit=8&mode=list`),
      fetch(`${base}/previous/?location__ids=${locId}&limit=6&mode=list`),
    ]);

    if (!upRes.ok && !prevRes.ok) {
      throw new Error(`LL2 HTTP ${upRes.status}/${prevRes.status}`);
    }

    const liveUpcoming: SpaceportLaunchRecord[] = [];
    if (upRes.ok) {
      const upJson = (await upRes.json()) as { results?: Ll2LaunchItem[] };
      for (const item of upJson.results ?? []) {
        const parsed = parseLl2Item(item, false);
        if (parsed) liveUpcoming.push(parsed);
      }
    }

    const livePast: SpaceportLaunchRecord[] = [];
    if (prevRes.ok) {
      const prevJson = (await prevRes.json()) as { results?: Ll2LaunchItem[] };
      for (const item of prevJson.results ?? []) {
        const parsed = parseLl2Item(item, true);
        if (parsed) livePast.push(parsed);
      }
    }

    // Use live upcoming launches if returned (else curated upcoming fallback),
    // and combine live recent launches + curated historic landmarks for Past!
    const mergedUpcoming = liveUpcoming.length > 0 ? liveUpcoming : [...curated.upcoming];
    const seenPast = new Set<string>(livePast.map((l) => `${l.dateLabel}:${l.mission.toLowerCase()}`));
    const mergedPast = [...livePast];
    for (const h of curated.past) {
      const k = `${h.dateLabel}:${h.mission.toLowerCase()}`;
      if (!seenPast.has(k)) {
        mergedPast.push(h);
      }
    }

    const result: SpaceportManifestResult = {
      upcoming: mergedUpcoming,
      past: mergedPast,
      liveLoaded: true,
      liveError: false,
    };
    manifestCache.set(key, { ts: Date.now(), data: result });
    return result;
  } catch {
    return {
      upcoming: [...curated.upcoming],
      past: [...curated.past],
      liveLoaded: false,
      liveError: true,
    };
  }
}
