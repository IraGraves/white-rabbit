/**
 * @file MenuDock.ts
 * @description Sleek unified SVG icon dock with logical group separators and custom glass tooltips.
 */

export class MenuDock {
  dock: HTMLDivElement;
  items: Map<string, HTMLButtonElement>;

  constructor() {
    this.dock = document.createElement('div');
    this.dock.className = 'menu-dock';
    this.dock.setAttribute('role', 'toolbar');
    this.dock.setAttribute('aria-label', 'Main Controls');
    document.body.appendChild(this.dock);

    this.items = new Map();
  }

  /**
   * Adds a subtle vertical separator between logical icon groups.
   */
  addSeparator(): void {
    const sep = document.createElement('div');
    sep.className = 'dock-sep';
    sep.setAttribute('aria-hidden', 'true');
    this.dock.appendChild(sep);
  }

  /**
   * Adds an item to the dock with a custom floating glass tooltip pill.
   * @param id - Unique ID
   * @param icon - Inline SVG markup or icon string
   * @param label - Tooltip label (translated automatically via i18n observer)
   * @param onClick - Click handler
   * @param shortcut - Optional keyboard shortcut hint (e.g. 'Home')
   */
  addItem(
    id: string,
    icon: string,
    label: string,
    onClick: () => void,
    shortcut?: string
  ): void {
    if (this.items.has(id)) {
      const existingItem = this.items.get(id);
      if (existingItem) {
        this.dock.removeChild(existingItem);
      }
      this.items.delete(id);
    }

    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'dock-item';
    item.dataset.dockId = id;
    item.setAttribute('aria-label', label);
    item.innerHTML = `<span class="dock-icon" aria-hidden="true">${icon}</span><span class="dock-tooltip">${label}${shortcut ? `<kbd class="dock-kbd">${shortcut}</kbd>` : ''}</span>`;

    item.addEventListener('click', () => {
      onClick();
      this.updateActiveState(id);
    });

    this.dock.appendChild(item);
    this.items.set(id, item);
  }

  updateActiveState(_activeId: string): void {
    // Active state is synced by WindowManager / feature events via setActive().
  }

  setActive(id: string, isActive: boolean): void {
    const item = this.items.get(id);
    if (item) {
      item.classList.toggle('active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    }
  }
}

export const menuDock = new MenuDock();
