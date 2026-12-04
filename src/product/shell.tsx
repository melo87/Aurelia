// The workspace shell: shadcn Sidebar (inset variant) + a header with breadcrumb, story clock and the
// environment badge. The sidebar only navigates: "Turno" opens the perspective she chose last (Inbox, Timeline or
// Briefing), and the open case keeps its place under Recentes. The queue itself is never repeated here.
import { Fragment, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';
import { CircleDot, Clock, FlaskConical, Hand, Hourglass, Inbox, Send } from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu,
  SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger,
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
import { CLOCK, PATHS, PERSPECTIVES, initialSession, progressOf, useSession, type Perspective } from '../session';
import { SofiaAvatar, decisions, hartley, useShift } from './shared';

export type View = Perspective | 'case' | 'message';
export const isPerspective = (v: View): v is Perspective => v in PERSPECTIVES;

export function AppShell({ view, children }: { view: View; children: ReactNode }) {
  return (
    <TooltipProvider delayDuration={300}>
      <SidebarProvider className="h-svh overflow-hidden">
        <AppSidebar view={view} />
        <SidebarInset className="min-h-0 overflow-hidden md:peer-data-[variant=inset]:my-2">
          <SiteHeader view={view} />
          <div id="work" className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

function AppSidebar({ view }: { view: View }) {
  const { s: sess, sent, today, stage, stageLabel: caseState } = useShift();
  const queued = stage === 'queued';
  const inCase = !isPerspective(view);
  const visited = sess.clock >= 1 || inCase;
  const owned = stage === 'owned';
  const home = PERSPECTIVES[sess.perspective].path;

  return (
    <Sidebar variant="inset" collapsible="icon" aria-label="Navegação">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="Aurelia · Palazzo Lumen">
              <Link to={home} aria-label="Aurelia · turno">
                <span className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-base font-semibold text-primary-foreground" aria-hidden>A</span>
                <span className="grid flex-1 text-left leading-tight">
                  <span className="font-semibold tracking-tight">Aurelia</span>
                  <span className="truncate text-xs text-muted-foreground">Palazzo Lumen · Amalfi</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={!inCase} tooltip={`Turno · ${PERSPECTIVES[sess.perspective].label}`}>
                <Link to={home} aria-current={!inCase ? 'page' : undefined}><Inbox /><span>Turno</span></Link>
              </SidebarMenuButton>
              <SidebarMenuBadge className={cn('tabular', today.length > 0 && 'bg-warning-muted text-warning')} aria-label={decisions(today.length)}>{today.length}</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroup>

        {visited && (
          <SidebarGroup>
            <SidebarGroupLabel>Recentes</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" asChild isActive={inCase} tooltip={`Hartley · ${hartley.title} · ${caseState}`} className="group-data-[collapsible=icon]:!p-2">
                  <Link to={PATHS.case} aria-current={inCase ? 'true' : undefined}>
                    {owned ? <Hand /> : sent ? <Send className="text-success" /> : queued ? <Hourglass className="text-warning" /> : <CircleDot className="text-warning" />}
                    <span className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                      <span className="truncate">Hartley · {hartley.title}</span>
                      <span className={cn('truncate text-xs', owned ? 'text-muted-foreground' : sent ? 'text-success' : 'text-warning')}>{caseState}</span>
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2 rounded-md p-2 group-data-[collapsible=icon]:p-0">
          <SofiaAvatar size="lg" />
          <span className="grid min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium">Sofia Marchetti</span>
            <span className="truncate text-xs text-muted-foreground">Concierge · 08:00–16:00</span>
          </span>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function SiteHeader({ view }: { view: View }) {
  const { s: sess } = useSession();
  const p = PERSPECTIVES[sess.perspective];
  // The way back always leads to the perspective she came from.
  const crumbs: [string, string | null][] = [['Turno', isPerspective(view) ? null : p.path]];
  if (isPerspective(view)) crumbs.push([PERSPECTIVES[view].label, null]);
  else crumbs.push([`Hartley · ${hartley.title}`, view === 'case' ? null : PATHS.case]);
  if (view === 'message') crumbs.push(['Mensagem', null]);
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" aria-label="Recolher ou abrir a navegação" />
      <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
      <Breadcrumb>
        <BreadcrumbList>
          {crumbs.map(([label, to], i) => (
            <Fragment key={label}>
              {i > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {to ? <BreadcrumbLink asChild><Link to={to}>{label}</Link></BreadcrumbLink> : <BreadcrumbPage>{label}</BreadcrumbPage>}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto flex items-center gap-3">
        <span className="tabular flex items-center gap-1.5 text-sm text-muted-foreground"><Clock className="size-3.5" aria-hidden /> ter {CLOCK[sess.clock]}</span>
        <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />
        <DemoControl />
      </div>
    </header>
  );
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
          <Button variant="outline" size="sm" className="h-7 gap-1.5 border-dashed px-2 text-xs"><FlaskConical className="size-3.5" />Demonstração</Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 text-sm">
          <div className="grid gap-3">
            <div className="grid gap-1">
              <p className="font-medium">Ambiente de demonstração</p>
              <p className="text-muted-foreground">Hotel, hóspedes e fornecedores são fictícios. Só o caso dos Hartley abre, e a Aurelia só reconhece a nota sobre o aniversário deles.</p>
              <p className="text-muted-foreground">O que você faz fica guardado nesta aba.</p>
            </div>
            <div className="flex items-center justify-between gap-2">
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

