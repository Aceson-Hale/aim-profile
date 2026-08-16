document.addEventListener('DOMContentLoaded', () => {
  const sections = document.querySelectorAll('main section');
  if (!sections.length) return;

  document.body.classList.add('reveal-ready');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  sections.forEach((section) => observer.observe(section));
});
