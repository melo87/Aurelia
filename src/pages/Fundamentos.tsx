// Fundamentação: each moment shown on real crops of the product (public/case/<momento>-*.webp), with pins where
// the text points at something; then the autonomy rule, the risks accepted and the limits of the prototype.
// Each moment opens in the product through the scene gate, which never replaces work in progress without asking.
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import { Lead, PageIntro, PinNotes, Shot, SiteFrame } from './Site';

const IMG = '/case/';

const INDEX: [string, string, string][] = [
  ['entender', 'Entender', 'Só sobe o que pede julgamento, na ordem em que deixa de ter conserto'],
  ['intervir', 'Intervir', 'A concierge decide como apresentar. Quem escolhe o passeio é o hóspede.'],
  ['continuar', 'Continuar', 'Depois do envio, o caso muda de dono e volta só quando precisa dela'],
];

// A moment: its rule as the title, and the scenes that open it in the product.
function Moment({ n, id, name, rule, open, children }: { n: number; id: string; name: string; rule: string; open: [string, string][]; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="grid scroll-mt-20 gap-14">
      <div className="flex items-end justify-between gap-8 border-t pt-8">
        <Lead id={`h-${id}`} kicker={`${n} · ${name}`} title={rule} />
        <div className="flex shrink-0 gap-2">
          {open.map(([label, scene]) => <Button key={scene} variant="outline" size="sm" asChild><Link to={`/aurelia?cena=${scene}`}>{label}<ArrowRight /></Link></Button>)}
        </div>
      </div>
      {children}
    </section>
  );
}

// One demonstration inside a moment: a short claim, then the evidence.
function Claim({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('grid content-start gap-3', className)}>
      <h3 className="text-xl font-semibold tracking-tight text-balance">{title}</h3>
      {children}
    </div>
  );
}

// One rule for every case: the cost of a mistake, and whether it can be undone.
const LADDER: { who: string; tone: 'ai' | 'brand' | 'guest' | 'never'; levels: [string, string][] }[] = [
  { who: 'A Aurelia', tone: 'ai', levels: [
    ['Age', 'Contatar fornecedores, cobrar o spa a cada 3 h, pedir extensão da pré-reserva sem custo.'],
    ['Age e avisa', 'Ordenar a fila; seguir cobrando o spa e avisar.'],
    ['Propõe', 'Alternativas verificadas, a abordagem, o tom, todo rascunho.'],
  ] },
  { who: 'A concierge', tone: 'brand', levels: [['Decide e envia', 'Como apresentar, o que dizer, trocar tratamento ou lugar. Só ela envia.']] },
  { who: 'O hóspede', tone: 'guest', levels: [['Escolhe e autoriza', 'Reservar a A; ou a B, a €1.400, com autorização por escrito.']] },
  { who: 'Ninguém', tone: 'never', levels: [['Nunca', 'Desconto ou extra para cobrir os €400; confirmar a B sem autorização.']] },
];
const TONE = { ai: 'bg-ai', brand: 'bg-primary', guest: 'bg-foreground/35', never: 'bg-destructive' };
const TONE_TEXT = { ai: 'text-ai', brand: 'text-primary', guest: 'text-foreground', never: 'text-destructive' };

const RISKS = [
  ['A Inbox pode virar máquina de aprovar.', 'Só sobe o que exige julgamento e o Enviar diz o que sai. Reduz o risco, não elimina.'],
  ['A ordem depende do prazo que a Aurelia calcula.', `O prazo aparece com a origem. A janela de ${GUEST_REPLY_WINDOW_H} h para responder é hipótese.`],
  ['Três perspectivas podem dividir a atenção.', 'Uma só é padrão, e todas abrem os mesmos detalhes do caso.'],
];
const LIMITS = [
  'Só o caso dos Hartley vai de ponta a ponta. Nakamura e Okafor usam o mesmo modelo com eventos simulados, marcados assim.',
  'A síntese não aceita perguntas livres e a busca é por palavras. Nada é enviado de verdade.',
  'Hotel, hóspedes e fornecedores são fictícios. Nada foi testado com concierges.',
];

export default function Fundamentos() {
  return (
    <SiteFrame title="Fundamentação" next={{ to: '/aurelia', label: 'Abrir a Aurelia' }}>
      <section aria-labelledby="fund" className="grid gap-8">
        <PageIntro title={<span id="fund">Cada momento tem uma regra, e a interface a deixa visível</span>} />
        {/* The page in one look: the three rules, each a way into its moment. */}
        <nav aria-label="Momentos" className="grid grid-cols-3 gap-4">
          {INDEX.map(([id, name, rule], i) => (
            <a key={id} href={`#${id}`} className="group grid content-start gap-1 rounded-xl border p-5 transition-colors outline-none hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span className="text-sm font-medium text-primary">{i + 1} · {name}</span>
              <span className="text-pretty">{rule}</span>
            </a>
          ))}
        </nav>
      </section>

      <Moment n={1} id="entender" name="Entender" rule={INDEX[0][2]} open={[['Abrir o turno', 'turno']]}>
        <div className="grid gap-6">
          <Claim title="Risco e urgência são sinais diferentes" />
          <Shot src={`${IMG}entender-inbox.webp`} w={1110} h={328} pins={[{ n: 1, x: 49.5, y: 34 }, { n: 2, x: 88, y: 63 }]}
            alt="A Inbox: os três casos que precisam da Sofia hoje, com natureza e prazo." />
          <PinNotes className="grid-cols-2 gap-x-10" items={[
            'Gravidade é natureza: só segurança ganha cor e sobe primeiro. Nakamura vence às 16:00 e fica acima do Okafor, às 11:00.',
            'Urgência é tempo: o prazo fica âmbar abaixo de 3 h, sem mudar a natureza do caso.',
          ]} />
        </div>

        <div className="grid gap-6">
          <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-start gap-10">
            <Claim title="Prazo para agir não é a data da experiência" />
            <PinNotes className="grid-cols-2 gap-x-10" items={[
              `Agir até ter 18:00: a pré-reserva vence qui 18:00 e o casal precisa de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese).`,
              'O barco é no domingo, às 19:00. Por isso a mensagem sai hoje.',
            ]} />
          </div>
          <Shot src={`${IMG}entender-timeline.webp`} w={1112} h={300} pins={[{ n: 1, x: 26.5, y: 83 }, { n: 2, x: 76.5, y: 93 }]}
            alt="A Timeline: na linha dos Hartley, o prazo para agir na terça e o barco no domingo." />
        </div>

        <div className="grid grid-cols-[minmax(0,5fr)_40px_minmax(0,6fr)] items-center gap-6">
          <div className="grid gap-5">
            <Claim title="Qualquer perspectiva abre os mesmos detalhes">
              <p className="text-pretty text-muted-foreground">O mesmo caso na Inbox, na Timeline e no Kanban. O painel abre ao lado, sem bloquear a lista.</p>
            </Claim>
            {[['Inbox', 'entender-mesmo-caso-inbox.webp', 570, 87], ['Timeline', 'entender-mesmo-caso-timeline.webp', 832, 64], ['Kanban', 'entender-mesmo-caso-kanban.webp', 260, 163]].map(([v, f, w, h]) => (
              <div key={v} className="grid gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">{v}</span>
                <Shot src={IMG + f} w={w as number} h={h as number} alt={`O caso dos Hartley na ${v}.`} className={v === 'Kanban' ? 'max-w-[260px]' : undefined} />
              </div>
            ))}
          </div>
          <ArrowRight className="size-5 justify-self-center text-muted-foreground" aria-hidden />
          <Shot src={`${IMG}entender-mesmo-caso-detalhes.webp`} w={560} h={361} pins={[{ n: 1, x: 3.2, y: 40 }, { n: 2, x: 3.2, y: 93 }]}
            alt="Os Detalhes do caso Hartley: prazo, experiência, responsável e as quatro abas.">
            <PinNotes className="mt-2 text-base text-foreground" items={[
              'Até quando agir, a experiência e quem está com o caso ficam sempre no topo.',
              'As mesmas quatro abas, de onde quer que se chegue.',
            ]} />
          </Shot>
        </div>
      </Moment>

      <Moment n={2} id="intervir" name="Intervir" rule={INDEX[1][2]}
        open={[['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']]}>
        <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,4fr)] items-center gap-12">
          <Shot src={`${IMG}intervir-alternativas.webp`} w={808} h={379}
            pins={[{ n: 1, x: 28, y: 48 }, { n: 1, x: 61.5, y: 58 }, { n: 2, x: 28.5, y: 81 }, { n: 2, x: 63.5, y: 81 }]}
            alt="As alternativas A e B lidas contra as condições do pedido, com ✓ e ✕, e o que cada uma pede para reservar." />
          <Claim title="Cada alternativa quebra uma condição, e cada uma pede um sim diferente">
            <PinNotes items={[
              'A diagonal de ✕ é o dilema: A deixa de ser privativo, B passa €400 da preferência. Nenhuma opção é clicável.',
              'Confirmar não é autorizar. A pede uma resposta curta; B, autorização por escrito dos €1.400.',
            ]} />
          </Claim>
        </div>

        <div className="grid gap-6">
          <Claim title="O que só ela sabe muda a abordagem, e a abordagem reescreve a mensagem" />
          <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,3fr)] items-start gap-6">
            <div className="grid gap-6">
              <Step n={1} text="Ela conta o que a Aurelia não tem como saber. A sugestão muda na hora e diz de onde veio.">
                <Shot src={`${IMG}intervir-nota-e-sugestao.webp`} w={808} h={370} alt="A nota do aniversário salva no caso e a sugestão da Aurelia, agora com a nota como motivo." />
              </Step>
              <Step n={3} text="Cada escolha reescreve o rascunho. O que mudou fica marcado, e a edição dela nunca é sobrescrita.">
                <Shot src={`${IMG}intervir-paragrafo.webp`} w={734} h={80} alt="Um parágrafo da mensagem com o trecho do aniversário marcado como novo." />
              </Step>
            </div>
            <Step n={2} text="A intenção vem antes do texto: por qual opção começar, e se o aniversário é citado ou fica como surpresa.">
              <Shot src={`${IMG}intervir-abordagem.webp`} w={336} h={489} alt="A abordagem: começar pela B e mencionar o aniversário, ambos sugeridos pela Aurelia." />
            </Step>
          </div>
        </div>

        <div className="grid gap-8 rounded-2xl bg-muted/50 p-10">
          <Claim title="Nada sai com uma divergência aberta" className="max-w-2xl">
            <p className="text-pretty text-muted-foreground">Uma nota escrita e não usada, ou um parágrafo dela anterior a uma nova abordagem, viram pendência. Enviar fica indisponível, diz o motivo, e o botão ao lado leva até ela.</p>
          </Claim>
          <div className="grid grid-cols-[336px_minmax(0,1fr)] items-end gap-8">
            <Shot src={`${IMG}intervir-pendencia-nota.webp`} w={336} h={160} alt="Aviso: nota ainda não usada, com Usar a nota e Descartar." />
            <Shot src={`${IMG}intervir-pendencia-enviar.webp`} w={778} h={77} alt="Barra de envio: Enviar indisponível e Ir para a pendência." />
          </div>
        </div>
      </Moment>

      <Moment n={3} id="continuar" name="Continuar" rule={INDEX[2][2]}
        open={[['Abrir o caso depois do envio', 'enviado']]}>
        <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-start gap-12">
          <Claim title="O envio transfere o caso, com dez segundos para voltar atrás">
            <ol className="grid gap-3 text-pretty">
              <li>Enviar abre uma janela de 10 s para cancelar, visível de qualquer perspectiva.</li>
              <li>Depois, o caso passa para a Aurelia. O topo troca “Agir até” por “Volta para você”.</li>
              <li>“Assumir este caso” faz a Aurelia parar de agir; ela só prepara rascunhos.</li>
            </ol>
          </Claim>
          <div className="grid gap-3">
            <Shot src={`${IMG}continuar-janela-de-envio.webp`} w={808} h={96} alt="Aguardando envio, sai em 10 s, com Cancelar envio." />
            <ArrowDown className="size-4 justify-self-center text-muted-foreground" aria-hidden />
            <Shot src={`${IMG}continuar-enviado.webp`} w={812} h={221} alt="O caso depois do envio: Assumir este caso, volta para você quando responderem, e a confirmação do envio." />
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,4fr)] items-center gap-12">
          <Shot src={`${IMG}continuar-retorno.webp`} w={808} h={424} pins={[{ n: 1, x: 49, y: 30 }, { n: 2, x: 49, y: 62.5 }]}
            alt="Quando volta para você: as quatro situações, com Revisar e enviar ou Decidir." />
          <Claim title="Volta em quatro situações, e nem toda volta é uma decisão nova">
            <PinNotes items={[
              'Revisar e enviar: a Aurelia já preparou o passo seguinte. Ela confere e envia.',
              'Decidir: uma escolha nova, como trocar o tratamento ou o lugar. Vem marcada para não ser aprovada no automático.',
            ]} />
          </Claim>
        </div>

        <div className="grid gap-8">
          <Claim title="Quanto a Aurelia faz sozinha depende de quanto custa errar, e de se dá para desfazer">
            <p className="text-muted-foreground">A mesma regra em todos os casos e em todas as perspectivas.</p>
          </Claim>
          <ol className="grid grid-cols-6 gap-x-4" aria-label="Escada de autonomia">
            {LADDER.map((g) => (
              <li key={g.who} className="grid content-start gap-4" style={{ gridColumn: `span ${g.levels.length}` }}>
                <span className="grid gap-2">
                  <span className={cn('text-sm font-semibold', TONE_TEXT[g.tone])}>{g.who}</span>
                  <span className={cn('h-1.5 rounded-full', TONE[g.tone])} aria-hidden />
                </span>
                <ol className={cn('grid gap-4', g.levels.length > 1 && 'grid-cols-3')}>
                  {g.levels.map(([level, example]) => (
                    <li key={level} className="grid content-start gap-1">
                      <span className="font-semibold">{level}</span>
                      <span className="text-sm text-pretty text-muted-foreground">{example}</span>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden>
            <span>Reversível, sem compromisso</span><span className="h-px flex-1 bg-border" /><ArrowRight className="size-3.5" /><span>Muda o pedido, o gasto ou a relação</span>
          </div>
        </div>
      </Moment>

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

// A numbered step of a cause-and-effect chain, its line above the crop.
function Step({ n, text, children }: { n: number; text: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-3">
      <p className="grid grid-cols-[24px_1fr] gap-x-3 text-pretty">
        <span className="tabular mt-px flex size-6 items-center justify-center rounded-full border text-xs font-semibold" aria-hidden>{n}</span>
        <span>{text}</span>
      </p>
      {children}
    </div>
  );
}
