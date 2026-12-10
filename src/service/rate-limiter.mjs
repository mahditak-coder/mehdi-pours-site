/**
 * پنجره لغزان در حافظه. ساعت قابل تزریق است تا تست قطعی باشد.
 * درخواست‌های ردشده هم ثبت می‌شوند تا اسپم محدود شود.
 */
export function createRateLimiter({ max = 5, windowMs = 10 * 60 * 1000, now = () => Date.now() } = {}) {
  const hits = new Map();

  return {
    /**
     * @param {string} key
     * @returns {{allowed:boolean, remaining?:number, retryAfterMs?:number}}
     */
    check(key) {
      const t = now();
      const recent = (hits.get(key) ?? []).filter((at) => t - at < windowMs);
      if (recent.length >= max) {
        hits.set(key, recent);
        return { allowed: false, retryAfterMs: Math.max(0, windowMs - (t - recent[0])) };
      }
      recent.push(t);
      hits.set(key, recent);
      return { allowed: true, remaining: max - recent.length };
    },
    reset() {
      hits.clear();
    },
  };
}
