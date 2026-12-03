import { Link } from 'react-router';
import { SiteFrame } from './Site';
import s from './Site.module.css';

export default function Home() {
  return (
    <SiteFrame next={{ to: '/explore', label: 'Start with three concepts' }}>
      <section className={s.hero}>
        <div className="t-label">Aurelia · AI concierge for luxury hotels</div>
        <h1 className={s.display}>Aurelia operates. The concierge judges.</h1>
        <p className={s.lede}>
          Aurelia's agents already handle the routine: transfers, bookings, supplier follow-ups. What's left for the
          concierge is judgment. This work designs the moments where that judgment is needed, for one shift with
          40 guests and one VIP couple whose Sunday boat no longer fits their conditions.
        </p>
      </section>

      <section className={s.three}>
        <div>
          <div className={s.num}>1</div>
          <h2 className={s.h2}>Show only what needs judgment</h2>
          <p>Three items need Sofia this morning, ordered by a rule she can read. The 31 things Aurelia handled overnight stay one click away.</p>
        </div>
        <div>
          <div className={s.num}>2</div>
          <h2 className={s.h2}>Let her teach what the AI can't know</h2>
          <p>Sofia remembers it's their 10th anniversary. She says it once; the recommendation and the message change. The budget doesn't.</p>
        </div>
        <div>
          <div className={s.num}>3</div>
          <h2 className={s.h2}>Hand the work back with a visible plan</h2>
          <p>After she sends, Aurelia shows who owns each next step, when it happens, and exactly when Sofia will be needed again.</p>
        </div>
      </section>

      <section className={s.howto}>
        <h2 className={s.h2}>How to read this</h2>
        <ol className={s.steps}>
          <li><Link to="/explore">Explore</Link><span>Three concepts that change the unit of work, not the style.</span></li>
          <li><Link to="/decide">Decide</Link><span>Why the decision queue, what it costs, and what would make me switch.</span></li>
          <li><Link to="/prototype">Prototype</Link><span>Tuesday morning in three moments: Discover, Intervene, Continue. Press <kbd>A</kbd> for design notes.</span></li>
        </ol>
        <p className={s.small}>Designed for desktop at 1440 px and wider. Hotel, guests and suppliers are fictional; the scenario rules come from the brief.</p>
      </section>
    </SiteFrame>
  );
}
