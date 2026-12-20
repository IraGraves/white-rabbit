/**
 * @file toursTab.ts
 * @description Planetarium Tours tab inside the Explorer window — lists all 7 built-in
 * guided journeys powered by `TourEngine`.
 */
import { BUILTIN_TOURS, startBuiltinTour, stopActiveTour } from '../../features/tourEngine';
import { html } from '../../utils/safeHtml';

export function setupToursTab(container: HTMLElement): void {
  container.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'tours-tab-wrap';

  const header = document.createElement('div');
  header.className = 'tours-tab-header';
  header.innerHTML = `
    <span class="tours-tab-heading">Planetarium Tours</span>
    <button type="button" class="finder-toggle-pill" id="btn-stop-tour" title="Stop current tour">⏹ Stop</button>
  `;
  wrap.appendChild(header);

  const list = document.createElement('div');
  list.className = 'tours-list';

  for (const tour of BUILTIN_TOURS) {
    const card = document.createElement('div');
    card.className = 'tour-card';
    card.innerHTML = html`
      <div class="tour-card-icon">${tour.icon}</div>
      <div class="tour-card-body">
        <div class="tour-card-title">${tour.title}</div>
        <div class="tour-card-sub">${tour.subtitle}</div>
        <div class="tour-card-meta">${tour.steps.length} chapters</div>
      </div>
      <button type="button" class="finder-btn finder-btn-primary tour-play-btn">▶ Play</button>
    `;
    const playBtn = card.querySelector('.tour-play-btn') as HTMLButtonElement;
    playBtn.onclick = (e) => {
      e.stopPropagation();
      startBuiltinTour(tour.id);
    };
    card.onclick = () => startBuiltinTour(tour.id);
    list.appendChild(card);
  }

  wrap.appendChild(list);
  container.appendChild(wrap);

  const stopBtn = header.querySelector('#btn-stop-tour') as HTMLButtonElement | null;
  stopBtn?.addEventListener('click', () => stopActiveTour());
}
