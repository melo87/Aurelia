// The workspace shell: shadcn Sidebar (inset variant) + a header. The sidebar has one destination, Casos; the scope
// (which cases) is chosen inside the workspace, and the views (Inbox, Timeline, Kanban) choose how to see them. Recentes keeps the cases she opened, with their state. The shift is
// context, not a destination: it lives in the header (time) and the footer (who, which shift). Search is in the header.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { BookOpen, Clock, FlaskConical, Layers, ShieldAlert } from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu,
  SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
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
import { STATE_ICON, scopeHref, useCaseSheet, useScope } from './caseui';
import { CasePanel, pathOf } from './CaseDetails';
import { SearchButton } from './Search';
import { AureliaMark } from '@/components/aurelia-mark';

// The case-study page she left from (SiteFrame records it), or the overview.
const backToStudy = () => { try { return sessionStorage.getItem('aurelia.study') || '/'; } catch { return '/'; } };

export type View = Perspective | 'case' | 'message' | 'page';
export const isPerspective = (v: View): v is Perspective => v in PERSPECTIVES;

export function AppShell({ view, children }: { view: View; children: ReactNode }) {
  const { expanded } = useCaseSheet();
  return (
    <TooltipProvider delayDuration={300}>
      <SidebarProvider className="h-svh overflow-hidden" style={{ '--sidebar-width': '13.5rem' } as CSSProperties}>
        <AppSidebar view={view} />
        <SidebarInset className="min-h-0 min-w-0 overflow-hidden">
          <SiteHeader />
          {/* The work area: the view and, next to it, the case. Expanded, the case takes the area and the view waits,
              hidden but mounted, so collapsing returns to the same view, scope and scroll position. */}
          <div className="flex min-h-0 min-w-0 flex-1">
            <div id="work" className={cn('relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto', expanded && 'hidden')}>{children}</div>
            <CasePanel />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

function AppSidebar({ view }: { view: View }) {
  const { s } = useSession();
  const { byId } = useCases();
  const { scope } = useScope();
  const { id: openId } = useCaseSheet();
  const home = PERSPECTIVES[s.perspective].path;
  const inList = isPerspective(view);
  const recent = s.recent.map(byId).filter(Boolean).slice(0, 5);

  return (
    <Sidebar variant="inset" collapsible="icon" aria-label="Navegação" className="[&_[data-slot=sidebar-inner]]:px-1.5 [&_[data-slot=sidebar-inner]]:pt-2">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            {/* A plataforma: a marca Aurelia, sem container. */}
            <SidebarMenuButton size="lg" asChild tooltip="Aurelia">
              <Link to={home} aria-label="Aurelia · casos">
                <span className="flex aspect-square size-8 items-center justify-center text-primary" aria-hidden><AureliaMark className="!size-6" /></span>
                <span className="text-[18px] leading-none font-medium tracking-[-0.03em] text-primary">Aurelia</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {/* O ambiente de trabalho: o hotel, com monograma neutro. Só identifica; sem seletor, porque não há outro. */}
          <SidebarMenuItem>
            <div aria-label="Workspace: Palazzo Lumen, Concierge" title="Palazzo Lumen · Concierge"
              className="flex items-center gap-2 rounded-lg border bg-background p-2 group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted text-xs font-medium text-muted-foreground" aria-hidden>PL</span>
              <span className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-medium">Palazzo Lumen</span>
                <span className="text-xs text-muted-foreground">Concierge</span>
              </span>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {/* Uma entrada só: Casos, a superfície inicial. Os escopos (Todos, Precisa de você…) moram no workspace, numa
            faixa compartilhada pelas três visualizações; aqui ficam só o destino e os casos recentes. */}
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={inList} tooltip="Casos">
                <Link to={scopeHref(home, scope.id)} aria-current={inList ? 'page' : undefined}><Layers /><span>Casos</span></Link>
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
                          <span className="truncate">{guestById(c!.guestId).name.replace('Família ', '').split(' ').slice(-1)[0]} · {c!.title}</span>
                          <span className={cn('truncate text-xs', c!.state === 'needs-you' ? 'text-warning' : 'text-muted-foreground')}>{risk ? `Segurança · ${c!.status}` : c!.status}</span>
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
          <SofiaAvatar size="lg" />
          <span className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium">Sofia Marchetti</span>
            <span className="truncate text-xs text-muted-foreground">Concierge · turno da manhã</span>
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
        <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
        {/* The way back to the case study: the product is one stop of the presentation, not a dead end. */}
        <Button variant="ghost" size="sm" asChild className="h-7 gap-1.5 px-2 font-normal text-muted-foreground">
          <Link to={backToStudy()}><BookOpen className="size-3.5" />Racional do projeto</Link>
        </Button>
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

