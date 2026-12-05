// Follow-up of the boat after the send, inside Contexto (the case's one place for continuity): the next milestone
// always visible, the four conditions of return and the fronts Aurelia carries on demand. Taking the case over pauses
// every front; giving it back restores them (the footer holds Assumir / Devolver).
import { Hourglass, Lock, Send } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { plan, returns, workstreams } from '../data/scenario';
import { useSession } from '../session';

export function HartleyFollowUp() {
  const { s } = useSession();
  const mine = s.owned;
  const next = returns.find((r) => /\d\d:\d\d/.test(r.at)) ?? returns[0];
  return (
    <div className="grid gap-2">
      <p className="flex items-start gap-2 rounded-md bg-muted/60 px-3 py-2 text-sm">
        <Hourglass className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span><span className="font-medium">Próximo marco · {next.at}</span> · {next.trigger.toLowerCase()}: {next.then}</span>
      </p>
      <Accordion type="multiple" className="rounded-lg border px-3">
        <AccordionItem value="returns">
          <AccordionTrigger className="py-2.5 text-sm hover:no-underline">
            <span className="flex items-center gap-2">Quando volta para você<Badge variant="secondary" className="tabular-nums h-5 px-1.5">{returns.length}</Badge></span>
          </AccordionTrigger>
          <AccordionContent>
            <ul className="grid gap-2.5" aria-label="Quando o caso volta para você">
              {returns.map((r) => (
                <li key={r.trigger} className="grid gap-0.5 text-sm">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="font-medium">{r.trigger}</span><span className="tabular-nums text-xs text-muted-foreground">{r.at}</span>
                    {r.type === 'decide'
                      ? <Badge variant="warning" className="font-normal">Decidir</Badge>
                      : <Badge variant="outline" className="font-normal"><Send />Revisar e enviar</Badge>}
                  </span>
                  <span className="text-xs text-muted-foreground">{r.then}</span>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="fronts" className="border-b-0">
          <AccordionTrigger className="py-2.5 text-sm hover:no-underline">
            <span className="flex items-center gap-2">Em andamento<span className="text-xs font-normal text-muted-foreground">{mine ? 'Pausado enquanto o caso é seu' : 'A Aurelia executa; cada passo entra na atividade'}</span></span>
          </AccordionTrigger>
          <AccordionContent>
            <ul className={cn('grid gap-3', mine && 'opacity-70')} aria-label="O que a Aurelia está acompanhando">
              {workstreams.map((w) => {
                const p = plan.find((x) => x.id === w.id)!;
                return (
                  <li key={w.id} className="grid gap-1 text-sm">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-medium">{w.title}</span>
                      {mine ? <Badge variant="outline" className="font-normal">Pausado</Badge>
                        : <Badge variant="outline" className="font-normal">{w.expires ? <Lock /> : <Hourglass />}{w.status}{w.expires ? ` · ${w.expires}` : ''}</Badge>}
                    </span>
                    <span className="text-xs text-muted-foreground">Próximo: {w.next} · {w.nextAt}</span>
                    <details className="text-xs">
                      <summary className="w-fit cursor-pointer rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">O que acontece em cada caso</summary>
                      <dl className="mt-1.5 grid grid-cols-[minmax(140px,34%)_1fr] gap-x-4 gap-y-1.5">
                        {p.branches.map((b) => <div key={b.when} className="contents"><dt className="font-medium">{b.when}</dt><dd className="text-muted-foreground">{b.then}</dd></div>)}
                      </dl>
                    </details>
                  </li>
                );
              })}
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
