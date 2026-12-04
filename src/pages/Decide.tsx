// Decidir: the deliberate choice (one slide), what would change it, how the architecture evolved after it, and
// the Anatomia da Aurelia as the synthesis of the architecture and the bridge into the product.
import { Link } from 'react-router';
import { ArrowRight, CalendarRange, Columns3, Inbox, ScrollText, Sparkles, type LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Anatomy } from '@/components/anatomy/Anatomy';
import { cn } from '@/lib/utils';
import { Lead, PageIntro, SiteFrame } from './Site';
import { CONTEXTS, FitCell, PERSPECTIVE_DOCS } from './perspectives';

const WHY = [
  ['A atenção é o recurso escasso.', 'Com 40 hóspedes e seis exceções, a primeira tela responde “o que precisa de mim?” sem leitura.'],
  ['O briefing descreve supervisão por exceção.', 'A Aurelia opera e a concierge intervém. A decisão como unidade de trabalho segue esse desenho.'],
  ['O que ela custa, aceito.', 'A estadia inteira não cabe numa linha da fila. Para isso existe outra perspectiva, não outra regra.'],
];

const SWITCH = [
  ['Poucos VIPs, pedidos ligados entre dias', 'Timeline como padrão'],
  ['Passagem de turno, voz ou celular', 'a síntese como entrada'],
  ['Exceções quase todas de prazo e pagamento', 'um radar de prazos, não desenhado'],
];

// From the three explorations to the product. An evolution of the architecture after the choice, not a result
// of research: nothing here was tested with concierges.
const EVOLUTION: { from?: { icon: LucideIcon; name: string; tag: string }; to: { icon: LucideIcon; name: string; role: string; line: string; ai?: boolean } }[] = [
  { from: { icon: Inbox, name: 'Fila de decisões', tag: 'Conceito A' }, to: { icon: Inbox, name: 'Inbox', role: 'padrão', line: 'O que precisa de mim, por risco e prazo.' } },
  { from: { icon: CalendarRange, name: 'Dossiê do hóspede', tag: 'Conceito B' }, to: { icon: CalendarRange, name: 'Timeline', role: 'complementar', line: 'O tempo das estadias; o prazo para agir separado da data da experiência.' } },
  { from: { icon: ScrollText, name: 'Briefing do turno', tag: 'Conceito C' }, to: { icon: Sparkles, name: 'Síntese da Aurelia', role: 'transversal', line: 'Como tela, repetia a Inbox em prosa. Ficou o que tinha de único: a síntese, em qualquer perspectiva.', ai: true } },
  { to: { icon: Columns3, name: 'Kanban', role: 'por estado', line: 'Surgiu do modelo único de casos: de quem é o próximo passo. Sem arrastar, porque mover à mão pularia uma autorização.' } },
];

export default function Decide() {
  return (
    <SiteFrame title="Decidir" next={{ to: '/fundamentos', label: 'Como cada momento foi desenhado' }}>
      <PageIntro eyebrow="Decidir" title="A Inbox é o padrão. As outras explorações viraram formas de ver o mesmo caso." />

      {/* The decision, as one slide: the argument on the left, the evidence of fit on the right */}
      <section aria-labelledby="escolha" className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-10">
        <div className="grid gap-6">
          <h2 id="escolha" className="sr-only">Por que a Inbox</h2>
          <ol className="grid gap-5">
            {WHY.map(([t, b], i) => (
              <li key={t} className="grid grid-cols-[28px_1fr] gap-x-3">
                <span className="tabular flex size-7 items-center justify-center rounded-full border text-sm font-medium text-muted-foreground">{i + 1}</span>
                <p className="text-pretty"><span className="font-semibold">{t}</span> <span className="text-muted-foreground">{b}</span></p>
              </li>
            ))}
          </ol>
          <div className="grid gap-2 rounded-xl bg-muted/60 px-5 py-4">
            <p className="text-sm font-medium">O que mudaria o padrão</p>
            <dl className="grid gap-2 text-sm">
              {SWITCH.map(([if_, then]) => <div key={if_} className="grid gap-0.5"><dt className="text-muted-foreground">Se {if_.charAt(0).toLowerCase() + if_.slice(1)}:</dt><dd className="font-medium">{then.charAt(0).toUpperCase() + then.slice(1)}.</dd></div>)}
            </dl>
          </div>
        </div>
        <figure className="grid gap-2.5">
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="pl-5">Momento do trabalho</TableHead>
                  {PERSPECTIVE_DOCS.map((p) => (
                    <TableHead key={p.id} className={cn(p.isDefault && 'bg-primary/5 text-foreground')}>
                      <span className="flex items-center gap-1.5"><p.icon className="size-4" aria-hidden />{p.name}{p.isDefault && <Badge className="ml-1">Padrão</Badge>}</span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {CONTEXTS.map((c) => (
                  <TableRow key={c.context} className="hover:bg-transparent">
                    <TableCell className="pl-5 font-medium whitespace-normal">{c.context}</TableCell>
                    {PERSPECTIVE_DOCS.map((p) => <TableCell key={p.id} className={cn(p.isDefault && 'bg-primary/5')}><FitCell fit={c.fit[p.id]} /></TableCell>)}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <figcaption className="text-sm text-muted-foreground">Adequação ao contexto, não placar. Hipótese de produto: nada foi testado com concierges.</figcaption>
        </figure>
      </section>

      {/* How the architecture evolved after the choice */}
      <section aria-labelledby="evolucao" className="grid gap-8">
        <Lead id="evolucao" kicker="Depois da escolha" title="A arquitetura passou a girar em torno do caso">
          Os três conceitos continuam como foram explorados. O produto ficou com três perspectivas sobre um modelo único de casos, e a síntese em todas.
        </Lead>
        <div className="grid grid-cols-[minmax(0,1fr)_40px_minmax(0,1.6fr)] items-stretch gap-y-3">
          <span className="pb-1 text-xs text-muted-foreground">Explorado</span><span />
          <span className="pb-1 text-xs text-muted-foreground">No produto</span>
          {EVOLUTION.map(({ from, to }) => (
            <div key={to.name} className="contents">
              {from
                ? <div className="flex items-center gap-3 rounded-xl border border-dashed px-4 py-3">
                    <from.icon className="size-4 text-muted-foreground" aria-hidden />
                    <span className="grid leading-tight"><span className="text-sm font-medium">{from.name}</span><span className="text-xs text-muted-foreground">{from.tag}</span></span>
                  </div>
                : <div className="flex items-center px-4 text-xs text-muted-foreground">Não foi um conceito explorado</div>}
              <div className="flex items-center justify-center" aria-hidden>
                <svg width="40" height="12" className={cn(from ? 'text-muted-foreground' : 'text-border')}><path d="M2 6H34M29 1.5L34 6L29 10.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={from ? undefined : '2 3'} /></svg>
              </div>
              <div className={cn('flex items-center gap-4 rounded-xl border bg-card px-4 py-3', to.ai && 'border-ai/25 bg-ai-muted/40')}>
                <to.icon className={cn('size-5 shrink-0', to.ai ? 'text-ai' : 'text-primary')} aria-hidden />
                <span className="w-44 shrink-0 leading-tight"><span className="block font-semibold">{to.name}</span><span className="text-xs text-muted-foreground">{to.role}</span></span>
                <span className="text-sm text-pretty text-muted-foreground">{to.line}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The synthesis of the architecture, and the bridge into the product */}
      <section aria-labelledby="anatomia" className="grid gap-8">
        <Lead id="anatomia" kicker="Anatomia da Aurelia" title="Três perspectivas. Um núcleo compartilhado. Um ciclo de trabalho." />
        <Anatomy />
        <div className="flex flex-wrap gap-3">
          <Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>
        </div>
      </section>
    </SiteFrame>
  );
}
