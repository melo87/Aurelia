// Decidir: first the Anatomia da Aurelia (how the exploration defined the case-centred architecture, and the way into
// the product), then the deliberate choice of the default view as one slide (the argument, what it costs, where
// another concept would be the default). Each argument is made once.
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

const WHY: [string, string, string][] = [
  ['A primeira tela responde: o que exige minha ação agora?', 'Com 40 hóspedes e cerca de seis exceções por turno, a fila prioriza o que exige decisão, por risco e prazo. Trabalho em andamento e concluído continuam acessíveis.', 'Exception-based management'],
  ['O briefing pede supervisão por exceção.', 'A Aurelia executa; a concierge intervém onde há julgamento ou comunicação com o hóspede. A decisão como unidade de trabalho segue esse modelo.', 'Human-in-the-loop'],
];
const COST = 'A fila fragmenta a estadia em itens, e hóspedes sem exceção saem da primeira tela. A Timeline recupera a visão da estadia, com as mesmas regras.';

// Columns of the fit table: the concepts as explored, not the product's views.
const COLUMNS: { id: Perspective; icon: LucideIcon; name: string; isDefault?: boolean }[] = [
  { id: 'inbox', icon: Inbox, name: 'A · Fila', isDefault: true },
  { id: 'timeline', icon: CalendarRange, name: 'B · Dossiê' },
  { id: 'briefing', icon: ScrollText, name: 'C · Briefing' },
];

export default function Decide() {
  return (
    <SiteFrame title="Decidir" next={{ to: '/fundamentos', label: 'Como cada momento foi desenhado' }}>
      {/* First the architecture the exploration arrived at, drawn once */}
      <section aria-labelledby="anatomia" className="grid gap-8">
        <div className="grid gap-4">
          <Lead as="h1" id="anatomia" kicker="Anatomia da Aurelia" title="A exploração definiu a arquitetura centrada em casos.">
            A fila originou a Inbox, o dossiê contribuiu para a Timeline e o briefing tornou-se a Síntese transversal. O Kanban surgiu do modelo compartilhado de estados.
          </Lead>
        </div>
        <Anatomy after={<Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>} />
      </section>

      {/* Then the decision behind the default view, as one slide */}
      <section aria-labelledby="escolha" className="grid gap-10">
        <Lead id="escolha" title="Fila de decisões como padrão: a atenção da concierge é o recurso escasso" />
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-12">
          <div className="grid gap-6">
            <ol className="grid gap-5">
              {WHY.map(([t, b, term]) => (
                <li key={t} className="grid gap-2">
                  <p className="text-pretty"><span className="font-semibold">{t}</span> <span className="text-muted-foreground">{b}</span></p>
                  <Term>{term}</Term>
                </li>
              ))}
            </ol>
            <div className="grid gap-1.5 border-l-2 border-warning/60 pl-4">
              <p className="text-sm font-medium">Custo aceito</p>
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
            <figcaption className="text-sm text-pretty text-muted-foreground">
              Adequação por contexto, não pontuação: onde outro conceito é mais adequado, ele seria o padrão. Hipótese não testada com concierges.
            </figcaption>
          </figure>
        </div>
      </section>
    </SiteFrame>
  );
}
