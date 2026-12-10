// Fundamentação: uma página contínua com índice lateral sticky por âncoras (Entender, Intervir, Continuar, Riscos e
// limites); cada momento tem uma pergunta ou tese curta e a evidência no produto. Recortes reais (public/case/*.webp) com
// anotações ao lado da região que explicam; dois trechos vivos com movimento curto, onde a relação é de causa e
// efeito (risco × urgência; abordagem → mensagem). Depois, a autonomia, os riscos aceitos e os limites do protótipo.
// Cada momento abre no produto pela porta de cena, que nunca substitui trabalho em andamento sem perguntar.
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import { ENTRY, Lead, PageIntro, Shot, SiteFrame } from './Site';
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

// A moment: kicker, thesis and one line; then each claim with its evidence. The page keeps the reader in the case
// study: the only way into the product is "Abrir a Aurelia", in the header and at the end.
function Moment({ n, children }: { n: number; children: ReactNode }) {
  const [id, name, , rule] = INDEX[n - 1]!;
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="grid scroll-mt-24 gap-10">
      <Lead id={`h-${id}`} kicker={`${String(n).padStart(2, '0')} · ${name}`} title={rule} />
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
  ['Aprovação automática.', 'O Enviar descreve o que sai. Reduz o risco, não o elimina.'],
  ['Prazos calculados pela Aurelia.', `Cada prazo mostra a origem; a janela de ${GUEST_REPLY_WINDOW_H} h é hipótese.`],
  ['Atenção dividida entre visualizações.', 'A Inbox é o padrão; as três abrem o mesmo caso.'],
];
const LIMITS = [
  'Hartley é o percurso principal; Nakamura e Okafor têm respostas simuladas.',
  'Nenhuma mensagem é enviada de fato. Não foi testado com concierges.',
  'Hotel, hóspedes e fornecedores são fictícios.',
];

export default function Fundamentos() {
  return (
    <SiteFrame title="Fundamentação" next={{ to: ENTRY, label: 'Abrir a Aurelia' }}>
      <PageIntro title="Do julgamento à continuidade.">
        <p>Três momentos que definem a colaboração entre a concierge e a Aurelia.</p>
      </PageIntro>

      <div className="-mt-6 grid grid-cols-[220px_minmax(0,1fr)] gap-10 border-t pt-10">
        <SideIndex />
        <div className="grid gap-24">
          <Moment n={1}>
            <div className="grid gap-5">
              <Claim title="Risco e urgência são sinais distintos" />
              <RiskDemo />
            </div>
            <div className="grid gap-5">
              <Claim title="Prazo para agir não é a data da experiência" />
              <Annotated src={`${IMG}entender-timeline.webp`} w={1126} h={289}
                alt="Timeline: na linha dos Hartley, o prazo para agir na terça e o barco no domingo."
                marks={[
                  { x: 27.7, y: 78.5, w: 9.4, h: 8.3, kicker: 'Prazo para agir', note: `Ter 18:00: a pré-reserva vence qui 18:00 e o hóspede leva ~${GUEST_REPLY_WINDOW_H} h para responder (hipótese).` },
                  { x: 77, y: 86.2, w: 14.1, h: 12.5, kicker: 'Experiência', note: 'Dom 19:00, cinco dias depois.' },
                ]} />
            </div>
          </Moment>

          <Moment n={2}>
            <div className="grid gap-5">
              <Claim title="Cada alternativa exige um consentimento diferente">As duas vão na mensagem; quem escolhe é o hóspede.</Claim>
              <Annotated src={`${IMG}intervir-alternativas.webp`} w={545} h={278} place="right" className="max-w-3xl"
                alt="As duas alternativas, cada uma com a condição do pedido que viola e o consentimento que exige do hóspede."
                marks={[
                  { x: 9.5, y: 17.1, w: 86.1, h: 22.7, kicker: 'Privativo', note: '€400 acima do orçamento: autorização por escrito.' },
                  { x: 9.5, y: 70, w: 86.1, h: 22.7, kicker: 'Compartilhado', note: 'Não é privativo: basta o hóspede confirmar.' },
                ]} />
            </div>
            <div className="grid gap-5">
              <Claim title="A abordagem é definida antes do texto">A edição da concierge nunca é sobrescrita.</Claim>
              <ApproachDemo essential />
            </div>
          </Moment>

          <Moment n={3}>
            <div className="grid gap-5">
              <Claim title="Autonomia proporcional ao risco">Quem age depende do risco, da reversibilidade e da autorização.</Claim>
              <Autonomy />
            </div>
            {/* 10/12 (Léo): a regra de autonomia primeiro; o envio cancelável é um caso dela. */}
            <div className="grid gap-5">
              <Claim title="O envio pode ser cancelado por 10 segundos">Depois, a Aurelia acompanha, e a concierge reassume quando quiser.</Claim>
              <div className="grid gap-3">
                <Shot src={`${IMG}continuar-janela-de-envio.webp`} w={573} h={64} className="max-w-xl" alt="Aguardando envio: a mensagem ainda é sua e pode ser cancelada, com Cancelar envio." />
                <ArrowDown className="ml-8 size-4 text-muted-foreground" aria-hidden />
                <Shot src={`${IMG}continuar-enviado.webp`} w={972} h={323} alt="O caso depois do envio: situação atual, próximo passo da Aurelia, próximo marco e quando volta para você." />
              </div>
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
