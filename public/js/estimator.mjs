import { t } from './i18n.mjs';
import { PRODUCT_TYPES, FEATURES, computeEstimate, formatPrice, formatDuration } from './estimator-core.mjs';

const TYPE_TO_FORM = {
  site: 'web-design',
  shop: 'ecommerce',
  app: 'mobile-app',
  automation: 'automation',
  game: 'game-dev'
};

/** Interactive estimator with real domain logic; sends its result to the form. */
export function initEstimator() {
  const host = document.getElementById('estimator-app');
  if (!host) return;

  const state = { type: 'site', pages: 3, features: new Set(), rush: false };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const typeField = el('div', 'est-field');
  typeField.appendChild(el('label', 'est-label', t('نوع محصول')));
  const typeRow = el('div', 'est-chips');
  for (const [id, product] of Object.entries(PRODUCT_TYPES)) {
    const button = el('button', 'est-chip', t(product.labelFa));
    button.type = 'button';
    button.dataset.type = id;
    button.setAttribute('aria-pressed', String(id === state.type));
    button.addEventListener('click', () => {
      state.type = id;
      for (const chip of typeRow.querySelectorAll('button')) chip.setAttribute('aria-pressed', String(chip.dataset.type === id));
      update();
    });
    typeRow.appendChild(button);
  }
  typeField.appendChild(typeRow);

  const pagesField = el('div', 'est-field');
  const pagesLabel = el('label', 'est-label');
  pagesLabel.htmlFor = 'est-pages';
  pagesLabel.textContent = t('تعداد صفحه یا بخش');
  const pagesValue = el('output', 'est-output', String(state.pages));
  pagesLabel.appendChild(pagesValue);
  const pages = el('input');
  pages.type = 'range';
  pages.id = 'est-pages';
  pages.min = '1';
  pages.max = '20';
  pages.value = String(state.pages);
  pages.addEventListener('input', () => {
    state.pages = Number(pages.value);
    pagesValue.textContent = String(state.pages);
    update();
  });
  pagesField.append(pagesLabel, pages);

  const featuresField = el('fieldset', 'est-field est-features');
  featuresField.appendChild(el('legend', 'est-label', t('قابلیت‌ها')));
  for (const [id, feature] of Object.entries(FEATURES)) {
    const label = el('label', 'est-check');
    const checkbox = el('input');
    checkbox.type = 'checkbox';
    checkbox.value = id;
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) state.features.add(id);
      else state.features.delete(id);
      update();
    });
    label.append(checkbox, el('span', null, t(feature.labelFa)));
    featuresField.appendChild(label);
  }

  const rushLabel = el('label', 'est-check est-rush');
  const rush = el('input');
  rush.type = 'checkbox';
  rush.addEventListener('change', () => {
    state.rush = rush.checked;
    update();
  });
  rushLabel.append(rush, el('span', null, t('تحویل فوری')));

  const result = el('div', 'est-result');
  const priceBox = el('div', 'est-price');
  const priceValue = el('strong', null, '');
  const priceUnit = el('span', null, t('میلیون تومان'));
  priceBox.append(priceValue, priceUnit);
  const duration = el('p', 'est-duration', '');
  const note = el('p', 'est-note', t('برآورد تقریبی است، نه قیمت نهایی؛ قیمت دقیق پس از مشخصات پروژه اعلام می‌شود.'));
  const send = el('button', 'btn btn-primary', t('ارسال به فرم درخواست'));
  send.type = 'button';
  send.addEventListener('click', () => {
    const estimate = computeEstimate(state);
    const select = document.querySelector('select[name="projectType"]');
    if (select) {
      select.value = TYPE_TO_FORM[state.type] || 'web-design';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    const description = document.getElementById('description');
    if (description) {
      description.value = `${t('برآوردگر پروژه')}: ${formatPrice(estimate)} ${t('میلیون تومان')} · ${formatDuration(estimate)} ${t('روز کاری')} · ${[...state.features].map((f) => t(FEATURES[f].labelFa)).join(', ')}`;
    }
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    document.getElementById('name')?.focus({ preventScroll: true });
  });
  result.append(priceBox, duration, note, send);

  const grid = el('div', 'est-grid');
  const controls = el('div', 'est-controls');
  controls.append(typeField, pagesField, featuresField, rushLabel);
  grid.append(controls, result);
  host.appendChild(grid);

  function update() {
    const estimate = computeEstimate(state);
    priceValue.textContent = formatPrice(estimate);
    duration.textContent = `${formatDuration(estimate)} ${t('روز کاری')}`;
  }

  update();
}
