/**
 * Pure estimator logic (no DOM) so it can be unit-tested with node:test.
 * Prices are in million Toman (IRT), durations in working days.
 */
export const PRODUCT_TYPES = {
  site: { labelFa: 'سایت معرفی', labelEn: 'Presentation site', base: 6, days: 5, perPage: 0.8 },
  shop: { labelFa: 'فروشگاه', labelEn: 'Online store', base: 12, days: 12, perPage: 0.8 },
  app: { labelFa: 'اپلیکیشن', labelEn: 'App', base: 15, days: 14, perPage: 0.8 },
  automation: { labelFa: 'اتوماسیون', labelEn: 'Automation', base: 5, days: 4, perPage: 0 },
  game: { labelFa: 'بازی', labelEn: 'Game', base: 18, days: 20, perPage: 0 }
};

export const FEATURES = {
  payment: { labelFa: 'پرداخت آنلاین', labelEn: 'Online payment', price: 4, days: 3 },
  sms: { labelFa: 'پیامک/اعلان', labelEn: 'SMS / notifications', price: 2, days: 2 },
  admin: { labelFa: 'پنل مدیریت', labelEn: 'Admin panel', price: 5, days: 4 },
  bilingual: { labelFa: 'دوزبانه', labelEn: 'Bilingual', price: 3, days: 2 },
  offline: { labelFa: 'کار آفلاین', labelEn: 'Offline support', price: 3, days: 2 },
  analytics: { labelFa: 'داشبورد آماری', labelEn: 'Analytics dashboard', price: 3, days: 3 }
};

export const MAX_PAGES = 30;

export function computeEstimate({ type = 'site', pages = 1, features = [], rush = false } = {}) {
  const product = PRODUCT_TYPES[type];
  if (!product) throw new Error(`unknown product type: ${type}`);
  const pageCount = Math.min(Math.max(Math.round(Number(pages) || 1), 1), MAX_PAGES);
  const pageCost = product.perPage * Math.max(0, pageCount - 1);
  const featureIds = [...new Set(features)].filter((id) => FEATURES[id]);
  const featureCost = featureIds.reduce((sum, id) => sum + FEATURES[id].price, 0);
  const featureDays = featureIds.reduce((sum, id) => sum + FEATURES[id].days, 0);
  const subtotal = product.base + pageCost + featureCost;
  const rushFactor = rush ? 1.25 : 1;
  const priceMin = Math.round(subtotal * rushFactor * 0.9);
  const priceMax = Math.round(subtotal * rushFactor * 1.25);
  const daysMin = Math.max(1, Math.round((product.days + featureDays) * (rush ? 0.7 : 1)));
  const daysMax = Math.max(daysMin + 1, Math.round((product.days + featureDays + 2) * (rush ? 0.85 : 1)));
  return {
    type,
    pages: pageCount,
    features: featureIds,
    rush,
    priceMin,
    priceMax,
    daysMin,
    daysMax,
    currency: 'IRT_MILLION',
    breakdown: { base: product.base, pages: Number(pageCost.toFixed(1)), features: featureCost, rushFactor }
  };
}

export function formatPrice(estimate) {
  return `${estimate.priceMin}–${estimate.priceMax}`;
}

export function formatDuration(estimate) {
  return `${estimate.daysMin}–${estimate.daysMax}`;
}
