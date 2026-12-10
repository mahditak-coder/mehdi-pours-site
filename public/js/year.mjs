/* سال جاری در فوتر — مستقل و قابل استفاده در همه صفحات. */
const el = document.getElementById('year');
if (el) el.textContent = String(new Date().getFullYear());
