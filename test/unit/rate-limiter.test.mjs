import test from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from '../../src/service/rate-limiter.mjs';

test('پنجره لغزان: مجاز تا سقف، سپس رد با retryAfter', () => {
  let clock = 1000;
  const limiter = createRateLimiter({ max: 2, windowMs: 100, now: () => clock });

  assert.equal(limiter.check('a').allowed, true);
  assert.equal(limiter.check('a').allowed, true);

  const third = limiter.check('a');
  assert.equal(third.allowed, false);
  assert.ok(third.retryAfterMs > 0);

  clock = 1050;
  assert.equal(limiter.check('a').allowed, false, 'هنوز داخل پنجره است');

  clock = 1101;
  assert.equal(limiter.check('a').allowed, true, 'پنجره گذشته است');
});

test('کلیدهای مختلف مستقل شمارش می‌شوند', () => {
  const limiter = createRateLimiter({ max: 1, windowMs: 1000, now: () => 5000 });
  assert.equal(limiter.check('a').allowed, true);
  assert.equal(limiter.check('a').allowed, false);
  assert.equal(limiter.check('b').allowed, true);
});

test('reset شمارش را پاک می‌کند', () => {
  const limiter = createRateLimiter({ max: 1, windowMs: 1000, now: () => 5000 });
  limiter.check('a');
  assert.equal(limiter.check('a').allowed, false);
  limiter.reset();
  assert.equal(limiter.check('a').allowed, true);
});
