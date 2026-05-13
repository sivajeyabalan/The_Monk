import { useCallback, useEffect, useState } from 'react';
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
    window.history.pushState({}, '', `${nextPath}${url.hash}`);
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
