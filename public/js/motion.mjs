/**
 * Pointer-driven micro-interactions: 3D tilt on cards and a magnetic pull on
 * primary buttons. Mouse only, disabled for prefers-reduced-motion.
 */
export function initMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.matchMedia('(pointer: fine)').matches) return;

  const tilt = (element, max = 6) => {
    element.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = element.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      element.style.transform = `perspective(700px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
    });
    element.addEventListener('pointerleave', () => {
      element.style.transform = '';
    });
  };

  for (const card of document.querySelectorAll('.hero-card, .portfolio-card, .service-card')) tilt(card);

  for (const button of document.querySelectorAll('.btn-primary')) {
    button.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = button.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      button.style.transform = `translate(${(px * 3).toFixed(2)}px, ${(py * 3).toFixed(2)}px)`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.transform = '';
    });
  }
}
