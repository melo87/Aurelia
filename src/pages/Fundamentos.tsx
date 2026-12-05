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
      ['Uma pergunta por tela', 'A única superfície branca é o que precisa da Sofia; o que a Aurelia cuida cabe numa faixa.'],
      ['Segurança primeiro, depois o prazo', 'A ordem está escrita no cabeçalho da fila. Sem pontuação escondida que ela não possa contestar.'],
      ['Cobre só quando o tempo aperta', 'O tempo restante ganha cobre abaixo de 3 h; cor e urgência significam a mesma coisa.'],
      ['Prazo para agir ≠ prazo do fornecedor', `A pré-reserva vence qui 18:00, mas o casal precisa de ${GUEST_REPLY_WINDOW_H} h para responder (hipótese): a mensagem sai hoje.`],
      ['O turno lembra', 'Depois do envio, os Hartley saem da fila e aparecem com a Aurelia, no turno e na lateral.'],
    ],
  },
  {
    n: '2', name: 'Intervir', question: 'O que eu decido e o que digo?',
    open: [['Abrir o caso', 'caso'], ['Abrir a mensagem com a nota', 'mensagem']],
    notes: [
      ['O conflito tem forma', 'As alternativas são comparadas contra o que o hóspede pediu; o dilema aparece como uma diagonal de ✓ e ✕.'],
      ['Confirmar não é autorizar', 'A A pede uma confirmação; a B, autorização expressa por escrito. Nada é reservado antes.'],
      ['Sugestão é ordem, não escolha', 'A Aurelia sugere por qual opção começar a mensagem. Quem escolhe o barco é o hóspede.'],
      ['A contribuição da Sofia é dela', 'Nota com superfície e iniciais próprias; usar no caso e salvar no perfil são decisões separadas.'],
      ['A palavra dela vence, mas não em silêncio', 'A Aurelia nunca reescreve um parágrafo editado; se a abordagem muda, avisa e deixa a Sofia escolher.'],
      ['Nada se perde, nada sai sem querer', 'Nota não usada, edição antiga ou surpresa em risco bloqueiam o envio e levam ao trecho.'],
    ],
  },
  {
    n: '3', name: 'Continuar', question: 'O que acontece agora e quando eu volto?',
    open: [['Abrir o caso depois do envio', 'enviado']],
    notes: [
      ['A passagem é visível', 'Por 10 s a mensagem aguarda envio e pode ser cancelada; só depois o caso passa para a Aurelia.'],
      ['Três perguntas, não uma agenda', 'Pendente, o que a Aurelia faz e quando a Sofia volta. O plano detalhado fica recolhido.'],
      ['Enviar não é decidir', 'Lembretes e confirmações voltam só para revisar e enviar; escolhas novas vêm marcadas “Para decidir”.'],
      ['As regras valem depois do envio', 'Sem autorização escrita, a B não é reservada; a pré-reserva só é liberada se escolherem a A.'],
      ['O controle fica com a pessoa', '“Assumir este caso” para a Aurelia nos Hartley; ela só prepara rascunhos.'],
    ],
  },
];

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

      {moments.map((m) => (
        <section key={m.n} className={s.moment}>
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
