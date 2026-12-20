import type GUI from 'lil-gui';
import { alignHorizonNorth, toggleControlsHelp } from '../../features/cameraNavigation';

export function setupNavigationFolder(gui: GUI, uiState: Record<string, unknown>): void {
  const navFolder = gui.addFolder('Mouse & Keys');
  const rotateCtrl = navFolder.add(uiState, 'rotate').name('Rotate');
  rotateCtrl.disable();
  const panCtrl = navFolder.add(uiState, 'pan').name('Pan');
  panCtrl.disable();
  const zoomCtrl = navFolder.add(uiState, 'zoom').name('Zoom');
  zoomCtrl.disable();
  const focusEnterCtrl = navFolder.add(uiState, 'focusEnter').name('Focus');
  focusEnterCtrl.disable();
  const focusExitCtrl = navFolder.add(uiState, 'focusExit').name('Exit Focus');
  focusExitCtrl.disable();

  const keyInfo = {
    flight: 'WASD / R-F / Q-E',
    modes: 'C (Orbit / Fly / Surface)',
    horizon: 'N (North / Horizon)',
    time: 'Space / + / - / ⌫',
    cinema: 'H (Hide UI) · ? (Help)',
    alignNow: () => alignHorizonNorth(),
    openGuide: () => toggleControlsHelp(),
  };

  navFolder.add(keyInfo, 'flight').name('Flight / Glide').disable();
  navFolder.add(keyInfo, 'modes').name('Camera Modes').disable();
  navFolder.add(keyInfo, 'horizon').name('Level Horizon').disable();
  navFolder.add(keyInfo, 'time').name('Time Control').disable();
  navFolder.add(keyInfo, 'cinema').name('Cinema / Help').disable();
  navFolder.add(keyInfo, 'alignNow').name('🧭 Align North (N)');
  navFolder.add(keyInfo, 'openGuide').name('❓ Show All Shortcuts (?)');

  const fullScreenCtrl = navFolder.add(uiState, 'fullScreen').name('Full Screen');
  fullScreenCtrl.disable();

  navFolder.close(); // Close Navigation folder by default
}
