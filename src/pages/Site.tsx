// Shared frame for the case study (Visão geral, Explorar, Decidir, Fundamentação). Same foundation as the product:
// shadcn/ui on the same tokens, Inter, Lucide. The case study is narrative; the product only works. They meet
// through "Abrir a Aurelia" and the links that open a perspective or a moment.
import { useEffect, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { startEntryIntro } from '../product/caseui';
import { initialSession, useSession } from '../session';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AureliaBrand } from '@/components/aurelia-brand';

// The way into the product from the case study: the briefing's case (the Hartley), open beside the Inbox, so the
// reader meets the case first and the scale (40 guests) behind it, without having to find it in the list.
export const ENTRY = '/aurelia?caso=hartley';

const links: [string, string][] = [
  ['/', 'Visão geral'], ['/explore', 'Explorar'], ['/decide', 'Decidir'], ['/fundamentos', 'Fundamentação'],
];

// Every "Abrir a Aurelia" starts the simulation from zero (Léo, 10/12): the panel always meets the case as it arrives,
// never a state left by an earlier visit. Within the product, the work stays across reloads and Back.
function useEntryLink() {
  const { reset } = useSession();
  return { to: ENTRY, onClick: () => { reset(initialSession); startEntryIntro(); } };
}

export function SiteFrame({ children, next, title }: { children: ReactNode; next?: { to: string; label: string }; title: string }) {
  // The router keeps the scroll position between pages; each case-study page starts at the top.
  const { pathname } = useLocation();
  const entry = useEntryLink();
  useEffect(() => {
    window.scrollTo(0, 0); document.title = `${title} · Aurelia`;
    try { sessionStorage.setItem('aurelia.study', pathname); } catch { /* private mode */ }
  }, [pathname, title]);
  return (
    <div className="min-h-svh bg-background">
      {/* One navigation: the four steps, numbered, the current one marked, and the product on the right. The next
          step lives in the sticky footer ("A seguir"), always in reach without scrolling to the end of the page. */}
      <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-8">
          <Link to="/" aria-label="Aurelia · Visão geral" className="flex items-center rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <AureliaBrand />
          </Link>
          <nav aria-label="Seções" className="flex items-center gap-1">
            {links.map(([to, label], i) => (
              <NavLink key={to} to={to} end
                className={({ isActive }) => cn('flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  isActive ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground')}>
                <span className="tabular-nums text-xs text-muted-foreground" aria-hidden>{i + 1}</span>{label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button size="sm" asChild><Link {...entry}>Abrir a Aurelia<ArrowRight /></Link></Button>
          </div>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl gap-20 px-8 pt-14 pb-20">{children}</main>
      {next && (
        <footer className="sticky bottom-0 z-20 border-t bg-background/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-8 py-3">
            <span className="text-sm text-muted-foreground">A seguir</span>
            <Button variant="outline" asChild><Link {...(next.to === ENTRY ? entry : { to: next.to })}>{next.label}<ArrowRight /></Link></Button>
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
// captured from the running product (1440 px, 2x) by element, so it shows one component at a time. To point at a
// region of a crop, use Annotated (case/Annotated.tsx): annotations beside the region, never numbered pins.
export function Shot({ src, alt, w, h, className, frame = true, children }: {
  src: string; alt: string; w: number; h: number; className?: string; frame?: boolean; children?: ReactNode;
}) {
  return (
    <figure className={cn('grid content-start gap-3', className)}>
      <div className={cn('relative overflow-hidden', frame && 'rounded-xl border bg-card shadow-sm')}>
        <img src={src} alt={alt} width={w} height={h} loading="lazy" className="block h-auto w-full" />
      </div>
      {children && <figcaption className="text-sm text-pretty text-muted-foreground">{children}</figcaption>}
    </figure>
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
