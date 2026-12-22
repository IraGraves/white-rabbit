/**
 * @file dockIcons.ts
 * @description Crisp, unified 18x18 monochrome vector SVG icons for the Menu Dock and Discovery UX.
 * Matches the refined space-instrument aesthetic of top-right settings and Mini-Orrery toggles.
 */

const svg = (body: string, size = 18) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

export const DOCK_ICONS = {
  // Discover group
  explorer: svg(
    '<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/><path d="M11 8v6M8 11h6" stroke-width="1.4" opacity="0.7"/>'
  ),
  radar: svg(
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" opacity="0.6"/><line x1="12" y1="3" x2="12" y2="21" opacity="0.45"/><line x1="3" y1="12" x2="21" y2="12" opacity="0.45"/><path d="M12 12l5.2-5.2" stroke-width="2"/>'
  ),
  objects: svg(
    '<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="11"/><circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/>'
  ),
  gazette: svg(
    '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5.5z"/><path d="M18 8h2v10a2 2 0 0 1-2 2"/><line x1="7.5" y1="8" x2="14.5" y2="8"/><line x1="7.5" y1="11.5" x2="14.5" y2="11.5"/><line x1="7.5" y1="15" x2="12" y2="15"/>'
  ),

  // Control group
  time: svg(
    '<circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 15 15"/><line x1="9.5" y1="2.5" x2="14.5" y2="2.5"/><line x1="12" y1="2.5" x2="12" y2="5"/>'
  ),
  visuals: svg(
    '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'
  ),
  navigation: svg(
    '<polygon points="12 3 19.5 20 12 16.2 4.5 20 12 3"/><line x1="12" y1="3" x2="12" y2="16.2" opacity="0.5"/>'
  ),
  cockpit: svg(
    '<path d="M4 15.5C4 9.5 7.5 5 12 5s8 4.5 8 10.5"/><path d="M3 16.5h18l-1.6 3H4.6L3 16.5z"/><circle cx="12" cy="12" r="2" opacity="0.75"/><line x1="7.5" y1="16.5" x2="9" y2="13.5" opacity="0.6"/><line x1="16.5" y1="16.5" x2="15" y2="13.5" opacity="0.6"/>'
  ),

  // View & Audio group
  home: svg(
    '<path d="M3.5 11L12 3.8l8.5 7.2"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>'
  ),
  music: svg(
    '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'
  ),
  vr: svg(
    '<rect x="2.5" y="7" width="19" height="10" rx="3"/><path d="M9.5 17l1.8-2.6a1 1 0 0 1 1.4 0L14.5 17"/><circle cx="8" cy="12" r="1.4"/><circle cx="16" cy="12" r="1.4"/>'
  ),
  fullscreen: svg(
    '<polyline points="4 9 4 4 9 4"/><polyline points="20 9 20 4 15 4"/><polyline points="4 15 4 20 9 20"/><polyline points="20 15 20 20 15 20"/>'
  ),
} as const;

export const UX_ICONS = {
  search: svg('<circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/>', 14),
  sparkle: svg(
    '<path d="M12 2l2.1 6.4L20.5 10.5l-6.4 2.1L12 19l-2.1-6.4L3.5 10.5l6.4-2.1L12 2z"/>',
    14
  ),
  passport: svg(
    '<circle cx="12" cy="12" r="9"/><polygon points="12 6.8 13.5 10.2 17.2 10.5 14.4 12.9 15.3 16.5 12 14.5 8.7 16.5 9.6 12.9 6.8 10.5 10.5 10.2 12 6.8" stroke-width="1.4"/>',
    14
  ),
  cutaway: svg(
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12h8.5"/><circle cx="12" cy="12" r="3" opacity="0.65"/>',
    14
  ),
  surface: svg(
    '<path d="M3 18.5c3-2.2 6-3.2 9-3.2s6 1 9 3.2"/><path d="M12 4v8"/><polyline points="8.5 8.5 12 12 15.5 8.5"/>',
    14
  ),
  cockpit: svg(
    '<path d="M4 15.5C4 9.5 7.5 5 12 5s8 4.5 8 10.5"/><path d="M3 16.5h18l-1.6 3H4.6L3 16.5z"/><circle cx="12" cy="12" r="1.9"/>',
    14
  ),
  gazette: svg(
    '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5.5z"/><path d="M18 8h2v10a2 2 0 0 1-2 2"/><line x1="7.5" y1="8" x2="14.5" y2="8"/><line x1="7.5" y1="11.5" x2="14.5" y2="11.5"/>',
    14
  ),
  atlas: svg(
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/>',
    14
  ),
  visuals: svg(
    '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    14
  ),
  labels: svg(
    '<path d="M20.5 11.5l-8.5 8.5a2 2 0 0 1-2.8 0L3.5 14.3a2 2 0 0 1 0-2.8L12 3h6.5a2 2 0 0 1 2 2v6.5z"/><circle cx="16.2" cy="7.8" r="1.2" fill="currentColor" stroke="none"/>',
    14
  ),
  measure: svg(
    '<path d="M3.5 16.5l13-13 4 4-13 13-4-4z"/><line x1="8" y1="12" x2="10.2" y2="14.2"/><line x1="11.5" y1="8.5" x2="13.2" y2="10.2"/><line x1="15" y1="5" x2="17.2" y2="7.2"/>',
    14
  ),
  info: svg(
    '<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="11"/><circle cx="12" cy="8" r="0.8" fill="currentColor" stroke="none"/>',
    14
  ),
  exit: svg('<line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/>', 13),
  sun: svg(
    '<circle cx="12" cy="12" r="4.2"/><line x1="12" y1="2.5" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="7.1" y2="7.1"/><line x1="16.9" y1="16.9" x2="18.7" y2="18.7"/><line x1="18.7" y1="5.3" x2="16.9" y2="7.1"/><line x1="7.1" y1="16.9" x2="5.3" y2="18.7"/>',
    14
  ),
  saturn: svg(
    '<circle cx="12" cy="12" r="4.8"/><ellipse cx="12" cy="12" rx="10.2" ry="3.4" transform="rotate(-24 12 12)"/>',
    14
  ),
  tour: svg('<polygon points="7 5 19 12 7 19 7 5"/>', 13),
  settings: svg(
    '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    16
  ),
  resetLayout: svg(
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    14
  ),
  camera: svg(
    '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    14
  ),
  help: svg(
    '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2.3-2.5 3.8"/><circle cx="12" cy="17.2" r="0.8" fill="currentColor" stroke="none"/>',
    14
  ),
  play: svg('<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>', 11),
  pause: svg(
    '<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>',
    11
  ),
  grid: svg(
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M4.6 7.5h14.8M4.6 16.5h14.8"/>',
    14
  ),
} as const;

export const TAB_ICONS = {
  // Visual Tools
  bodies: svg(
    '<circle cx="12" cy="12" r="4.8"/><ellipse cx="12" cy="12" rx="10.2" ry="3.4" transform="rotate(-22 12 12)"/>',
    15
  ),
  earth: svg(
    '<circle cx="12" cy="12" r="8.8"/><ellipse cx="12" cy="12" rx="4.2" ry="8.8"/><line x1="3.2" y1="12" x2="20.8" y2="12"/>',
    15
  ),
  orbits: svg(
    '<ellipse cx="12" cy="12" rx="9.5" ry="4.5" transform="rotate(-24 12 12)"/><circle cx="12" cy="12" r="2.2"/><circle cx="18.6" cy="8.8" r="1.4" fill="currentColor" stroke="none"/>',
    15
  ),
  magnetic: svg(
    '<path d="M6 4v7a6 6 0 0 0 12 0V4"/><line x1="4" y1="7" x2="8" y2="7"/><line x1="16" y1="7" x2="20" y2="7"/>',
    15
  ),
  guides: svg(
    '<circle cx="12" cy="12" r="8.5" stroke-dasharray="2.5 2.5"/><line x1="12" y1="2.5" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="21.5" y2="12"/>',
    15
  ),
  stars: svg(
    '<path d="M12 2.5l2 5.8 5.8 2-5.8 2-2 5.8-2-5.8-5.8-2 5.8-2 2-5.8z"/><circle cx="19" cy="18.5" r="1.1" fill="currentColor" stroke="none"/>',
    15
  ),
  asterisms: svg(
    '<circle cx="5" cy="17" r="1.6"/><circle cx="10.5" cy="9.5" r="1.6"/><circle cx="16.5" cy="12" r="1.6"/><circle cx="19.5" cy="5.5" r="1.6"/><path d="M6.2 15.6l3.3-4.6M12 10.2l3.1 1.2M17.3 10.6l1.6-3.7" stroke-width="1.4"/>',
    15
  ),
  system: svg(
    '<circle cx="12" cy="12" r="4"/><line x1="12" y1="2.5" x2="12" y2="5.2"/><line x1="12" y1="18.8" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="5.2" y2="12"/><line x1="18.8" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="7.2" y2="7.2"/><line x1="16.8" y1="16.8" x2="18.7" y2="18.7"/><line x1="18.7" y1="5.3" x2="16.8" y2="7.2"/><line x1="7.2" y1="16.8" x2="5.3" y2="18.7"/>',
    15
  ),

  // Explorer
  find: svg('<circle cx="11" cy="11" r="6.8"/><line x1="20" y1="20" x2="15.8" y2="15.8"/>', 15),
  missions: svg(
    '<path d="M14.5 4.5c2.6-.5 4.8-.3 5.2.1.4.4.6 2.6.1 5.2-1 3.5-4.3 6.8-7.8 7.8l-3.6-3.6c1-3.5 4.3-6.8 6.1-9.5z"/><path d="M8.4 14l-3.2.8-.8 3.2 3.2-.8.8-3.2z"/><circle cx="15" cy="9" r="1.3"/>',
    15
  ),
  events: svg(
    '<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="3.5" y1="10" x2="20.5" y2="10"/>',
    15
  ),
  tours: svg(
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><polygon points="10 9 15.8 12 10 15 10 9"/>',
    15
  ),

  // Earth Atlas
  pcglobe: svg(
    '<line x1="4" y1="19" x2="20" y2="19"/><rect x="5.5" y="11.5" width="3" height="7.5" rx="0.6"/><rect x="10.5" y="7" width="3" height="12" rx="0.6"/><rect x="15.5" y="9.5" width="3" height="9.5" rx="0.6"/>',
    14
  ),
  maps: svg(
    '<polygon points="3.5 6.5 9 4 15 6.5 20.5 4 20.5 17.5 15 20 9 17.5 3.5 20 3.5 6.5"/><line x1="9" y1="4" x2="9" y2="17.5"/><line x1="15" y1="6.5" x2="15" y2="20"/>',
    14
  ),
  science: svg(
    '<path d="M9.5 3.5h5"/><path d="M10.5 3.5v5.5L5.2 18.2A1.6 1.6 0 0 0 6.6 20.5h10.8a1.6 1.6 0 0 0 1.4-2.3L13.5 9V3.5"/>',
    14
  ),
  borders: svg(
    '<path d="M4 6h16M4 12h16M4 18h16" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="2.2"/>',
    14
  ),
} as const;
