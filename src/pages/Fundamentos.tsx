// Fundamentação: cada momento com a sua regra, demonstrada sobre o produto. Recortes reais (public/case/*.webp) com
// anotações ao lado da região que explicam; dois trechos vivos com movimento curto, onde a relação é de causa e
// efeito (risco × urgência; abordagem → mensagem). Depois, a autonomia, os riscos aceitos e os limites do protótipo.
// Cada momento abre no produto pela porta de cena, que nunca substitui trabalho em andamento sem perguntar.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import { Lead, PageIntro, Shot, SiteFrame } from './Site';
import { Annotated, Term } from './case/Annotated';
import { Autonomy } from './case/Autonomy';
import { ApproachDemo, RiskDemo } from './case/Motion';

const IMG = '/case/';

// [âncora, momento, link curto do índice, título completo da seção]
const INDEX: [string, string, string, string][] = [
  ['entender', 'Entender', 'Priorizar o turno', 'A Inbox prioriza o que exige julgamento, na ordem de risco e prazo'],
  ['intervir', 'Intervir', 'Definir a resposta', 'A concierge define a abordagem; o hóspede escolhe a alternativa'],
  ['continuar', 'Continuar', 'Acompanhar o caso', 'Após o envio, a Aurelia assume o caso, com condições de retorno definidas'],
];

// The behaviour states the principle first; the field's terms come last, as a secondary reference.
function Moment({ n, id, name, rule, terms, open, children }: { n: number; id: string; name: string; rule: string; terms: string[]; open: [string, string][]; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="grid scroll-mt-20 gap-14">
      <div className="flex items-end justify-between gap-8 border-t pt-8">
        <Lead id={`h-${id}`} kicker={`${n} · ${name}`} title={rule} />
        <div className="flex shrink-0 gap-2">
          {open.map(([label, scene]) => <Button key={scene} variant="outline" size="sm" asChild><Link to={`/aurelia?cena=${scene}`}>{label}<ArrowRight /></Link></Button>)}
        </div>
      </div>
      {children}
      <p className="-mt-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">Termos de referência {terms.map((t) => <Term key={t}>{t}</Term>)}</p>
    </section>
  );
}

// Um argumento: título conceitual curto e uma evidência em uma linha.
function Claim({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <h3 className="text-xl font-semibold tracking-tight text-balance">{title}</h3>
      {children && <div className="text-pretty text-muted-foreground">{children}</div>}
    </div>
  );
}

const RISKS: [string, string][] = [
  ['Aprovação automática.', 'A fila mostra primeiro o que exige julgamento, e o Enviar descreve o que sai. Reduz o risco, não o elimina.'],
  ['Prazos calculados pela Aurelia.', `A priorização depende deles. Cada prazo mostra a origem; a janela de ${GUEST_REPLY_WINDOW_H} h para resposta do hóspede é hipótese.`],
  ['Atenção dividida entre visualizações.', 'A Inbox é o padrão, e as três abrem os mesmos detalhes do caso.'],
];
const LIMITS = [
  'Hartley é o percurso principal. Nakamura e Okafor também têm fluxos interativos, com respostas simuladas. Nenhuma mensagem é enviada de fato. O protótipo não foi testado com concierges.',
  'A síntese não aceita perguntas livres, e a busca é por palavras.',
  'Hotel, hóspedes e fornecedores são fictícios.',
];

export default function Fundamentos() {
  return (
    <SiteFrame title="Fundamentação" next={{ to: '/aurelia', label: 'Abrir a Aurelia' }}>
      <section aria-labelledby="fund" className="grid gap-8">
        <PageIntro title={<span id="fund">Três momentos, cada um com uma regra visível na interface</span>} />
        <nav aria-label="Momentos" className="grid grid-cols-3 gap-4">
          {INDEX.map(([id, name, short], i) => (
            <a key={id} href={`#${id}`} className="group grid content-start gap-1 rounded-xl border bg-card p-5 shadow-sm transition-colors outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span className="text-sm font-medium text-primary">{i + 1} · {name}</span>
              <span className="text-pretty">{short}</span>
            </a>
          ))}
        </nav>
      </section>

      <Moment n={1} id="entender" name="Entender" rule={INDEX[0][3]} terms={['Exception-based management']} open={[['Abrir o turno', 'turno']]}>
        <div className="grid gap-6">
          <Claim title="Risco e urgência são sinais distintos">
            A Inbox apresenta primeiro as exceções. O trabalho em andamento e os casos concluídos continuam na mesma lista, abaixo.
          </Claim>
          <RiskDemo />
        </div>

        <div className="grid gap-6">
          <Claim title="Prazo para agir não é a data da experiência" />
          <Annotated src={`${IMG}entender-timeline.webp`} w={1166} h={293}
            alt="Timeline: na linha dos Hartley, o prazo para agir na terça e o barco no domingo."
            marks={[
              { x: 28.5, y: 77.8, w: 8.3, h: 8.2, kicker: 'Prazo para agir', note: `Ter 18:00. A pré-reserva vence qui 18:00, e o hóspede precisa de cerca de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese).` },
              { x: 76.9, y: 86, w: 12.8, h: 12.3, kicker: 'Experiência', note: 'Dom 19:00. Por isso a mensagem precisa sair hoje.' },
            ]} />
        </div>

      </Moment>

      <Moment n={2} id="intervir" name="Intervir" rule={INDEX[1][3]} terms={['Mixed-initiative interaction']}
        open={[['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']]}>
        <div className="grid gap-6">
          <Claim title="Cada alternativa viola uma condição e exige um consentimento diferente">
            A concierge escolhe só qual apresentar primeiro; as duas vão na mensagem e a escolha é do hóspede.
          </Claim>
          <Annotated src={`${IMG}intervir-alternativas.webp`} w={545} h={252} className="max-w-4xl"
            alt="As duas alternativas, cada uma com a condição do pedido que viola e o consentimento que exige do hóspede."
            marks={[
              { x: 8.8, y: 18.2, w: 87.5, h: 20.6, kicker: 'Privativo', note: 'Excede a preferência em €400: exige autorização por escrito dos €1.400.' },
              { x: 8.8, y: 71.3, w: 87.5, h: 20.6, kicker: 'Compartilhado', note: 'Deixa de ser privativo: basta a confirmação do hóspede.' },
            ]} />
        </div>

        <div className="grid gap-6">
          <Claim title="A abordagem é definida antes do texto">
            Cada escolha reescreve o rascunho. O trecho alterado pela Aurelia fica marcado, e a edição da concierge nunca é sobrescrita.
          </Claim>
          <ApproachDemo />
        </div>

      </Moment>

      <Moment n={3} id="continuar" name="Continuar" rule={INDEX[2][3]} terms={['Human oversight', 'Error recovery', 'Graduated autonomy', 'Human-in-the-loop']}
        open={[['Abrir o caso depois do envio', 'enviado']]}>
        <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-start gap-12">
          <Claim title="O envio pode ser cancelado por 10 segundos.">
            <p>Depois do envio, a Aurelia acompanha a resposta. A concierge pode reassumir o caso.</p>
            <dl className="mt-5 grid gap-4 text-sm">
              <div className="grid gap-0.5"><dt className="font-medium text-foreground">Antes do envio efetivo</dt><dd>“Cancelar envio”, por 10 s, em qualquer visualização. Uma mensagem entregue não pode ser desfeita.</dd></div>
              <div className="grid gap-0.5"><dt className="font-medium text-foreground">Depois do envio</dt><dd>A responsabilidade passa à Aurelia. “Agir até” fica vazio e o caso mostra quando volta para você.</dd></div>
              <div className="grid gap-0.5"><dt className="font-medium text-foreground">Durante o acompanhamento</dt><dd>A concierge pode assumir o caso, pausando as ações autônomas. Ao devolvê-lo à Aurelia, o acompanhamento é retomado.</dd></div>
            </dl>
          </Claim>
          <div className="grid gap-3">
            <Shot src={`${IMG}continuar-janela-de-envio.webp`} w={573} h={64} alt="Aguardando envio: a mensagem ainda é sua e pode ser cancelada, com Cancelar envio." />
            <ArrowDown className="size-4 justify-self-center text-muted-foreground" aria-hidden />
            <Shot src={`${IMG}continuar-enviado.webp`} w={972} h={323} alt="O caso depois do envio: situação atual, próximo passo da Aurelia, próximo marco e quando volta para você." />
          </div>
        </div>

        <div className="grid gap-8">
          <Claim title="Autonomia proporcional ao risco">
            O risco, a reversibilidade e as autorizações determinam quem pode agir. Uma ação bloqueada aguarda autorização. A política do hotel impede conceder desconto ou cobrir a diferença de €400.
          </Claim>
          <Autonomy />
        </div>
      </Moment>

      <section aria-label="Riscos e limites" className="grid grid-cols-2 gap-12 border-t pt-10">
        <div className="grid content-start gap-4">
          <h2 className="text-lg font-semibold">Riscos aceitos</h2>
          <ul className="grid gap-3 text-sm">{RISKS.map(([t, b]) => <li key={t} className="text-pretty"><span className="font-medium">{t}</span> <span className="text-muted-foreground">{b}</span></li>)}</ul>
        </div>
        <div className="grid content-start gap-4">
          <h2 className="text-lg font-semibold">Limites do protótipo</h2>
          <ul className="grid gap-3 text-sm text-muted-foreground">{LIMITS.map((t) => <li key={t} className="text-pretty">{t}</li>)}</ul>
        </div>
      </section>
    </SiteFrame>
  );
}
