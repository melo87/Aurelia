// Decidir: the deliberate choice as one slide (the argument, what it costs, where another concept would be the
// default), then the Anatomia da Aurelia: what the three concepts became after the choice, and the way into
// the product. Each argument is made once.
import { Link } from 'react-router';
import { ArrowRight, CalendarRange, Columns3, Inbox, ScrollText, Sparkles, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Anatomy } from '@/components/anatomy/Anatomy';
import { cn } from '@/lib/utils';
import { Lead, PageIntro, SiteFrame } from './Site';
import { CONTEXTS, FitCell, type Perspective } from './perspectives';

const WHY = [
  ['A primeira tela responde “o que precisa de mim?”.', 'Com 40 hóspedes e umas seis exceções por turno, a fila mostra só isso, na ordem em que deixa de ter conserto.'],
  ['O briefing descreve supervisão por exceção.', 'A Aurelia opera e a concierge intervém. Uma decisão como unidade de trabalho segue esse desenho.'],
];
const COST = 'A fila fatia a estadia em itens, e quem não tem exceção some de vista. Para ver a estadia inteira, a concierge troca de perspectiva, e as regras continuam as mesmas.';

// Columns of the fit table: the concepts as explored, not the product's views.
const COLUMNS: { id: Perspective; icon: LucideIcon; name: string; isDefault?: boolean }[] = [
  { id: 'inbox', icon: Inbox, name: 'A · Fila', isDefault: true },
  { id: 'timeline', icon: CalendarRange, name: 'B · Dossiê' },
  { id: 'briefing', icon: ScrollText, name: 'C · Briefing' },
];

// What each concept became. Read with the Anatomia, which draws the same thing.
const BECAME: { from: string; icon: LucideIcon; to: string; role: string; ai?: boolean }[] = [
  { from: 'A', icon: Inbox, to: 'Inbox', role: 'padrão, por prioridade' },
  { from: 'B', icon: CalendarRange, to: 'Timeline', role: 'complementar, por tempo' },
  { from: 'Novo', icon: Columns3, to: 'Kanban', role: 'por estado, sem arrastar: mover à mão pularia uma autorização' },
  { from: 'C', icon: Sparkles, to: 'Síntese da Aurelia', role: 'em qualquer perspectiva; como tela, repetia a fila em prosa', ai: true },
];

export default function Decide() {
  return (
    <SiteFrame title="Decidir" next={{ to: '/fundamentos', label: 'Como cada momento foi desenhado' }}>
      {/* The decision, as one slide */}
      <section aria-labelledby="escolha" className="grid gap-10">
        <PageIntro title={<span id="escolha">A fila de decisões é o padrão, porque a atenção da concierge é o recurso escasso</span>} />
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-12">
          <div className="grid gap-6">
            <ol className="grid gap-5">
              {WHY.map(([t, b], i) => (
                <li key={t} className="grid grid-cols-[28px_1fr] gap-x-3">
                  <span className="tabular flex size-7 items-center justify-center rounded-full border text-sm font-medium text-muted-foreground">{i + 1}</span>
                  <p className="text-pretty"><span className="font-semibold">{t}</span> <span className="text-muted-foreground">{b}</span></p>
                </li>
              ))}
            </ol>
            <div className="grid gap-1.5 border-l-2 border-warning/60 pl-4">
              <p className="text-sm font-medium">O que custa, e aceito</p>
              <p className="text-sm text-pretty text-muted-foreground">{COST}</p>
            </div>
          </div>
          <figure className="grid gap-3">
            <div className="overflow-hidden rounded-xl border">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="pl-5">Contexto</TableHead>
                    {COLUMNS.map((c) => (
                      <TableHead key={c.id} className={cn(c.isDefault && 'bg-primary/5 text-foreground')}>
                        <span className="flex items-center gap-1.5"><c.icon className="size-4" aria-hidden />{c.name}{c.isDefault && <Badge className="ml-1">Padrão</Badge>}</span>
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {CONTEXTS.map((c) => (
                    <TableRow key={c.context} className="hover:bg-transparent">
                      <TableCell className="pl-5 font-medium whitespace-normal">{c.context}</TableCell>
                      {COLUMNS.map((p) => <TableCell key={p.id} className={cn(p.isDefault && 'bg-primary/5')}><FitCell fit={c.fit[p.id]} /></TableCell>)}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <figcaption className="grid gap-1 text-sm text-pretty text-muted-foreground">
              <span>Onde outro conceito vale mais, ele seria o padrão. Se as exceções fossem quase todas de prazo e pagamento, nenhum dos três: um radar de prazos, que ficou como reserva e não foi desenhado.</span>
              <span>Adequação ao contexto, não placar. É hipótese de produto: nada foi testado com concierges.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* After the choice: the architecture, drawn once */}
      <section aria-labelledby="anatomia" className="grid gap-8">
        <Lead id="anatomia" kicker="Anatomia da Aurelia" title="Depois da escolha, os três conceitos viraram formas de ver o mesmo caso">
          Três perspectivas, um núcleo compartilhado, um ciclo de trabalho entre a concierge e a Aurelia.
        </Lead>
        <ul aria-label="O que cada conceito virou" className="grid grid-cols-4 gap-4">
          {BECAME.map((b) => (
            <li key={b.to} className={cn('grid content-start gap-1 border-t-2 pt-3', b.ai ? 'border-ai/50' : 'border-primary/40')}>
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <b.icon className={cn('size-4', b.ai ? 'text-ai' : 'text-primary')} aria-hidden />{b.to}
                <span className="font-normal text-muted-foreground">· {b.from === 'Novo' ? 'novo' : `de ${b.from}`}</span>
              </span>
              <span className="text-sm text-pretty text-muted-foreground">{b.role}</span>
            </li>
          ))}
        </ul>
        <Anatomy after={<Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>} />
      </section>
    </SiteFrame>
  );
}
