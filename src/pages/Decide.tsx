import { SiteFrame } from './Site';
import s from './Site.module.css';

const rows: [string, string, string, string][] = [
  ['What needs me now?', 'Answered on arrival: 3 items, ordered by a visible rule', 'Must scan 40 rows for flags', 'Answered, but in prose; order and deadlines are harder to scan'],
  ['Judgment and rules', 'Options side by side, each with the condition it breaks and the rule it triggers', 'Options live inside one day; little room to compare', 'Rules stated in sentences; easy to miss which option needs what'],
  ['Teaching the AI', 'Add what you know, on the decision; saved to the profile', 'Best: the profile is the screen', 'Most natural: say it in your own words'],
  ['Whole-stay context', 'Weakest on its own', 'Best', 'Medium'],
  ['After sending', 'The item leaves; Aurelia’s plan takes its place', 'Plan scattered across days', 'Plan as a reply; scrolls away'],
  ['Craft risk', 'Can look like a SaaS inbox; earned through type and restraint', 'Calendar grids get busy', 'Chat UI pulls toward a generic AI product'],
];

const autonomy: [string, string, string][] = [
  ['Acts', 'Contact suppliers, check availability, follow up every 3 h, book routine services within the guest’s limits, place a free hold.', 'Reversible, no commitment beyond what the guest asked for.'],
  ['Acts, then tells', 'Book an equivalent spa fallback if the provider is silent past Wed 12:00; order the queue; save a fact the concierge teaches.', 'The plan changed, so the concierge should know, but nothing needs her.'],
  ['Proposes', 'Which option to lead with, the tone of the message, every draft to the guest.', 'Taste and relationship calls. Only the concierge sends.'],
  ['Guest decides', 'Book A (shared instead of private) or B (€1,400, above their €1,000).', 'Changes what they asked for, or spends beyond their limit.'],
  ['Never', 'Discounts, upgrades or extras to close the €400 gap.', 'No hotel discretionary budget.'],
];

export default function Decide() {
  return (
    <SiteFrame next={{ to: '/prototype', label: 'See it in the prototype' }}>
      <section className={s.intro}>
        <div className="t-label">Decide</div>
        <h1 className={s.title}>A decision queue as the way in, with the guest’s stay inside each decision</h1>
        <p className={s.lede}>
          Sofia starts from what needs her. When she opens the Hartleys’ boat, she sees what we know about them and
          their whole stay without leaving the decision.
        </p>
      </section>

      <table className={`${s.matrix} ${s.matrixWide}`}>
        <thead><tr><th /><th className={s.chosenCol}>A · Decision queue <span className={s.chosenTag}>Chosen</span></th><th>B · Guest dossier</th><th>C · Shift briefing</th></tr></thead>
        <tbody>
          {rows.map(([k, a, b, c]) => (
            <tr key={k}><th>{k}</th><td className={s.chosenCol}>{a}</td><td>{b}</td><td>{c}</td></tr>
          ))}
        </tbody>
      </table>

      <section className={s.cols3}>
        <div>
          <h2 className={s.h3}>Why A</h2>
          <ul className={s.list}>
            <li>The concierge’s scarcest resource is attention, not information. With 40 guests and about 6 exceptions a shift, the first screen has to answer “what needs me now?” in five seconds.</li>
            <li>The order is a rule anyone can read and challenge, so the queue earns trust instead of asking for it.</li>
            <li>It is the shape of mature AI work tools: agents prepare, a professional reviews a queue of decisions, each with its evidence, and approves.</li>
          </ul>
        </div>
        <div>
          <h2 className={s.h3}>What we give up, and how we pay it back</h2>
          <ul className={s.list}>
            <li><b>Whole-stay context</b> (B’s strength): each decision opens with the stay in one line per service and the guest’s request, with the phrases Aurelia relied on.</li>
            <li><b>Natural teaching</b> (C’s strength): Add what you know takes free text, and Aurelia shows what the fact changes and what it doesn’t.</li>
            <li><b>Calm guests disappear</b>: “Aurelia is handling” keeps the rest of the house one click away.</li>
          </ul>
        </div>
        <div>
          <h2 className={s.h3}>I would switch if…</h2>
          <ul className={s.list}>
            <li><b>to B</b>, if each concierge had 8–12 VIPs and requests were mostly linked across days, or arrival prep mattered more than live problems.</li>
            <li><b>to C</b>, if the main moment were handover between shifts, or the concierge worked by voice or on a phone.</li>
            <li><b>to a deadline radar</b>, if most exceptions were holds and payment windows rather than choices, so time became the unit of work.</li>
          </ul>
        </div>
      </section>

      <section className={s.tradeoffs}>
        <h2 className={s.h3}>Trade-offs we accept</h2>
        <p>A queue can turn the concierge into an approval machine. Only judgment calls reach it, and each one shows why it is hers, so rubber-stamping is visible. The ranking rule is simple on purpose: a smarter hidden score might order better, but the concierge couldn’t argue with it.</p>
      </section>

      <section className={s.autonomy}>
        <div className="t-label">How much Aurelia does on its own</div>
        <h2 className={s.h1}>One rule: the cost of a mistake, and whether it can be undone</h2>
        <table className={s.matrix}>
          <thead><tr><th>Level</th><th>In this scenario</th><th>Why</th></tr></thead>
          <tbody>
            {autonomy.map(([lvl, what, why]) => <tr key={lvl}><th>{lvl}</th><td>{what}</td><td>{why}</td></tr>)}
          </tbody>
        </table>
      </section>
    </SiteFrame>
  );
}
