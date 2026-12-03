// /style — validates Visual Direction V3.2 (craft pass) with the real fonts and real scenario data.
// Internal: not linked from the site; hide or remove before sending.
// ?state=before | after  → Hartley case before / after Sofia records the anniversary (Moment 2).
import { useSearchParams } from 'react-router';
import s from './Style.module.css';
import {
  anniversaryFact, boatOptions, budgetCapEur, exceptions, guestById, handledOvernight, minutesLeft,
  needsYouNow, rankExceptions, RANKING_RULE, recommendation, waitingOnSuppliers, guests,
} from '../data/scenario';

const eur = (n: number) => `€${n.toLocaleString('en-US')}`;
const due = (iso: string) => {
  const m = minutesLeft(iso);
  if (m <= 120) return `in ${Math.floor(m / 60)} h ${m % 60}`;
  const d = new Date(iso);
  return `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.toTimeString().slice(0, 5)}`;
};

const swatches: [string, string][] = [
  ['Forest', '#123f34'], ['Ivory', '#f7f7f2'], ['White', '#ffffff'], ['Ink', '#202822'],
  ['Muted', '#575d58'], ['Sage', '#e6eee8'], ['Copper', '#985139'], ['Alert', '#f8eae4'],
];

export default function Style() {
  const [params] = useSearchParams();
  const after = params.get('state') === 'after';

  const ranked = rankExceptions();
  const now = ranked.filter((e) => needsYouNow(e));
  const later = exceptions.length - now.length;
  const [optA, optB] = boatOptions;
  const rec = after ? recommendation.after : recommendation.before;

  return (
    <div className={s.page}>
      <aside className={s.spec}>
        <div>
          <div className="t-label">Visual direction V3.2 · craft pass</div>
          <div className={s.word} style={{ marginTop: 16 }}>Aurelia</div>
        </div>
        <div>
          <h1 className={s.hero}>Quiet intelligence for exceptional stays.</h1>
          <p className={s.lede}>Editorial character, operational clarity.</p>
        </div>

        <div>
          <div className="t-label">Typography · two families</div>
          <div className={s.pair}>
            <span className={s.aaSerif}>Aa</span>
            <div>
              <b className={s.b}>Source Serif 4 Light · 300</b>
              <div className={s.small}>Titles and the shift synthesis only. No synthetic bold, no italic in product screens.</div>
            </div>
            <span className={s.aaSans}>Aa</span>
            <div>
              <b className={s.b}>Inter · 400 / 500</b>
              <div className={s.small}>Everything you read to act: options, prices, times, states, Aurelia's reasoning. 600 only on the primary action.</div>
            </div>
          </div>
          <div className={s.scale}>
            <span>Serif 40/48</span><span>shift synthesis</span>
            <span>Serif 36/44</span><span>case title</span>
            <span>Inter 20/28 · 500</span><span>guest</span>
            <span>Inter 16/24 · 500</span><span>option, section</span>
            <span>Inter 14/20 · 400</span><span>body, reasoning</span>
            <span>Inter 13/20 · 400</span><span>meta, sources</span>
            <span>Inter 12/16 · 500</span><span>labels, caps +0.06em</span>
            <span>Inter 28/32 · 500</span><span>price, tabular</span>
          </div>
        </div>

        <div>
          <div className="t-label">State grammar</div>
          <div className={s.grammar}>
            <div className={s.gRow}><span className={s.gNeeds}>● Needs you</span><span className={s.small}>copper, with a deadline; only a person can act</span></div>
            <div className={s.gRow}><span className={s.gAuto}>✓ Aurelia handled</span><span className={s.small}>forest, past tense; nothing to do</span></div>
            <div className={s.gRow}><span className={s.gAuto}>○ Aurelia following up</span><span className={s.small}>forest, in progress; not your task</span></div>
            <div className={s.gRow}><span className={s.recTag}>Aurelia recommends</span><span className={s.small}>a suggestion; never pre-selects</span></div>
            <div className={s.gRow}><span className={s.chosen}>● Chosen</span><span className={s.small}>a person's decision; 2 px outline</span></div>
          </div>
        </div>

        <div>
          <div className="t-label">Colour · unchanged</div>
          <div className={s.swatches}>
            {swatches.map(([n, c]) => (
              <div key={n}><div className={s.sw} style={{ background: c }} /><div className={s.swName}>{n}</div></div>
            ))}
          </div>
        </div>
        <div className={s.rules}>
          <div><b>Space before lines.</b> Group by spacing first; a 1 px outline only where it makes a unit easier to scan and compare.</div>
          <div><b>Equal things look equal.</b> Options share one structure; the recommendation is a tag, not a different card.</div>
          <div><b>Serif never</b> on prices, times, states, reasoning or anything you act on.</div>
        </div>
      </aside>

      <section className={s.app}>
        <nav className={s.nav}>
          <span className={s.navWord}>Aurelia</span>
          <span className={s.navOn}>Concierge</span>
          <span className={s.navItem}>Guests</span>
          <span className={s.navItem}>Operations</span>
          <span className={s.hotel}>Palazzo Lumen · Sofia Marchetti</span>
        </nav>

        <div className={s.work}>
          <div className={s.rail}>
            <div className={s.meta}>Tuesday · morning shift · 09:10</div>
            <h2 className={s.shiftTitle}>{now.length} need your attention</h2>
            <div className={s.meta}>{guests.length} guests in house or arriving this week</div>

            <div className={s.railSection}>
              <div className={s.railHead}>
                <span className={`t-label ${s.copper}`}>Needs you · {now.length}</span>
              </div>
              <div className={s.ruleText}>{RANKING_RULE}</div>
              <ul className={s.queue}>
                {now.map((e) => {
                  const g = guestById(e.guestId);
                  const on = e.guestId === 'hartley';
                  return (
                    <li key={e.id} className={`${s.item} ${on ? s.itemOn : ''}`}>
                      <span className={s.itemName}>{g.name}</span>
                      <span className={s.due}>{due(e.actBy)}</span>
                      <span className={s.itemWhy}>{g.room ? `Room ${g.room}` : 'Arriving Fri'} · {e.title}</span>
                    </li>
                  );
                })}
              </ul>
              <div className={s.laterRow}>Later this week · {later}</div>
            </div>

            <div className={s.railSection}>
              <div className={`t-label ${s.forest}`}>Aurelia is handling</div>
              <div className={s.autoList}>
                <span className={s.gAuto}>✓</span><span>{handledOvernight.length} actions done overnight</span>
                <span className={s.gAuto}>○</span><span>{waitingOnSuppliers.length} waiting on suppliers, following up</span>
              </div>
            </div>
          </div>

          <article className={s.case}>
            <div className={s.caseTop}>
              <span className={`t-label ${s.copper}`}>● Needs you · guest must-have</span>
              <span className={s.hold}>Hold on B ends Thu 18:00 · in 2 days</span>
            </div>
            <h1 className={s.title}>Sunday sunset boat</h1>
            <div className={s.guest}>James &amp; Claire Hartley</div>
            <div className={s.meta}>Arriving Fri for 4 nights · returning guests, June 2024</div>
            <p className={s.why}>
              The private boat they asked for is unavailable. Option A keeps their budget but is shared; option B keeps
              it private but is {eur(optB.priceEur - budgetCapEur)} over their {eur(budgetCapEur)}. The guest has to choose.
            </p>

            <div className={s.stay}>
              <span className="t-label">The stay</span>
              <span><span className={s.gAuto}>✓</span> Transfer · Fri 14:20 <span className={s.owner}>confirmed by Aurelia</span></span>
              <span><span className={s.gAuto}>✓</span> Dinner · Sat 20:30 <span className={s.owner}>confirmed by Aurelia</span></span>
              <span><span className={s.gAuto}>○</span> Spa <span className={s.owner}>Aurelia following up with provider</span></span>
              <span className={s.copper}>● Boat · Sun <span className={s.owner}>needs you</span></span>
            </div>

            <div className={s.sectionHead}>
              <span className={s.sectionTitle}>Two options to present to the guest</span>
              <span className={s.meta}>Both go in the message. The guest decides.</span>
            </div>
            <div className={s.options}>
              {[optA, optB].map((o) => {
                const isRec = o.id === 'B';
                return (
                  <div key={o.id} className={s.opt}>
                    <div className={s.optHead}>
                      <span className="t-label">Option {o.id}</span>
                      {isRec && <span className={s.recTag}>Aurelia recommends leading with this</span>}
                    </div>
                    <div className={s.optName}>{o.name}</div>
                    <div className={s.price}>{eur(o.priceEur)}</div>
                    <dl className={s.facts}>
                      <dt>Budget</dt>
                      <dd>{o.priceEur <= budgetCapEur ? `Within their ${eur(budgetCapEur)}` : `${eur(o.priceEur - budgetCapEur)} over their ${eur(budgetCapEur)}`}</dd>
                      <dt>Privacy</dt>
                      <dd>{o.isPrivate ? 'Private · just the two of them' : 'Shared · up to 12 guests'}</dd>
                      <dt>Availability</dt>
                      <dd>{o.holdUntil ? 'Held free until Thu 18:00' : 'Open, not held'}</dd>
                      <dt>Needs</dt>
                      <dd className={s.needs}>{o.requires}</dd>
                    </dl>
                  </div>
                );
              })}
            </div>

            <div className={s.reason}>
              <div className={s.reasonHead}>
                <span className={`t-label ${s.forest}`}>Aurelia's recommendation</span>
                {after && <span className={s.updated}>Updated after your note · 09:14</span>}
              </div>
              <p className={s.reasonText}>
                Present both. Lead with B, because they asked for private and intimate
                {after ? <mark className={s.added}>, and Sunday is their 10th anniversary</mark> : null}.
              </p>
              <div className={s.based}>Based on: {rec.basedOn.join(' · ')}</div>
            </div>

            {after ? (
              <div className={s.fact}>
                <div className={s.factTop}>
                  <span className="t-label">Added by you · saved to guest profile</span>
                  <span className={s.meta}>09:14</span>
                </div>
                <div className={s.factLine}><b className={s.b}>{anniversaryFact.label}</b> · {anniversaryFact.value}</div>
                <div className={s.meta}>Source: {anniversaryFact.source}</div>
                <div className={s.changes}>
                  <div><span className="t-label">Changes</span><div>Recommendation · Draft frames B for the occasion · Future stays see it</div></div>
                  <div><span className="t-label">Does not change</span><div>{recommendation.doesNotChange.join(' · ')}</div></div>
                </div>
              </div>
            ) : (
              <div className={s.teach}>
                <label htmlFor="know">Add what you know</label>
                <div id="know" className={s.input}>Something about the guest that Aurelia doesn't have</div>
                <span className={s.teachHint}>Aurelia only uses what's in the request and the profile.</span>
              </div>
            )}

            <div className={s.actions}>
              <span className={s.consequence}>
                Only you can send. Aurelia keeps the hold on B until Thu 18:00 and drafts a reminder for you on Wed 18:00.
              </span>
              <button className={s.btn}>Edit draft</button>
              <button className={`${s.btn} ${s.btnPrimary}`}>Review message</button>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
