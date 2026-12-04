// Shared frame for the case study (Visão geral, Explorar, Decidir, Fundamentação). Same foundation as the product:
// shadcn/ui on the same tokens, Inter, Lucide. The case study is narrative; the product only works. They meet
// through "Abrir a Aurelia" and the links that open a perspective or a moment.
import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const links: [string, string][] = [
  ['/', 'Visão geral'], ['/explore', 'Explorar'], ['/decide', 'Decidir'], ['/fundamentos', 'Fundamentação'],
];

export function SiteFrame({ children, next, title }: { children: ReactNode; next?: { to: string; label: string }; title: string }) {
  // The router keeps the scroll position between pages; each case-study page starts at the top.
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); document.title = `${title} · Aurelia`; }, [pathname, title]);
  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-8">
          <Link to="/" className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground" aria-hidden>A</span>
            <span className="font-semibold tracking-tight">Aurelia</span>
          </Link>
          <nav aria-label="Seções" className="flex items-center gap-1">
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end
                className={({ isActive }) => cn('rounded-md px-3 py-1.5 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  isActive ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground')}>
                {label}
              </NavLink>
            ))}
          </nav>
          <span className="ml-auto hidden text-xs text-muted-foreground lg:block">Desafio de product design · web desktop</span>
          <Button size="sm" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl gap-16 px-8 pt-12 pb-16">{children}</main>
      {next && (
        <footer className="border-t">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-8 py-6">
            <span className="text-sm text-muted-foreground">A seguir</span>
            <Button variant="outline" asChild><Link to={next.to}>{next.label}<ArrowRight /></Link></Button>
          </div>
        </footer>
      )}
    </div>
  );
}

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="grid max-w-3xl gap-4">
      <Badge variant="outline" className="font-normal text-muted-foreground">{eyebrow}</Badge>
      <h1 className="text-4xl font-semibold tracking-tight text-balance">{title}</h1>
      {children && <div className="text-lg leading-relaxed text-pretty text-muted-foreground">{children}</div>}
    </section>
  );
}

export function SectionTitle({ title, children, id }: { title: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <div className="grid max-w-3xl gap-1.5">
      <h2 id={id} className="text-2xl font-semibold tracking-tight">{title}</h2>
      {children && <p className="text-pretty text-muted-foreground">{children}</p>}
    </div>
  );
}

// A real crop of the product, framed like a window onto it. Never a mock-up: the images come from the running
// product (public/case/, captured from the PR 12 build at 1440 px).
export function Shot({ src, alt, w, h, className, children }: { src: string; alt: string; w: number; h: number; className?: string; children?: ReactNode }) {
  return (
    <figure className={cn('grid gap-2.5', className)}>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <img src={src} alt={alt} width={w} height={h} loading="lazy" className="block h-auto w-full" />
      </div>
      {children && <figcaption className="text-sm text-muted-foreground">{children}</figcaption>}
    </figure>
  );
}

// Section heading for the case study: one idea per section, stated as the title. The kicker names the section.
export function Lead({ kicker, title, children, id }: { kicker?: string; title: ReactNode; children?: ReactNode; id?: string }) {
  return (
    <div className="grid max-w-3xl gap-2">
      {kicker && <span className="text-sm font-medium text-primary">{kicker}</span>}
      <h2 id={id} className="text-3xl font-semibold tracking-tight text-balance">{title}</h2>
      {children && <p className="text-lg text-pretty text-muted-foreground">{children}</p>}
    </div>
  );
}
