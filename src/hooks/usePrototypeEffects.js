import { useEffect } from 'react';

export function usePrototypeEffects() {
  useEffect(() => {
    const heroBg = document.querySelector('.hero-bg, .page-hero-bg');
    const heroPattern = document.querySelector('.hero-pattern, .page-hero-pattern');
    const heroTitle = document.querySelector('.hero-title, .page-hero h1');

    const onParallax = () => {
      const y = window.scrollY;
      if (!heroBg || y > window.innerHeight) return;
      heroBg.style.transform = `translate3d(0, ${y * 0.25}px, 0) scale(${1 + y * 0.0004})`;
      if (heroPattern) heroPattern.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
      if (heroTitle) {
        heroTitle.style.transform = `translate3d(0, ${y * -0.08}px, 0)`;
        heroTitle.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.8)));
      }
    };

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));
    window.addEventListener('scroll', onParallax, { passive: true });
    onParallax();

    const forms = [
      { selector: '.home-page .reserve .form', text: 'Reserved · Look for your confirmation' },
      { selector: '.catering-page .inq-form', text: 'Sent · We will be in touch' },
      { selector: '.contact-page .res-form', text: 'Reserved · Look for your confirmation' },
      { selector: '.contact-page .nl-form', text: 'Subscribed · Thank You' },
    ];

    const cleanups = forms.map(({ selector, text }) => {
      const form = document.querySelector(selector);
      if (!form) return null;
      const onSubmit = (event) => {
        event.preventDefault();
        const button = form.querySelector('button');
        if (button) button.textContent = text;
      };
      form.addEventListener('submit', onSubmit);
      return () => form.removeEventListener('submit', onSubmit);
    }).filter(Boolean);

    const gallery = document.querySelector('.gallery-page');
    if (gallery) {
      const buttons = Array.from(gallery.querySelectorAll('.filter-tabs button'));
      const items = Array.from(gallery.querySelectorAll('.gitem'));
      const countEl = gallery.querySelector('#count');
      const lightbox = gallery.querySelector('#lightbox');
      const lightboxImg = gallery.querySelector('#lb-img');
      const lightboxCat = gallery.querySelector('#lb-cat');
      const lightboxTitle = gallery.querySelector('#lb-ttl');
      const close = gallery.querySelector('#lb-close');

      const setCount = (value) => {
        if (countEl) countEl.textContent = String(value);
      };

      const filterHandlers = buttons.map((button) => {
        const onClick = () => {
          buttons.forEach((item) => item.classList.remove('active'));
          button.classList.add('active');
          const filter = button.dataset.filter;
          let visibleCount = 0;
          items.forEach((item) => {
            const visible = filter === 'all' || item.dataset.cat === filter;
            item.style.display = visible ? '' : 'none';
            if (visible) visibleCount += 1;
          });
          setCount(visibleCount);
        };
        button.addEventListener('click', onClick);
        return () => button.removeEventListener('click', onClick);
      });

      const itemHandlers = items.map((item) => {
        const onClick = (event) => {
          event.preventDefault();
          if (!lightbox || !lightboxImg || !lightboxCat || !lightboxTitle) return;
          lightboxImg.src = item.querySelector('img')?.src ?? '';
          lightboxCat.textContent = item.querySelector('.cat')?.textContent ?? '';
          lightboxTitle.textContent = item.querySelector('.ttl')?.textContent ?? '';
          lightbox.classList.add('open');
          lightbox.setAttribute('aria-hidden', 'false');
        };
        item.addEventListener('click', onClick);
        return () => item.removeEventListener('click', onClick);
      });

      const closeLightbox = () => {
        lightbox?.classList.remove('open');
        lightbox?.setAttribute('aria-hidden', 'true');
      };
      const onBackdrop = (event) => {
        if (event.target === lightbox) closeLightbox();
      };
      const onEscape = (event) => {
        if (event.key === 'Escape') closeLightbox();
      };
      close?.addEventListener('click', closeLightbox);
      lightbox?.addEventListener('click', onBackdrop);
      document.addEventListener('keydown', onEscape);
      setCount(items.length);
      cleanups.push(...filterHandlers, ...itemHandlers, () => close?.removeEventListener('click', closeLightbox), () => lightbox?.removeEventListener('click', onBackdrop), () => document.removeEventListener('keydown', onEscape));
    }

    return () => {
      window.removeEventListener('scroll', onParallax);
      revealObserver.disconnect();
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);
}
