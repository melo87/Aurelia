// Fundamentação: the design decisions behind each moment, one line each, grouped by Sofia's three questions.
// Each moment opens in the product through the scene gate, which never replaces work in progress without asking.
import { Link } from 'react-router';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AureliaAvatar, SofiaAvatar } from '../product/shared';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import { PageIntro, SectionTitle, SiteFrame } from './Site';

type Moment = { n: number; id: string; name: string; question: string; open: [string, string][]; notes: [string, string][] };

const moments: Moment[] = [
  {
    n: 1, id: 'entender', name: 'Entender', question: 'O que precisa de mim hoje?',
    open: [['Abrir o turno', 'turno']],
    notes: [
      ['Três visualizações, um modelo', 'Inbox, Timeline e Kanban leem os mesmos casos e a mesma sessão. Uma nota, uma edição ou um envio feitos numa aparecem nas outras.'],
      ['Segurança primeiro, depois o prazo', 'A mesma ordem nas três perspectivas. Sem pontuação escondida que a Sofia não possa contestar.'],
      ['Gravidade e urgência, sinais separados', 'Segurança é natureza: badge com ícone e palavra. Urgência é tempo: abaixo de 3 h, o prazo vira âmbar.'],
      ['Prazo para agir ≠ data da experiência', `A pré-reserva vence qui 18:00 e o barco é no domingo, mas o casal precisa de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese): a mensagem sai hoje. A Timeline mostra essa distância.`],
      ['Depois do envio, o caso muda de dono', 'Os Hartley saem de “Precisa de você” e passam para “Com a Aurelia”, em qualquer perspectiva.'],
    ],
  },
  {
    n: 2, id: 'intervir', name: 'Intervir', question: 'O que eu decido e o que digo?',
    open: [['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']],
    notes: [
      ['Alternativas contra as condições do pedido', 'Cada opção é lida contra o que o hóspede pediu; o dilema aparece como uma diagonal de ✓ e ✕.'],
      ['Confirmar não é autorizar', 'A A pede uma confirmação; a B, autorização expressa por escrito. Nada é reservado antes.'],
      ['A sugestão diz o que a mensagem pede', 'Ordem, tom do aniversário e o que cada opção exige do hóspede. Se a Sofia escolhe diferente, o caso mostra a escolha dela.'],
      ['Nota com autoria da Sofia', 'Usar no caso e salvar no perfil são decisões separadas. Remover a nota pode ser desfeito e não muda a abordagem escolhida.'],
      ['Intenção antes do resultado', 'A abordagem fica à esquerda do rascunho; cada escolha reescreve o e-mail ao lado.'],
      ['Edição da Sofia nunca é sobrescrita', 'Se a abordagem muda depois de uma edição, a Aurelia avisa no parágrafo e deixa a Sofia escolher.'],
      ['Com pendência, Enviar fica indisponível', 'Nota não usada, edição antiga ou surpresa em risco: o botão ao lado leva à pendência. Sem botão que parece ativo e não envia.'],
    ],
  },
  {
    n: 3, id: 'continuar', name: 'Continuar', question: 'O que acontece agora e quando eu volto?',
    open: [['Abrir o caso depois do envio', 'enviado']],
    notes: [
      ['10 s para cancelar', 'A mensagem aguarda envio e pode ser cancelada de qualquer perspectiva; só depois o caso passa para a Aurelia.'],
      ['Uma linha por frente', 'Estado, próximo passo e quando volta para a Sofia. O detalhe “se, então” abre na linha.'],
      ['Enviar não é decidir', 'Lembretes e confirmações voltam só para revisar e enviar; escolhas novas vêm marcadas “Decidir”.'],
      ['As regras valem depois do envio', 'Sem autorização escrita, a B não é reservada; a pré-reserva só é liberada se escolherem a A.'],
      ['Assumir o caso', '“Assumir este caso” faz a Aurelia parar de agir nos Hartley; ela só prepara rascunhos.'],
    ],
  },
];

// Who holds the Hartley case at each moment. Each stop points to its section below.
const HANDOFF: { who: 'Sofia' | 'Aurelia'; state: string; line: string; to: string }[] = [
  { who: 'Sofia', state: 'Na fila dela', line: 'Só o que exige julgamento', to: '#entender' },
  { who: 'Sofia', state: 'Decide e escreve', line: 'Nota, abordagem, mensagem', to: '#intervir' },
  { who: 'Sofia', state: 'Aguardando envio', line: '10 s, cancelável', to: '#continuar' },
  { who: 'Aurelia', state: 'Com a Aurelia', line: 'Acompanha fornecedores e resposta', to: '#continuar' },
];

function Handoff() {
  return (
    <figure aria-labelledby="handoff-cap" className="grid gap-3">
      <figcaption id="handoff-cap" className="text-sm font-medium">Quem está com o caso dos Hartley</figcaption>
      <ol className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-stretch gap-2">
        {HANDOFF.map((h, i) => (
          <li key={h.state} className="contents">
            {i > 0 && <ChevronRight className="size-4 self-center text-muted-foreground" aria-hidden />}
            <a href={h.to} className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3 outline-none transition-colors hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {h.who === 'Aurelia' ? <AureliaAvatar size="lg" /> : <SofiaAvatar size="lg" />}
              <span className="grid leading-tight"><span className="text-sm font-medium">{h.state}</span><span className="text-xs text-muted-foreground">{h.line}</span></span>
            </a>
          </li>
        ))}
      </ol>
      <div className="flex items-center gap-2 rounded-xl border border-dashed px-4 py-2.5 text-sm text-muted-foreground">
        <span aria-hidden>↩</span>Volta para a Sofia só em 4 situações combinadas antes do envio: revisar e enviar, ou decidir.
      </div>
    </figure>
  );
}

export default function Fundamentos() {
  return (
    <SiteFrame title="Fundamentação" next={{ to: '/aurelia', label: 'Abrir a Aurelia' }}>
      <PageIntro eyebrow="Fundamentação" title="Por que a Aurelia funciona assim">
        <p>As decisões de interação de cada momento, uma linha cada. Os links abrem um momento específico; se houver algo em andamento, a Aurelia pergunta antes de substituir.</p>
      </PageIntro>

      {/* Reserved: the “Anatomia da Aurelia” piece (Entender → Intervir → Continuar as a cycle) will sit here. */}
      <Handoff />

      {moments.map((m) => (
        <section key={m.id} id={m.id} aria-labelledby={`h-${m.id}`} className="grid scroll-mt-20 gap-5">
          <div className="flex items-end justify-between gap-6">
            <div className="flex items-start gap-3">
              <span className="tabular mt-0.5 flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground" aria-hidden>{m.n}</span>
              <div className="grid gap-0.5"><h2 id={`h-${m.id}`} className="text-2xl font-semibold tracking-tight">{m.name}</h2><p className="text-muted-foreground">{m.question}</p></div>
            </div>
            <div className="flex gap-2">
              {m.open.map(([label, scene]) => <Button key={scene} variant="outline" size="sm" asChild><Link to={`/aurelia?cena=${scene}`}>{label}<ArrowRight /></Link></Button>)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {m.notes.map(([h, b]) => (
              <Card key={h} className="gap-1.5 py-4 shadow-none">
                <CardHeader className="px-5"><CardTitle className="text-sm">{h}</CardTitle></CardHeader>
                <CardContent className="px-5 text-sm text-muted-foreground">{b}</CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}

      <section aria-labelledby="limites" className="grid gap-4">
        <SectionTitle id="limites" title="Limites deste protótipo" />
        <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
          <li>Só o caso dos Hartley abre. Os outros existem para dar escala e ordem, e respondem “indisponível nesta demonstração”.</li>
          <li>Timeline e Kanban têm profundidade proporcional ao desafio: mostram e levam ao caso, não são um sistema de gestão hoteleira.</li>
          <li>A Aurelia só reconhece a nota sobre o aniversário. A síntese não aceita perguntas livres, porque o protótipo não as interpreta. Respostas de fornecedores e da recepção são simuladas e marcadas assim.</li>
          <li>Nada é enviado de verdade. O que você faz fica guardado na aba até “Recomeçar a demonstração”.</li>
          <li>Hotel, hóspedes e fornecedores são fictícios. Nada foi testado com concierges.</li>
        </ul>
      </section>
    </SiteFrame>
  );
}
