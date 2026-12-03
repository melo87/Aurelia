import { SiteFrame } from './Site';
import s from './Site.module.css';

// Honest on purpose: A loses where it should (stay context, linked requests, open-ended cases).
const rows: [string, string, string, string][] = [
  ['O que precisa de mim hoje?', 'Respondido ao abrir: as decisões do dia, em ordem', 'Alertas ordenados, mas misturados ao calendário de 40 estadias', 'Respondido em prosa, na ordem certa; mais lento de escanear'],
  ['Comparar opções e regras', 'Opções lado a lado, com a mesma estrutura e a regra que cada uma aciona', 'As opções ficam dentro de um dia do roteiro; pouco espaço para comparar', 'Regras em frases; fácil perder qual opção exige o quê'],
  ['Orientar a IA', 'Controles definidos: o fato, a abordagem, o tom, a edição. Previsível, menos livre', 'Editando o perfil; o efeito aparece nos dias da estadia', 'O melhor: uma frase faz tudo (“começa pela B, menciona o aniversário”)'],
  ['Contexto da estadia inteira', 'Fraco: uma linha por serviço', 'O melhor', 'Médio'],
  ['Pedidos ligados entre dias', 'Fraco: a fila fatia o hóspede em itens separados', 'O melhor: um fato atualiza vários dias', 'Bom, se a Aurelia fizer a ligação'],
  ['Casos sem opções prontas', 'Fraco: pressupõe alternativas já preparadas', 'Médio', 'O melhor: pede ida e volta'],
  ['Depois do envio', 'O item sai; ficam o pendente, o que a Aurelia faz e quando volta para você', 'Plano espalhado pelos dias', 'Resposta na conversa; some na rolagem'],
  ['Risco de craft', 'Pode parecer uma caixa de entrada de SaaS', 'Grades de calendário ficam carregadas', 'Chat puxa para um produto de IA genérico'],
];

const autonomy: [string, string, string][] = [
  ['Age', 'Contatar fornecedores, checar disponibilidade, cobrar a cada 3 h, reservar serviços de rotina dentro do que o hóspede pediu, fazer e pedir extensão de uma pré-reserva sem custo.', 'Reversível, sem compromisso além do que o hóspede pediu.'],
  ['Age e avisa', 'Reservar o mesmo tratamento no spa do hotel se o fornecedor não responder até qua 12:00; ordenar a fila.', 'O plano mudou, então a concierge deve saber, mas nada depende dela.'],
  ['Propõe', 'Como apresentar as alternativas, o tom, todo rascunho para o hóspede. Salvar um fato no perfil só quando a concierge pede.', 'Decisões de relacionamento. Só a concierge envia.'],
  ['Hóspede decide', 'Reservar a A (compartilhado em vez de privativo) ou a B (€1.400, acima da preferência de €1.000).', 'Muda o que eles pediram, ou gasta além do que preferem.'],
  ['Nunca', 'Descontos, upgrades ou extras para cobrir a diferença de €400.', 'Não existe verba discricionária do hotel.'],
];

export default function Decide() {
  return (
    <SiteFrame next={{ to: '/prototype', label: 'Ver no protótipo' }}>
      <section className={s.intro}>
        <div className="t-label">Decidir</div>
        <h1 className={s.title}>Uma fila de decisões como porta de entrada</h1>
        <p className={s.lede}>
          A Sofia começa pelo que precisa dela hoje. Ao abrir uma decisão, vê as alternativas, o essencial da estadia e
          a sugestão da Aurelia, e decide como seguir. A fila não ganha em tudo: a tabela mostra onde ela perde.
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
            <li>O recurso mais escasso da concierge é a atenção, não a informação. Com 40 hóspedes e cerca de 6 exceções por turno, a primeira tela precisa responder “o que precisa de mim hoje?” sem leitura.</li>
            <li>Tomar a decisão como unidade permite mostrar as alternativas lado a lado, com a regra que cada uma aciona e a fonte da sugestão. Neste cenário, o que pesa é julgamento e regra, não contexto.</li>
          </ul>
        </div>
        <div>
          <h2 className={s.h3}>Do que abrimos mão</h2>
          <ul className={s.list}>
            <li><b>Contexto da estadia</b> (o forte do B): a decisão mostra uma linha por serviço e o pedido original. Ajuda, mas não substitui ver os dias.</li>
            <li><b>Orientar com naturalidade</b> (o forte do C): controles e campos são mais lentos que uma frase, em troca de previsibilidade.</li>
            <li><b>Hóspedes sem problema somem</b>: “A Aurelia está cuidando” mantém o resto do hotel a um clique, não à vista.</li>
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
        <ul className={s.list}>
          <li><b>Uma fila pode virar máquina de aprovar.</b> Só chegam a ela decisões de julgamento, e a concierge muda a abordagem da Aurelia no próprio rascunho, sem etapas extras.</li>
          <li><b>A fila depende do prazo que a Aurelia calcula.</b> Um “decidir até” errado esconde um problema. Por isso ele aparece com a origem (a pré-reserva vence qui 18:00), e a janela de 48 h para o hóspede responder é uma hipótese deste cenário.</li>
          <li><b>Dependências entre hóspedes não aparecem.</b> Dois pedidos pelo mesmo barco seriam dois itens separados.</li>
          <li><b>A ordem é simples de propósito.</b> Segurança primeiro, depois o tempo que resta para corrigir. Uma pontuação escondida talvez ordenasse melhor, mas a concierge não teria como contestá-la.</li>
        </ul>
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
