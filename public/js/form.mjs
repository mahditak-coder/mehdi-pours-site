import { t } from './i18n.mjs';
const CONTACT_PATTERNS = [/^09\d{9}$/, /^[^@\s]+@[^@\s]+\.[^@\s]+$/, /^@?[A-Za-z0-9_]{5,32}$/];
const FIELDS = ['name', 'contact', 'projectType', 'description', 'privacy'];

/** اعتبارسنجی سمت کلاینت + ارسال واقعی به API. */
export function initForm() {
  const form = document.getElementById('lead-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const submit = form.querySelector('.btn-submit');
  const originalLabel = submit?.textContent ?? t('ارسال درخواست');
  let formStartAt = Date.now();

  const input = (name) => form.elements.namedItem(name);
  const value = (name) => String(input(name)?.value ?? '').trim();

  function validate(name) {
    switch (name) {
      case 'name': {
        const v = value('name');
        return v.length < 2 || v.length > 60 || /[<>]/.test(v) ? t('نام را وارد کنید (۲ تا ۶۰ حرف)') : '';
      }
      case 'contact': {
        const v = value('contact');
        return v.length < 3 || v.length > 120 || !CONTACT_PATTERNS.some((re) => re.test(v))
          ? t('شماره موبایل، ایمیل یا آیدی معتبر وارد کنید')
          : '';
      }
      case 'projectType':
        return value('projectType') ? '' : t('نوع پروژه را انتخاب کنید');
      case 'description': {
        const v = value('description');
        return v.length < 10 || v.length > 2000 ? t('توضیح پروژه را بنویسید (۱۰ تا ۲۰۰۰ حرف)') : '';
      }
      case 'privacy':
        return input('privacy')?.checked ? '' : t('با سیاست حریم خصوصی موافقت کنید');
      default:
        return '';
    }
  }

  function setError(name, message) {
    const box = document.getElementById(`${name}-error`);
    if (box) box.textContent = message;
    const field = input(name);
    if (field && field.type !== 'checkbox') {
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
  }

  function validateAll() {
    const errors = {};
    for (const name of FIELDS) {
      const message = validate(name);
      if (message) errors[name] = message;
      setError(name, message);
    }
    return errors;
  }

  form.addEventListener('input', (event) => {
    const name = event.target.name;
    if (FIELDS.includes(name)) setError(name, validate(name));
    if (status) {
      status.textContent = '';
      status.className = 'form-status';
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit?.disabled) return;

    const errors = validateAll();
    const firstInvalid = FIELDS.find((name) => errors[name]);
    if (firstInvalid) {
      input(firstInvalid)?.focus();
      return;
    }

    const payload = {
      name: value('name'),
      contact: value('contact'),
      projectType: value('projectType'),
      description: value('description'),
      budget: value('budget') || undefined,
      timeline: value('timeline') || undefined,
      privacy: Boolean(input('privacy')?.checked),
      _trap: String(input('_trap')?.value ?? ''),
      formStartAt,
    };

    if (submit) {
      submit.disabled = true;
      submit.setAttribute('aria-busy', 'true');
      submit.textContent = t('در حال ارسال…');
    }
    if (status) {
      status.textContent = '';
      status.className = 'form-status';
    }

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 201 && data.ok) {
        form.reset();
        formStartAt = Date.now();
        for (const name of FIELDS) setError(name, '');
        if (status) {
          status.textContent = t('درخواست شما ثبت شد. به‌زودی با شما تماس می‌گیریم.');
          status.className = 'form-status is-success';
        }
      } else if (response.status === 400 && data.errors) {
        for (const [name, message] of Object.entries(data.errors)) setError(name, message);
        if (status) {
          status.textContent = t('چند فیلد نیاز به اصلاح دارد.');
          status.className = 'form-status is-error';
        }
      } else if (response.status === 429) {
        if (status) {
          status.textContent = t('تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.');
          status.className = 'form-status is-error';
        }
      } else {
        if (status) {
          status.textContent = t('ارسال نشد، دوباره تلاش کنید یا از واتساپ/تلگرام استفاده کنید.');
          status.className = 'form-status is-error';
        }
      }
    } catch (error) {
      console.error('[form] ارسال ناموفق:', error);
      if (status) {
        status.textContent = t('ارسال نشد، دوباره تلاش کنید یا از واتساپ/تلگرام استفاده کنید.');
        status.className = 'form-status is-error';
      }
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.removeAttribute('aria-busy');
        submit.textContent = originalLabel;
      }
    }
  });
}
