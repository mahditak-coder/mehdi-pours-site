const SVG_NS = 'http://www.w3.org/2000/svg';

/** مسیرهای آیکون‌های خطی داخلی (بدون کتابخانه خارجی). */
const PATHS = {
  web: [
    'M4 5.5h16v11H4z',
    'M9 20h6',
    'M12 16.5V20',
    'M8 9l2.5 2.5L8 14',
    'M12.5 14H16',
  ],
  shop: ['M6 8h12l-1 12H7L6 8z', 'M9 8V6a3 3 0 0 1 6 0v2'],
  app: ['M8 3h8v18H8z', 'M11 17.5h2'],
  automation: ['M13 3 5 13h6l-1 8 8-10h-6l1-8z'],
  game: [
    'M7 7h10a5 5 0 0 1 5 5v1a4 4 0 0 1-7 2.6L13.5 14h-3L9 15.6A4 4 0 0 1 2 13v-1a5 5 0 0 1 5-5z',
    'M8 10v4',
    'M6 12h4',
    'M16 11h.01',
    'M18 13h.01',
  ],
};

/**
 * ساخت آیکون SVG با DOM API (بدون innerHTML).
 * @param {keyof typeof PATHS|string} name
 * @param {{size?: number}} [options]
 */
export function createIcon(name, { size = 24 } = {}) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.7');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  for (const d of PATHS[name] ?? PATHS.web) {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  }
  return svg;
}
