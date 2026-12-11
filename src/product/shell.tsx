// The workspace shell: shadcn Sidebar (inset variant) + a header. The sidebar has one destination, Casos; the scope
// (which cases) is chosen inside the workspace, and the views (Inbox, Timeline, Kanban) choose how to see them. Recentes keeps the cases she opened, with their state. The shift is
// context, not a destination: it lives in the header (time) and the footer (who, which shift). Search is in the header.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowLeft, Clock, FlaskConical, Layers, ShieldAlert } from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu,
  SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar';
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { guestById } from '../data/scenario';
import { CLOCK, PERSPECTIVES, initialSession, progressOf, useSession, type Perspective } from '../session';
import { SofiaAvatar } from './shared';
import { useCases } from './model';
import { ENTRY_INTRO, STATE_ICON, endEntryIntro, scopeHref, useCaseSheet, useEntryIntro, useScope } from './caseui';
import { Notices } from './notices';
import { CasePanel, pathOf } from './CaseDetails';
import { SearchButton } from './Search';
import { AureliaMark } from '@/components/aurelia-mark';

// The case-study page she left from (SiteFrame records it), or the overview.
const backToStudy = () => { try { return sessionStorage.getItem('aurelia.study') || '/'; } catch { return '/'; } };

export type View = Perspective | 'case' | 'message' | 'page';
export const isPerspective = (v: View): v is Perspective => v in PERSPECTIVES;

const STATE_SHORT: Record<string, string> = { 'needs-you': 'Precisa de você', 'with-aurelia': 'Em andamento', waiting: 'Aguardando', done: 'Concluído' };

// Na lateral, o nome curto do pedido (o completo fica no tooltip e no caso).
const SHORT_TITLE: Record<string, string> = {
  'Mesa do chef hoje à noite': 'Mesa do chef', 'Barco ao pôr do sol no domingo': 'Barco ao pôr do sol', 'Helicóptero para Nápoles': 'Helicóptero',
  'Mesa no Da Adolfo na sexta': 'Mesa no Da Adolfo', 'Aula de culinária privativa': 'Aula de culinária', 'Ingressos para concerto em Ravello': 'Ingressos em Ravello',
  'Barco em família para Capri': 'Barco para Capri',
};

export function AppShell({ view, children }: { view: View; children: ReactNode }) {
  const { expanded, id: caseOpen } = useCaseSheet();
  const intro = useEntryIntro();
  const [enteredFromStudy] = useState(() => intro); // from the case study, the navigation starts folded
  return (
    <TooltipProvider delayDuration={300}>
      <SidebarProvider defaultOpen={!enteredFromStudy} className="h-svh overflow-hidden" style={{ '--sidebar-width': '16rem' } as CSSProperties}>
        <AppSidebar view={view} />
        {intro && <EntryIntro />}
        <FoldOnCase />
        <Notices />
        <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
          <SiteHeader />
          {/* The work area: the view and, next to it, the case. Expanded, the case takes the area and the view waits,
              hidden but mounted, so collapsing returns to the same view, scope and scroll position. */}
          <div className="flex min-h-0 min-w-0 flex-1">
            {/* With a case open beside it, a light veil steps the list back so the case leads (Léo, 10/12). It never
                blocks: clicks go through, and it lifts while the pointer is on the list. */}
            <div className={cn('group/work relative flex min-h-0 min-w-0 flex-1', expanded && 'hidden')}>
              <div id="work" className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">{children}</div>
              <div aria-hidden data-work-veil className={cn('pointer-events-none absolute inset-0 z-10 bg-background/45 transition-opacity duration-200 group-hover/work:opacity-0 motion-reduce:transition-none', caseOpen ? 'opacity-100' : 'opacity-0')} />
            </div>
            <CasePanel />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

// Opening a case folds the navigation to icons (Léo, 10/12): the case needs the room, and the list stays beside it.
// Only when the open case changes, so a sidebar she reopens by hand stays open while she works on that case.
function FoldOnCase() {
  const { id } = useCaseSheet();
  const { setOpen, isMobile } = useSidebar();
  useEffect(() => { if (id && !isMobile) setOpen(false); }, [id, isMobile, setOpen]);
  return null;
}

// Entering from the case study (see startEntryIntro): the Inbox shows for a beat, then the case opens.
function EntryIntro() {
  useEffect(() => { const t = setTimeout(endEntryIntro, ENTRY_INTRO.openCase); return () => clearTimeout(t); }, []);
  return null;
}

function AppSidebar({ view }: { view: View }) {
  const { s } = useSession();
  const { byId } = useCases();
  const { scope } = useScope();
  const { id: openId } = useCaseSheet();
  const home = PERSPECTIVES[s.perspective].path;
  const inList = isPerspective(view);
  const recent = s.recent.map(byId).filter(Boolean).slice(0, 5);
  const unread = s.unread.map(byId).filter(Boolean);
  const urgentUnread = unread.some((c) => c!.safety && c!.state !== 'done');

  return (
    <Sidebar variant="inset" collapsible="icon" aria-label="Navegação" className="[&_[data-slot=sidebar-inner]]:px-1.5 [&_[data-slot=sidebar-inner]]:pt-2">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* A plataforma: a marca Aurelia, sem container. */}
            <SidebarMenuButton size="lg" asChild tooltip="Aurelia">
              <Link to={home} aria-label="Aurelia · casos">
                <span className="flex size-7 shrink-0 items-center justify-center text-primary group-data-[collapsible=icon]:size-8" aria-hidden><AureliaMark className="!size-7" /></span>
                <span className="font-brand text-[21px] leading-none font-semibold tracking-[-0.02em] text-primary">Aurelia</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Uma entrada só: Casos, a superfície inicial. Os escopos (Todos, Precisa de você…) moram no workspace, numa
            faixa compartilhada pelas três visualizações; aqui ficam só o destino e os casos recentes. */}
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={inList} tooltip={unread.length ? `Casos · ${unread.length} ${unread.length === 1 ? 'novo' : 'novos'}` : 'Casos'}>
                <Link to={scopeHref(home, scope.id)} aria-current={inList ? 'page' : undefined}>
                  {/* Unread, as in a messenger (11/12): a dot on the icon when folded, the count when open; red if one is safety. */}
                  <span className="relative flex"><Layers />{unread.length > 0 && <span aria-hidden data-unread-dot className={cn('absolute -top-1 -right-1 hidden size-2 rounded-full ring-2 ring-sidebar group-data-[collapsible=icon]:block', urgentUnread ? 'bg-destructive' : 'bg-primary')} />}</span>
                  <span>Casos</span>{unread.length > 0 && <span className="sr-only">, {unread.length} {unread.length === 1 ? 'caso novo' : 'casos novos'}</span>}
                </Link>
              </SidebarMenuButton>
              {unread.length > 0 && <SidebarMenuBadge data-unread-count className={cn('rounded-full px-1.5 text-primary-foreground peer-hover/menu-button:text-primary-foreground peer-data-[active=true]/menu-button:text-primary-foreground', urgentUnread ? 'bg-destructive' : 'bg-primary')}>{unread.length}</SidebarMenuBadge>}
            </SidebarMenuItem>
            {/* The way back to the case study, right under Casos (Léo, 07/12): the product is one stop of the
                presentation, not a dead end. It returns to the page she came from. */}
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Voltar ao Racional do projeto">
                <Link to={backToStudy()} aria-label="Voltar ao Racional do projeto"><ArrowLeft /><span>Racional do projeto</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        {recent.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Recentes</SidebarGroupLabel>
            <SidebarMenu>
              {recent.map((c) => {
                // Safety stays visible wherever the case shows up, until it is closed.
                const risk = c!.safety && c!.state !== 'done';
                const Icon = risk ? ShieldAlert : STATE_ICON[c!.state];
                const here = openId === c!.id;
                return (
                  <SidebarMenuItem key={c!.id}>
                    <SidebarMenuButton size="lg" asChild isActive={here} tooltip={`${c!.title} · ${c!.status}`} className="group-data-[collapsible=icon]:!p-2">
                      <Link to={pathOf(c!, home)} aria-current={here ? 'true' : undefined}>
                        <Icon className={cn(risk ? 'text-destructive' : c!.state === 'needs-you' ? 'text-warning' : c!.state === 'done' ? 'text-success' : c!.state === 'with-aurelia' ? 'text-ai' : 'text-muted-foreground')} />
                        <span className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                          <span className="truncate">{SHORT_TITLE[c!.title] ?? c!.title}</span>
                          <span className="truncate text-xs text-muted-foreground">{guestById(c!.guestId).name.replace('Família ', '').split(' ').slice(-1)[0]} · {risk ? 'Segurança' : c!.paused ? 'Aurelia pausada' : STATE_SHORT[c!.state]}</span>
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="gap-0 p-0">
        {/* The environment, not the hotel: the demonstration control lives with the frame, out of the work area. */}
        <SidebarMenu className="p-2">
          <SidebarMenuItem>
            <DemoControl />
          </SidebarMenuItem>
        </SidebarMenu>
        {/* Same height as the case footer, so the two dividers line up across the screen. */}
        <div data-sidebar-profile className="flex h-[65px] items-center gap-2 border-t px-2">
          <SofiaAvatar size="lg" photo />
          <span className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium">Sofia Marchetti</span>
            <span className="truncate text-xs text-muted-foreground">Concierge · Palazzo Lumen</span>
          </span>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function SiteHeader() {
  const { byId } = useCases();
  const { scope } = useScope();
  const { id, expanded, setExpanded } = useCaseSheet();
  const c = id && expanded ? byId(id) : undefined;
  // Where she is, in two words: the cases, and the scope (or, expanded, the case). Casos leads back to the view.
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-6">
      <SidebarTrigger className="-ml-2 text-muted-foreground" aria-label="Recolher ou abrir a navegação" />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            {c ? <BreadcrumbLink asChild><button type="button" className="font-semibold text-foreground" onClick={() => setExpanded(false)}>Casos</button></BreadcrumbLink>
              : <span className="font-semibold text-foreground">Casos</span>}
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage className="font-normal text-muted-foreground">{c ? c.title : scope.label}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto flex items-center gap-3">
        <SearchButton />
        <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
        <ClockNow />
      </div>
    </header>
  );
}

function ClockNow() {
  const { s } = useSession();
  return <span className="tabular-nums flex items-center gap-1.5 text-sm text-muted-foreground" title="Turno da manhã, 08:00–16:00"><Clock className="size-3.5" aria-hidden /> ter {CLOCK[s.clock]}</span>;
}

// The only element that belongs to the environment rather than to the hotel, like a sandbox or test-mode badge.
function DemoControl() {
  const { s: sess, reset } = useSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const lost = progressOf(sess);
  const restart = () => { reset({ ...initialSession, perspective: sess.perspective }); setConfirm(false); setOpen(false); navigate(PERSPECTIVES[sess.perspective].path); };
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <SidebarMenuButton size="sm" tooltip="Demonstração" className="text-muted-foreground data-[state=open]:bg-sidebar-accent"><FlaskConical /><span>Demonstração</span></SidebarMenuButton>
        </PopoverTrigger>
        <PopoverContent side="right" align="end" sideOffset={8} className="w-80 text-sm">
          <div className="grid gap-3">
            <div className="grid gap-1">
              <p className="font-medium">Ambiente de demonstração</p>
              <p className="text-muted-foreground">Hotel, hóspedes e fornecedores são fictícios. Todos os casos abrem para consulta; Hartley, Nakamura e Okafor têm intervenção. Respostas de cozinha, recepção e hóspedes nesses dois últimos são simuladas, e a Aurelia só reconhece a nota sobre o aniversário dos Hartley.</p>
              <p className="text-muted-foreground">O que você faz fica guardado nesta aba.</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button size="sm" variant="outline" onClick={() => (lost.length ? setConfirm(true) : restart())}>Recomeçar a demonstração</Button>
              <Button size="sm" variant="link" asChild className="px-0"><Link to="/">Sobre este estudo</Link></Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Recomeçar a demonstração?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div>
                <p>Isso apaga o que foi feito nesta aba:</p>
                <ul className="mt-2 list-disc pl-5">{lost.map((l) => <li key={l}>{l}</li>)}</ul>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Manter</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={restart}>Recomeçar do início</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

