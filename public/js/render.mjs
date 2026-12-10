import { createIcon } from './icons.mjs';
import { t, isEnglish } from './i18n.mjs';

const SKILL_LABELS = {
  web: 'وب',
  app: 'اپلیکیشن',
  automation: 'اتوماسیون',
  game: 'بازی',
  tools: 'ابزارها',
};

const SKILL_LABELS_EN = {
  web: 'Web',
  app: 'Apps',
  automation: 'Automation',
  game: 'Games',
  tools: 'Tools',
};

const CATEGORY_ICONS = {
  web: 'web',
  shop: 'shop',
  app: 'app',
  automation: 'automation',
  game: 'game',
};

export function faNum(value) {
  if (isEnglish()) return String(value);
  return String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

async function loadContent() {
  const file = isEnglish() ? '/content.en.json' : '/content.json';
  const response = await fetch(file, { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
  return response.json();
}

function preselectProjectType(projectType) {
  const select = document.querySelector('select[name="projectType"]');
  if (select) {
    select.value = projectType;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('contact')?.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  });
  document.getElementById('name')?.focus({ preventScroll: true });
}

function renderServices(services) {
  const host = document.getElementById('services-grid');
  if (!host) return;
  host.replaceChildren();

  for (const service of services) {
    const card = el('article', 'service-card');

    const iconWrap = el('div', 'service-icon');
    iconWrap.appendChild(createIcon(service.icon, { size: 26 }));
    card.appendChild(iconWrap);

    card.appendChild(el('h3', null, service.title));
    card.appendChild(el('p', null, service.description));

    const tags = el('div', 'service-tags');
    for (const tag of service.tags ?? []) tags.appendChild(el('span', 'tag', tag));
    card.appendChild(tags);

    const cta = el('button', 'service-cta', t('مشاوره درباره این خدمت'));
    cta.type = 'button';
    cta.addEventListener('click', () => preselectProjectType(service.id));
    card.appendChild(cta);

    host.appendChild(card);
  }
}

function renderSkills(skills) {
  const host = document.getElementById('skills-groups');
  if (!host) return;
  host.replaceChildren();

  for (const [key, items] of Object.entries(skills ?? {})) {
    if (!Array.isArray(items)) continue;
    const group = el('div', 'skill-group');
    group.appendChild(el('h3', null, (isEnglish() ? SKILL_LABELS_EN : SKILL_LABELS)[key] ?? key));
    const chips = el('div', 'skill-chips');
    for (const item of items) chips.appendChild(el('span', null, item));
    group.appendChild(chips);
    host.appendChild(group);
  }
}

function renderPortfolio(items) {
  const host = document.getElementById('portfolio-grid');
  if (!host) return;
  host.replaceChildren();

  for (const item of items) {
    const card = el('article', 'portfolio-card');
    card.dataset.category = item.category;

    const cover = el('div', 'portfolio-cover');
    cover.dataset.category = item.category;
    cover.appendChild(createIcon(CATEGORY_ICONS[item.category] ?? 'web', { size: 44 }));
    cover.appendChild(el('span', 'portfolio-category', item.categoryLabel));
    if (item.isPlaceholder) cover.appendChild(el('span', 'badge-sample', t('نمونه')));
    card.appendChild(cover);

    const body = el('div', 'portfolio-body');
    body.appendChild(el('h3', null, item.title));
    body.appendChild(el('p', null, item.summary));

    const tech = el('div', 'portfolio-tech');
    for (const name of item.tech ?? []) tech.appendChild(el('span', null, name));
    body.appendChild(tech);

    card.appendChild(body);
    host.appendChild(card);
  }
}

function renderProcess(steps) {
  const host = document.getElementById('process-list');
  if (!host) return;
  host.replaceChildren();

  for (const step of steps) {
    const item = el('li', 'process-step');
    item.appendChild(el('span', 'step-num', faNum(step.step)));

    const body = el('div', 'step-body');
    body.appendChild(el('h3', null, step.title));
    body.appendChild(el('p', null, step.description));
    body.appendChild(el('span', 'step-deliverable', `${t('خروجی:')} ${step.deliverable}`));
    item.appendChild(body);

    host.appendChild(item);
  }
}

function renderTestimonials(items) {
  const host = document.getElementById('testimonials-list');
  if (!host) return;
  host.replaceChildren();

  for (const item of items) {
    const card = el('figure', 'testimonial-card');
    if (item.isPlaceholder) card.appendChild(el('span', 'testimonial-badge', t('نمونه')));
    card.appendChild(el('blockquote', null, item.text));

    const author = el('figcaption', 'testimonial-author');
    author.appendChild(el('span', 'avatar-letter', (item.name ?? '?').trim().charAt(0)));
    const meta = el('span');
    meta.appendChild(el('strong', null, item.name));
    meta.appendChild(el('span', null, item.role));
    author.appendChild(meta);
    card.appendChild(author);

    host.appendChild(card);
  }
}

function renderFaq(items) {
  const host = document.getElementById('faq-list');
  if (!host) return;
  host.replaceChildren();

  for (const item of items) {
    const details = el('details', 'faq-item');
    details.appendChild(el('summary', null, item.q));
    details.appendChild(el('p', null, item.a));
    host.appendChild(details);
  }
}

function renderAbout(paragraphs) {
  const host = document.getElementById('about-text');
  if (!host) return;
  host.replaceChildren();
  for (const paragraph of paragraphs ?? []) host.appendChild(el('p', null, paragraph));
}

function contactHref(key, value) {
  const raw = String(value).trim();
  switch (key) {
    case 'phone':
      return `tel:${raw.replace(/\s+/g, '')}`;
    case 'whatsapp': {
      const digits = raw.replace(/\D/g, '').replace(/^0/, '98');
      return digits ? `https://wa.me/${digits}` : '';
    }
    case 'email':
      return `mailto:${raw}`;
    case 'telegram':
      return `https://t.me/${raw.replace(/^@/, '')}`;
    case 'github':
      return `https://github.com/${raw.replace(/^@/, '')}`;
    case 'linkedin':
      return `https://www.linkedin.com/in/${raw.replace(/^@/, '')}`;
    default:
      return '';
  }
}

function renderContacts(contacts = {}) {
  for (const node of document.querySelectorAll('[data-contact]')) {
    const key = node.dataset.contact;
    const value = contacts[key];
    const valueEl = node.querySelector('.contact-value');

    if (!value || value === 'TODO') {
      if (valueEl) valueEl.textContent = t('به‌زودی');
      continue;
    }

    const href = contactHref(key, value);
    if (!href) continue;

    const link = document.createElement('a');
    link.className = 'contact-link';
    link.href = href;
    link.dataset.contact = key;
    link.rel = 'noopener';
    if (key !== 'email' && key !== 'phone') link.target = '_blank';

    while (node.firstChild) link.appendChild(node.firstChild);
    node.replaceWith(link);
    const nextValue = link.querySelector('.contact-value');
    if (nextValue) nextValue.textContent = value;
  }
}

/**
 * بارگذاری محتوا و رندر بخش‌های داده‌محور.
 * در خطا، HTML پایه دست‌نخورده می‌ماند و پیام روشن نشان داده می‌شود.
 */
export async function renderAll() {
  let content;
  try {
    content = await loadContent();
  } catch (error) {
    console.error('[content] بارگذاری content.json ناموفق بود:', error);
    document.documentElement.classList.add('content-failed');
    for (const host of document.querySelectorAll('[data-render]')) {
      if (host.children.length === 0) {
        host.appendChild(el('p', 'muted', t('محتوا در دسترس نیست؛ صفحه را دوباره بارگذاری کنید.')));
      }
    }
    return null;
  }

  renderServices(content.services ?? []);
  renderSkills(content.skills ?? {});
  renderPortfolio(content.portfolio ?? []);
  renderProcess(content.process ?? []);
  renderTestimonials(content.testimonials ?? []);
  renderFaq(content.faq ?? []);
  renderAbout(content.profile?.about ?? []);
  renderContacts(content.profile?.contacts ?? {});

  return content;
}
