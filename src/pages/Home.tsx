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
          <p>Três itens precisam da Sofia nesta manhã, em uma ordem definida por uma regra que ela consegue ler. As 31 coisas que a Aurelia resolveu durante a noite ficam a um clique.</p>
        </div>
        <div>
          <div className={s.num}>2</div>
          <h2 className={s.h2}>Deixar que ela ensine o que a IA não tem como saber</h2>
          <p>A Sofia lembra que é o aniversário de 10 anos de casamento deles. Ela diz isso uma vez; a recomendação e a mensagem mudam. O orçamento, não.</p>
        </div>
        <div>
          <div className={s.num}>3</div>
          <h2 className={s.h2}>Devolver o trabalho com um plano visível</h2>
          <p>Depois do envio, a Aurelia mostra quem é responsável por cada próximo passo, quando ele acontece e exatamente quando a Sofia vai ser chamada de novo.</p>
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
