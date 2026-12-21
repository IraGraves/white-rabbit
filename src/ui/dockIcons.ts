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
  atlas: svg(
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><line x1="3" y1="12" x2="21" y2="12"/>',
    14
  ),
  labels: svg(
    '<path d="M20.5 11.5l-8.5 8.5a2 2 0 0 1-2.8 0L3.5 14.3a2 2 0 0 1 0-2.8L12 3h6.5a2 2 0 0 1 2 2v6.5z"/><circle cx="16.2" cy="7.8" r="1.2" fill="currentColor" stroke="none"/>',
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
} as const;
