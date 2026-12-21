/**
 * @file sound.ts
 * @description UI module for sound and music controls.
 */

import { config } from '../../config';
import { musicSystem } from '../../systems/music';
import { WINDOW_VISIBILITY_EVENT, windowManager } from '../WindowManager';

/**
 * Setup the Sound section of the GUI.
 * @param {GUI} gui - The lil-gui instance.
 */

/**
 * Setup the Music Window.
 */
export function setupMusicWindow(): void {
  const win = windowManager.createWindow('music-window', 'Music', {
    width: '256px',
    x: 20,
    y: window.innerHeight - 280,
    onClose: () => {
      // Optional: Update UI state if needed, but windowManager handles display:none
    },
  });

  if (!win) return;

  // Desktop: sleek popover anchored directly above the Music icon in the bottom Dock
  // (avoids colliding with Time Window or the Dock on laptop viewports; mobile shell re-parents cleanly!)
  win.element.classList.add('music-dock-popover');

  const positionAboveMusicDock = () => {
    if (document.body.classList.contains('is-mobile') || win.userMoved) return;
    if (win.element.style.display === 'none') return;
    const dockBtn = document.querySelector<HTMLElement>('.dock-item[data-dock-id="music"]');
    const w = win.element.offsetWidth || 256;
    const h = win.element.offsetHeight || 190;
    let x = Math.round((window.innerWidth - w) / 2);
    let y = window.innerHeight - h - 76;
    if (dockBtn) {
      const rect = dockBtn.getBoundingClientRect();
      x = Math.round(rect.left + rect.width / 2 - w / 2);
      y = Math.round(rect.top - h - 14);
    }
    x = Math.max(16, Math.min(window.innerWidth - w - 16, x));
    y = Math.max(60, Math.min(window.innerHeight - h - 74, y));
    windowManager.setWindowPosition('music-window', x, y, 'none', 'none');
  };

  window.addEventListener(WINDOW_VISIBILITY_EVENT, (ev: Event) => {
    const d = (ev as CustomEvent<{ id?: string; visible?: boolean }>).detail;
    if (d?.id === 'music-window' && d.visible) {
      requestAnimationFrame(positionAboveMusicDock);
    }
  });
  window.addEventListener('resize', positionAboveMusicDock);

  // Close desktop Music popover smoothly on outside click (unless pinned by user drag)
  document.addEventListener('mousedown', (e: MouseEvent) => {
    if (document.body.classList.contains('is-mobile') || win.userMoved) return;
    if (win.element.style.display === 'none') return;
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (
      win.element.contains(target) ||
      target.closest('.dock-item[data-dock-id="music"]') ||
      target.closest('.playlist-modal')
    ) {
      return;
    }
    windowManager.hideWindow('music-window');
  });

  const content = win.content;
  content.classList.add('music-window-content');

  // --- Volume Control ---
  const volumeContainer = document.createElement('div');
  volumeContainer.className = 'volume-container';

  const volumeLabel = document.createElement('label');
  volumeLabel.textContent = 'Volume';

  const volumeSlider = document.createElement('input');
  volumeSlider.type = 'range';
  volumeSlider.min = '0';
  volumeSlider.max = '1';
  volumeSlider.step = '0.01';
  volumeSlider.value = config.music.volume.toString();
  volumeSlider.className = 'volume-slider';

  volumeSlider.oninput = (e: Event) => {
    musicSystem.setVolume(parseFloat((e.target as HTMLInputElement).value));
  };

  volumeContainer.appendChild(volumeLabel);
  volumeContainer.appendChild(volumeSlider);
  content.appendChild(volumeContainer);

  // --- Track Display ---
  const trackDisplay = document.createElement('div');
  trackDisplay.className = 'track-display';
  trackDisplay.textContent = config.music.currentTrackName || '---';
  content.appendChild(trackDisplay);

  // Update track display loop/listener
  // We can hook into the config object if it was reactive, but here we might need a manual update or polling
  // For now, let's expose an update function or rely on the updateUI loop in gui.ts to update this element?
  // Actually, let's just make a simple poller or export an updater.
  // Better yet, let's attach the updater to the window object so gui.ts can call it.
  win.update = () => {
    if (trackDisplay.textContent !== config.music.currentTrackName) {
      trackDisplay.textContent = config.music.currentTrackName;
    }
    // Update Play/Pause button state if changed externally
    // (We'll need reference to the button)
  };

  // --- Controls ---
  const controlsContainer = document.createElement('div');
  controlsContainer.className = 'control-buttons';

  // Previous
  const prevBtn = document.createElement('div');
  prevBtn.className = 'control-btn';
  prevBtn.textContent = '⏮';
  prevBtn.title = 'Previous Track';
  prevBtn.onclick = () => musicSystem.playPrevious();

  // Play/Pause
  const playPauseBtn = document.createElement('div');
  playPauseBtn.className = 'control-btn';
  const initiallyPlaying = config.music.volume > 0 && config.music.enabled;
  playPauseBtn.textContent = initiallyPlaying ? '⏸' : '▶';
  playPauseBtn.title = initiallyPlaying ? 'Pause' : 'Play';

  playPauseBtn.onclick = () => {
    const newState = !config.music.enabled;
    musicSystem.setEnabled(newState);
    playPauseBtn.textContent = newState ? '⏸' : '▶';
    playPauseBtn.title = newState ? 'Pause' : 'Play';
  };

  // Update button reference in win.update
  const originalUpdate = win.update;
  win.update = () => {
    if (originalUpdate) originalUpdate();
    const isPlaying = config.music.enabled;
    const expectedIcon = isPlaying ? '⏸' : '▶';
    if (playPauseBtn.textContent !== expectedIcon) {
      playPauseBtn.textContent = expectedIcon;
      playPauseBtn.title = isPlaying ? 'Pause' : 'Play';
    }
  };

  // Next
  const nextBtn = document.createElement('div');
  nextBtn.className = 'control-btn';
  nextBtn.textContent = '⏭';
  nextBtn.title = 'Next Track';
  nextBtn.onclick = () => musicSystem.playNext();

  // Shuffle
  const shuffleBtn = document.createElement('div');
  shuffleBtn.className = 'control-btn';
  const shuffleIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="pointer-events: none;">
      <polyline points="16 3 21 3 21 8"></polyline>
      <line x1="4" y1="20" x2="21" y2="3"></line>
      <polyline points="21 16 21 21 16 21"></polyline>
      <line x1="15" y1="15" x2="21" y2="21"></line>
      <line x1="4" y1="4" x2="9" y2="9"></line>
    </svg>
  `;
  shuffleBtn.innerHTML = shuffleIcon;
  shuffleBtn.title = config.music.shuffle ? 'Shuffle: ON' : 'Shuffle: OFF';
  if (config.music.shuffle) shuffleBtn.classList.add('active');

  shuffleBtn.onclick = () => {
    config.music.shuffle = !config.music.shuffle;
    if (config.music.shuffle) {
      shuffleBtn.classList.add('active');
      shuffleBtn.title = 'Shuffle: ON';
    } else {
      shuffleBtn.classList.remove('active');
      shuffleBtn.title = 'Shuffle: OFF';
    }
  };

  // Playlist
  const playlistBtn = document.createElement('div');
  playlistBtn.className = 'control-btn';
  playlistBtn.textContent = '☰'; // List icon
  playlistBtn.title = 'Edit Playlist';
  playlistBtn.onclick = () => openPlaylistModal();

  controlsContainer.appendChild(prevBtn);
  controlsContainer.appendChild(playPauseBtn);
  controlsContainer.appendChild(nextBtn);
  controlsContainer.appendChild(shuffleBtn);
  controlsContainer.appendChild(playlistBtn);

  content.appendChild(controlsContainer);

  // Calculate snapped position (bottom right)
  // const _height = win.element.offsetHeight;
  // const width = win.element.offsetWidth; // Unused

  // Snap to bottom-left relative to Time Window
  // const _padding = 20;
  // win.x = window.innerWidth / 2 + 160;
  win.x = 290;

  // Let WindowManager handle Y snap
  // win.y = window.innerHeight - height - padding;

  // Manual transform update if we want to ensure it or rely on manager
  // Manager sets it initially, but here we might override if we set x/y manually again?
  // We passed x/y in createWindow, so Manager set it.
  // But Manager's snap logic runs on resize. Initial snap logic in createWindow should handle it if passed.
  // However, we just passed options.snap.

  // win.element.style.transform = ... (removed manual override)

  // Initially hide
  windowManager.hideWindow('music-window');
}

/**
 * Opens the playlist modal.
 */
function openPlaylistModal(): void {
  let overlay = document.querySelector('.playlist-modal-overlay');

  if (!overlay) {
    createPlaylistModal();
    overlay = document.querySelector('.playlist-modal-overlay');
  }

  // Refresh state
  updateModalState();

  if (overlay) {
    overlay.classList.add('active');
  }
}

/**
 * Creates the DOM elements for the playlist modal.
 */
function createPlaylistModal(): void {
  const overlay = document.createElement('div');
  overlay.className = 'playlist-modal-overlay';

  const modal = document.createElement('div');
  modal.className = 'playlist-modal';

  // Header
  const header = document.createElement('div');
  header.className = 'playlist-header';
  header.innerHTML = '<h2>Playlist</h2>';

  // Controls
  const controls = document.createElement('div');
  controls.className = 'playlist-controls';

  const selectAllBtn = document.createElement('button');
  selectAllBtn.className = 'playlist-btn';
  selectAllBtn.textContent = 'All';
  selectAllBtn.onclick = () => setAllTracks(true);

  const selectNoneBtn = document.createElement('button');
  selectNoneBtn.className = 'playlist-btn';
  selectNoneBtn.textContent = 'None';
  selectNoneBtn.onclick = () => setAllTracks(false);

  const selectLyricsBtn = document.createElement('button');
  selectLyricsBtn.className = 'playlist-btn';
  selectLyricsBtn.textContent = 'Lyrics';
  selectLyricsBtn.onclick = () => setCategoryTracks('Lyrics');

  const selectInstBtn = document.createElement('button');
  selectInstBtn.className = 'playlist-btn';
  selectInstBtn.textContent = 'Instrumental';
  selectInstBtn.onclick = () => setCategoryTracks('Instrumental');

  controls.appendChild(selectAllBtn);
  controls.appendChild(selectNoneBtn);
  controls.appendChild(selectLyricsBtn);
  controls.appendChild(selectInstBtn);

  // Tracks List
  const tracksContainer = document.createElement('div');
  tracksContainer.className = 'playlist-tracks';
  tracksContainer.id = 'playlist-tracks-container';

  // Footer
  const footer = document.createElement('div');
  footer.className = 'playlist-footer';

  const closeBtn = document.createElement('button');
  closeBtn.className = 'playlist-close-btn';
  closeBtn.textContent = 'Close';
  closeBtn.onclick = () => {
    overlay.classList.remove('active');
  };

  footer.appendChild(closeBtn);

  // Assemble
  modal.appendChild(header);
  modal.appendChild(controls);
  modal.appendChild(tracksContainer);
  modal.appendChild(footer);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // Close on click outside
  overlay.addEventListener('click', (e: Event) => {
    if (e.target === overlay) {
      overlay.classList.remove('active');
    }
  });
}

let musicInitAttempted = false;

/**
 * Updates the modal content with current tracks and selection state.
 */
function updateModalState(): void {
  const container = document.getElementById('playlist-tracks-container');
  if (!container) return;

  container.innerHTML = '';

  // Wait for tracks if not loaded (guard against infinite retry if tracks.json fails)
  if (!musicSystem.tracks || musicSystem.tracks.length === 0) {
    if (!musicInitAttempted) {
      musicInitAttempted = true;
      container.innerHTML = '<div style="padding:10px; color:#aaa;">Loading tracks...</div>';
      musicSystem.init().then(() => updateModalState());
    } else {
      container.innerHTML = '<div style="padding:10px; color:#aaa;">No tracks available.</div>';
    }
    return;
  }

  musicSystem.tracks.forEach((track) => {
    const item = document.createElement('div');
    item.className = 'track-item';
    if (config.music.playlist.includes(track.id)) {
      item.classList.add('selected');
    }

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = config.music.playlist.includes(track.id);
    checkbox.onchange = (e: Event) => {
      const checked = (e.target as HTMLInputElement).checked;
      toggleTrack(track.id, checked);
      if (checked) item.classList.add('selected');
      else item.classList.remove('selected');
    };

    const label = document.createElement('span');
    label.className = 'track-label';
    // Remove [Lyrics] and [Instrumental] from display title
    label.textContent = track.title.replace(/ \[(Lyrics|Instrumental)\]/g, '');

    // Allow clicking row to toggle
    item.onclick = (e: MouseEvent) => {
      if (e.target !== checkbox) {
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event('change'));
      }
    };

    item.appendChild(checkbox);
    item.appendChild(label);
    container.appendChild(item);
  });
}

/**
 * Toggles a single track's selection.
 */
function toggleTrack(trackId: string, selected: boolean): void {
  if (selected) {
    if (!config.music.playlist.includes(trackId)) {
      config.music.playlist.push(trackId);
    }
  } else {
    config.music.playlist = config.music.playlist.filter((id) => id !== trackId);
  }
  musicSystem.setPlaylist(config.music.playlist);
}

/**
 * Selects or deselects all tracks.
 */
function setAllTracks(selected: boolean): void {
  if (selected) {
    config.music.playlist = musicSystem.tracks.map((t) => t.id);
  } else {
    config.music.playlist = [];
  }
  musicSystem.setPlaylist(config.music.playlist);
  updateModalState();
}

/**
 * Selects tracks by category (Lyrics or Instrumental).
 * This is a toggle: if all in category are selected, deselect them. Otherwise select all in category.
 */
function setCategoryTracks(category: string): void {
  const categoryTracks = musicSystem.tracks.filter((t) => t.title.includes(`[${category}]`));
  const categoryIds = categoryTracks.map((t) => t.id);

  // Check if all are currently selected
  const allSelected = categoryIds.every((id) => config.music.playlist.includes(id));

  if (allSelected) {
    // Deselect all in category
    config.music.playlist = config.music.playlist.filter((id) => !categoryIds.includes(id));
  } else {
    // Select all in category
    categoryIds.forEach((id) => {
      if (!config.music.playlist.includes(id)) {
        config.music.playlist.push(id);
      }
    });
  }

  musicSystem.setPlaylist(config.music.playlist);
  updateModalState();
}
