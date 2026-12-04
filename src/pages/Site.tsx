// Shared frame for the case study: cover, Explore, Decide, Fundamentação. The product opens from its own link.
import { useEffect, type ReactNode } from 'react';
import { NavLink, Link, useLocation } from 'react-router';
import s from './Site.module.css';

const links: [string, string][] = [
  ['/', 'Visão geral'], ['/explore', 'Explorar'], ['/decide', 'Decidir'], ['/fundamentos', 'Fundamentação'],
];

export function SiteFrame({ children, next }: { children: ReactNode; next?: { to: string; label: string } }) {
  // The router keeps the scroll position between pages; each editorial page starts at the top.
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className={s.page}>
      <header className={s.header}>
        <Link to="/" className={s.word}>Aurelia</Link>
        <nav className={s.nav} aria-label="Seções">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `${s.navLink} ${isActive ? s.navOn : ''}`}>{label}</NavLink>
          ))}
        </nav>
        <span className={s.byline}>Desafio de product design · web desktop</span>
        <Link to="/aurelia" className={s.appLink}>Abrir a Aurelia →</Link>
      </header>
      <main className={s.main}>{children}</main>
      {next && (
        <footer className={s.footer}>
          <Link to={next.to} className={s.nextLink}>{next.label} →</Link>
        </footer>
      )}
    </div>
  );
}
