import { SiteFrame } from './Site';
import s from './Site.module.css';

interface Concept {
  key: string; name: string; unit: string; entry: string; img: string;
  how: string[]; best: string[]; weak: string[];
}

const concepts: Concept[] = [
  {
    key: 'A', name: 'Fila de decisões', unit: 'Uma decisão', entry: '“Precisa de você”',
    img: '/concepts/concept-a-decision-queue.svg',
    how: [
      'O turno abre com uma lista curta de decisões, não de hóspedes. Só sobe o que exige julgamento; o que a Aurelia resolveu e o que ela está aguardando ficam num painel ao lado, “Com a Aurelia”.',
      'Segurança vem primeiro; o resto segue o último momento em que ainda dá para corrigir. Cada item diz por que está ali e até quando decidir.',
      'Abrir um item vira uma ficha de decisão: por que chegou até ela, as opções com a regra que cada uma aciona, a sugestão da Aurelia com a fonte, um campo “Adicione o que você sabe” e o rascunho, com um Enviar que diz a consequência.',
      'Depois do envio, o item sai da fila e o caso mostra o que a Aurelia acompanha e quando volta para a concierge.',
    ],
    best: [
      'O volume é alto e a maioria das decisões é independente (40 hóspedes, cerca de 6 exceções por turno).',
      'O recurso escasso da concierge é a atenção, e “o que precisa de mim agora?” é a primeira pergunta.',
    ],
    weak: [
      'Uma decisão depende do resto da estadia: a fila fatia um hóspede em itens separados.',
      'Hóspedes sem exceção ficam invisíveis, o que pode dar a sensação de perder o pulso do hotel.',
    ],
  },
  {
    key: 'B', name: 'Dossiê do hóspede', unit: 'Uma estadia', entry: 'Todos os hóspedes, todos os dias',
    img: '/concepts/concept-b-guest-dossier.svg',
    how: [
      'Um painel com os 40 hóspedes em linhas ao longo dos próximos 7 dias. Cada estadia é uma barra; os alertas ficam no dia que afetam (cheio = precisa de você, contorno = a Aurelia está cuidando).',
      'Abrir um hóspede mostra o dossiê: O que sabemos, com fontes, ao lado da estadia como roteiro dia a dia.',
      'A decisão do barco mora dentro do domingo. Adicionar o aniversário dá contexto ao domingo e ao spa de sábado de uma vez; mudar o tratamento continua sendo decisão da concierge.',
    ],
    best: [
      'Poucos hóspedes, muito contato: um hotel pequeno ou um mordomo com 8–12 VIPs.',
      'Pedidos ligados entre dias: um fim de semana de aniversário, um casamento.',
    ],
    weak: [
      'Com 40 hóspedes, a Sofia precisa varrer uma grade para achar as 3 coisas que precisam dela.',
      'Prazos fora da estadia (a pré-reserva vence na quinta, antes de eles chegarem) passam despercebidos com facilidade.',
    ],
  },
  {
    key: 'C', name: 'Briefing do turno', unit: 'Uma conversa', entry: 'Uma passagem de turno escrita',
    img: '/concepts/concept-c-shift-briefing.svg',
    how: [
      'A Aurelia escreve o briefing do turno como uma nota de passagem de turno: o que precisa da Sofia, em ordem, em frases simples, cada uma com a fonte.',
      'A Sofia responde com as próprias palavras (“Começa pela B. Domingo eles fazem 10 anos de casados”). A Aurelia usa o fato neste caso, reescreve o rascunho, mostra o que mudou e oferece os próximos passos como respostas, entre eles guardar no perfil.',
      'Ela pode perguntar qualquer coisa em vez de navegar.',
    ],
    best: [
      'Passagem de turno entre concierges, ou um gerente noturno cobrindo vários hotéis.',
      'Casos ambíguos que pedem ida e volta mais do que escolher entre opções fixas; voz ou celular.',
    ],
    weak: [
      'Comparar opções e checar regras: a prosa esconde a estrutura, e uma conversa longa enterra o prazo.',
      'Confiança: um parágrafo fluente pode soar mais certo do que os fatos por trás dele.',
    ],
  },
];

export default function Explore() {
  return (
    <SiteFrame next={{ to: '/decide', label: 'Decidir entre eles' }}>
      <section className={s.intro}>
        <div className="t-label">Explorar · três conceitos</div>
        <h1 className={s.title}>Três jeitos de encarar a mesma manhã</h1>
        <p className={s.lede}>
          Cada conceito muda a unidade de trabalho e o ponto de entrada, não o estilo. Os três seguem as mesmas regras do
          cenário (só a Sofia envia; as opções A e B dependem do hóspede; sem verba do hotel) e o mesmo mapa de autonomia, detalhado em Decidir.
        </p>
      </section>

      <table className={s.matrix}>
        <thead><tr><th /><th>A · Fila de decisões</th><th>B · Dossiê do hóspede</th><th>C · Briefing do turno</th></tr></thead>
        <tbody>
          <tr><th>Unidade de trabalho</th><td>Uma decisão</td><td>Uma estadia</td><td>Uma conversa</td></tr>
          <tr><th>Ponto de entrada</th><td>O que precisa de mim agora</td><td>Todos os hóspedes, todos os dias</td><td>Uma passagem de turno escrita</td></tr>
          <tr><th>Organizado por</th><td>Segurança, depois prazo para corrigir</td><td>Hóspede e calendário</td><td>Ordem narrativa</td></tr>
          <tr><th>A concierge ensina</th><td>Na própria decisão (“Adicione o que você sabe”)</td><td>Editando o perfil</td><td>Dizendo com as próprias palavras</td></tr>
          <tr><th>Escala para 40 hóspedes</th><td>Melhor</td><td>Mais fraco</td><td>Médio</td></tr>
          <tr><th>Mostra a estadia inteira</th><td>Mais fraco</td><td>Melhor</td><td>Médio</td></tr>
        </tbody>
      </table>

      {concepts.map((c) => (
        <section key={c.key} className={s.concept} id={`concept-${c.key.toLowerCase()}`}>
          <div className={s.conceptHead}>
            <span className={s.conceptKey}>{c.key}</span>
            <div>
              <h2 className={s.h1}>{c.name}</h2>
              <div className={s.meta}>Unidade de trabalho: {c.unit} · Ponto de entrada: {c.entry}</div>
            </div>
          </div>
          <figure className={s.figure}>
            <img src={c.img} alt={`Conceito ${c.key}, ${c.name}: wireframe de baixa fidelidade`} width={1440} height={900} loading="lazy" />
          </figure>
          <div className={s.cols}>
            <div>
              <h3 className={s.h3}>Como funciona</h3>
              <ul className={s.list}>{c.how.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div>
              <h3 className={s.h3}>Melhor quando</h3>
              <ul className={s.list}>{c.best.map((t) => <li key={t}>{t}</li>)}</ul>
              <h3 className={s.h3}>Fraco quando</h3>
              <ul className={s.list}>{c.weak.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        </section>
      ))}
    </SiteFrame>
  );
}
