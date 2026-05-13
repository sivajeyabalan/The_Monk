import logoUrl from '../../assets/prototype/assets/logo.png';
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
    <nav className={`nav${scrolled ? ' scrolled' : ''}`}>
      <a className="nav-brand" href="/" onClick={(event) => go(event, '/')}>
        <img src={logoUrl} alt="Monks" />
      </a>
      <button className="nav-menu-toggle" type="button" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span />
        <span />
        <span />
      </button>
      <div className={`nav-links${open ? ' open' : ''}`}>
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
