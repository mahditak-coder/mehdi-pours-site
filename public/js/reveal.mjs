/** انیمیشن ورودی ملایم با IntersectionObserver؛ غیرفعال در prefers-reduced-motion. */
export function initReveal() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = [
    ...document.querySelectorAll(
      '[data-reveal], .service-card, .portfolio-card, .process-step, .testimonial-card, .skill-group, .faq-item',
    ),
  ];

  if (reduce || !('IntersectionObserver' in window)) {
    for (const target of targets) target.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px' },
  );

  targets.forEach((target, index) => {
    target.classList.add('reveal');
    target.style.transitionDelay = `${Math.min(index % 6, 5) * 40}ms`;
    observer.observe(target);
  });
}
