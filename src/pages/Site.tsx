// Shared frame for the editorial pages: cover, Explore, Decide.
import type { ReactNode } from 'react';
import { NavLink, Link } from 'react-router';
import s from './Site.module.css';

const links: [string, string][] = [
  ['/', 'Visão geral'], ['/explore', 'Explorar'], ['/decide', 'Decidir'], ['/prototype', 'Protótipo'],
];

export function SiteFrame({ children, next }: { children: ReactNode; next?: { to: string; label: string } }) {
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
