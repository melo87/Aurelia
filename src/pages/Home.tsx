import { Link } from 'react-router';
import { SiteFrame } from './Site';
import s from './Site.module.css';

export default function Home() {
  return (
    <SiteFrame next={{ to: '/explore', label: 'Comece pelos três conceitos' }}>
      <section className={s.hero}>
        <div className="t-label">Aurelia · concierge com IA para hotéis de luxo</div>
        <h1 className={s.display}>A Aurelia opera. A concierge julga.</h1>
        <p className={s.lede}>
          Os agentes da Aurelia já cuidam da rotina: transfers, reservas, contato com fornecedores. O que sobra para a
          concierge, aqui a Sofia, é julgamento. Este trabalho desenha os três momentos em que ele entra: uma terça de
          manhã, 40 hóspedes e um casal VIP cujo barco de domingo já não cabe nas condições que eles deram.
        </p>
      </section>

      <section className={s.three}>
        <div>
          <div className={s.num}>1</div>
          <h2 className={s.h2}>Entender: mostrar só o que exige julgamento</h2>
          <p>Três decisões precisam da Sofia hoje: segurança primeiro, depois o que deixa de ter conserto antes. As 31 tarefas que a Aurelia concluiu durante a noite ficam a um clique.</p>
        </div>
        <div>
          <div className={s.num}>2</div>
          <h2 className={s.h2}>Intervir: orientar a IA com o que só ela sabe</h2>
          <p>A Sofia lembra que é o aniversário de 10 anos de casamento deles. A sugestão e a mensagem mudam; o orçamento, não. Ela ajusta a abordagem e é quem envia. Guardar o fato no perfil é uma segunda decisão.</p>
        </div>
        <div>
          <div className={s.num}>3</div>
          <h2 className={s.h2}>Continuar: devolver o trabalho para a Aurelia</h2>
          <p>Depois do envio, três respostas: o que está pendente, o que a Aurelia está fazendo e quando a Sofia volta a agir. O resto do plano fica recolhido.</p>
        </div>
      </section>

      <section className={s.howto}>
        <h2 className={s.h2}>Como ler este trabalho</h2>
        <ol className={s.steps}>
          <li><Link to="/explore">Explorar</Link><span>Três conceitos que mudam a unidade de trabalho, não o estilo, e quando cada um seria a melhor escolha.</span></li>
          <li><Link to="/decide">Decidir</Link><span>Por que a fila de decisões, onde ela perde, o que me faria trocar e o que a Aurelia faz sozinha.</span></li>
          <li><Link to="/fundamentos">Fundamentação</Link><span>As decisões de interação de cada momento, uma linha cada, com links para abrir aquele momento na Aurelia.</span></li>
          <li><Link to="/aurelia">A Aurelia</Link><span>O produto, sem roteiro: o turno da Sofia numa terça de manhã. Navegue como ela; o selo Demonstração diz o que está aberto.</span></li>
        </ol>
        <p className={s.small}>Pensado para desktop a partir de 1440 px. Hotel, hóspedes e fornecedores são fictícios. As regras vêm do briefing; o que eu supus está marcado como hipótese onde aparece.</p>
      </section>
    </SiteFrame>
  );
}
