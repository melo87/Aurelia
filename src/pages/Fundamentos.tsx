// Fundamentação: the interaction decisions that matter most for each moment, shown on real crops of the product
// with a few short annotations, then the autonomy rule as a diagram, the risks accepted and the limits.
// Each moment opens in the product through the scene gate, which never replaces work in progress without asking.
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import { Lead, PageIntro, Shot, SiteFrame } from './Site';

type Decision = { shot: string; w: number; h: number; alt: string; title: string; points: string[] };
type Moment = { n: number; id: string; name: string; idea: string; open: [string, string][]; decisions: Decision[] };

const MOMENTS: Moment[] = [
  {
    n: 1, id: 'entender', name: 'Entender', idea: 'Só sobe o que pede julgamento, na ordem em que deixa de ter conserto.',
    open: [['Abrir o turno', 'turno']],
    decisions: [
      {
        shot: '/case/timeline.webp', w: 760, h: 430, alt: 'A Timeline: cada estadia como uma faixa, com o prazo para agir marcado antes da experiência.',
        title: 'Prazo para agir não é a data da experiência',
        points: [
          `O barco é no domingo, mas a pré-reserva vence quinta às 18:00 e o casal precisa de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese). A mensagem sai hoje.`,
          'Segurança primeiro, depois o prazo: a mesma ordem nas três perspectivas, sem pontuação escondida.',
          'Gravidade é natureza (ícone e palavra); urgência é tempo (âmbar abaixo de 3 h).',
        ],
      },
      {
        shot: '/case/painel.webp', w: 556, h: 720, alt: 'Os Detalhes do caso Hartley abertos ao lado da Inbox, com as abas Contexto, Atividades, Intervenção e Comunicação.',
        title: 'Qualquer perspectiva abre os mesmos detalhes',
        points: [
          'O painel fica ao lado, sem bloquear: a fila continua à vista e outra linha troca o caso.',
          'Até quando agir, a experiência e quem está com o caso ficam sempre no topo.',
        ],
      },
    ],
  },
  {
    n: 2, id: 'intervir', name: 'Intervir', idea: 'A concierge decide como apresentar. Quem escolhe o passeio é o hóspede.',
    open: [['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']],
    decisions: [
      {
        shot: '/case/caso.webp', w: 800, h: 370, alt: 'Alternativas A e B lidas contra as condições do pedido, com ✓ e ✕.',
        title: 'Alternativas contra as condições do pedido',
        points: [
          'A diagonal de ✓ e ✕ é o dilema: A quebra o privativo, B passa da preferência.',
          'Nenhuma opção é clicável. Confirmar não é autorizar: A pede uma resposta curta, B autorização por escrito.',
        ],
      },
      {
        shot: '/case/mensagem.webp', w: 1180, h: 590, alt: 'A mensagem aos Hartley: a abordagem à esquerda e o rascunho em inglês à direita.',
        title: 'A intenção vem antes do resultado',
        points: [
          'A abordagem fica à esquerda; cada escolha reescreve o e-mail ao lado.',
          'A nota do aniversário muda a sugestão na hora. O que não muda fica a um clique.',
          'A edição da Sofia nunca é sobrescrita. Com pendência, Enviar fica indisponível e o botão ao lado leva até ela.',
        ],
      },
    ],
  },
  {
    n: 3, id: 'continuar', name: 'Continuar', idea: 'Depois do envio, o caso muda de dono e volta só quando precisa dela.',
    open: [['Abrir o caso depois do envio', 'enviado']],
    decisions: [
      {
        shot: '/case/enviado.webp', w: 790, h: 530, alt: 'O caso depois do envio: as quatro situações em que ele volta para a Sofia.',
        title: 'Quatro situações combinadas antes do envio',
        points: [
          '10 s para cancelar, de qualquer perspectiva. Só depois o caso passa para a Aurelia.',
          'Revisar e enviar não é decidir: escolhas novas voltam marcadas “Decidir”.',
          '“Assumir este caso” faz a Aurelia parar de agir; ela só prepara rascunhos.',
        ],
      },
    ],
  },
];

// One rule for every case: the cost of a mistake, and whether it can be undone.
const LADDER: { level: string; who: 'ai' | 'both' | 'guest' | 'never'; example: string }[] = [
  { level: 'Age', who: 'ai', example: 'Contatar fornecedores, cobrar a cada 3 h, pedir extensão de pré-reserva sem custo.' },
  { level: 'Age e avisa', who: 'ai', example: 'Ordenar a fila; seguir cobrando o spa e avisar.' },
  { level: 'Propõe', who: 'both', example: 'Como apresentar, o tom, todo rascunho. Só a concierge envia.' },
  { level: 'O hóspede decide', who: 'guest', example: 'Reservar a A, ou a B a €1.400.' },
  { level: 'Nunca', who: 'never', example: 'Descontos ou extras para cobrir a diferença de €400.' },
];
const BAR = { ai: 'bg-ai', both: '', guest: 'bg-foreground/30', never: 'bg-destructive' };

const RISKS = [
  ['A Inbox pode virar máquina de aprovar.', 'Só sobe o que exige julgamento e o Enviar descreve o que sai. Reduz o risco, não elimina.'],
  ['A ordem depende do prazo que a Aurelia calcula.', 'O prazo aparece com a origem. A janela de 48 h para responder é hipótese.'],
  ['Três perspectivas podem dividir a atenção.', 'Uma só é padrão, e todas abrem os mesmos detalhes do caso.'],
];

const LIMITS = [
  'Só o caso dos Hartley vai de ponta a ponta. Nakamura e Okafor usam o mesmo modelo com eventos simulados, marcados assim.',
  'A síntese não aceita perguntas livres e a busca é por palavras. Nada é enviado de verdade.',
  'Hotel, hóspedes e fornecedores são fictícios. Nada foi testado com concierges.',
];

function DecisionRow({ d, flip }: { d: Decision; flip: boolean }) {
  const tall = d.h > d.w;
  return (
    <div className={cn('grid items-start gap-10', tall ? 'grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : flip ? 'grid-cols-[minmax(0,5fr)_minmax(0,7fr)]' : 'grid-cols-[minmax(0,7fr)_minmax(0,5fr)]')}>
      <Shot src={d.shot} alt={d.alt} w={d.w} h={d.h} className={cn(flip && !tall && 'order-2', tall && 'max-w-sm justify-self-end')} />
      <div className="grid content-start gap-4 pt-2">
        <h3 className="text-xl font-semibold tracking-tight text-balance">{d.title}</h3>
        <ol className="grid gap-3">
          {d.points.map((p, i) => (
            <li key={p} className="grid grid-cols-[22px_1fr] gap-x-2 text-pretty">
              <span className="tabular mt-0.5 flex size-5 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">{i + 1}</span>
              <span>{p}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function Fundamentos() {
  let k = 0;
  return (
    <SiteFrame title="Fundamentação" next={{ to: '/aurelia', label: 'Abrir a Aurelia' }}>
      <PageIntro eyebrow="Fundamentação" title="Por que a Aurelia funciona assim">
        <p>As decisões que mais pesam em cada momento, sobre o produto como ele é. Os links abrem o momento na Aurelia.</p>
      </PageIntro>

      {MOMENTS.map((m) => (
        <section key={m.id} id={m.id} aria-labelledby={`h-${m.id}`} className="grid scroll-mt-20 gap-10">
          <div className="flex items-end justify-between gap-6">
            <Lead id={`h-${m.id}`} kicker={`${m.n} · ${m.name}`} title={m.idea} />
            <div className="flex shrink-0 gap-2">
              {m.open.map(([label, scene]) => <Button key={scene} variant="outline" size="sm" asChild><Link to={`/aurelia?cena=${scene}`}>{label}<ArrowRight /></Link></Button>)}
            </div>
          </div>
          {m.decisions.map((d) => <DecisionRow key={d.title} d={d} flip={k++ % 2 === 1} />)}
        </section>
      ))}

      {/* Human–AI collaboration: one rule, drawn as a ladder */}
      <section aria-labelledby="autonomia" className="grid gap-8">
        <Lead id="autonomia" kicker="Colaboração humano–IA" title="Quanto a Aurelia faz sozinha depende de quanto custa errar">
          E de se dá para desfazer. A mesma regra em todos os casos e em todas as perspectivas.
        </Lead>
        <div className="grid gap-3">
          <div className="flex justify-between text-xs text-muted-foreground"><span>Reversível, sem compromisso</span><span>Muda o pedido, o gasto ou a relação</span></div>
          <ol className="grid grid-cols-5 gap-3">
            {LADDER.map((l) => (
              <li key={l.level} className="grid content-start gap-3">
                {l.who === 'both'
                  ? <span className="flex h-1.5 gap-0.5" aria-hidden><span className="flex-1 rounded-full bg-ai" /><span className="flex-1 rounded-full bg-primary" /></span>
                  : <span className={cn('h-1.5 rounded-full', BAR[l.who])} aria-hidden />}
                <span className="font-semibold">{l.level}</span>
                <span className="text-sm text-pretty text-muted-foreground">{l.example}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Riscos e limites" className="grid grid-cols-2 gap-12 border-t pt-10">
        <div className="grid content-start gap-4">
          <h2 className="text-lg font-semibold">Riscos que aceito</h2>
          <ul className="grid gap-3 text-sm">{RISKS.map(([t, b]) => <li key={t} className="text-pretty"><span className="font-medium">{t}</span> <span className="text-muted-foreground">{b}</span></li>)}</ul>
        </div>
        <div className="grid content-start gap-4">
          <h2 className="text-lg font-semibold">Limites deste protótipo</h2>
          <ul className="grid gap-3 text-sm text-muted-foreground">{LIMITS.map((t) => <li key={t} className="text-pretty">{t}</li>)}</ul>
        </div>
      </section>
    </SiteFrame>
  );
}
