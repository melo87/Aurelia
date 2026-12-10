// Decidir: the thesis beside the Anatomia da Aurelia in the first fold, then the choice in three columns (what it
// solves, what the concierge gains, how the product compensates), then the fit by context, where another concept
// would be the default. Each argument is made once.
import { Link } from 'react-router';
import { startEntryIntro } from '../product/caseui';
import { ArrowRight, CalendarRange, Inbox, ScrollText, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Anatomy } from '@/components/anatomy/Anatomy';
import { cn } from '@/lib/utils';
import { ENTRY, Lead, SiteFrame } from './Site';
import { CONTEXTS, FitCell, type Perspective } from './perspectives';

// The choice in three short columns: what it solves, what the concierge gains, and how the product compensates
// what the list leaves out (the cost is said there, once). Not a one-to-one map from the three concepts to the views.
// Plain words for a reader without the project's context (Léo, 07/12).
const CHOICE: [string, string][] = [
  ['O que ela resolve', 'Responde à pergunta que a concierge faz o turno inteiro: o que precisa de mim agora?'],
  ['O que a concierge ganha', 'Em vez de percorrer 40 estadias, a concierge começa pelos casos que precisam de uma decisão sua.'],
  ['Como o produto compensa', 'A lista separa os pedidos de um mesmo hóspede. A Timeline os reúne na estadia, o Kanban agrupa os casos por estado e a Síntese resume o turno.'],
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
          <Lead as="h1" id="escolha" title="A atenção da concierge é o recurso escasso.">
            <p>A Inbox mostra primeiro as exceções entre 40 hóspedes. Timeline e Kanban abrem o mesmo caso.</p>
          </Lead>
          <div><Button size="lg" asChild><Link to={ENTRY} onClick={startEntryIntro}>Abrir a Aurelia<ArrowRight /></Link></Button></div>
        </div>
        <section aria-label="Anatomia da Aurelia"><Anatomy /></section>
      </section>

      {/* The choice, its gain and how the product compensates its cost, each said once */}
      <section aria-labelledby="deliberada" className="grid gap-6 border-t pt-10">
        <Lead id="deliberada" title="A decisão: priorizar a exceção." />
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
