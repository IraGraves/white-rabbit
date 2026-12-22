/**
 * @file astronauts.ts
 * @description Structured astronaut & cosmonaut profiles derived from all crewed missions in
 * `missions.ts`, paired with disambiguated Wikipedia article titles for reliable NASA/Wikimedia
 * portrait photos and localized biographies inside the Explorer Finder.
 */
import { missionData } from './missions';

export interface AstronautProfile {
  id: string;
  name: string;
  wikiName: string;
  flag: string;
  country: string;
  agencies: string[];
  roles: string[];
  missionIds: string[];
  missionNames: string[];
  firstFlightYear: number;
  summary: string;
}

const FLAG_TO_COUNTRY: Record<string, string> = {
  '🇺🇸': 'USA',
  '🇷🇺': 'Russia / USSR',
  '🇨🇳': 'China',
  '🇨🇦': 'Canada',
  '🇪🇺': 'Europe (ESA)',
  '🇩🇪': 'Germany',
};

/** Disambiguated English Wikipedia page titles so portraits & bios always match the astronaut. */
const ASTRONAUT_WIKI_TITLES: Record<string, string> = {
  'Michael Collins': 'Michael Collins (astronaut)',
  'John Young': 'John Young (astronaut)',
  'Ronald Evans': 'Ronald Evans (astronaut)',
  'Bill Anders': 'William Anders',
  'Kathryn Sullivan': 'Kathryn D. Sullivan',
  'Victor Glover': 'Victor J. Glover',
  'Eugene Cernan': 'Gene Cernan',
  'Reid Wiseman': 'Reid Wiseman',
  'Steven Hawley': 'Steven Hawley',
  'Jack Swigert': 'Jack Swigert',
  'Bob Behnken': 'Bob Behnken',
  'Doug Hurley': 'Doug Hurley',
  'William Shepherd': 'William Shepherd',
  'Yuri Gidzenko': 'Yuri Gidzenko',
  'Sergei Krikalev': 'Sergei Krikalev',
  'Yang Liwei': 'Yang Liwei',
};

const ASTRONAUT_BIO_HIGHLIGHTS: Record<string, string> = {
  'Neil Armstrong':
    'American astronaut and aeronautical engineer who became the first human to walk on the Moon during Apollo 11 on July 20, 1969.',
  'Buzz Aldrin':
    'American astronaut and lunar module pilot of Apollo 11, the second human to walk on the Moon.',
  'Michael Collins':
    'Command Module Pilot of Apollo 11, orbiting the Moon solo in Columbia while Armstrong and Aldrin landed at Tranquility Base.',
  'Yuri Gagarin':
    'Soviet cosmonaut who became the first human to journey into outer space aboard Vostok 1 on April 12, 1961.',
  'John Glenn':
    'American astronaut who became the first US citizen to orbit Earth aboard Friendship 7 (Mercury-Atlas 6) in 1962, later returning to space at age 77.',
  'Valentina Tereshkova':
    'Soviet cosmonaut who became the first woman in space aboard Vostok 6 in June 1963, completing 48 orbits solo.',
  'Frank Borman':
    'Commander of Apollo 8, the first crewed mission to leave Low Earth Orbit and circle the Moon in December 1968.',
  'Jim Lovell':
    'NASA astronaut who flew to the Moon twice—as Command Module Pilot on Apollo 8 and Commander of the dramatic Apollo 13 rescue mission.',
  'Bill Anders':
    'Apollo 8 Lunar Module Pilot who captured the iconic “Earthrise” photograph over the lunar horizon on Christmas Eve 1968.',
  'Jack Swigert':
    'Apollo 13 Command Module Pilot who helped power up and navigate the spacecraft safely home after its service module oxygen tank rupture.',
  'Fred Haise':
    'Apollo 13 Lunar Module Pilot who operated LM Aquarius as an emergency lifeboat during the historic free-return swingby around the Moon.',
  'Eugene Cernan':
    'Commander of Apollo 17 and the last human to leave footprints on the lunar surface in December 1972.',
  'Harrison Schmitt':
    'Geologist and Apollo 17 Lunar Module Pilot—the first and only scientist-astronaut to walk on the Moon.',
  'Ronald Evans':
    'Command Module Pilot of Apollo 17, performing a deep-space EVA during the return coast from the Moon.',
  'John Young':
    'Six-time spaceflight veteran who walked on the Moon on Apollo 16 and commanded STS-1, the maiden flight of the Space Shuttle.',
  'Robert Crippen':
    'Pilot of STS-1 Columbia (1981) and veteran of four Space Shuttle flights.',
  'Kathryn Sullivan':
    'First American woman to walk in space and Mission Specialist on STS-31, which deployed the Hubble Space Telescope.',
  'Bruce McCandless II':
    'NASA astronaut famous for the first untethered spacewalk (MMU) and Mission Specialist on STS-31 Hubble deployment.',
  'Charles Bolden':
    'Pilot of STS-31 Hubble deployment, four-time Shuttle astronaut, and later 12th Administrator of NASA.',
  'William Shepherd':
    'Commander of ISS Expedition 1 (2000–2001), leading the first resident crew aboard the International Space Station.',
  'Sergei Krikalev':
    'Veteran Soviet/Russian cosmonaut with 803 days in space across Mir, Space Shuttle, and ISS Expedition 1.',
  'Yang Liwei':
    'First Chinese taikonaut in space, completing 14 orbits aboard Shenzhou 5 in October 2003.',
  'Doug Hurley':
    'Spacecraft Commander of SpaceX Crew Dragon Demo-2 (2020) and pilot of the final Space Shuttle mission STS-135.',
  'Bob Behnken':
    'Joint Operations Commander of Crew Dragon Demo-2 and veteran of ten spacewalks across Shuttle and ISS.',
  'Reid Wiseman':
    'NASA astronaut and Commander of Artemis II, leading humanity’s return to lunar vicinity.',
  'Victor Glover':
    'Pilot of Artemis II and SpaceX Crew-1, set to become the first person of color to fly around the Moon.',
  'Christina Koch':
    'Artemis II Mission Specialist holding the record for the longest single spaceflight by a woman (328 days) and first all-female spacewalk.',
  'Jeremy Hansen':
    'Canadian Space Agency astronaut and Artemis II Mission Specialist—the first Canadian assigned to a lunar mission.',
};

let cachedAstronautCatalog: AstronautProfile[] | null = null;

export function getAstronautCatalog(): AstronautProfile[] {
  if (cachedAstronautCatalog) return cachedAstronautCatalog;

  const byName = new Map<string, AstronautProfile>();
  for (const m of missionData) {
    if (!m.crewed || !Array.isArray(m.crew)) continue;
    for (const member of m.crew) {
      const existing = byName.get(member.name);
      if (existing) {
        if (!existing.missionIds.includes(m.id)) {
          existing.missionIds.push(m.id);
          existing.missionNames.push(m.name);
        }
        if (m.agency && !existing.agencies.includes(m.agency)) {
          existing.agencies.push(m.agency);
        }
        if (member.role && !existing.roles.includes(member.role)) {
          existing.roles.push(member.role);
        }
        if (m.launchYear && m.launchYear < existing.firstFlightYear) {
          existing.firstFlightYear = m.launchYear;
        }
      } else {
        const flag = member.flag || '👨‍🚀';
        const country = FLAG_TO_COUNTRY[flag] || 'International';
        const slug = member.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        byName.set(member.name, {
          id: `astronaut:${slug}`,
          name: member.name,
          wikiName: ASTRONAUT_WIKI_TITLES[member.name] || member.name,
          flag,
          country,
          agencies: m.agency ? [m.agency] : [],
          roles: member.role ? [member.role] : [],
          missionIds: [m.id],
          missionNames: [m.name],
          firstFlightYear: m.launchYear || 0,
          summary:
            ASTRONAUT_BIO_HIGHLIGHTS[member.name] ||
            `${member.name} (${country}) — ${member.role} on ${m.name} (${m.launchYear || ''}).`,
        });
      }
    }
  }

  cachedAstronautCatalog = Array.from(byName.values()).sort(
    (a, b) => a.firstFlightYear - b.firstFlightYear || a.name.localeCompare(b.name)
  );
  return cachedAstronautCatalog;
}
