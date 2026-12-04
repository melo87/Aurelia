import { SiteFrame } from './Site';
import s from './Site.module.css';

// Honest on purpose: A loses where it should (stay context, linked requests, open-ended cases).
// Second field: the brief's evaluation criterion the row speaks to, when there is one.
const rows: [string, string, string, string, string][] = [
  ['O que precisa de mim hoje?', 'Simplicidade e interação', 'Respondido ao abrir: as decisões do dia, em ordem', 'Alertas ordenados, mas misturados ao calendário de 40 estadias', 'Respondido em prosa, na ordem certa; mais lento de escanear'],
  ['Comparar opções e regras', 'Julgamento e trade-offs', 'Opções lado a lado, com a mesma estrutura e a regra que cada uma aciona', 'As opções ficam dentro de um dia do roteiro; pouco espaço para comparar', 'Regras em frases; fácil perder qual opção exige o quê'],
  ['Orientar a IA', 'Colaboração humano-IA', 'Controles definidos: o fato, a abordagem, o tom, a edição. Previsível, menos livre', 'Editando o perfil; o efeito aparece nos dias da estadia', 'O melhor: uma frase faz tudo (“começa pela B, menciona o aniversário”)'],
  ['Contexto da estadia inteira', '', 'Parcial: painel com estadia, serviços e histórico, sem a visão por dia', 'O melhor', 'Médio'],
  ['Pedidos ligados entre dias', '', 'Fraco: a fila fatia o hóspede em itens separados', 'O melhor: um fato atualiza vários dias', 'Bom, se a Aurelia fizer a ligação'],
  ['Casos sem opções prontas', '', 'Fraco: pressupõe alternativas já preparadas', 'Médio', 'O melhor: pede ida e volta'],
  ['Depois do envio', '', 'O item sai; ficam as frentes que a Aurelia acompanha e as 4 situações em que volta para você', 'Plano espalhado pelos dias', 'Resposta na conversa; some na rolagem'],
  ['Risco visual', 'Craft visual', 'Pode parecer uma caixa de entrada de SaaS', 'Grades de calendário ficam carregadas', 'Chat puxa para um produto de IA genérico'],
];

const autonomy: [string, string, string][] = [
  ['Age', 'Contatar fornecedores, checar disponibilidade, insistir a cada 3 h, reservar serviços de rotina dentro do que o hóspede pediu, fazer e pedir extensão de uma pré-reserva sem custo.', 'Reversível, sem compromisso além do que o hóspede pediu.'],
  ['Age e avisa', 'Ordenar a fila. Se o spa seguir sem resposta, continuar cobrando e avisar a concierge; trocar o tratamento ou o lugar é decisão dela.', 'Ordem e atraso são informação. Mudar a experiência do hóspede não é rotina.'],
  ['Propõe', 'Como apresentar as alternativas, o tom, todo rascunho para o hóspede. Salvar um fato no perfil só quando a concierge pede.', 'Decisões de relacionamento. Só a concierge envia.'],
  ['Hóspede decide', 'Reservar a A (compartilhado em vez de privativo) ou a B (€1.400, acima da preferência de €1.000).', 'Muda o que eles pediram, ou gasta além do que preferem.'],
  ['Nunca', 'Descontos, upgrades ou extras para cobrir a diferença de €400.', 'Não existe verba discricionária do hotel.'],
];

export default function Decide() {
  return (
    <SiteFrame next={{ to: '/fundamentos', label: 'Como cada momento foi desenhado' }}>
      <section className={s.intro}>
        <div className="t-label">Decidir</div>
        <h1 className={s.title}>Uma fila de decisões como porta de entrada</h1>
        <p className={s.lede}>
          A Sofia começa pelo que precisa dela hoje. Ao abrir uma decisão, vê as alternativas, o essencial da estadia e
          a sugestão da Aurelia, e decide como apresentar ao hóspede. A fila não ganha em tudo: a tabela mostra onde ela perde.
        </p>
      </section>

      <table className={`${s.matrix} ${s.matrixWide}`}>
        <thead><tr><th /><th className={s.chosenCol}>A · Fila de decisões <span className={s.chosenTag}>Escolhido</span></th><th>B · Dossiê do hóspede</th><th>C · Briefing do turno</th></tr></thead>
        <tbody>
          {rows.map(([k, crit, a, b, c]) => (
            <tr key={k}><th>{k}{crit && <div className={s.meta}>{crit}</div>}</th><td className={s.chosenCol}>{a}</td><td>{b}</td><td>{c}</td></tr>
          ))}
        </tbody>
      </table>

      <section className={s.cols3}>
        <div>
          <h2 className={s.h3}>Por que A</h2>
          <ul className={s.list}>
            <li>Neste cenário, escolhi a decisão como unidade principal de trabalho. O briefing descreve supervisão por exceção: a Aurelia opera, a concierge acompanha cerca de 40 hóspedes e intervém quando precisa. É uma hipótese de produto, não uma regra: com outro volume ou outro tipo de pedido, a escolha muda (ao lado).</li>
            <li>O recurso escasso é a atenção, não a informação. A primeira tela precisa responder “o que precisa de mim hoje?” sem leitura.</li>
            <li>O contexto que muda este caso, o aniversário, não está em sistema nenhum: está na memória da Sofia. Nenhum dos três conceitos o mostraria. A fila põe o lugar de dizê-lo dentro da decisão, onde o efeito aparece na hora.</li>
          </ul>
        </div>
        <div>
          <h2 className={s.h3}>Do que abro mão</h2>
          <ul className={s.list}>
            <li><b>Contexto da estadia</b> (o forte do B): a ficha do caso mostra estadia, serviços, perfil e histórico num painel. Ajuda, mas não substitui ver os dias.</li>
            <li><b>Orientar com naturalidade</b> (o forte do C): controles e campos são mais lentos que uma frase, em troca de previsibilidade.</li>
            <li><b>Hóspedes sem problema somem</b>: “Com a Aurelia” mantém o resto do hotel a um clique, não à vista.</li>
          </ul>
        </div>
        <div>
          <h2 className={s.h3}>O que me faria trocar</h2>
          <ul className={s.list}>
            <li><b>Pelo B</b>, se cada concierge tivesse 8–12 VIPs e os pedidos fossem quase sempre ligados entre dias, ou se preparar chegadas importasse mais do que resolver problemas ao vivo.</li>
            <li><b>Pelo C</b>, se o momento principal fosse a passagem de turno, ou se a concierge trabalhasse por voz ou no celular.</li>
            <li><b>Por um radar de prazos</b> (um quarto conceito, não desenhado), se a maioria das exceções fosse pré-reservas e janelas de pagamento em vez de escolhas, e o tempo virasse a unidade de trabalho.</li>
          </ul>
        </div>
      </section>

      <section className={s.tradeoffs}>
        <h2 className={s.h3}>Riscos que aceito</h2>
        <ul className={s.list}>
          <li><b>Uma fila pode virar máquina de aprovar.</b> Só sobe o que exige julgamento, cada item diz por que chegou até a Sofia, e o Enviar nomeia o que põe em movimento. Isso reduz o risco, não o elimina; em produção, eu acompanharia quantas mensagens saem sem nenhuma edição.</li>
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
