// Decidir: the thesis beside the Anatomia da Aurelia in the first fold, then the choice in three columns (why, cost,
// compensation), then the fit by context, where another concept would be the default. Each argument is made once.
import { Link } from 'react-router';
import { ArrowRight, CalendarRange, Inbox, ScrollText, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Anatomy } from '@/components/anatomy/Anatomy';
import { cn } from '@/lib/utils';
import { Lead, SiteFrame } from './Site';
import { CONTEXTS, FitCell, type Perspective } from './perspectives';

// The choice in three short columns: why, what it costs, how the product compensates. Not a one-to-one map from
// the three concepts to the three views.
// Plain words for a reader without the project's context (Léo, 07/12).
const CHOICE: [string, string][] = [
  ['O que ela resolve', 'Responde à pergunta que a concierge faz o turno inteiro: o que precisa de mim agora?'],
  ['O que ela custa', 'Numa lista, os pedidos de um mesmo hóspede ficam separados, e se perde a visão da estadia inteira.'],
  ['Como o produto compensa', 'A Timeline mostra a estadia de cada hóspede, o Kanban agrupa os casos por estado e a Síntese resume o turno.'],
];

// Columns of the fit table: the concepts as explored, not the product's views.
const COLUMNS: { id: Perspective; icon: LucideIcon; name: string; isDefault?: boolean }[] = [
  { id: 'inbox', icon: Inbox, name: 'A · Fila', isDefault: true },
  { id: 'timeline', icon: CalendarRange, name: 'B · Dossiê' },
  { id: 'briefing', icon: ScrollText, name: 'C · Briefing' },
];

export default function Decide() {
  return (
    <SiteFrame title="Decidir" next={{ to: '/fundamentos', label: 'Como cada momento foi desenhado' }}>
      {/* The thesis beside the architecture, in the first fold: the choice, then the way into the product */}
      <section aria-labelledby="escolha" className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-12">
        <div className="grid content-center gap-6">
          <Lead as="h1" id="escolha" kicker="A abordagem escolhida" title="A atenção da concierge é o recurso escasso.">
            <p>A Inbox prioriza as exceções de 40 hóspedes. Três perspectivas permitem organizar o trabalho sem fragmentar o modelo de interação.</p>
          </Lead>
          <div><Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button></div>
        </div>
        <section aria-label="Anatomia da Aurelia"><Anatomy /></section>
      </section>

      {/* The choice, its cost and how the product compensates it, each said once */}
      <section aria-labelledby="deliberada" className="grid gap-6 border-t pt-10">
        <Lead id="deliberada" title="A decisão: priorizar a exceção, não a estadia." />
        <div className="grid grid-cols-3 gap-8">
          {CHOICE.map(([t, line]) => (
            <div key={t} className="grid content-start gap-1.5">
              <h3 className="font-semibold">{t}</h3>
              <p className="text-lg text-pretty text-muted-foreground">{line}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Last, where another concept would be the default */}
      <section aria-labelledby="adequacao" className="grid gap-6 border-t pt-10">
        <Lead id="adequacao" title="Adequação por contexto" />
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
          <figcaption className="text-sm text-pretty text-muted-foreground">
            Hipótese não testada com concierges.
          </figcaption>
        </figure>
      </section>
    </SiteFrame>
  );
}
