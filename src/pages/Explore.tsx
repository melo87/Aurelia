import { SiteFrame } from './Site';
import s from './Site.module.css';

interface Concept {
  key: string; name: string; unit: string; entry: string; img: string;
  how: string[]; best: string[]; weak: string[];
}

const concepts: Concept[] = [
  {
    key: 'A', name: 'Decision queue', unit: 'A decision', entry: '“Needs you”',
    img: '/concepts/concept-a-decision-queue.svg',
    how: [
      'The shift opens on a short list of decisions, not guests. Only what needs judgment rises; what Aurelia handled and what it is waiting on sit as two collapsed lines.',
      'The order is a rule written on screen: due within 2 hours first, then by risk, then by time left. Each item says why it is there and when it must be decided.',
      'Opening an item turns the screen into a decision sheet: why it reached her, the options and the rule each triggers, the recommendation with its source, Add what you know, the draft, and a Send button that states its consequence.',
      'Once sent, the item leaves the queue and Aurelia’s plan takes its place.',
    ],
    best: [
      'Volume is high and most decisions are independent (40 guests, about 6 exceptions a shift).',
      'The concierge’s scarce resource is attention, and “what needs me now?” is the first question.',
    ],
    weak: [
      'A decision depends on the rest of the stay: the queue slices one guest into separate items.',
      'Guests with no exception are invisible, which can feel like losing touch with the house.',
    ],
  },
  {
    key: 'B', name: 'Guest dossier', unit: 'A stay', entry: 'Every guest, every day',
    img: '/concepts/concept-b-guest-dossier.svg',
    how: [
      'A board of all 40 guests as rows over the next 7 days. Each stay is a bar; flags sit on the day they affect (filled = needs you, outline = Aurelia is on it).',
      'Opening a guest shows the dossier: What we know, with sources, beside the stay as a day-by-day itinerary.',
      'The boat decision lives inside Sunday. Adding the anniversary updates Sunday and Saturday’s spa at once.',
    ],
    best: [
      'Few guests, high touch: a small property or a butler with 8–12 VIPs.',
      'Requests are linked across days: an anniversary weekend, a wedding party.',
    ],
    weak: [
      'At 40 guests Sofia has to scan a grid to find the 3 things that need her.',
      'Deadlines outside the stay (the hold ends Thursday, before they arrive) are easy to miss.',
    ],
  },
  {
    key: 'C', name: 'Shift briefing', unit: 'A conversation', entry: 'A written handover',
    img: '/concepts/concept-c-shift-briefing.svg',
    how: [
      'Aurelia writes the shift brief like a handover note: what needs Sofia, in order, in plain sentences, each with its source.',
      'Sofia answers in her own words (“Lead with B. Sunday is their 10th anniversary”). Aurelia saves the fact, rewrites the draft, shows what changed, and offers next steps as replies.',
      'She can ask anything instead of navigating.',
    ],
    best: [
      'Handover between concierges, or a night manager covering several properties.',
      'Ambiguous cases that need back-and-forth more than a choice between fixed options; voice or mobile.',
    ],
    weak: [
      'Comparing options and checking rules: prose hides structure, and a long thread buries the deadline.',
      'Trust: a fluent paragraph can sound more certain than the facts behind it.',
    ],
  },
];

export default function Explore() {
  return (
    <SiteFrame next={{ to: '/decide', label: 'Decide between them' }}>
      <section className={s.intro}>
        <div className="t-label">Explore · three concepts</div>
        <h1 className={s.title}>Three ways to meet the same morning</h1>
        <p className={s.lede}>
          Each concept changes the unit of work and the entry point, not the style. All three obey the same scenario
          rules (only Sofia sends; options A and B both need the guest; no hotel budget) and the same autonomy map.
        </p>
      </section>

      <table className={s.matrix}>
        <thead><tr><th /><th>A · Decision queue</th><th>B · Guest dossier</th><th>C · Shift briefing</th></tr></thead>
        <tbody>
          <tr><th>Unit of work</th><td>A decision</td><td>A stay</td><td>A conversation</td></tr>
          <tr><th>Entry point</th><td>What needs me now</td><td>Every guest, every day</td><td>A written handover</td></tr>
          <tr><th>Organised by</th><td>Urgency and risk</td><td>Guest and calendar</td><td>Narrative order</td></tr>
          <tr><th>Concierge teaches by</th><td>Add what you know, on the decision</td><td>Editing the profile</td><td>Saying it in her own words</td></tr>
          <tr><th>Scales to 40 guests</th><td>Best</td><td>Weakest</td><td>Medium</td></tr>
          <tr><th>Shows the whole stay</th><td>Weakest</td><td>Best</td><td>Medium</td></tr>
        </tbody>
      </table>

      {concepts.map((c) => (
        <section key={c.key} className={s.concept} id={`concept-${c.key.toLowerCase()}`}>
          <div className={s.conceptHead}>
            <span className={s.conceptKey}>{c.key}</span>
            <div>
              <h2 className={s.h1}>{c.name}</h2>
              <div className={s.meta}>Unit of work: {c.unit} · Entry point: {c.entry}</div>
            </div>
          </div>
          <figure className={s.figure}>
            <img src={c.img} alt={`Concept ${c.key}, ${c.name}: low-fidelity wireframe`} width={1440} height={900} loading="lazy" />
          </figure>
          <div className={s.cols}>
            <div>
              <h3 className={s.h3}>How it works</h3>
              <ul className={s.list}>{c.how.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div>
              <h3 className={s.h3}>Best when</h3>
              <ul className={s.list}>{c.best.map((t) => <li key={t}>{t}</li>)}</ul>
              <h3 className={s.h3}>Weak when</h3>
              <ul className={s.list}>{c.weak.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          </div>
        </section>
      ))}
    </SiteFrame>
  );
}
