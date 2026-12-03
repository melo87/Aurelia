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
          Os agentes da Aurelia já cuidam da rotina: transfers, reservas, cobranças a fornecedores. O que sobra para a
          concierge é julgamento. Este trabalho desenha os momentos em que esse julgamento é necessário, em um turno com
          40 hóspedes e um casal VIP cujo barco de domingo já não cabe nas condições que eles deram.
        </p>
      </section>

      <section className={s.three}>
        <div>
          <div className={s.num}>1</div>
          <h2 className={s.h2}>Mostrar só o que exige julgamento</h2>
          <p>Três decisões precisam da Sofia hoje: segurança primeiro, depois o que deixa de ter conserto antes. As 31 tarefas que a Aurelia concluiu durante a noite ficam a um clique.</p>
        </div>
        <div>
          <div className={s.num}>2</div>
          <h2 className={s.h2}>Deixar que ela oriente a IA com o que só ela sabe</h2>
          <p>A Sofia lembra que é o aniversário de 10 anos de casamento deles. A sugestão e a mensagem mudam; o orçamento, não. Ela muda a abordagem da Aurelia e decide se o fato fica no perfil.</p>
        </div>
        <div>
          <div className={s.num}>3</div>
          <h2 className={s.h2}>Devolver o trabalho para a Aurelia</h2>
          <p>Depois do envio, três respostas: o que está pendente, o que a Aurelia está fazendo e quando a Sofia volta a agir. O resto do plano fica recolhido.</p>
        </div>
      </section>

      <section className={s.howto}>
        <h2 className={s.h2}>Como ler este trabalho</h2>
        <ol className={s.steps}>
          <li><Link to="/explore">Explorar</Link><span>Três conceitos que mudam a unidade de trabalho, não o estilo.</span></li>
          <li><Link to="/decide">Decidir</Link><span>Por que a fila de decisões, quanto ela custa e o que me faria trocar.</span></li>
          <li><Link to="/prototype">Protótipo</Link><span>Terça de manhã nos três momentos pedidos no briefing: Entender, Intervir, Continuar. Aperte <kbd>A</kbd> para ver as notas de design.</span></li>
        </ol>
        <p className={s.small}>Pensado para desktop a partir de 1440 px. Hotel, hóspedes e fornecedores são fictícios; as regras do cenário vêm do briefing.</p>
      </section>
    </SiteFrame>
  );
}
