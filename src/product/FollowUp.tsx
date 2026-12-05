// Follow-up: delegated work, supervised. Goal: know what is moving, who holds each part, what it waits on,
// and exactly when it comes back to Sofia. Structure over prose: two tables, one status line, one ownership control.
import { Fragment, useState } from 'react';
import { CheckCircle2, ChevronRight, Hand, Hourglass, Lock, Send, Undo2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { plan, returns, workstreams } from '../data/scenario';
import { SEND_WINDOW_S, useSession } from '../session';
import { AureliaAvatar, GuestAvatar, SofiaAvatar } from './shared';
import { CaseHeader, CasePanel, DeadlineBadges } from './Case';

const WAITS_ON: Record<string, { who: string; guest?: boolean }> = {
  reply: { who: 'James Hartley', guest: true },
  spa: { who: 'Thermae Spa' },
  hold: { who: 'Operador do barco' },
};

export function FollowUpView({ onCancel }: { onCancel: () => void }) {
  const { s: sess, update, sendLeft } = useSession();
  const mine = sess.owned;
  const queued = sess.send.status === 'queued';
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-h-0 flex-col overflow-y-auto">
        <CaseHeader
          status={queued
            ? <><Badge variant="warning"><Hourglass />Aguardando envio · ainda com você</Badge><DeadlineBadges /></>
            : <>{mine
                ? <Badge variant="outline"><SofiaAvatar size="xs" className="-ml-1" />Com você</Badge>
                : <Badge variant="ai"><AureliaAvatar size="xs" className="-ml-1" />Com a Aurelia</Badge>}
              <Badge variant="outline" className="font-normal"><Hourglass />Aguardando os Hartley</Badge>
              <Badge variant="outline" className="font-normal"><Lock />Pré-reserva da B vence qui 18:00</Badge></>}
          actions={!queued && (mine
            ? <Button variant="outline" size="sm" aria-pressed onClick={() => update({ owned: false })}><Undo2 />Devolver para a Aurelia</Button>
            : <Button variant="outline" size="sm" aria-pressed={false} onClick={() => update({ owned: true })}><Hand />Assumir este caso</Button>)} />

        <div className="grid gap-6 px-8 pb-8">
          {queued ? (
            <Alert variant="warning" role="status" className="has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr_auto]">
              <Hourglass />
              <AlertTitle>Aguardando envio · sai em {sendLeft} s</AlertTitle>
              <AlertDescription className="w-full">
                <span>A mensagem para James Hartley ainda não saiu. Ao sair, o caso passa para a Aurelia.</span>
                <Progress value={((SEND_WINDOW_S - (sendLeft ?? SEND_WINDOW_S)) / SEND_WINDOW_S) * 100} className="mt-1 h-1 bg-warning/20 [&>div]:bg-warning" aria-label="Tempo até o envio" />
              </AlertDescription>
              <div className="col-start-3 row-span-2 row-start-1 self-center">
                <Button variant="outline" size="sm" className="bg-background" onClick={onCancel}><Undo2 />Cancelar envio</Button>
              </div>
            </Alert>
          ) : (
            <Alert variant="success" role="status">
              <CheckCircle2 />
              <AlertTitle>Enviada para James Hartley · ter 09:24 · e-mail</AlertTitle>
              <AlertDescription>{mine ? 'Você assumiu o caso. A Aurelia parou de agir aqui e só prepara rascunhos.' : 'Você volta quando uma das condições abaixo acontecer.'}</AlertDescription>
            </Alert>
          )}

          <Card className="gap-0 py-0">
            <CardHeader className="border-b px-5 py-4 [.border-b]:pb-4">
              <CardTitle>Quando volta para você</CardTitle>
              <CardDescription>Só nestas quatro situações. Fora delas, nada chega até você.</CardDescription>
              <CardAction className="self-center"><Badge variant="secondary" className="tabular">{returns.length}</Badge></CardAction>
            </CardHeader>
            <Table aria-label="Quando o caso volta para você">
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="w-[30%] pl-5">Condição</TableHead>
                  <TableHead>Quando</TableHead>
                  <TableHead>Você</TableHead>
                  <TableHead className="w-[38%]">A Aurelia terá feito</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {returns.map((c) => (
                  <TableRow key={c.trigger} className="hover:bg-transparent">
                    <TableCell className="pl-5 align-top font-medium whitespace-normal">{c.trigger}</TableCell>
                    <TableCell className="tabular align-top">{c.at}</TableCell>
                    <TableCell className="align-top">
                      {c.type === 'decide'
                        ? <Badge variant="warning"><span className="size-1.5 rounded-full bg-warning" aria-hidden />Decidir</Badge>
                        : <Badge variant="outline"><Send />Revisar e enviar</Badge>}
                    </TableCell>
                    <TableCell className="align-top text-muted-foreground whitespace-normal">{c.then}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Card className="gap-0 py-0">
            <CardHeader className="border-b px-5 py-4 [.border-b]:pb-4">
              <CardTitle>Em andamento</CardTitle>
              <CardDescription>{mine ? 'Pausado enquanto o caso é seu' : queued ? 'Começa quando a mensagem sair' : 'A Aurelia executa; cada passo entra na atividade'}</CardDescription>
              <CardAction className="self-center">{mine ? <Badge variant="outline"><SofiaAvatar size="xs" className="-ml-1" />Com você</Badge> : <Badge variant="ai"><AureliaAvatar size="xs" className="-ml-1" />Aurelia</Badge>}</CardAction>
            </CardHeader>
            <Table aria-label="O que a Aurelia está acompanhando" className={cn(mine && 'opacity-60')}>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="pl-5">Frente</TableHead>
                  <TableHead>Aguarda</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Próximo passo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workstreams.map((w) => {
                  const p = plan.find((x) => x.id === w.id)!;
                  const isOpen = open === w.id;
                  const waits = WAITS_ON[w.id];
                  return (
                    <Fragment key={w.id}>
                      <TableRow className="relative" data-state={isOpen ? 'selected' : undefined}>
                        <TableCell className="pl-3 font-medium">
                          <button type="button" aria-expanded={isOpen} aria-controls={`work-${w.id}`} onClick={() => setOpen(isOpen ? null : w.id)}
                            className="flex items-center gap-1.5 rounded-sm text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50">
                            <ChevronRight className={cn('size-4 text-muted-foreground transition-transform', isOpen && 'rotate-90')} aria-hidden />{w.title}
                          </button>
                        </TableCell>
                        <TableCell className="whitespace-normal">
                          <span className="flex items-center gap-2">{waits.guest && <GuestAvatar name={waits.who} size="sm" />}{waits.who}</span>
                        </TableCell>
                        <TableCell>
                          <span className="grid justify-items-start gap-0.5">
                            {mine
                              ? <Badge variant="outline">Pausado</Badge>
                              : w.id === 'reply' && queued
                                ? <Badge variant="warning"><Hourglass />Sai em {sendLeft} s</Badge>
                                : <Badge variant="outline">{w.expires ? <Lock /> : <Hourglass />}{w.status}</Badge>}
                            {w.expires && <span className="text-xs text-muted-foreground">{w.expires}</span>}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="grid leading-tight"><span>{w.next}</span><span className="text-xs text-muted-foreground">{w.nextAt}</span></span>
                        </TableCell>
                      </TableRow>
                      {isOpen && (
                        <TableRow id={`work-${w.id}`} className="bg-muted/30 hover:bg-muted/30">
                          <TableCell colSpan={4} className="px-5 py-3 whitespace-normal">
                            <dl className="grid grid-cols-[minmax(180px,34%)_1fr] gap-x-6 gap-y-2 text-sm">
                              {p.branches.map((b) => <Fragment key={b.when}><dt className="font-medium">{b.when}</dt><dd className="text-muted-foreground">{b.then}</dd></Fragment>)}
                            </dl>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

        </div>
      </div>
      <CasePanel />
    </div>
  );
}
