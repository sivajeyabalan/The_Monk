// Monks — shared interactions
(function () {
  // Hero parallax (subtle, performant)
  const heroBg = document.querySelector('.hero-bg, .page-hero-bg');
  const heroPattern = document.querySelector('.hero-pattern, .page-hero-pattern');
  const heroTitle = document.querySelector('.hero-title, .page-hero h1');
  if (heroBg) {
    const onParallax = () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      heroBg.style.transform = `translate3d(0, ${y * 0.25}px, 0) scale(${1 + y * 0.0004})`;
      if (heroPattern) heroPattern.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
      if (heroTitle) {
        heroTitle.style.transform = `translate3d(0, ${y * -0.08}px, 0)`;
        heroTitle.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.8)));
      }
    };
    window.addEventListener('scroll', onParallax, { passive: true });
    onParallax();
  }

  // Nav scroll state
  const nav = document.querySelector('.nav');
  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 30) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Mobile menu (simple toggle)
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('.nav-links');
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => {
      menu.classList.toggle('open');
    });
  }
})();
