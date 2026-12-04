// Visão geral: what the Aurelia is, the problem, the concierge's role and the way in, over the real workspace;
// then the morning this work is about, in three facts. Continuity is the header and the footer, nothing else.
import { Link } from 'react-router';
import { ArrowRight, CalendarHeart, Scale, Sailboat } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Lead, Shot, SiteFrame } from './Site';

const HARTLEY = {
  asked: { label: 'O que pediram', value: 'Um barco privativo no domingo, de preferência até €1.000.', note: 'Esgotou.' },
  exists: { label: 'O que existe', options: [['A · compartilhado', '€700', 'deixa de ser privativo'], ['B · privativo', '€1.400', 'passa €400 da preferência']], note: 'Quem escolhe é o hóspede.' },
  knows: { label: 'O que só a Sofia sabe', value: 'Domingo é o 10º aniversário de casamento.', note: 'Isso muda o que a mensagem diz.' },
};

export default function Home() {
  return (
    <SiteFrame title="Visão geral" next={{ to: '/explore', label: 'Explorar os três conceitos' }}>
      <section aria-labelledby="tese" className="grid gap-10">
        <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-end gap-12">
          <div className="grid gap-4">
            <span className="text-sm font-medium text-primary">Aurelia · concierge com agentes de IA para hotéis de luxo</span>
            <h1 id="tese" className="text-6xl leading-[1.02] font-semibold tracking-tight text-balance">A Aurelia opera. A concierge julga.</h1>
          </div>
          <div className="grid gap-5 pb-1.5">
            <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
              Uma concierge acompanha 40 hóspedes. Os agentes cuidam de transfers, reservas e fornecedores. Para ela sobe só o que pede julgamento, autorização ou algo que só ela sabe.
            </p>
            <div className="flex items-center gap-4">
              <Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>
              <span className="text-sm text-muted-foreground">O turno da Sofia, terça 09:10.</span>
            </div>
          </div>
        </div>
        <Shot src="/case/visao-geral-workspace.webp" w={1440} h={900} className="[&>div]:shadow-xl [&>div]:shadow-black/5"
          alt="A Aurelia: navegação à esquerda, os casos do turno na Inbox e o caso dos Hartley aberto ao lado, na aba Intervenção." />
      </section>

      <section aria-labelledby="manha" className="grid gap-10">
        <Lead id="manha" kicker="O caso desta manhã" title="O barco dos Hartley no domingo esgotou, e a Aurelia não sabe tudo o que importa">
          Casal VIP, chega sexta para quatro noites. A Aurelia já tem duas alternativas e um rascunho.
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
                  <dt className="font-medium">{k}</dt><dd className="tabular text-xl font-semibold tracking-tight">{v}</dd>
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
        <p className="text-xs text-muted-foreground">Web desktop, a partir de 1440 px. Hotel, hóspedes e fornecedores são fictícios; o que é suposição está marcado onde aparece.</p>
      </section>
    </SiteFrame>
  );
}
