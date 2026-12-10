/** فیلتر گالری نمونه‌کار. */
export function initPortfolio() {
  const grid = document.getElementById('portfolio-grid');
  const bar = document.getElementById('portfolio-filters');
  if (!grid || !bar) return;

  bar.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;

    for (const chip of bar.querySelectorAll('button[data-filter]')) {
      const active = chip === button;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    }

    const filter = button.dataset.filter;
    for (const card of grid.querySelectorAll('.portfolio-card')) {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
    }
  });
}
