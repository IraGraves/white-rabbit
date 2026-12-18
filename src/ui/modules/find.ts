import * as THREE from 'three';
import { config, PARSEC_TO_SCENE } from '../../config';
import { DSO_SHELL_RADIUS } from '../../core/deepSky';
import { exitFocusMode, focusOnObject, isFocusModeActive } from '../../features/focusMode';
import type {
  DeepSkyObjectData,
  FocusableObject,
  OriginAwareControls,
  PlanetWrapper,
} from '../../types';

interface FindSelectedObject {
  mesh: THREE.Mesh;
  data: { name: string; radius: number };
  type: 'sun' | 'planet' | 'moon' | 'star';
  onSelect?: () => void;
  [key: string]: unknown;
}

export function setupFindControlsCustom(
  container: HTMLElement,
  planets: PlanetWrapper[],
  sun: THREE.Mesh,
  starsRef: { value: THREE.Group | null },
  camera: THREE.Camera,
  controls: OriginAwareControls
): void {
  // We use custom HTML directly.

  const findState: { query: string; selectedObject: FindSelectedObject | null } = {
    query: '',
    selectedObject: null,
  };

  // Create container for custom HTML
  const findContainer = document.createElement('div');
  findContainer.className = 'find-container';
  findContainer.innerHTML = `
        <div class="find-input-wrapper">
            <label for="find-search">Search</label>
            <input type="text" id="find-search" placeholder="Planets, stars..." autocomplete="off">
        </div>
        <div class="find-actions">
            <button id="btn-look-at" disabled>Look At</button>
            <button id="btn-go-to" disabled>Go To</button>
        </div>
    `;

  // For custom HTML, we can append it directly to the container provided by the TabbedWindow
  // But since we created a local GUI, we can append to that or just the main container.
  // The original appended to `findFolder.domElement.querySelector('.children')`.
  // Here we can just append to the container.
  container.appendChild(findContainer);

  // Create results dropdown appended to BODY to avoid overflow issues
  let resultsDiv = document.getElementById('find-results-dropdown');
  if (!resultsDiv) {
    resultsDiv = document.createElement('div');
    resultsDiv.id = 'find-results-dropdown';
    resultsDiv.className = 'find-results';
    document.body.appendChild(resultsDiv);
  }

  const searchInput = findContainer.querySelector('#find-search') as HTMLInputElement;
  const lookAtBtn = findContainer.querySelector('#btn-look-at') as HTMLButtonElement;
  const goToBtn = findContainer.querySelector('#btn-go-to') as HTMLButtonElement;

  // Update dropdown position
  function updateDropdownPosition() {
    if (!searchInput || !resultsDiv) return;
    const rect = searchInput.getBoundingClientRect();
    resultsDiv.style.top = `${rect.bottom + 5}px`;
    resultsDiv.style.left = `${rect.left}px`;
    resultsDiv.style.width = `${rect.width}px`;
  }

  // Search Logic
  searchInput.addEventListener('input', (e: Event) => {
    // Clear selection state on new input
    searchInput.classList.remove('valid-selection');
    findState.selectedObject = null;
    lookAtBtn.disabled = true;
    goToBtn.disabled = true;

    const query = (e.target as HTMLInputElement).value.toLowerCase();
    if (query.length < 2) {
      if (resultsDiv) resultsDiv.style.display = 'none';
      return;
    }

    const matches: { name: string; type: string; object: FindSelectedObject }[] = [];

    // 1. Search Sun
    if ('sun'.includes(query) && sun.visible) {
      matches.push({
        name: 'Sun',
        type: 'Star',
        object: { mesh: sun, data: { name: 'Sun', radius: 5 }, type: 'sun' as const },
      });
    }

    // 2. Search Planets & Moons
    planets.forEach((p) => {
      if (p.data.name.toLowerCase().includes(query) && p.mesh.visible) {
        matches.push({
          name: p.data.name,
          type: p.data.type === 'dwarf' ? 'Dwarf Planet' : 'Planet',
          object: { mesh: p.mesh, data: p.data, type: 'planet' as const },
        });
      }
      if (p.moons) {
        p.moons.forEach((m) => {
          if (m.data.name.toLowerCase().includes(query) && m.mesh.visible) {
            matches.push({
              name: m.data.name,
              type: 'Moon',
              object: { mesh: m.mesh, data: m.data, type: 'moon' as const },
            });
          }
        });
      }
    });

    // 2.5 Search Deep-Sky Objects (Messier 110 + Sgr A*, LMC, SMC, Omega Centauri)
    const dsoGroup = starsRef.value?.userData?.deepSkyGroup as THREE.Group | undefined;
    const dsoList = dsoGroup?.userData?.dsoData as DeepSkyObjectData[] | undefined;
    if (dsoList && dsoList.length > 0) {
      let dsoMatches = 0;
      for (let i = 0; i < dsoList.length && dsoMatches < 12; i++) {
        const d = dsoList[i];
        const idLower = d.id.toLowerCase();
        const nameLower = d.name.toLowerCase();
        const desigLower = (d.desig || '').toLowerCase();
        const typeLower = (d.type || '').toLowerCase();

        if (
          idLower.includes(query) ||
          nameLower.includes(query) ||
          desigLower.includes(query) ||
          typeLower.includes(query)
        ) {
          const dummyMesh = new THREE.Mesh();
          dummyMesh.position.set(
            (d.dirX ?? 0) * DSO_SHELL_RADIUS,
            (d.dirY ?? 0) * DSO_SHELL_RADIUS,
            (d.dirZ ?? 0) * DSO_SHELL_RADIUS
          );
          const displayName = d.name === d.id ? `${d.id} (${d.type})` : `${d.id} — ${d.name}`;
          matches.push({
            name: displayName,
            type: 'Deep Sky',
            object: {
              mesh: dummyMesh,
              data: { name: displayName, radius: 1 },
              type: 'star' as const,
              onSelect: () => {
                if (dsoGroup && !dsoGroup.visible) {
                  dsoGroup.visible = true;
                  config.showDeepSky = true;
                }
              },
            },
          });
          dsoMatches++;
        }
      }
    }

    // 3. Search Stars
    if (starsRef.value?.userData.starData) {
      const stars = starsRef.value.userData.starData;
      // Limit star search to avoid performance hit
      let starCount = 0;

      for (let i = 0; i < stars.length && starCount < 20; i++) {
        const s = stars[i];

        // Build searchable strings
        const name = s.name || '';
        const bayer = s.bayer || '';
        const bayerFull = bayer && s.constellation ? `${bayer} ${s.constellation}` : bayer;
        const flam = s.flamsteed ? `${s.flamsteed}${s.constellation ? ` ${s.constellation}` : ''}` : '';
        const hip = s.hip ? `hip ${s.hip}` : ''; // Search "hip 123"
        const hd = s.hd ? `hd ${s.hd}` : ''; // Search "hd 123"

        let match = false;

        // Check primary name
        if (name?.toLowerCase().includes(query)) match = true;
        // Check IDs
        else if (hip.includes(query) || hd.includes(query)) match = true;
        // Check Bayer/Flamsteed (e.g. "Alp Cen" or "51 Peg")
        else if (bayerFull.toLowerCase().includes(query)) match = true;
        else if (flam && flam.toLowerCase().includes(query)) match = true;
        // Fallback for numeric ID search if user just types a number
        else if (String(s.hip) === query || String(s.hd) === query) match = true;

        if (match) {
          // Reconstruct star object for focus
          // Coordinate align: x->x, y->z, z->-y to match Planets
          const x = s.x * PARSEC_TO_SCENE;
          const y = s.z * PARSEC_TO_SCENE;
          const z = -s.y * PARSEC_TO_SCENE;

          // Create a dummy mesh for the focus system to target
          const dummyMesh = new THREE.Mesh();
          dummyMesh.position.set(x, y, z);

          const displayName = name || bayerFull || (s.hd ? `HD ${s.hd}` : `HIP ${s.hip}`);
          matches.push({
            name: displayName,
            type: 'Star',
            object: {
              mesh: dummyMesh,
              data: { name: displayName, radius: s.radius || 1 },
              type: 'star' as const,
            },
          });
          starCount++;
        }
      }
    }

    // Display Results
    resultsDiv.innerHTML = '';
    if (matches.length > 0) {
      updateDropdownPosition();
      resultsDiv.style.display = 'block';
      matches.slice(0, 10).forEach((match) => {
        const div = document.createElement('div');
        div.className = 'find-result-item';
        div.innerHTML = `<strong>${match.name}</strong> <span style="opacity:0.7; font-size:0.8em">(${match.type})</span>`;
        div.onclick = () => {
          selectObject(match);
          resultsDiv.style.display = 'none';
        };
        resultsDiv.appendChild(div);
      });
    } else {
      resultsDiv.style.display = 'none';
    }
  });

  // Handle window resize to keep dropdown positioned
  window.addEventListener('resize', () => {
    if (resultsDiv.style.display === 'block') {
      updateDropdownPosition();
    }
  });

  // We don't have a 'scroll' event listener on lil-gui anymore since we aren't in a scrolling container necessarily
  // But the window content might scroll.
  container.addEventListener(
    'scroll',
    () => {
      if (resultsDiv.style.display === 'block') {
        updateDropdownPosition();
      }
    },
    true
  );

  function selectObject(match: { name: string; object: FindSelectedObject }) {
    findState.selectedObject = match.object;
    match.object.onSelect?.();
    searchInput.value = match.name;
    searchInput.classList.add('valid-selection'); // Visual feedback
    lookAtBtn.disabled = false;
    goToBtn.disabled = false;
  }

  lookAtBtn.onclick = () => {
    if (findState.selectedObject && camera && controls) {
      if (isFocusModeActive()) {
        exitFocusMode(controls);
      }

      const target = findState.selectedObject;
      const scenePos = new THREE.Vector3();

      // Handle dummy meshes for stars
      if (target?.mesh) {
        if (target.mesh.getWorldPosition) {
          target.mesh.getWorldPosition(scenePos);
        } else {
          scenePos.copy(target.mesh.position);
        }
      }

      // Handle Origin-Aware Controls
      if (controls.setVirtualTarget) {
        const virtualPos = controls.localToWorld?.(scenePos);
        if (virtualPos) controls.setVirtualTarget(virtualPos);
        controls.update();
      } else {
        controls.target.copy(scenePos);
        camera.lookAt(scenePos);
        controls.update();
      }
    }
  };

  goToBtn.onclick = () => {
    if (findState.selectedObject && camera && controls) {
      focusOnObject(findState.selectedObject as FocusableObject, camera, controls);
    }
  };
}
