// Fundamentação: uma página contínua com índice lateral sticky por âncoras (Entender, Intervir, Continuar, Riscos e
// limites); cada momento tem uma pergunta ou tese curta e a evidência no produto. Recortes reais (public/case/*.webp) com
// anotações ao lado da região que explicam; dois trechos vivos com movimento curto, onde a relação é de causa e
// efeito (risco × urgência; abordagem → mensagem). Depois, a autonomia, os riscos aceitos e os limites do protótipo.
// Cada momento abre no produto pela porta de cena, que nunca substitui trabalho em andamento sem perguntar.
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import { Lead, PageIntro, Shot, SiteFrame } from './Site';
import { Annotated } from './case/Annotated';
import { Autonomy } from './case/Autonomy';
import { ApproachDemo, RiskDemo } from './case/Motion';

const IMG = '/case/';

// [âncora, momento, o que o momento faz, tese, uma linha]
const INDEX: [string, string, string, string, string][] = [
  ['entender', 'Entender', 'Priorizar o turno', 'O que exige minha atenção?', 'A Inbox distingue risco de urgência e apresenta primeiro as situações que exigem julgamento.'],
  ['intervir', 'Intervir', 'Definir a resposta', 'A concierge decide a abordagem.', 'A Aurelia apresenta alternativas, incorpora o conhecimento humano e prepara a comunicação.'],
  ['continuar', 'Continuar', 'Acompanhar o caso', 'A Aurelia retoma o trabalho.', 'Depois do envio, o acompanhamento continua com limites de autonomia e condições de retorno.'],
];
const ANCHORS = [...INDEX.map(([id]) => id), 'riscos'];

// Marks, in the side index, the section being read: the last one whose top has passed under the header.
function useCurrent(ids: string[]) {
  const [cur, setCur] = useState(ids[0]!);
  useEffect(() => {
    const on = () => {
      const passed = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1e9) < 160);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setCur(atEnd ? ids[ids.length - 1]! : passed[passed.length - 1] ?? ids[0]!);
    };
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [ids]);
  return cur;
}

function SideIndex() {
  const cur = useCurrent(ANCHORS);
  const item = (id: string, children: ReactNode, className?: string) => (
    <a href={`#${id}`} aria-current={cur === id ? 'location' : undefined}
      className={cn('grid gap-0.5 border-l-2 py-1.5 pl-3 outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50',
        cur === id ? 'border-primary' : 'border-border hover:border-muted-foreground/40', className)}>{children}</a>
  );
  return (
    <nav aria-label="Momentos" className="sticky top-24 grid gap-3 self-start">
      {INDEX.map(([id, name, short], i) => item(id, <>
        <span className="text-xs tabular-nums text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
        <span className={cn(cur === id ? 'font-medium text-primary' : 'text-foreground')}>{name}</span>
        <span className="text-sm text-muted-foreground">{short}</span>
      </>))}
      <div className="mt-2 border-t pt-3">{item('riscos', <span className={cn('text-sm', cur === 'riscos' ? 'font-medium text-primary' : 'text-muted-foreground')}>Riscos e limites</span>)}</div>
    </nav>
  );
}

// A moment: kicker, thesis, one line, the way into the product; then each claim with its evidence.
function Moment({ n, children, open }: { n: number; open: [string, string][]; children: ReactNode }) {
  const [id, name, , rule, line] = INDEX[n - 1]!;
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="grid scroll-mt-24 gap-10">
      <div className="grid gap-4">
        <Lead id={`h-${id}`} kicker={`${String(n).padStart(2, '0')} · ${name}`} title={rule}><p>{line}</p></Lead>
        <div className="flex flex-wrap gap-2">
          {open.map(([label, scene]) => <Button key={scene} variant="outline" size="sm" asChild><Link to={`/aurelia?cena=${scene}`}>{label}<ArrowRight /></Link></Button>)}
        </div>
      </div>
      {children}
    </section>
  );
}

// Um argumento: título curto e, quando precisa, uma linha.
function Claim({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('grid content-start gap-1.5', className)}>
      <h3 className="text-lg font-semibold tracking-tight text-balance">{title}</h3>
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
      <PageIntro title="Do julgamento à continuidade.">
        <p>Três momentos que definem a colaboração entre a concierge e a Aurelia.</p>
      </PageIntro>

      <div className="-mt-6 grid grid-cols-[220px_minmax(0,1fr)] gap-10 border-t pt-10">
        <SideIndex />
        <div className="grid gap-24">
          <Moment n={1} open={[['Abrir o turno', 'turno']]}>
            <div className="grid gap-5">
              <Claim title="Risco e urgência são sinais distintos" />
              <RiskDemo />
            </div>
            <div className="grid gap-5">
              <Claim title="Prazo para agir não é a data da experiência" />
              <Annotated src={`${IMG}entender-timeline.webp`} w={1166} h={293}
                alt="Timeline: na linha dos Hartley, o prazo para agir na terça e o barco no domingo."
                marks={[
                  { x: 28.5, y: 77.8, w: 8.3, h: 8.2, kicker: 'Prazo para agir', note: `Ter 18:00. A pré-reserva vence qui 18:00, e o hóspede precisa de cerca de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese).` },
                  { x: 76.9, y: 86, w: 12.8, h: 12.3, kicker: 'Experiência', note: 'Dom 19:00. Por isso a mensagem precisa sair hoje.' },
                ]} />
            </div>
          </Moment>

          <Moment n={2} open={[['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']]}>
            <div className="grid gap-5">
              <Claim title="Cada alternativa exige um consentimento diferente">
                A concierge escolhe qual apresentar primeiro; as duas vão na mensagem e a escolha é do hóspede.
              </Claim>
              <Annotated src={`${IMG}intervir-alternativas.webp`} w={545} h={252} className="max-w-2xl"
                alt="As duas alternativas, cada uma com a condição do pedido que viola e o consentimento que exige do hóspede."
                marks={[
                  { x: 8.8, y: 18.2, w: 87.5, h: 20.6, kicker: 'Privativo', note: 'Excede a preferência em €400: exige autorização por escrito dos €1.400.' },
                  { x: 8.8, y: 71.3, w: 87.5, h: 20.6, kicker: 'Compartilhado', note: 'Deixa de ser privativo: basta a confirmação do hóspede.' },
                ]} />
            </div>
            <div className="grid gap-5">
              <Claim title="A abordagem é definida antes do texto">
                O trecho alterado pela Aurelia fica marcado, e a edição da concierge nunca é sobrescrita.
              </Claim>
              <ApproachDemo />
            </div>
          </Moment>

          <Moment n={3} open={[['Abrir o caso depois do envio', 'enviado']]}>
            <div className="grid gap-5">
              <Claim title="O envio pode ser cancelado por 10 segundos">
                Uma mensagem entregue não pode ser desfeita. Depois do envio, a Aurelia acompanha, e a concierge pode reassumir o caso a qualquer momento.
              </Claim>
              <div className="grid gap-3">
                <Shot src={`${IMG}continuar-janela-de-envio.webp`} w={573} h={64} className="max-w-xl" alt="Aguardando envio: a mensagem ainda é sua e pode ser cancelada, com Cancelar envio." />
                <ArrowDown className="ml-8 size-4 text-muted-foreground" aria-hidden />
                <Shot src={`${IMG}continuar-enviado.webp`} w={972} h={323} alt="O caso depois do envio: situação atual, próximo passo da Aurelia, próximo marco e quando volta para você." />
              </div>
            </div>
            <div className="grid gap-5">
              <Claim title="Autonomia proporcional ao risco">
                O risco, a reversibilidade e as autorizações determinam quem pode agir. A política do hotel impede conceder desconto ou cobrir a diferença de €400.
              </Claim>
              <Autonomy />
            </div>
          </Moment>

          <section id="riscos" aria-label="Riscos e limites" className="grid scroll-mt-24 grid-cols-2 gap-10 border-t pt-10">
            <div className="grid content-start gap-4">
              <h2 className="text-lg font-semibold">Riscos aceitos</h2>
              <ul className="grid gap-3 text-sm">{RISKS.map(([t, b]) => <li key={t} className="text-pretty"><span className="font-medium">{t}</span> <span className="text-muted-foreground">{b}</span></li>)}</ul>
            </div>
            <div className="grid content-start gap-4">
              <h2 className="text-lg font-semibold">Limites do protótipo</h2>
              <ul className="grid gap-3 text-sm text-muted-foreground">{LIMITS.map((t) => <li key={t} className="text-pretty">{t}</li>)}</ul>
            </div>
          </section>
        </div>
      </div>
    </SiteFrame>
  );
}
