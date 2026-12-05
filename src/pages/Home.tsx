// Visão geral: what the Aurelia is, the problem, the concierge's role and the way in, over the real workspace;
// then the morning this work is about, in three facts. Continuity is the header and the footer, nothing else.
import { Link } from 'react-router';
import { ArrowRight, CalendarHeart, Scale, Sailboat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Lead, Shot, SiteFrame } from './Site';

const HARTLEY = {
  asked: { label: 'O pedido', value: 'Barco privativo no domingo, de preferência até €1.000.', note: 'Esgotado.' },
  exists: { label: 'As alternativas', options: [['A · compartilhado', '€700', 'deixa de ser privativo'], ['B · privativo', '€1.400', '€400 acima da preferência']], note: 'A escolha é do hóspede.' },
  knows: { label: 'O contexto da concierge', value: 'Domingo é o 10º aniversário de casamento.', note: 'Altera a abordagem da mensagem.' },
};

export default function Home() {
  return (
    <SiteFrame title="Visão geral" next={{ to: '/explore', label: 'Explorar os três conceitos' }}>
      <section aria-labelledby="tese" className="grid gap-10">
        <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-end gap-12">
          <div className="grid gap-4">
            <span className="text-sm font-medium text-primary">Aurelia · concierge com agentes de IA para hotéis de luxo</span>
            <h1 id="tese" className="text-6xl leading-none font-semibold tracking-tight text-balance">A Aurelia opera. A concierge julga.</h1>
          </div>
          <div className="grid gap-5 pb-1.5">
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
              Uma concierge acompanha 40 hóspedes. Agentes de IA executam transfers, reservas e contatos com fornecedores. A interface prioriza o que exige julgamento, autorização ou um contexto que só a concierge tem.
            </p>
            <div className="flex items-center gap-4">
              <Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>
              <span className="text-sm text-muted-foreground">Turno da concierge Sofia Marchetti, terça, 09:10.</span>
            </div>
          </div>
        </div>
        <Shot src="/case/visao-geral-workspace.webp" w={1440} h={900} className="[&>div]:shadow-xl [&>div]:shadow-black/5"
          alt="A Aurelia: navegação à esquerda, os casos do turno na Inbox e o caso dos Hartley aberto ao lado, na aba Intervenção." />
      </section>

      <section aria-labelledby="manha" className="grid gap-10">
        <Lead id="manha" kicker="Caso de referência" title="Um pedido sem alternativa perfeita">
          James e Claire Hartley, VIP, chegam sexta para quatro noites. O barco privativo de domingo esgotou; a Aurelia já verificou duas alternativas e preparou um rascunho.
        </Lead>
        <div className="grid grid-cols-3 gap-4">
          <article className="grid content-start gap-3 rounded-xl border p-6">
            <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Sailboat className="size-4" aria-hidden />{HARTLEY.asked.label}</h3>
            <p className="text-xl leading-snug font-semibold tracking-tight text-pretty">{HARTLEY.asked.value}</p>
            <p className="text-sm text-muted-foreground">{HARTLEY.asked.note}</p>
          </article>
          <article className="grid content-start gap-3 rounded-xl border p-6">
            <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Scale className="size-4" aria-hidden />{HARTLEY.exists.label}</h3>
            <dl className="grid gap-3">
              {HARTLEY.exists.options.map(([k, v, cost]) => (
                <div key={k} className="grid grid-cols-[1fr_auto] gap-x-3">
                  <dt className="font-medium">{k}</dt><dd className="tabular-nums text-xl font-semibold tracking-tight">{v}</dd>
                  <dd className="col-span-2 text-sm text-muted-foreground">{cost}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-muted-foreground">{HARTLEY.exists.note}</p>
          </article>
          <article className="grid content-start gap-3 rounded-xl border border-primary/30 bg-primary/[0.03] p-6">
            <h3 className="flex items-center gap-2 text-sm font-medium text-primary"><CalendarHeart className="size-4" aria-hidden />{HARTLEY.knows.label}</h3>
            <p className="text-xl leading-snug font-semibold tracking-tight text-pretty">{HARTLEY.knows.value}</p>
            <p className="text-sm text-muted-foreground">{HARTLEY.knows.note}</p>
          </article>
        </div>
        <p className="text-xs text-muted-foreground">Web desktop, a partir de 1440 px. Hotel, hóspedes e fornecedores são fictícios; suposições estão sinalizadas onde aparecem.</p>
      </section>
    </SiteFrame>
  );
}
