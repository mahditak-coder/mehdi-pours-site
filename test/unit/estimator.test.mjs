import test from 'node:test';
import assert from 'node:assert/strict';
import { computeEstimate, formatPrice, formatDuration, PRODUCT_TYPES, FEATURES, MAX_PAGES } from '../../public/js/estimator-core.mjs';

test('base estimate for every product type is positive and ordered', () => {
  for (const type of Object.keys(PRODUCT_TYPES)) {
    const e = computeEstimate({ type });
    assert.ok(e.priceMin > 0, type);
    assert.ok(e.priceMax >= e.priceMin, type);
    assert.ok(e.daysMax > e.daysMin, type);
    assert.equal(e.currency, 'IRT_MILLION');
  }
});

test('features and pages increase price and duration', () => {
  const base = computeEstimate({ type: 'shop' });
  const withFeatures = computeEstimate({ type: 'shop', features: ['payment', 'admin'] });
  const withPages = computeEstimate({ type: 'shop', pages: 8 });
  assert.ok(withFeatures.priceMin > base.priceMin);
  assert.ok(withFeatures.daysMin > base.daysMin);
  assert.ok(withPages.priceMin > base.priceMin);
});

test('rush increases price and shortens the schedule', () => {
  const normal = computeEstimate({ type: 'app', rush: false });
  const rush = computeEstimate({ type: 'app', rush: true });
  assert.ok(rush.priceMin > normal.priceMin);
  assert.ok(rush.daysMin < normal.daysMin);
});

test('inputs are normalized: duplicates, unknown features, page bounds', () => {
  const e = computeEstimate({ type: 'site', pages: 999, features: ['payment', 'payment', 'nope'] });
  assert.equal(e.pages, MAX_PAGES);
  assert.deepEqual(e.features, ['payment']);
  const low = computeEstimate({ type: 'site', pages: -4 });
  assert.equal(low.pages, 1);
});

test('unknown product type throws', () => {
  assert.throws(() => computeEstimate({ type: 'spaceship' }), /unknown product type/);
});

test('format helpers are stable', () => {
  const e = computeEstimate({ type: 'automation', features: ['analytics'] });
  assert.match(formatPrice(e), /^\d+–\d+$/);
  assert.match(formatDuration(e), /^\d+–\d+$/);
  assert.equal(Object.keys(FEATURES).length, 6);
});
