// Fundamentação: the design notes that used to sit on top of the product, condensed to one line each and
// grouped by Sofia's three questions. Each moment opens in the product through the scene gate, which never
// replaces work in progress without asking.
import { Link } from 'react-router';
import { SiteFrame } from './Site';
import { GUEST_REPLY_WINDOW_H } from '../data/scenario';
import s from './Site.module.css';

type Moment = {
  n: string; name: string; question: string;
  open: [string, string][]; // [label, scene]
  notes: [string, string][];
};

const moments: Moment[] = [
  {
    n: '1', name: 'Entender', question: 'O que precisa de mim hoje?',
    open: [['Abrir o turno', 'turno']],
    notes: [
      ['Duas responsabilidades, duas regiões', 'A fila é o que precisa da Sofia; o painel “Com a Aurelia”, o que ela resolve sozinha. Nada ali pede ação.'],
      ['Segurança primeiro, depois o prazo', 'A ordem está escrita no cabeçalho da fila. Sem pontuação escondida que ela não possa contestar.'],
      ['Gravidade e urgência, sinais separados', 'Segurança é natureza: selo e borda na linha. Urgência é tempo: abaixo de 3 h, o prazo vira etiqueta cheia. O cobre fica só para isso, para condição quebrada e para autorização.'],
      ['Prazo para agir ≠ prazo do fornecedor', `A pré-reserva vence qui 18:00, mas o casal precisa de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese): a mensagem sai hoje.`],
      ['Depois do envio, o caso muda de região', 'Os Hartley saem da fila e aparecem em “Com a Aurelia”; a lateral guarda o caminho de volta ao caso.'],
    ],
  },
  {
    n: '2', name: 'Intervir', question: 'O que eu decido e o que digo?',
    open: [['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']],
    notes: [
      ['Alternativas contra as condições do pedido', 'Cada opção é lida contra o que o hóspede pediu; o dilema aparece como uma diagonal de ✓ e ✕.'],
      ['Confirmar não é autorizar', 'A A pede uma confirmação; a B, autorização expressa por escrito. Nada é reservado antes.'],
      ['A Aurelia sugere a ordem; o hóspede escolhe', 'A sugestão diz por qual opção a mensagem começa. Quem escolhe o barco é o hóspede.'],
      ['Nota com autoria da Sofia', 'Usar no caso e salvar no perfil são decisões separadas. Remover a nota pode ser desfeito e não muda a abordagem que ela escolheu.'],
      ['Limites sempre visíveis', 'O que a Aurelia nunca faz neste caso fica no painel da ficha, sempre aberto.'],
      ['Edição da Sofia nunca é sobrescrita', 'Se a abordagem muda depois de uma edição, a Aurelia avisa no parágrafo e deixa a Sofia escolher.'],
      ['Pendências bloqueiam o envio', 'Nota não usada, edição antiga ou surpresa em risco seguram o Enviar e levam ao trecho. O resumo diz a intenção e a pendência, nunca um resultado.'],
    ],
  },
  {
    n: '3', name: 'Continuar', question: 'O que acontece agora e quando eu volto?',
    open: [['Abrir o caso depois do envio', 'enviado']],
    notes: [
      ['10 s para cancelar', 'A mensagem aguarda envio e pode ser cancelada; só depois o caso passa para a Aurelia.'],
      ['Uma linha por frente', 'Estado, próximo passo e quando volta para a Sofia. O que vence no fornecedor fica no estado, não no retorno dela. O detalhe abre na linha.'],
      ['Enviar não é decidir', 'Lembretes e confirmações voltam só para revisar e enviar; escolhas novas vêm marcadas “Para decidir”.'],
      ['As regras valem depois do envio', 'Sem autorização escrita, a B não é reservada; a pré-reserva só é liberada se escolherem a A.'],
      ['Assumir o caso', '“Assumir este caso” faz a Aurelia parar de agir nos Hartley; ela só prepara rascunhos.'],
    ],
  },
];

// Who holds the case at each moment. The one picture in this page: the same case passes between Sofia and the
// Aurelia, and comes back only on the conditions set before sending. Each stop points to its section below.
const HANDOFF: { who: 'Sofia' | 'Aurelia'; state: string; line: string; to: string; hot?: boolean }[] = [
  { who: 'Sofia', state: 'Na fila dela', line: 'Só o que exige julgamento', to: '#entender' },
  { who: 'Sofia', state: 'Decide e escreve', line: 'Nota, abordagem, mensagem', to: '#intervir' },
  { who: 'Sofia', state: 'Aguardando envio', line: '10 s, cancelável', to: '#continuar', hot: true },
  { who: 'Aurelia', state: 'Com a Aurelia', line: 'Acompanha fornecedores e resposta', to: '#continuar' },
];

function Handoff() {
  return (
    <figure className={s.handoff} aria-labelledby="handoff-cap">
      <figcaption id="handoff-cap" className={s.handoffCap}>Quem está com o caso dos Hartley</figcaption>
      <ol className={s.handoffSteps}>
        {HANDOFF.map((h) => (
          <li key={h.state} className={h.hot ? s.handoffHot : undefined}>
            <a href={h.to} className={s.handoffStop}>
              <span className={h.who === 'Aurelia' ? s.whoAi : s.whoMe} aria-label={h.who}>{h.who === 'Aurelia' ? 'A' : 'SM'}</span>
              <span className={s.handoffText}><span className={s.handoffState}>{h.state}</span><span className={s.handoffLine}>{h.line}</span></span>
            </a>
          </li>
        ))}
      </ol>
      <div className={s.handoffBack}><span>Volta para a Sofia só em 4 situações combinadas antes do envio: revisar e enviar, ou decidir</span></div>
    </figure>
  );
}

export default function Fundamentos() {
  return (
    <SiteFrame next={{ to: '/aurelia', label: 'Abrir a Aurelia' }}>
      <section className={s.intro}>
        <div className="t-label">Fundamentação</div>
        <h1 className={s.title}>Por que a Aurelia funciona assim</h1>
        <p className={s.lede}>
          As decisões de interação por trás de cada momento, uma linha cada. A Aurelia abre sem roteiro; os links levam a
          um momento específico, e se houver algo em andamento ela pergunta antes de substituir.
        </p>
      </section>

      <Handoff />

      {moments.map((m) => (
        <section key={m.n} className={s.moment} id={m.name.toLowerCase()}>
          <div className={s.momentHead}>
            <span className={s.num}>{m.n}</span>
            <div>
              <h2 className={s.h1}>{m.name}</h2>
              <div className={s.meta}>{m.question}</div>
            </div>
            <div className={s.momentOpen}>
              {m.open.map(([label, scene]) => <Link key={scene} to={`/aurelia?cena=${scene}`} className={s.openLink}>{label} →</Link>)}
            </div>
          </div>
          <dl className={s.notes}>
            {m.notes.map(([h, b]) => <div key={h}><dt>{h}</dt><dd>{b}</dd></div>)}
          </dl>
        </section>
      ))}

      <section className={s.limits}>
        <h2 className={s.h3}>Limites deste protótipo</h2>
        <ul className={s.list}>
          <li>Só o caso dos Hartley abre. Os outros itens da fila existem para dar escala e ordem, e respondem “indisponível nesta demonstração”.</li>
          <li>A Aurelia só reconhece a nota sobre o aniversário. Ela não interpreta texto livre.</li>
          <li>Nada é enviado de verdade. O que você faz fica guardado na aba até “Recomeçar a demonstração”, no selo do topo.</li>
          <li>Hotel, hóspedes e fornecedores são fictícios. Nada foi testado com concierges.</li>
        </ul>
      </section>
    </SiteFrame>
  );
}
