/**
 * @file earthSatelliteMetadata.ts
 * @description Country, operator, flag, function/purpose, and concise description classifier
 * for all 260 live NORAD TLE satellites in `earth_constellations.json` (GPS, Galileo, GLONASS,
 * GEO belt, and LEO space stations).
 */

export interface EarthSatelliteMetadata {
  country: string;
  flag: string;
  operator: string;
  purpose: string;
  summary: string;
}

interface Rule {
  test: RegExp;
  meta: EarthSatelliteMetadata;
}

const GEO_AND_STATION_RULES: Rule[] = [
  // Germany
  {
    test: /\bCOMSATBW\b/i,
    meta: {
      country: 'Germany',
      flag: '🇩🇪',
      operator: 'Bundeswehr / MilSat Services',
      purpose: 'Military Comms',
      summary: 'German Bundeswehr secure military communications satellite in geostationary orbit (SATCOMBw).',
    },
  },
  // Space Stations & Crewed Modules
  {
    test: /^ISS\b|\bPOISK\b|\bPROGRESS-MS\b/i,
    meta: {
      country: 'International',
      flag: '🌍',
      operator: 'NASA / Roscosmos / ESA / JAXA / CSA',
      purpose: 'Crewed Space Station',
      summary: 'International Space Station module or resupply spacecraft in ~420 km Low Earth Orbit.',
    },
  },
  {
    test: /^CSS\b|\bTIANZHOU\b|\bSZ-\d+/i,
    meta: {
      country: 'China',
      flag: '🇨🇳',
      operator: 'CMSA',
      purpose: 'Crewed Space Station',
      summary: 'Chinese Tiangong modular space station (CSS) module or cargo/crew craft in ~390 km LEO.',
    },
  },
  {
    test: /\bKNACKSAT\b/i,
    meta: {
      country: 'Thailand',
      flag: '🇹🇭',
      operator: 'KMUTNB',
      purpose: 'CubeSat / Research',
      summary: 'Thai university research and technology demonstration nanosatellite in Low Earth Orbit.',
    },
  },
  {
    test: /\bDUPLEX\b/i,
    meta: {
      country: 'International',
      flag: '🌍',
      operator: 'Orbital Research',
      purpose: 'CubeSat / Research',
      summary: 'Experimental technology demonstration satellite orbiting in Low Earth Orbit.',
    },
  },
  // Science & Weather Observatories
  {
    test: /^SDO\b/i,
    meta: {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'NASA',
      purpose: 'Solar Observatory',
      summary: 'NASA Solar Dynamics Observatory continuously monitoring the Sun in EUV & magnetic fields from inclined geosynchronous orbit.',
    },
  },
  {
    test: /\bMETEOSAT\b|\bMSG-\d/i,
    meta: {
      country: 'Europe',
      flag: '🇪🇺',
      operator: 'EUMETSAT',
      purpose: 'Weather & Climate',
      summary: 'European geostationary weather satellite delivering continuous cloud, storm, and climate imagery over Europe, Africa, and the Indian Ocean.',
    },
  },
  {
    test: /\bGOES\b|\bEWS-G\d/i,
    meta: {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'NOAA / US Space Force',
      purpose: 'Weather & Climate',
      summary: 'Geostationary operational weather and space-weather satellite tracking hurricanes, storms, and solar activity.',
    },
  },
  {
    test: /^TDRS\b/i,
    meta: {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'NASA',
      purpose: 'Data Relay (ISS & Telescopes)',
      summary: 'NASA Tracking and Data Relay Satellite providing near-continuous communications for the ISS, Hubble, and Earth-observing missions.',
    },
  },
  // Chinese Navigation GEO
  {
    test: /\bBEIDOU\b/i,
    meta: {
      country: 'China',
      flag: '🇨🇳',
      operator: 'CNSA',
      purpose: 'Navigation (GNSS)',
      summary: 'Chinese BeiDou geostationary navigation & regional augmentation satellite.',
    },
  },
  // US Defense / Military Comms & Early Warning
  {
    test: /\bSBIRS\b/i,
    meta: {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'US Space Force',
      purpose: 'Early Warning / Defense',
      summary: 'Space-Based Infrared System geostationary missile-warning and infrared surveillance satellite.',
    },
  },
  {
    test: /\b(WGS|MILSTAR|AEHF|UFO\s*\d|FLTSATCOM|MUOS|USA\s+\d+)\b/i,
    meta: {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'US Space Force / DoD',
      purpose: 'Military Comms',
      summary: 'US Department of Defense protected geostationary military communications satellite.',
    },
  },
  // European & National Comms / TV
  {
    test: /\b(ASTRA|SES-|NSS-|AMC-)\b/i,
    meta: {
      country: 'Luxembourg',
      flag: '🇱🇺',
      operator: 'SES',
      purpose: 'TV & Telecom',
      summary: 'SES geostationary broadcast television, radio, and broadband connectivity satellite.',
    },
  },
  {
    test: /\b(EUTELSAT|HOTBIRD)\b/i,
    meta: {
      country: 'France / Europe',
      flag: '🇫🇷',
      operator: 'Eutelsat',
      purpose: 'TV & Telecom',
      summary: 'European Eutelsat geostationary television broadcast and broadband satellite.',
    },
  },
  {
    test: /\bSKYNET\b/i,
    meta: {
      country: 'United Kingdom',
      flag: '🇬🇧',
      operator: 'UK Ministry of Defence',
      purpose: 'Military Comms',
      summary: 'British military geostationary satellite communications network.',
    },
  },
  {
    test: /\bINMARSAT\b/i,
    meta: {
      country: 'United Kingdom',
      flag: '🇬🇧',
      operator: 'Inmarsat / Viasat',
      purpose: 'Mobile & Maritime Comms',
      summary: 'Global maritime, aviation, and mobile satellite communications relay in geostationary orbit.',
    },
  },
  {
    test: /\bHYLAS\b/i,
    meta: {
      country: 'United Kingdom',
      flag: '🇬🇧',
      operator: 'Avanti Communications',
      purpose: 'Broadband Telecom',
      summary: 'UK Ka-band geostationary broadband satellite serving Europe, Africa, and the Middle East.',
    },
  },
  {
    test: /\bSPAINSAT\b/i,
    meta: {
      country: 'Spain',
      flag: '🇪🇸',
      operator: 'Hisdesat',
      purpose: 'Military Comms',
      summary: 'Spanish government and defense secure geostationary communications satellite.',
    },
  },
  {
    test: /\b(HISPASAT|AMAZONAS)\b/i,
    meta: {
      country: 'Spain',
      flag: '🇪🇸',
      operator: 'Hispasat',
      purpose: 'TV & Telecom',
      summary: 'Spanish geostationary telecommunications and broadcast satellite serving Europe and the Americas.',
    },
  },
  {
    test: /\bTHOR\b/i,
    meta: {
      country: 'Norway',
      flag: '🇳🇴',
      operator: 'Telenor Satellite',
      purpose: 'TV & Telecom',
      summary: 'Norwegian geostationary broadcast and data communications satellite serving Nordic and European regions.',
    },
  },
  {
    test: /\bHELLAS-SAT\b/i,
    meta: {
      country: 'Greece / Cyprus',
      flag: '🇬🇷',
      operator: 'Hellas Sat',
      purpose: 'TV & Telecom',
      summary: 'Greek-Cypriot geostationary broadcast and telecommunications satellite.',
    },
  },
  {
    test: /\bTURKSAT\b/i,
    meta: {
      country: 'Turkey',
      flag: '🇹🇷',
      operator: 'Türksat',
      purpose: 'TV & Telecom',
      summary: 'Turkish national geostationary television and telecommunications satellite.',
    },
  },
  {
    test: /\bAMOS\b/i,
    meta: {
      country: 'Israel',
      flag: '🇮🇱',
      operator: 'Spacecom',
      purpose: 'TV & Telecom',
      summary: 'Israeli geostationary commercial communications and broadcast satellite.',
    },
  },
  // Russia & Kazakhstan
  {
    test: /\bLUCH\b/i,
    meta: {
      country: 'Russia',
      flag: '🇷🇺',
      operator: 'Roscosmos',
      purpose: 'Data Relay',
      summary: 'Russian geostationary data-relay satellite supporting the Russian ISS segment and LEO spacecraft.',
    },
  },
  {
    test: /\b(YAMAL|EXPRESS-AM)\b/i,
    meta: {
      country: 'Russia',
      flag: '🇷🇺',
      operator: 'Gazprom / RSCC',
      purpose: 'TV & Telecom',
      summary: 'Russian geostationary broadcast and telecommunications satellite.',
    },
  },
  {
    test: /\bKAZSAT\b/i,
    meta: {
      country: 'Kazakhstan',
      flag: '🇰🇿',
      operator: 'RCSC',
      purpose: 'TV & Telecom',
      summary: 'Kazakh national geostationary communications and broadcasting satellite.',
    },
  },
  // North & South America
  {
    test: /\b(ANIK|NIMIQ|TELSTAR)\b/i,
    meta: {
      country: 'Canada',
      flag: '🇨🇦',
      operator: 'Telesat',
      purpose: 'TV & Telecom',
      summary: 'Canadian geostationary broadcast television and broadband satellite.',
    },
  },
  {
    test: /\bSTAR ONE\b/i,
    meta: {
      country: 'Brazil',
      flag: '🇧🇷',
      operator: 'Embratel / Star One',
      purpose: 'TV & Telecom',
      summary: 'Brazilian geostationary telecommunications and broadcast satellite for South America.',
    },
  },
  {
    test: /\bQUETZSAT\b/i,
    meta: {
      country: 'Mexico',
      flag: '🇲🇽',
      operator: 'QuetzSat / SES',
      purpose: 'TV & Telecom',
      summary: 'Mexican direct-to-home broadcast television satellite in geostationary orbit.',
    },
  },
  {
    test: /\b(XM-5|FM-5|TERRESTAR|SKYTERRA|ICO G1)\b/i,
    meta: {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'SiriusXM / Ligado / EchoStar',
      purpose: 'Mobile & Sat-Radio',
      summary: 'US geostationary satellite radio or S/L-band mobile voice & data communications satellite.',
    },
  },
  {
    test: /\b(INTELSAT|GALAXY|DIRECTV|ECHOSTAR|VIASAT|HORIZONS)\b/i,
    meta: {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'Intelsat / DirecTV / EchoStar / Viasat',
      purpose: 'TV & Telecom',
      summary: 'Commercial geostationary broadcast television, internet, and global telecommunications satellite.',
    },
  },
  // Asia-Pacific & Middle East & Africa
  {
    test: /\b(JCSAT|BSAT|SUPERBIRD)\b/i,
    meta: {
      country: 'Japan',
      flag: '🇯🇵',
      operator: 'SKY Perfect JSAT / B-SAT',
      purpose: 'TV & Telecom',
      summary: 'Japanese geostationary broadcast television and regional telecommunications satellite.',
    },
  },
  {
    test: /\bKOREASAT\b/i,
    meta: {
      country: 'South Korea',
      flag: '🇰🇷',
      operator: 'KT SAT',
      purpose: 'TV & Telecom',
      summary: 'South Korean geostationary broadcast and telecommunications satellite (Mugunghwa).',
    },
  },
  {
    test: /\b(ZHONGXING|APSTAR|ASIASAT)\b/i,
    meta: {
      country: 'China / Hong Kong',
      flag: '🇨🇳',
      operator: 'China Satcom / APT / AsiaSat',
      purpose: 'TV & Telecom',
      summary: 'Chinese/Hong Kong geostationary television and regional communications satellite.',
    },
  },
  {
    test: /\bGSAT-\d/i,
    meta: {
      country: 'India',
      flag: '🇮🇳',
      operator: 'ISRO',
      purpose: 'TV & Telecom',
      summary: 'Indian Space Research Organisation geostationary communications and navigation-augmentation satellite.',
    },
  },
  {
    test: /\bOPTUS\b/i,
    meta: {
      country: 'Australia',
      flag: '🇦🇺',
      operator: 'Optus',
      purpose: 'TV & Telecom',
      summary: 'Australian geostationary broadcast and telecommunications satellite.',
    },
  },
  {
    test: /\bTHAICOM\b/i,
    meta: {
      country: 'Thailand',
      flag: '🇹🇭',
      operator: 'Thaicom',
      purpose: 'Broadband Telecom',
      summary: 'Thai high-throughput geostationary broadband and broadcast satellite.',
    },
  },
  {
    test: /\bVINASAT\b/i,
    meta: {
      country: 'Vietnam',
      flag: '🇻🇳',
      operator: 'VNPT',
      purpose: 'TV & Telecom',
      summary: 'Vietnamese national geostationary telecommunications satellite.',
    },
  },
  {
    test: /\bMEASAT\b/i,
    meta: {
      country: 'Malaysia',
      flag: '🇲🇾',
      operator: 'MEASAT',
      purpose: 'TV & Telecom',
      summary: 'Malaysian geostationary broadcast and telecommunications satellite.',
    },
  },
  {
    test: /\bST-2\b/i,
    meta: {
      country: 'Singapore / Taiwan',
      flag: '🇸🇬',
      operator: 'Singtel / Chunghwa Telecom',
      purpose: 'TV & Telecom',
      summary: 'Joint Singapore–Taiwan geostationary commercial communications satellite.',
    },
  },
  {
    test: /\b(ARABSAT|BADR)\b/i,
    meta: {
      country: 'Saudi Arabia / Arab League',
      flag: '🇸🇦',
      operator: 'Arabsat',
      purpose: 'TV & Telecom',
      summary: 'Pan-Arab geostationary television broadcasting and telecommunications satellite.',
    },
  },
  {
    test: /\b(YAHSAT|THURAYA)\b/i,
    meta: {
      country: 'UAE',
      flag: '🇦🇪',
      operator: 'Yahsat / Thuraya',
      purpose: 'Mobile & Telecom',
      summary: 'United Arab Emirates geostationary commercial and mobile satellite communications craft.',
    },
  },
  {
    test: /\bNILESAT\b/i,
    meta: {
      country: 'Egypt',
      flag: '🇪🇬',
      operator: 'Nilesat',
      purpose: 'TV & Telecom',
      summary: 'Egyptian geostationary direct-to-home broadcast television satellite.',
    },
  },
  {
    test: /\bNIGCOMSAT\b/i,
    meta: {
      country: 'Nigeria',
      flag: '🇳🇬',
      operator: 'NIGCOMSAT',
      purpose: 'TV & Telecom',
      summary: 'Nigerian national geostationary communications and navigation-augmentation satellite.',
    },
  },
  {
    test: /\bRASCOM\b/i,
    meta: {
      country: 'Africa (Pan-African)',
      flag: '🌍',
      operator: 'RASCOM',
      purpose: 'TV & Telecom',
      summary: 'Pan-African geostationary rural telecommunications and broadcast satellite.',
    },
  },
  {
    test: /\b(ABS-|ASIASTAR)\b/i,
    meta: {
      country: 'International',
      flag: '🌍',
      operator: 'ABS / WorldSpace',
      purpose: 'TV & Telecom',
      summary: 'International geostationary broadcast and telecommunications satellite serving Asia, Europe, and Africa.',
    },
  },
];

/**
 * Resolves country, flag, operator, purpose, and description for any satellite in `earth_constellations.json`.
 */
export function classifyEarthSatellite(name: string, group: string): EarthSatelliteMetadata {
  if (group === 'gps') {
    return {
      country: 'USA',
      flag: '🇺🇸',
      operator: 'US Space Force',
      purpose: 'Navigation (GNSS)',
      summary:
        'NAVSTAR Global Positioning System satellite orbiting in 6 inclined 20,200 km MEO planes, broadcasting atomic-clock timing & global positioning signals.',
    };
  }
  if (group === 'galileo') {
    return {
      country: 'Europe (EU / ESA)',
      flag: '🇪🇺',
      operator: 'ESA / EUSPA',
      purpose: 'Navigation (GNSS)',
      summary:
        'European Galileo high-precision global navigation satellite in 23,222 km Medium Earth Orbit across 3 orbital planes.',
    };
  }
  if (group === 'glonass') {
    return {
      country: 'Russia',
      flag: '🇷🇺',
      operator: 'Roscosmos',
      purpose: 'Navigation (GNSS)',
      summary:
        'Russian GLONASS global navigation satellite in steeply inclined 64.8° MEO (~19,100 km), optimized for high-latitude coverage.',
    };
  }

  for (const rule of GEO_AND_STATION_RULES) {
    if (rule.test.test(name)) {
      return rule.meta;
    }
  }

  if (group === 'stations') {
    return {
      country: 'International',
      flag: '🌍',
      operator: 'Orbital Program',
      purpose: 'Space Station / LEO',
      summary: 'Orbital station module or spacecraft in Low Earth Orbit.',
    };
  }

  return {
    country: 'International',
    flag: '🌍',
    operator: 'Commercial / GEO',
    purpose: 'Geostationary Comms',
    summary: 'Geostationary satellite orbiting 35,786 km above Earth’s equator with a 24-hour sidereal period.',
  };
}
