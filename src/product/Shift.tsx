// Turno: an operational inbox. Goal: know what needs Sofia, in which order, and open the most pressing.
// Order on screen = order of the decision: what needs you (by risk, then deadline) → what Aurelia carries → what it closed.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ArrowRight, CheckCircle2, ChevronRight, Clock, Hourglass, Lock, ShieldAlert } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import {
  guestById, guests, handledOvernight, isToday, minutesLeft, rankExceptions, waitingOnSuppliers, type Exception,
} from '../data/scenario';
import { PATHS, useSession } from '../session';
import { AureliaAvatar, GuestAvatar, UNAVAILABLE, dayTime, decisions, hhmm, isUrgent, placeOf, relDue } from './shared';

type TabId = 'voce' | 'aurelia' | 'concluidas';
const TABS: TabId[] = ['voce', 'aurelia', 'concluidas'];

// Cases outside this environment answer in place, in an extra line under the case: what the row says (above all a
// safety reason) is never replaced or hidden. The line stays until her next interaction, not on a timer.
function useUnavailable() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    if (!id) return;
    const clear = () => setId(null);
    const t = setTimeout(() => {
      document.addEventListener('pointerdown', clear, { once: true });
      document.addEventListener('keydown', clear, { once: true });
    }, 0);
    return () => { clearTimeout(t); document.removeEventListener('pointerdown', clear); document.removeEventListener('keydown', clear); };
  }, [id]);
  return [id, setId] as const;
}

export function Shift() {
  const { s: sess, sendLeft } = useSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.includes(params.get('vista') as TabId) ? params.get('vista') : 'voce') as TabId;
  const setTab = (v: string) => setParams(v === 'voce' ? {} : { vista: v }, { replace: true });

  const sent = sess.send.status === 'sent';
  const ranked = rankExceptions();
  const today = ranked.filter((e) => isToday(e) && !(sent && e.guestId === 'hartley'));
  const week = ranked.filter((e) => !isToday(e));
  const next = today.filter((e) => !e.safety).sort((a, b) => minutesLeft(a.actBy) - minutesLeft(b.actBy))[0];
  const [unavailable, setUnavailable] = useUnavailable();
  const withAurelia = waitingOnSuppliers.length + (sent ? 1 : 0);

  return (
    <div className="flex flex-col gap-6 px-8 py-6">
      <header className="flex items-end justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Turno da manhã</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{decisions(today.length)}</span>
            {next && (
              <span className={cn('flex items-center gap-1', isUrgent(next.actBy) && 'text-warning')}>
                <Clock className="size-3.5" aria-hidden />Próximo prazo às {hhmm(next.actBy)}, {relDue(next.actBy)}
              </span>
            )}
            <span>{guests.length} hóspedes no hotel ou chegando</span>
          </p>
        </div>
      </header>

      {sent && (
        <Alert variant="success" className="has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr_auto]">
          <CheckCircle2 />
          <AlertTitle>Hartley saiu da sua fila</AlertTitle>
          <AlertDescription>Mensagem enviada às 09:24. A Aurelia acompanha e chama você se precisar.</AlertDescription>
          <Button size="sm" variant="outline" className="col-start-3 row-span-2 row-start-1 self-center bg-background" onClick={() => navigate(PATHS.case)}>
            Ver acompanhamento <ArrowRight />
          </Button>
        </Alert>
      )}

      <Tabs value={tab} onValueChange={setTab} className="gap-4">
        <TabsList>
          <TabsTrigger value="voce">Precisa de você <Badge variant="secondary" className="tabular px-1.5">{today.length + week.length}</Badge></TabsTrigger>
          <TabsTrigger value="aurelia">Com a Aurelia <Badge variant="secondary" className="tabular px-1.5">{withAurelia}</Badge></TabsTrigger>
          <TabsTrigger value="concluidas">Concluídas <Badge variant="secondary" className="tabular px-1.5">{handledOvernight.length}</Badge></TabsTrigger>
        </TabsList>

        <TabsContent value="voce">
          <div className="overflow-hidden rounded-lg border">
            <Table aria-label="Casos que precisam de você">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[44%] pl-4">Caso</TableHead>
                  <TableHead>Hóspede</TableHead>
                  <TableHead>Natureza</TableHead>
                  <TableHead className="text-right">Decidir até</TableHead>
                  <TableHead className="w-10"><span className="sr-only">Abrir</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <GroupRow label="Hoje" count={today.length} hint="Segurança primeiro, depois o prazo mais curto" />
                {today.map((e) => (
                  <CaseRow key={e.id} e={e} sendLeft={e.guestId === 'hartley' ? sendLeft : null}
                    unavailable={unavailable === e.id} onUnavailable={() => setUnavailable(e.id)} />
                ))}
                <GroupRow label="Esta semana" count={week.length} hint="Prazo entre qua e sex" />
                {week.map((e) => (
                  <CaseRow key={e.id} e={e} later unavailable={unavailable === e.id} onUnavailable={() => setUnavailable(e.id)} />
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="aurelia">
          <div className="overflow-hidden rounded-lg border">
            <Table aria-label="O que a Aurelia está acompanhando">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="pl-4">Frente</TableHead>
                  <TableHead>Hóspede</TableHead>
                  <TableHead>Aguarda</TableHead>
                  <TableHead>Próximo passo da Aurelia</TableHead>
                  <TableHead className="text-right">Desde</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sent && (
                  <TableRow className="relative bg-success-muted/40">
                    <TableCell className="pl-4 font-medium">
                      <Link to={PATHS.case} className="after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50">Barco ao pôr do sol no domingo</Link>
                    </TableCell>
                    <TableCell><GuestCell guestId="hartley" /></TableCell>
                    <TableCell><Badge variant="outline"><Hourglass />Resposta dos Hartley</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{sess.owned ? 'Pausado: você assumiu o caso' : 'Acompanhar a resposta'}</TableCell>
                    <TableCell className="tabular text-right text-muted-foreground">ter 09:24</TableCell>
                  </TableRow>
                )}
                {waitingOnSuppliers.map((w) => (
                  <TableRow key={w.guestId + w.what}>
                    <TableCell className="pl-4 font-medium">{w.what}</TableCell>
                    <TableCell><GuestCell guestId={w.guestId} /></TableCell>
                    <TableCell><Badge variant="outline"><Hourglass />Fornecedor</Badge></TableCell>
                    <TableCell className="text-muted-foreground">{w.step}</TableCell>
                    <TableCell className="tabular text-right text-muted-foreground">{w.since}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><AureliaAvatar size="xs" />Nada aqui precisa de você. Se precisar, o caso volta para a sua fila.</p>
        </TabsContent>

        <TabsContent value="concluidas">
          <div className="overflow-hidden rounded-lg border">
            <Table aria-label="Concluídas pela Aurelia desde seg 22:00">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-28 pl-4">Quando</TableHead>
                  <TableHead>O que a Aurelia fez</TableHead>
                  <TableHead>Hóspede</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...handledOvernight].reverse().map((l) => (
                  <TableRow key={l.at + l.guestId}>
                    <TableCell className="tabular pl-4 text-muted-foreground">{l.at}</TableCell>
                    <TableCell><span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" aria-hidden />{l.text}</span></TableCell>
                    <TableCell className="text-muted-foreground">{guestById(l.guestId).name}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function GroupRow({ label, count, hint }: { label: string; count: number; hint: string }) {
  return (
    <TableRow className="bg-muted/30 hover:bg-muted/30">
      <TableCell colSpan={5} className="py-1.5 pl-4">
        <span className="flex items-center gap-2 text-xs">
          <span className="font-semibold">{label}</span>
          <span className="tabular text-muted-foreground">{count}</span>
          <span className="text-muted-foreground">· {hint}</span>
        </span>
      </TableCell>
    </TableRow>
  );
}

function GuestCell({ guestId }: { guestId: string }) {
  const g = guestById(guestId);
  return (
    <span className="flex items-center gap-2">
      <GuestAvatar name={g.name} size="md" />
      <span className="grid leading-tight">
        <span className="font-medium">{g.name}</span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">{placeOf(guestId)}{g.vip && <Badge variant="outline" className="py-0">VIP</Badge>}</span>
      </span>
    </span>
  );
}

function CaseRow({ e, later, sendLeft = null, unavailable, onUnavailable }: {
  e: Exception; later?: boolean; sendLeft?: number | null; unavailable: boolean; onUnavailable: () => void;
}) {
  const g = guestById(e.guestId);
  const isOpen = e.guestId === 'hartley';
  const urgent = !later && isUrgent(e.actBy);
  const label = `Abrir: ${g.name}, ${e.title}`;
  // A table row, not a link: the case title is the one interactive element and its hit area covers the row.
  const hit = 'text-left font-medium after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:rounded-sm focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50';
  return (
    <TableRow className={cn('relative cursor-pointer', later && 'text-muted-foreground')}>
      <TableCell className="py-3 pl-4 whitespace-normal">
        <span className="grid gap-0.5">
          <span className="flex items-center gap-2">
            {isOpen
              ? <Link to={PATHS.case} className={cn(hit, 'text-foreground')} aria-label={label}>{e.title}</Link>
              : <button type="button" className={cn(hit, later ? 'text-foreground/80' : 'text-foreground')} onClick={onUnavailable} aria-label={label}>{e.title}</button>}
          </span>
          {sendLeft !== null
            ? <span className="flex items-center gap-1.5 text-sm text-warning"><Hourglass className="size-3.5" aria-hidden />Aguardando envio · sai em {sendLeft} s · cancelável</span>
            : <span className="text-sm text-muted-foreground">{e.short}</span>}
          {unavailable && <span role="status" className="flex items-center gap-1.5 text-sm text-foreground"><Lock className="size-3.5" aria-hidden />{UNAVAILABLE}</span>}
        </span>
      </TableCell>
      <TableCell><GuestCell guestId={e.guestId} /></TableCell>
      <TableCell>
        {e.safety
          ? <Badge variant="destructive"><ShieldAlert />Segurança</Badge>
          : <Badge variant="outline" className="font-normal">{e.kind}</Badge>}
      </TableCell>
      <TableCell className="text-right">
        <span className="grid justify-items-end leading-tight">
          <span className="tabular font-medium text-foreground">{later ? dayTime(e.actBy) : hhmm(e.actBy)}</span>
          {urgent
            ? <span className="flex items-center gap-1 text-xs font-medium text-warning"><Clock className="size-3" aria-hidden /><span className="sr-only">Urgente: </span>{relDue(e.actBy)}</span>
            : <span className="text-xs text-muted-foreground">{relDue(e.actBy)}</span>}
          {e.expires && <span className="text-xs text-muted-foreground">{e.expires.label} vence {dayTime(e.expires.at)}</span>}
        </span>
      </TableCell>
      <TableCell className="pr-3 text-muted-foreground"><ChevronRight className="size-4" aria-hidden /></TableCell>
    </TableRow>
  );
}
