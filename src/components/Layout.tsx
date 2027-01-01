import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="8" fill="#131c26" stroke="#38bdf8" strokeWidth="1.5" />
              <path d="M5 27L14 10L20 20L24 13L31 27H5Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M14 10L11.2 15.2L14 13.8L16.4 15.6L14 10Z" fill="#e0f2fe" />
              <path d="M24 13L21.8 17L24 15.8L26 17.4L24 13Z" fill="#f59e0b" />
            </svg>
            <span>Mountain Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/ranges/">Ranges</NavLink>
            <NavLink to="/subranges/">Sub-Ranges</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Mountain Index &middot; Open-data atlas of world mountain ranges &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
