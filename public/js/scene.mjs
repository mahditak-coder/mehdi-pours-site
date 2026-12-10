/**
 * Lightweight 3D particle constellation for the hero.
 * No dependencies: a rotating fibonacci sphere projected with perspective on
 * a 2D canvas. Honours prefers-reduced-motion, pauses when the tab is hidden
 * and caps DPR so it stays cheap on phones.
 */
export function initScene() {
  const canvas = document.querySelector('.hero-scene');
  if (!canvas || typeof canvas.getContext !== 'function') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COUNT = 48;
  let width = 0;
  let height = 0;
  let points = [];
  let frame = null;
  let hidden = false;

  function build() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    points = Array.from({ length: COUNT }, (_, i) => {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const radius = Math.sqrt(Math.max(0, 1 - y * y));
      const phi = i * Math.PI * (3 - Math.sqrt(5));
      return { x: Math.cos(phi) * radius, y, z: Math.sin(phi) * radius, size: 0.6 + ((i * 7) % 10) / 10 };
    });
  }

  function color(name, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  function draw(time = 0) {
    if (!width || !height) return;
    const t = time / 1000;
    const accent = color('--accent', '#22d3ee');
    const accent2 = color('--accent-2', '#8b5cf6');
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const R = Math.min(width, height) * 0.44;
    const fov = 2.8;
    const ay = t * 0.22;
    const ax = Math.sin(t * 0.16) * 0.32;
    const cosY = Math.cos(ay);
    const sinY = Math.sin(ay);
    const cosX = Math.cos(ax);
    const sinX = Math.sin(ax);

    const projected = points
      .map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y1 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;
        const scale = fov / (fov + z2);
        return { x: cx + x1 * R * scale, y: cy + y1 * R * scale, z: z2, scale, size: p.size };
      })
      .sort((a, b) => a.z - b.z);

    const maxDist = Math.min(width, height) * 0.28;
    for (let i = 0; i < projected.length; i += 1) {
      for (let j = i + 1; j < projected.length; j += 1) {
        const a = projected[i];
        const b = projected[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist > maxDist) continue;
        ctx.globalAlpha = (1 - dist / maxDist) * 0.18;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    for (const p of projected) {
      const depth = (p.z + 1) / 2;
      ctx.globalAlpha = 0.25 + depth * 0.6;
      ctx.fillStyle = p.z > 0 ? accent2 : accent;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.scale * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop(time) {
    draw(time);
    if (!reduce && !hidden) frame = requestAnimationFrame(loop);
  }

  build();
  if (reduce) {
    draw(0);
  } else {
    frame = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => {
    build();
    if (reduce) draw(0);
  });
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (hidden && frame) {
      cancelAnimationFrame(frame);
      frame = null;
    } else if (!hidden && !reduce && !frame) {
      frame = requestAnimationFrame(loop);
    }
  });
}
