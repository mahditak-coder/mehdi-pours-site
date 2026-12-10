import { t, setLang, isEnglish } from './i18n.mjs';

/** Keyboard command palette (Ctrl/Cmd+K) for navigation and quick actions. */
export function initPalette() {
  const commands = [
    ...['home', 'services', 'portfolio', 'process', 'about', 'faq', 'contact'].map((id) => {
      const label = document.querySelector(`#${id} h1, #${id} h2`)?.textContent?.trim() || id;
      return { id, label: `${t('رفتن به')} ${label}`, run: () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) };
    }),
    { id: 'lang', label: t('تغییر زبان'), run: () => setLang(isEnglish() ? 'fa' : 'en') },
    {
      id: 'theme',
      label: t('تغییر تم'),
      run: () => {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', current === 'light' ? 'dark' : 'light');
        try {
          localStorage.setItem('theme', current === 'light' ? 'dark' : 'light');
        } catch {
          /* ignore */
        }
      }
    },
    { id: 'form', label: `${t('رفتن به')} ${t('درخواست پروژه')}`, run: () => document.getElementById('name')?.focus() }
  ];

  const overlay = document.createElement('div');
  overlay.className = 'palette-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="palette" role="dialog" aria-modal="true" aria-label="${t('پالت فرمان')}">
      <input class="palette-input" type="text" role="combobox" aria-expanded="true" aria-controls="palette-list" placeholder="${t('جستجوی بخش یا دستور…')}" />
      <ul id="palette-list" class="palette-list" role="listbox"></ul>
      <p class="palette-hint">Esc ${t('بستن')} · ↑↓ · Enter</p>
    </div>`;
  document.body.appendChild(overlay);

  const input = overlay.querySelector('.palette-input');
  const list = overlay.querySelector('.palette-list');
  let filtered = commands;
  let active = 0;

  const render = () => {
    const query = input.value.trim().toLowerCase();
    filtered = commands.filter((c) => c.label.toLowerCase().includes(query));
    active = Math.min(active, Math.max(0, filtered.length - 1));
    list.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.textContent = t('هیچ نتیجه‌ای نیست');
      list.appendChild(empty);
      return;
    }
    filtered.forEach((command, index) => {
      const item = document.createElement('li');
      item.role = 'option';
      item.className = 'palette-item' + (index === active ? ' is-active' : '');
      item.setAttribute('aria-selected', String(index === active));
      item.textContent = command.label;
      item.addEventListener('click', () => execute(command));
      list.appendChild(item);
    });
  };

  const execute = (command) => {
    close();
    command.run();
  };

  const open = () => {
    overlay.hidden = false;
    input.value = '';
    active = 0;
    render();
    input.focus();
  };

  const close = () => {
    overlay.hidden = true;
  };

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      overlay.hidden ? open() : close();
      return;
    }
    if (overlay.hidden) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      active = Math.min(active + 1, filtered.length - 1);
      render();
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      active = Math.max(active - 1, 0);
      render();
    }
    if (event.key === 'Enter' && filtered[active]) {
      event.preventDefault();
      execute(filtered[active]);
    }
  });
  input.addEventListener('input', () => {
    active = 0;
    render();
  });
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close();
  });
}
