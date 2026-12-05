// Shared frame for the case study (Visão geral, Explorar, Decidir, Fundamentação). Same foundation as the product:
// shadcn/ui on the same tokens, Inter, Lucide. The case study is narrative; the product only works. They meet
// through "Abrir a Aurelia" and the links that open a perspective or a moment.
import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const links: [string, string][] = [
  ['/', 'Visão geral'], ['/explore', 'Explorar'], ['/decide', 'Decidir'], ['/fundamentos', 'Fundamentação'],
];

export function SiteFrame({ children, next, title }: { children: ReactNode; next?: { to: string; label: string }; title: string }) {
  // The router keeps the scroll position between pages; each case-study page starts at the top.
  const { pathname } = useLocation();
  const step = links.findIndex(([to]) => to === pathname);
  useEffect(() => {
    window.scrollTo(0, 0); document.title = `${title} · Aurelia`;
    try { sessionStorage.setItem('aurelia.study', pathname); } catch { /* private mode */ }
  }, [pathname, title]);
  return (
    <div className="min-h-svh bg-background">
      {/* One navigation: the four steps, numbered, the current one marked; the next step and the product always in
          reach on the right, so nobody has to scroll to the end of a page to know where to go. */}
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-8">
          <Link to="/" className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground" aria-hidden>A</span>
            <span className="font-semibold tracking-tight">Aurelia</span>
          </Link>
          <nav aria-label="Seções" className="flex items-center gap-1">
            {links.map(([to, label], i) => (
              <NavLink key={to} to={to} end
                className={({ isActive }) => cn('flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  isActive ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground')}>
                <span className="tabular text-xs text-muted-foreground" aria-hidden>{i + 1}</span>{label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {step >= 0 && step < links.length - 1 && (
              <Button size="sm" variant="ghost" asChild className="text-muted-foreground">
                <Link to={links[step + 1]![0]}>Próximo: {links[step + 1]![1]}<ArrowRight /></Link>
              </Button>
            )}
            <Button size="sm" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>
          </div>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl gap-20 px-8 pt-14 pb-20">{children}</main>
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

// The page's thesis. The navigation already names the page, so there is no eyebrow repeating it.
export function PageIntro({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return <Lead as="h1" title={title}>{children}</Lead>;
}

// A real crop of the product, framed like a window onto it. Never a mock-up: every image in public/case/ was
// captured from the running product (PR 12 build, 1440 px, 2x) by element, so it shows one component at a time.
// Pins mark what the text next to it refers to; positions are percentages of the image.
export type Pin = { n: number; x: number; y: number };
export function Shot({ src, alt, w, h, pins, className, frame = true, children }: {
  src: string; alt: string; w: number; h: number; pins?: Pin[]; className?: string; frame?: boolean; children?: ReactNode;
}) {
  return (
    <figure className={cn('grid content-start gap-3', className)}>
      <div className={cn('relative overflow-hidden', frame && 'rounded-xl border bg-card shadow-sm')}>
        <img src={src} alt={alt} width={w} height={h} loading="lazy" className="block h-auto w-full" />
        {pins?.map((p, i) => (
          <span key={i} aria-hidden style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className="tabular absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background ring-[3px] ring-background">
            {p.n}
          </span>
        ))}
      </div>
      {children && <figcaption className="text-sm text-pretty text-muted-foreground">{children}</figcaption>}
    </figure>
  );
}

// The notes a Shot's pins refer to, in the same numbering.
export function PinNotes({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <ol className={cn('grid content-start gap-3', className)}>
      {items.map((t, i) => (
        <li key={i} className="grid grid-cols-[24px_1fr] gap-x-3 text-pretty">
          <span className="tabular mt-px flex size-6 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background" aria-hidden>{i + 1}</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}

// Section heading for the case study: one idea per section, stated as the title. The kicker names the section.
export function Lead({ kicker, title, children, id, as: As = 'h2' }: { kicker?: string; title: ReactNode; children?: ReactNode; id?: string; as?: 'h1' | 'h2' | 'h3' }) {
  return (
    <div className="grid max-w-3xl gap-2.5">
      {kicker && <span className="text-sm font-medium text-primary">{kicker}</span>}
      <As id={id} className={cn('font-semibold tracking-tight text-balance', As === 'h1' ? 'text-4xl leading-tight' : As === 'h2' ? 'text-3xl' : 'text-xl')}>{title}</As>
      {children && <div className={cn('text-pretty text-muted-foreground', As === 'h3' ? '' : 'text-lg')}>{children}</div>}
    </div>
  );
}
