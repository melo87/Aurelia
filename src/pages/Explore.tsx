// Explorar: the three concepts as they were explored (docs/concepts.md in the harness), redrawn as neutral
// low-fidelity wireframes (public/concepts/wireframe-*.svg). Side by side, so the difference reads before the
// text; then the same four facts for each, row by row. Each wireframe opens at full size.
import { CalendarRange, Inbox, Maximize2, ScrollText, type LucideIcon } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { PageIntro, SiteFrame } from './Site';

type Concept = { id: string; letter: string; icon: LucideIcon; name: string; img: string; unit: string; principle: string; context: string; tradeoff: string };
const CONCEPTS: Concept[] = [
  {
    id: 'a', letter: 'A', icon: Inbox, name: 'Fila de decisões', img: '/concepts/wireframe-a-fila-de-decisoes.svg', unit: 'Uma decisão',
    principle: 'Prioriza o que exige julgamento, em ordem explícita: segurança, depois prazo. Cada item informa por que chegou.',
    context: 'Muitos hóspedes e decisões independentes: 40 hóspedes, umas seis exceções por turno.',
    tradeoff: 'Fragmenta a estadia em itens; hóspedes sem exceção saem da primeira tela.',
  },
  {
    id: 'b', letter: 'B', icon: CalendarRange, name: 'Dossiê do hóspede', img: '/concepts/wireframe-b-dossie-do-hospede.svg', unit: 'Uma estadia',
    principle: 'Todos os hóspedes, dia a dia. Cada decisão aparece no dia que afeta, ao lado do perfil do hóspede.',
    context: 'Poucos hóspedes e pedidos ligados entre dias: 8 a 12 VIPs, um fim de semana de aniversário.',
    tradeoff: 'Com 40 hóspedes, localizar o que exige ação requer varrer a grade. Prazos anteriores à chegada ficam pouco visíveis.',
  },
  {
    id: 'c', letter: 'C', icon: ScrollText, name: 'Briefing do turno', img: '/concepts/wireframe-c-briefing-do-turno.svg', unit: 'Uma conversa',
    principle: 'A Aurelia redige o turno como nota de passagem; a concierge responde em linguagem natural.',
    context: 'Passagem de turno, casos ambíguos, voz ou celular.',
    tradeoff: 'A prosa dificulta comparar opções, e a fluência do texto transmite mais certeza do que os dados sustentam.',
  },
];

const ROWS: [keyof Pick<Concept, 'principle' | 'context' | 'tradeoff'>, string][] = [
  ['principle', 'Princípio de interação'], ['context', 'Contexto ideal'], ['tradeoff', 'Trade-off'],
];

function Wireframe({ c }: { c: Concept }) {
  const alt = `Conceito ${c.letter}, ${c.name}: wireframe de baixa fidelidade.`;
  return (
    <Dialog>
      <DialogTrigger className="group relative block overflow-hidden rounded-xl border bg-muted/40 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
        <img src={c.img} alt={alt} width={960} height={720} className="block h-auto w-full" />
        <span className="absolute right-3 bottom-3 flex items-center gap-1.5 rounded-md border bg-background/95 px-2 py-1 text-xs text-muted-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="size-3.5" aria-hidden />Ampliar
        </span>
      </DialogTrigger>
      <DialogContent className="max-w-[min(1120px,calc(100%-4rem))] gap-3 p-4 sm:max-w-[min(1120px,calc(100%-4rem))]">
        <DialogTitle>Conceito {c.letter} · {c.name}</DialogTitle>
        <DialogDescription className="sr-only">{alt}</DialogDescription>
        <img src={c.img} alt={alt} width={960} height={720} className="block h-auto w-full rounded-lg border" />
      </DialogContent>
    </Dialog>
  );
}

export default function Explore() {
  return (
    <SiteFrame title="Explorar" next={{ to: '/decide', label: 'Decidir o padrão' }}>
      <PageIntro title="Três conceitos, uma variável: a unidade de trabalho">
        <p>Mesmo cenário e mesmas regras nos três. Muda o objeto em torno do qual a concierge organiza o trabalho.</p>
        <p className="mt-2 text-sm">Esboços da exploração, anteriores à decisão: o conceito A evoluiu para a Inbox da Aurelia.</p>
      </PageIntro>

      <section aria-label="Os três conceitos lado a lado" className="grid grid-cols-3 gap-x-6">
        {CONCEPTS.map((c) => (
          <div key={c.id} id={`conceito-${c.id}`} className="grid content-start gap-4">
            <h2 className="flex items-center gap-2 font-semibold"><c.icon className="size-4 text-primary" aria-hidden />{c.letter} · {c.name}</h2>
            <Wireframe c={c} />
            <p className="grid gap-0.5"><span className="text-xs font-medium text-muted-foreground">Unidade de trabalho</span><span className="text-2xl font-semibold tracking-tight">{c.unit}</span></p>
          </div>
        ))}

        {ROWS.map(([k, label]) => (
          <div key={k} className="col-span-3 mt-8 grid grid-cols-3 gap-x-6 border-t pt-4">
            <h3 className="col-span-3 mb-2 text-xs font-medium text-muted-foreground">{label}</h3>
            {CONCEPTS.map((c) => <p key={c.id} className="text-pretty">{c[k]}</p>)}
          </div>
        ))}
      </section>

      <p className="max-w-3xl border-t pt-6 text-pretty text-muted-foreground">
        <span className="font-medium text-foreground">Os custos não somem; a decisão os compensa.</span> O produto combina os três: a Timeline, herdeira do dossiê, recupera a estadia que a fila fragmenta, e o briefing vira a Síntese, ancorada nos dados de cada caso.
      </p>
    </SiteFrame>
  );
}
