import { SiteFrame } from './Site';
import s from './Site.module.css';

const rows: [string, string, string, string][] = [
  ['O que precisa de mim agora?', 'Respondido ao abrir: 3 itens, em uma ordem definida por uma regra visível', 'Precisa varrer 40 linhas atrás de alertas', 'Respondido, mas em prosa; ordem e prazos são mais difíceis de escanear'],
  ['Julgamento e regras', 'Opções lado a lado, cada uma com a condição que quebra e a regra que aciona', 'As opções ficam dentro de um dia; pouco espaço para comparar', 'Regras ditas em frases; fácil perder qual opção exige o quê'],
  ['Ensinar a IA', 'Adicione o que você sabe, na decisão; salvo no perfil', 'Melhor: o perfil é a própria tela', 'O mais natural: dizer com as próprias palavras'],
  ['Contexto da estadia inteira', 'O mais fraco, sozinho', 'Melhor', 'Médio'],
  ['Depois do envio', 'O item sai; o plano da Aurelia entra no lugar', 'Plano espalhado pelos dias', 'Plano como resposta; some na rolagem'],
  ['Risco de craft', 'Pode parecer uma caixa de entrada de SaaS; se resolve com tipografia e contenção', 'Grades de calendário ficam carregadas', 'Interface de chat puxa para um produto de IA genérico'],
];

const autonomy: [string, string, string][] = [
  ['Age', 'Contatar fornecedores, checar disponibilidade, cobrar a cada 3 h, reservar serviços de rotina dentro dos limites do hóspede, fazer uma pré-reserva sem custo.', 'Reversível, sem compromisso além do que o hóspede pediu.'],
  ['Age e avisa', 'Reservar um spa equivalente se o fornecedor não responder até qua 12:00; ordenar a fila; salvar um fato que a concierge ensina.', 'O plano mudou, então a concierge deve saber, mas nada depende dela.'],
  ['Propõe', 'Por qual opção começar, o tom da mensagem, todo rascunho para o hóspede.', 'Decisões de gosto e de relacionamento. Só a concierge envia.'],
  ['Hóspede decide', 'Reservar a A (compartilhado em vez de privativo) ou a B (€1.400, acima dos €1.000 deles).', 'Muda o que eles pediram, ou gasta além do limite deles.'],
  ['Nunca', 'Descontos, upgrades ou extras para cobrir a diferença de €400.', 'Não existe verba discricionária do hotel.'],
];

export default function Decide() {
  return (
    <SiteFrame next={{ to: '/prototype', label: 'Ver no protótipo' }}>
      <section className={s.intro}>
        <div className="t-label">Decidir</div>
        <h1 className={s.title}>Uma fila de decisões como porta de entrada, com a estadia do hóspede dentro de cada decisão</h1>
        <p className={s.lede}>
          A Sofia começa pelo que precisa dela. Quando abre o barco dos Hartley, ela vê o que sabemos sobre eles e
          a estadia inteira sem sair da decisão.
        </p>
      </section>

      <table className={`${s.matrix} ${s.matrixWide}`}>
        <thead><tr><th /><th className={s.chosenCol}>A · Fila de decisões <span className={s.chosenTag}>Escolhido</span></th><th>B · Dossiê do hóspede</th><th>C · Briefing do turno</th></tr></thead>
        <tbody>
          {rows.map(([k, a, b, c]) => (
            <tr key={k}><th>{k}</th><td className={s.chosenCol}>{a}</td><td>{b}</td><td>{c}</td></tr>
          ))}
        </tbody>
      </table>

      <section className={s.cols3}>
        <div>
          <h2 className={s.h3}>Por que A</h2>
          <ul className={s.list}>
            <li>O recurso mais escasso da concierge é a atenção, não a informação. Com 40 hóspedes e cerca de 6 exceções por turno, a primeira tela precisa responder “o que precisa de mim agora?” em cinco segundos.</li>
            <li>A ordem é uma regra que qualquer pessoa lê e pode contestar, então a fila conquista confiança em vez de pedir.</li>
            <li>É o formato das ferramentas de trabalho com IA mais maduras: agentes preparam, uma profissional revisa uma fila de decisões, cada uma com suas evidências, e aprova.</li>
          </ul>
        </div>
        <div>
          <h2 className={s.h3}>Do que abrimos mão, e como compensamos</h2>
          <ul className={s.list}>
            <li><b>Contexto da estadia inteira</b> (o forte do B): cada decisão abre com a estadia, uma linha por serviço, e o pedido do hóspede com os trechos em que a Aurelia se baseou.</li>
            <li><b>Ensinar com naturalidade</b> (o forte do C): Adicione o que você sabe aceita texto livre, e a Aurelia mostra o que o fato muda e o que não muda.</li>
            <li><b>Hóspedes sem problema somem</b>: “A Aurelia está cuidando” mantém o resto do hotel a um clique.</li>
          </ul>
        </div>
        <div>
          <h2 className={s.h3}>Eu trocaria se…</h2>
          <ul className={s.list}>
            <li><b>para o B</b>, se cada concierge tivesse 8–12 VIPs e os pedidos fossem quase sempre ligados entre dias, ou se preparar chegadas importasse mais do que resolver problemas ao vivo.</li>
            <li><b>para o C</b>, se o momento principal fosse a passagem de turno, ou se a concierge trabalhasse por voz ou no celular.</li>
            <li><b>para um radar de prazos</b>, se a maioria das exceções fosse pré-reservas e janelas de pagamento em vez de escolhas, e o tempo virasse a unidade de trabalho.</li>
          </ul>
        </div>
      </section>

      <section className={s.tradeoffs}>
        <h2 className={s.h3}>Trade-offs que aceitamos</h2>
        <p>Uma fila pode transformar a concierge em uma máquina de aprovar. Só chegam a ela decisões de julgamento, e cada uma mostra por que é dela, então aprovar no automático fica visível. A regra de ordenação é simples de propósito: uma pontuação escondida e mais esperta talvez ordenasse melhor, mas a concierge não teria como contestá-la.</p>
      </section>

      <section className={s.autonomy}>
        <div className="t-label">Quanto a Aurelia faz sozinha</div>
        <h2 className={s.h1}>Uma regra: o custo de um erro, e se ele pode ser desfeito</h2>
        <table className={s.matrix}>
          <thead><tr><th>Nível</th><th>Neste cenário</th><th>Por quê</th></tr></thead>
          <tbody>
            {autonomy.map(([lvl, what, why]) => <tr key={lvl}><th>{lvl}</th><td>{what}</td><td>{why}</td></tr>)}
          </tbody>
        </table>
      </section>
    </SiteFrame>
  );
}
