// Decidir: first the choice of the default view and what it costs, then how the other concepts complement it, then
// the Anatomia da Aurelia (the architecture, with its interactive steps and the way into the product), and last the
// fit by context, where another concept would be the default. Each argument is made once.
import { Link } from 'react-router';
import { ArrowRight, CalendarRange, Inbox, ScrollText, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Anatomy } from '@/components/anatomy/Anatomy';
import { cn } from '@/lib/utils';
import { Lead, SiteFrame } from './Site';
import { Term } from './case/Annotated';
import { CONTEXTS, FitCell, type Perspective } from './perspectives';

const WHY: [string, string][] = [
  ['A primeira tela responde: o que exige minha ação agora?', 'Exception-based management'],
  ['Para uma concierge responsável por 40 hóspedes, começar pelas exceções e decisões é mais adequado do que começar pela estadia.', 'Human-in-the-loop'],
];
const COST = 'A fila fragmenta a visão contínua da estadia: ela vira itens, e hóspedes sem exceção saem da primeira tela.';
// How the product compensates the cost. Not a one-to-one map from the three concepts to the three views.
const COMPLEMENT = 'A Timeline recupera a estadia que a fila fragmenta. O briefing vira a Síntese, disponível nas três perspectivas. O Kanban organiza os casos por estado.';

// Columns of the fit table: the concepts as explored, not the product's views.
const COLUMNS: { id: Perspective; icon: LucideIcon; name: string; isDefault?: boolean }[] = [
  { id: 'inbox', icon: Inbox, name: 'A · Fila', isDefault: true },
  { id: 'timeline', icon: CalendarRange, name: 'B · Dossiê' },
  { id: 'briefing', icon: ScrollText, name: 'C · Briefing' },
];

export default function Decide() {
  return (
    <SiteFrame title="Decidir" next={{ to: '/fundamentos', label: 'Como cada momento foi desenhado' }}>
      {/* The choice and its cost, side by side; then how the product compensates the cost */}
      <section aria-labelledby="escolha" className="grid gap-10">
        <Lead as="h1" id="escolha" title="Fila de decisões como padrão: a atenção da concierge é o recurso escasso" />
        <div className="grid grid-cols-[minmax(0,6fr)_minmax(0,5fr)] items-start gap-12">
          <ol className="grid gap-5">
            {WHY.map(([t, term]) => (
              <li key={t} className="grid gap-2">
                <p className="text-lg text-pretty font-semibold">{t}</p>
                <Term>{term}</Term>
              </li>
            ))}
          </ol>
          <div className="grid gap-6">
            <div className="grid gap-1.5 border-l-2 border-warning/60 pl-4">
              <p className="text-sm font-medium">Custo aceito</p>
              <p className="text-pretty text-muted-foreground">{COST}</p>
            </div>
            <div className="grid gap-1.5 border-l-2 border-primary/40 pl-4">
              <p className="text-sm font-medium">As outras perspectivas compensam</p>
              <p className="text-pretty text-muted-foreground">{COMPLEMENT}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Then the architecture, drawn once */}
      <section aria-labelledby="anatomia" className="grid gap-8">
        <Lead id="anatomia" kicker="Anatomia da Aurelia" title="A exploração definiu a arquitetura centrada em casos." />
        <Anatomy after={<Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>} />
      </section>

      {/* Last, where another concept would be the default */}
      <section aria-labelledby="adequacao" className="grid gap-6">
        <Lead id="adequacao" title="Adequação por contexto" />
        <figure className="grid max-w-4xl gap-3">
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
            Não é pontuação: onde outro conceito é mais adequado, ele seria o padrão. Hipótese não testada com concierges.
          </figcaption>
        </figure>
      </section>
    </SiteFrame>
  );
}
