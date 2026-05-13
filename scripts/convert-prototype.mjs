import { mkdirSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const prototypeDir = path.join(root, 'prototype');
const srcDir = path.join(root, 'src');

const pageMap = [
  { file: 'index.html', dir: 'home', name: 'Home', title: 'Monks - Indian Fusion' },
  { file: 'about.html', dir: 'about', name: 'About', title: 'Monks - About' },
  { file: 'menu.html', dir: 'menu', name: 'Menu', title: 'Monks - Menu' },
  { file: 'gallery.html', dir: 'gallery', name: 'Gallery', title: 'Monks - Gallery' },
  { file: 'catering.html', dir: 'catering', name: 'Catering', title: 'Monks - Catering & Private Events' },
  { file: 'contact.html', dir: 'contact', name: 'Contact', title: 'Monks - Reservations & Contact' },
];

const routeByHref = {
  'index.html': '/',
  'about.html': '/about',
  'menu.html': '/menu',
  'gallery.html': '/gallery',
  'catering.html': '/catering',
  'contact.html': '/contact',
  'The Monk.html': '/the-monk',
  'The%20Monk.html': '/the-monk',
};

const ensureDir = (target) => mkdirSync(target, { recursive: true });
const read = (file) => readFileSync(path.join(prototypeDir, file), 'utf8');
const write = (file, body) => {
  ensureDir(path.dirname(file));
  writeFileSync(file, body, 'utf8');
};

function extractStyle(html) {
  return html.match(/<style>([\s\S]*?)<\/style>/i)?.[1]?.trim() ?? '';
}

function extractBody(html) {
  return html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1]?.trim() ?? '';
}

function stripNavFooterScripts(body) {
  return body
    .replace(/<nav class="nav"[\s\S]*?<\/nav>/i, '')
    .replace(/<footer class="footer"[\s\S]*?<\/footer>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .trim();
}

function normalizeMarkup(markup) {
  let out = markup;
  out = out.replace(/\sdata-screen-label="[^"]*"/g, '');
  out = out.replace(/\sonsubmit="[^"]*"/g, '');
  out = out.replace(/\shref="([^"]+?\.html)(#[^"]*)?"/g, (_, href, hash = '') => {
    return ` href="${routeByHref[href] ?? href}${hash}"`;
  });
  out = out.replace(/\ssrc="assets\//g, ' src="/prototype/assets/');
  out = out.replace(/\ssrc="uploads\//g, ' src="/prototype/uploads/');
  return out;
}

function componentSource({ name, dir, title, css, markup, extraImports = '', bodyClass = '' }) {
  const literal = JSON.stringify(normalizeMarkup(markup));
  return `import { useEffect } from 'react';
import Navbar from '../../components/navbar/Navbar';
import Footer from '../../components/footer/Footer';
import { usePrototypeEffects } from '../../hooks/usePrototypeEffects';
import './${name}.css';
${extraImports}

const pageMarkup = ${literal};

export default function ${name}({ navigate, currentPath }) {
  usePrototypeEffects();

  useEffect(() => {
    document.title = ${JSON.stringify(title)};
    document.body.classList.remove('the-monk-body');
    ${bodyClass ? `document.body.classList.add('${bodyClass}');` : ''}
    return () => {
      ${bodyClass ? `document.body.classList.remove('${bodyClass}');` : ''}
    };
  }, []);

  return (
    <>
      <Navbar activePath={currentPath} navigate={navigate} />
      <main className="${dir}-page" dangerouslySetInnerHTML={{ __html: pageMarkup }} />
      <Footer />
    </>
  );
}
`;
}

function cssSource(name, css) {
  return `/* Converted from prototype/${name}.html page-specific styles. */
${css}
`;
}

function prefixTheMonkCss(css) {
  let out = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/html,body\s*\{/g, '.the-monk-body, .the-monk-body #root, .the-monk-page{')
    .replace(/body::before/g, '.the-monk-body::before')
    .replace(/body::after/g, '.the-monk-body::after')
    .replace(/(^|[\s,])body\s*\{/g, '$1.the-monk-body{')
    .replace(/:root\s*\{/g, '.the-monk-body{');

  out = out.replace(/(^|})(\s*)([^@{}][^{}]*?)\s*\{/g, (match, close, space, selector) => {
    const trimmed = selector.trim();
    if (!trimmed || trimmed.includes('%') || trimmed === 'from' || trimmed === 'to') {
      return match;
    }

    const prefixed = trimmed
      .split(',')
      .map((part) => {
        const item = part.trim();
        if (
          !item ||
          item.startsWith('.the-monk-body') ||
          item.startsWith('.the-monk-page') ||
          item.startsWith('@') ||
          item.includes('%') ||
          item === 'from' ||
          item === 'to'
        ) {
          return item;
        }
        return `.the-monk-page ${item}`;
      })
      .join(',');

    return `${close}${space}${prefixed}{`;
  });

  return out;
}

ensureDir(path.join(srcDir, 'assets', 'prototype'));
cpSync(path.join(prototypeDir, 'assets'), path.join(srcDir, 'assets', 'prototype', 'assets'), { recursive: true });
cpSync(path.join(prototypeDir, 'uploads'), path.join(srcDir, 'assets', 'prototype', 'uploads'), { recursive: true });
ensureDir(path.join(root, 'public', 'prototype'));
cpSync(path.join(prototypeDir, 'assets'), path.join(root, 'public', 'prototype', 'assets'), { recursive: true });
cpSync(path.join(prototypeDir, 'uploads'), path.join(root, 'public', 'prototype', 'uploads'), { recursive: true });

for (const page of pageMap) {
  const html = read(page.file);
  const css = extractStyle(html);
  const markup = stripNavFooterScripts(extractBody(html));
  const pageDir = path.join(srcDir, 'pages', page.dir);
  write(path.join(pageDir, `${page.name}.css`), cssSource(page.file, css));
  write(path.join(pageDir, `${page.name}.jsx`), componentSource({ ...page, css, markup }));
}

const monkHtml = read('The Monk.html');
const monkCss = prefixTheMonkCss(extractStyle(monkHtml));
const monkBody = normalizeMarkup(extractBody(monkHtml).replace(/<script[\s\S]*?<\/script>/gi, '').trim());
write(path.join(srcDir, 'pages', 'theMonk', 'TheMonk.css'), cssSource('The Monk.html', monkCss));
write(path.join(srcDir, 'pages', 'theMonk', 'TheMonk.jsx'), `import { useEffect, useRef } from 'react';
import './TheMonk.css';

const pageMarkup = ${JSON.stringify(monkBody)};

export default function TheMonk() {
  const pageRef = useRef(null);

  useEffect(() => {
    document.title = 'The Monk - A Sanctuary for the Night';
    document.body.classList.add('the-monk-body');

    const page = pageRef.current;
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    page?.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

    const form = page?.querySelector('.reserve-sec .form');
    const onSubmit = (event) => {
      event.preventDefault();
      const button = form.querySelector('.btn-solid');
      if (button) button.textContent = 'Sent — we will reply by post.';
    };
    form?.addEventListener('submit', onSubmit);

    const track = page?.querySelector('.ticker-track');
    let frame = 0;
    let x = 0;
    const tick = () => {
      x -= 0.35;
      if (x < -1600) x = 0;
      if (track) track.style.transform = \`translateX(\${x}px)\`;
      frame = requestAnimationFrame(tick);
    };
    if (track) frame = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('the-monk-body');
      revealObserver.disconnect();
      form?.removeEventListener('submit', onSubmit);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <main ref={pageRef} className="the-monk-page" dangerouslySetInnerHTML={{ __html: pageMarkup }} />;
}
`);

write(path.join(srcDir, 'hooks', 'usePrototypeEffects.js'), `import { useEffect } from 'react';

export function usePrototypeEffects() {
  useEffect(() => {
    const heroBg = document.querySelector('.hero-bg, .page-hero-bg');
    const heroPattern = document.querySelector('.hero-pattern, .page-hero-pattern');
    const heroTitle = document.querySelector('.hero-title, .page-hero h1');

    const onParallax = () => {
      const y = window.scrollY;
      if (!heroBg || y > window.innerHeight) return;
      heroBg.style.transform = \`translate3d(0, \${y * 0.25}px, 0) scale(\${1 + y * 0.0004})\`;
      if (heroPattern) heroPattern.style.transform = \`translate3d(0, \${y * 0.12}px, 0)\`;
      if (heroTitle) {
        heroTitle.style.transform = \`translate3d(0, \${y * -0.08}px, 0)\`;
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
`);

const sharedCss = readFileSync(path.join(prototypeDir, 'assets', 'shared.css'), 'utf8');
write(path.join(srcDir, 'index.css'), `@import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@500;600;700&family=Cormorant+Garamond:wght@300;400;500;600&family=Playfair+Display:wght@400;500;600&family=Italiana&family=Manrope:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap');

${sharedCss}

.main-route {
  min-height: 100vh;
}
`);

write(path.join(srcDir, 'main.jsx'), `import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
`);

write(path.join(srcDir, 'App.jsx'), `import { useCallback, useEffect, useState } from 'react';
import './App.css';
import Home from './pages/home/Home';
import About from './pages/about/About';
import Menu from './pages/menu/Menu';
import Gallery from './pages/gallery/Gallery';
import Catering from './pages/catering/Catering';
import Contact from './pages/contact/Contact';
import TheMonk from './pages/theMonk/TheMonk';

const routes = {
  '/': Home,
  '/about': About,
  '/menu': Menu,
  '/gallery': Gallery,
  '/catering': Catering,
  '/contact': Contact,
  '/the-monk': TheMonk,
};

const normalizePath = (path) => {
  if (!path || path === '/index.html') return '/';
  return path.endsWith('/') && path !== '/' ? path.slice(0, -1) : path;
};

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => normalizePath(window.location.pathname));

  const navigate = useCallback((href) => {
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(href, window.location.origin);
    const nextPath = normalizePath(url.pathname);
    window.history.pushState({}, '', \`\${nextPath}\${url.hash}\`);
    setCurrentPath(nextPath);
    if (url.hash) {
      requestAnimationFrame(() => document.querySelector(url.hash)?.scrollIntoView({ behavior: 'smooth' }));
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setCurrentPath(normalizePath(window.location.pathname));
    const onClick = (event) => {
      const anchor = event.target.closest('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      event.preventDefault();
      navigate(href);
    };
    window.addEventListener('popstate', onPopState);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPopState);
      document.removeEventListener('click', onClick);
    };
  }, [navigate]);

  const Page = routes[currentPath] ?? Home;

  return (
    <div className="main-route">
      <Page navigate={navigate} currentPath={currentPath} />
    </div>
  );
}
`);

write(path.join(srcDir, 'App.css'), `.main-route {
  width: 100%;
}
`);

const logoImport = "import logoUrl from '../../assets/prototype/assets/logo.png';";

write(path.join(srcDir, 'components', 'navbar', 'Navbar.jsx'), `${logoImport}
import { useEffect, useState } from 'react';
import './Navbar.css';

const links = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/menu', label: 'Menu' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/catering', label: 'Catering' },
  { href: '/contact', label: 'Contact' },
];

export default function Navbar({ activePath = '/', navigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (event, href) => {
    event.preventDefault();
    setOpen(false);
    navigate?.(href);
  };

  return (
    <nav className={\`nav\${scrolled ? ' scrolled' : ''}\`}>
      <a className="nav-brand" href="/" onClick={(event) => go(event, '/')}>
        <img src={logoUrl} alt="Monks" />
      </a>
      <button className="nav-menu-toggle" type="button" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span />
        <span />
        <span />
      </button>
      <div className={\`nav-links\${open ? ' open' : ''}\`}>
        {links.map((link) => (
          <a key={link.href} href={link.href} className={activePath === link.href ? 'active' : ''} onClick={(event) => go(event, link.href)}>
            {link.label}
          </a>
        ))}
      </div>
      <a href="/contact" className="btn btn-solid" onClick={(event) => go(event, '/contact')}>Reserve <span className="arrow" /></a>
    </nav>
  );
}
`);

write(path.join(srcDir, 'components', 'navbar', 'Navbar.css'), `.nav-menu-toggle {
  display: none;
  width: 42px;
  height: 42px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: rgba(2, 24, 39, 0.55);
  color: var(--gold);
  place-items: center;
  gap: 4px;
  padding: 10px;
}

.nav-menu-toggle span {
  display: block;
  width: 16px;
  height: 1px;
  background: currentColor;
}

@media (max-width: 900px) {
  .nav-menu-toggle {
    display: grid;
  }

  .nav-links.open {
    display: flex;
    position: absolute;
    top: calc(100% + 10px);
    left: 24px;
    right: 24px;
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
    padding: 22px;
    border: 1px solid var(--line);
    border-radius: 18px;
    background: rgba(2, 24, 39, 0.96);
    box-shadow: var(--shadow-lux);
  }
}
`);

write(path.join(srcDir, 'components', 'footer', 'Footer.jsx'), `${logoImport}
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <div className="brand-line">
              <img src={logoUrl} alt="" />
            </div>
            <p className="tag">A thirty-eight seat dining room where the embered soul of an Indian kitchen meets the precise hand of American fine dining.</p>
            <div className="socials" style={{ marginTop: 26 }}>
              <a aria-label="Instagram"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg></a>
              <a aria-label="Facebook"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></a>
              <a aria-label="Twitter"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 4 14 14m0 0L6 4h4l5 6 5-6h2zM6 20l6-7"/></svg></a>
              <a aria-label="Pinterest"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 7v10m-2-4 2 4 2-8"/></svg></a>
            </div>
          </div>
          <div>
            <h4>Visit</h4>
            <ul>
              <li><a>118 Mercer Street</a></li>
              <li><a>SoHo, New York 10012</a></li>
              <li><a>+1 (212) 555 - 0140</a></li>
              <li><a>tables@themonks.nyc</a></li>
            </ul>
          </div>
          <div>
            <h4>Hours</h4>
            <ul>
              <li><a>Tuesday - Thursday · 5:00 PM - 11:00 PM</a></li>
              <li><a>Friday - Saturday · 5:00 PM - 12:00 AM</a></li>
              <li><a>Sunday · 5:00 PM - 10:30 PM</a></li>
              <li><a>Monday · Closed</a></li>
            </ul>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><a href="/about">About</a></li>
              <li><a href="/menu">Menu</a></li>
              <li><a href="/gallery">Gallery</a></li>
              <li><a href="/catering">Private Catering</a></li>
              <li><a href="/contact">Reservations</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <div>© 2026 MONKS · INDIAN FUSION · NEW YORK</div>
          <div>CRAFTED WITH RESPECT FOR FIRE, SALT & SPICE</div>
        </div>
      </div>
    </footer>
  );
}
`);

write(path.join(srcDir, 'components', 'footer', 'Footer.css'), `/* Footer styles live in index.css because they are shared prototype globals. */\n`);
write(path.join(srcDir, 'components', 'button', 'Button.jsx'), `import './Button.css';

export default function Button({ children, solid = false, className = '', ...props }) {
  const classes = ['btn', solid && 'btn-solid', className].filter(Boolean).join(' ');
  return <a className={classes} {...props}>{children}<span className="arrow" /></a>;
}
`);
write(path.join(srcDir, 'components', 'button', 'Button.css'), `/* Button styles live in index.css because the prototype reuses .btn globally. */\n`);
write(path.join(srcDir, 'components', 'divider', 'Divider.jsx'), `import './Divider.css';

export default function Divider() {
  return <div className="divider-ornament"><span className="line" /><span className="lotus" /><span className="line" /></div>;
}
`);
write(path.join(srcDir, 'components', 'divider', 'Divider.css'), `/* Divider styles live in index.css because the prototype reuses them globally. */\n`);
write(path.join(srcDir, 'components', 'imageFrame', 'ImageFrame.jsx'), `import './ImageFrame.css';

export default function ImageFrame({ children, className = '' }) {
  return <div className={['imgframe', className].filter(Boolean).join(' ')}>{children}</div>;
}
`);
write(path.join(srcDir, 'components', 'imageFrame', 'ImageFrame.css'), `/* Image frame styles live in index.css because the prototype reuses .imgframe globally. */\n`);
write(path.join(srcDir, 'components', 'pageHero', 'PageHero.jsx'), `import './PageHero.css';

export default function PageHero({ children }) {
  return <section className="page-hero">{children}</section>;
}
`);
write(path.join(srcDir, 'components', 'pageHero', 'PageHero.css'), `/* Page hero styles are page-specific in the converted prototype CSS files. */\n`);

write(path.join(root, 'index.html'), `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" href="/prototype/assets/logo.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Monks</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`);
