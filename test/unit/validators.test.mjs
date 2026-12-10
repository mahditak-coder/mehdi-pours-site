import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLead } from '../../src/service/validators.mjs';

const base = {
  name: 'مهدی',
  contact: '09121234567',
  projectType: 'web-design',
  description: 'یک پروژه خوب برای ساخت سایت',
  privacy: true,
};

test('درخواست معتبر پذیرفته و نرمال‌سازی می‌شود', () => {
  const result = validateLead({ ...base, name: '  مهدی  ', budget: '5-15m', timeline: '1-month' });
  assert.equal(result.ok, true);
  assert.equal(result.value.name, 'مهدی');
  assert.equal(result.value.budget, '5-15m');
  assert.equal(result.value.timeline, '1-month');
});

test('بودجه و زمان خالی به null تبدیل می‌شوند', () => {
  const result = validateLead(base);
  assert.equal(result.ok, true);
  assert.equal(result.value.budget, null);
  assert.equal(result.value.timeline, null);
});

test('نام: مرزها و کاراکترهای خطرناک', () => {
  assert.equal(validateLead({ ...base, name: 'م' }).ok, false);
  assert.equal(validateLead({ ...base, name: 'مه' }).ok, true);
  assert.equal(validateLead({ ...base, name: 'م'.repeat(61) }).ok, false);
  assert.equal(validateLead({ ...base, name: '<script>' }).ok, false);
});

test('راه تماس: موبایل، ایمیل و تلگرام معتبر؛ بقیه نامعتبر', () => {
  for (const contact of ['09121234567', 'mehdi@example.com', '@mehdi_dev']) {
    assert.equal(validateLead({ ...base, contact }).ok, true, contact);
  }
  for (const contact of ['123', '0912', 'not-an-email', 'a b c', 'x'.repeat(121)]) {
    assert.equal(validateLead({ ...base, contact }).ok, false, contact);
  }
});

test('نوع پروژه فقط از فهرست مجاز', () => {
  assert.equal(validateLead({ ...base, projectType: 'other' }).ok, true);
  assert.equal(validateLead({ ...base, projectType: 'hack' }).ok, false);
  assert.equal(validateLead({ ...base, projectType: '' }).ok, false);
});

test('توضیح پروژه: مرز ۱۰ و ۲۰۰۰', () => {
  assert.equal(validateLead({ ...base, description: 'کوتاه' }).ok, false);
  assert.equal(validateLead({ ...base, description: 'د'.repeat(10) }).ok, true);
  assert.equal(validateLead({ ...base, description: 'د'.repeat(2001) }).ok, false);
});

test('بودجه و زمان فقط از فهرست مجاز', () => {
  assert.equal(validateLead({ ...base, budget: 'nope' }).ok, false);
  assert.equal(validateLead({ ...base, timeline: 'nope' }).ok, false);
});

test('موافقت با حریم خصوصی الزامی است', () => {
  const result = validateLead({ ...base, privacy: false });
  assert.equal(result.ok, false);
  assert.match(result.errors.privacy, /حریم خصوصی/);
});

test('خطاها برای همه فیلدها با هم برگردانده می‌شوند', () => {
  const result = validateLead({});
  assert.equal(result.ok, false);
  assert.deepEqual(Object.keys(result.errors).sort(), [
    'contact',
    'description',
    'name',
    'privacy',
    'projectType',
  ]);
});
