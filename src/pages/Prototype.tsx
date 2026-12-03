// /prototype — the three moments of the Hartley story, concept A (decision queue).
// State lives in the URL so every moment opens directly:
//   ?step=discover | case | draft | plan   &note=1   &tone=mention|surprise
import { Fragment, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import s from './Prototype.module.css';
import {
  anniversaryFact, boatOptions, budgetCapEur, draft, guestById, guestRequest, guests,
  handledOvernight, hartleyProfile, minutesLeft, needsYouNow, plan, rankExceptions, RANKING_RULE,
  recommendation, relied, waitingOnSuppliers, type DraftParagraph, type Exception,
} from '../data/scenario';

type Step = 'discover' | 'case' | 'draft' | 'plan';
type Tone = 'mention' | 'surprise';

const eur = (n: number) => `€${n.toLocaleString('en-US')}`;
const clock: Record<Step, string> = { discover: '09:10', case: '09:18', draft: '09:22', plan: '09:24' };
const NOTE_TEXT = 'Sunday is their 10th wedding anniversary. James mentioned it during their 2024 stay.';

function relDue(iso: string) {
  const m = minutesLeft(iso);
  if (m < 24 * 60) return `in ${Math.floor(m / 60)} h ${m % 60} min`;
  if (m < 48 * 60) return `in ${Math.floor(m / 60)} h`;
  return `in ${Math.floor(m / 1440)} days`;
}
function absDue(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${d.toTimeString().slice(0, 5)}`;
}
const shortName = (guestId: string) => {
  const n = guestById(guestId).name;
  return n.endsWith('family') ? n : n.split(' ').pop()!;
};
const placeOf = (guestId: string) => {
  const g = guestById(guestId);
  return g.room ? `Room ${g.room}` : `Arriving ${absDue(g.arrival + 'T12:00').slice(0, 3)}`;
};

/* ─── Story bar: outside the product, lets a reviewer jump between moments ─── */
function StoryBar({ step, notesOn, onNotes }: { step: Step; notesOn: boolean; onNotes: () => void }) {
  const items: [Step, string, string][] = [
    ['discover', '1', 'Discover'], ['case', '2', 'Intervene'], ['plan', '3', 'Continue'],
  ];
  const active = step === 'draft' ? 'case' : step;
  return (
    <div className={s.story} aria-label="Story">
      <span className={s.storyLabel}>Prototype · Tuesday morning at Palazzo Lumen</span>
      <nav className={s.storySteps}>
        {items.map(([k, n, label]) => (
          <Link key={k} to={`?step=${k}${k === 'plan' ? '&note=1&tone=mention' : ''}`} className={`${s.storyStep} ${active === k ? s.storyOn : ''}`}>
            <span className={s.storyNum}>{n}</span>{label}
          </Link>
        ))}
      </nav>
      <button className={`${s.storyNotes} ${notesOn ? s.storyOn : ''}`} onClick={onNotes} aria-pressed={notesOn}>Design notes <kbd className={s.kbdDark}>A</kbd></button>
      <Link to="/" className={s.storyLink}>About this work</Link>
    </div>
  );
}

function AppNav() {
  return (
    <nav className={s.nav}>
      <span className={s.navWord}>Aurelia</span>
      <span className={s.navOn}>Concierge</span>
      <span className={s.navItem}>Guests</span>
      <span className={s.navItem}>Operations</span>
      <span className={s.hotel}>Palazzo Lumen · Sofia Marchetti</span>
    </nav>
  );
}

/* ─── Moment 1 · Discover ─────────────────────────────────────────────────── */
function Discover() {
  const ranked = rankExceptions();
  const now = ranked.filter((e) => needsYouNow(e));
  const later = ranked.filter((e) => !needsYouNow(e));
  const [showLater, setShowLater] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);

  return (
    <main className={s.discover}>
      <div className={s.meta}>Tuesday · morning shift · {clock.discover}</div>
      <h1 className={s.display}>{now.length} need your attention</h1>
      <p className={s.summary}>
        {guests.length} guests in house or arriving this week. Aurelia handled {handledOvernight.length} things overnight
        and is following up on {waitingOnSuppliers.length} more.
      </p>

      <section className={s.block}>
        <div className={s.blockHead}>
          <span className={`t-label ${s.copper}`}>● Needs you · {now.length}</span>
          <span className={s.meta}>{RANKING_RULE}</span>
        </div>
        <ol className={s.rows}>
          {now.map((e, i) => <QueueRow key={e.id} e={e} n={i + 1} />)}
        </ol>
        <button className={s.disclosure} aria-expanded={showLater} onClick={() => setShowLater(!showLater)}>
          {showLater ? '−' : '+'} {later.length} more, not urgent
        </button>
        {showLater && (
          <ol className={s.rows}>
            {later.map((e, i) => <QueueRow key={e.id} e={e} n={now.length + i + 1} quiet />)}
          </ol>
        )}
      </section>

      <section className={s.block}>
        <div className={s.blockHead}>
          <span className={`t-label ${s.forest}`}>Aurelia is handling</span>
          <span className={s.meta}>Visible so you can check it. Nothing here needs you.</span>
        </div>
        <div className={s.autoGrid}>
          <div className={s.autoCard}>
            <div className={s.autoTop}>
              <span className={s.autoTitle}><span className={s.forest}>✓</span> {handledOvernight.length} done since Mon 22:00</span>
              <button className={s.textBtn} aria-expanded={showLog} onClick={() => setShowLog(!showLog)}>{showLog ? 'Hide log' : 'View log'}</button>
            </div>
            <div className={s.meta}>Transfers, dinner bookings, supplier follow-ups</div>
            {showLog && (
              <ul className={s.log}>
                {handledOvernight.map((l) => (
                  <li key={l.at + l.guestId}><span className={s.logAt}>{l.at}</span><span>{guestById(l.guestId).name}</span><span className={s.muted}>{l.text}</span></li>
                ))}
              </ul>
            )}
          </div>
          <div className={s.autoCard}>
            <div className={s.autoTop}>
              <span className={s.autoTitle}><span className={s.forest}>○</span> {waitingOnSuppliers.length} waiting on suppliers</span>
              <button className={s.textBtn} aria-expanded={showWaiting} onClick={() => setShowWaiting(!showWaiting)}>{showWaiting ? 'Hide' : 'View'}</button>
            </div>
            <div className={s.meta}>Hartley spa · asked Mon 17:40, following up every 3 h · +3</div>
            {showWaiting && (
              <ul className={s.log}>
                {waitingOnSuppliers.map((w) => (
                  <li key={w.guestId + w.what}><span className={s.logAt}>{w.since}</span><span>{guestById(w.guestId).name} · {w.what}</span><span className={s.muted}>{w.step}</span></li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function QueueRow({ e, n, quiet }: { e: Exception; n: number; quiet?: boolean }) {
  const g = guestById(e.guestId);
  const isDemo = e.guestId === 'hartley';
  const body = (
    <>
      <span className={s.rowNum}>{n}</span>
      <span className={s.rowMain}>
        <span className={s.rowName}>{g.name} <span className={s.muted}>· {placeOf(e.guestId)}</span></span>
        <span className={s.rowTitle}>{e.title}</span>
        <span className={s.rowReason}>{e.reason}</span>
      </span>
      <span className={s.rowRisk}>{e.risk === 'high' ? 'High' : e.risk === 'medium' ? 'Medium' : 'Low'} · {e.riskLabel.toLowerCase()}</span>
      <span className={s.rowDue}>
        <span className={quiet ? s.muted : s.copper}>{relDue(e.actBy)}</span>
        <span className={s.meta}>{absDue(e.actBy)}</span>
      </span>
      <span className={s.rowGo}>{isDemo ? 'Open →' : ''}</span>
    </>
  );
  return (
    <li>
      {isDemo
        ? <Link to="?step=case" className={`${s.row} ${s.rowLink}`}>{body}</Link>
        : <div className={s.row} title="This prototype follows the Hartleys">{body}</div>}
    </li>
  );
}

/* ─── Rail (Moments 2–3) ──────────────────────────────────────────────────── */
function Rail({ step }: { step: Step }) {
  const ranked = rankExceptions();
  const now = ranked.filter((e) => needsYouNow(e));
  const later = ranked.filter((e) => !needsYouNow(e));
  const sent = step === 'plan';
  const open = sent ? [] : now.filter((e) => e.guestId === 'hartley');
  const resolved = now.filter((e) => e.guestId !== 'hartley');
  return (
    <aside className={s.rail}>
      <div className={s.meta}>Tuesday · morning shift · {clock[step]}</div>
      <div className={s.railTitle}>{open.length === 0 ? 'Nothing urgent' : `${open.length} needs your attention`}</div>
      <div className={s.railSection}>
        <span className={`t-label ${s.copper}`}>● Needs you · {open.length}</span>
        <ul className={s.queue}>
          {open.map((e) => (
            <li key={e.id} className={`${s.item} ${s.itemOn}`}>
              <span className={s.itemName}>{guestById(e.guestId).name}</span>
              <span className={s.due}>{absDue(e.actBy)}</span>
              <span className={s.itemWhy}>{placeOf(e.guestId)} · {e.title}</span>
            </li>
          ))}
          {sent && <li className={s.next}>Next: {shortName(later[0].guestId)} · {later[0].title.toLowerCase()}, {absDue(later[0].actBy)}</li>}
        </ul>
        <div className={s.resolved}>
          {resolved.map((e) => <div key={e.id}><span className={s.forest}>✓</span> {shortName(e.guestId)} · resolved by you</div>)}
          {sent && <div><span className={s.forest}>✓</span> Hartley · message sent 09:24</div>}
        </div>
        <div className={s.laterRow}>Later this week · {later.length}</div>
      </div>
      <div className={s.railSection}>
        <span className={`t-label ${s.forest}`}>Aurelia is handling</span>
        <div className={s.autoList}>
          <span className={s.forest}>✓</span><span>{handledOvernight.length} done overnight</span>
          <span className={s.forest}>○</span><span>{waitingOnSuppliers.length} waiting on suppliers</span>
          {sent && <><span className={s.forest}>○</span><span>Hartley · waiting on guest reply</span></>}
        </div>
      </div>
      <Link to="?step=discover" className={s.railBack}>← Shift overview</Link>
    </aside>
  );
}

/* ─── Moment 2 · Intervene: the case ──────────────────────────────────────── */
function CaseView({ note, tone, setParam }: { note: boolean; tone: Tone | null; setParam: (p: Record<string, string | null>) => void }) {
  const [optA, optB] = boatOptions;
  const [text, setText] = useState('');
  const rec = note ? recommendation.after : recommendation.before;

  return (
    <article className={s.case}>
      <div className={s.caseTop}>
        <span className={`t-label ${s.copper}`}>● Needs you · guest must-have</span>
        <span className={s.hold}>Hold on B ends Thu 18:00 · in 2 days</span>
      </div>
      <h1 className={s.title}>Sunday sunset boat</h1>
      <div className={s.guest}>James &amp; Claire Hartley</div>
      <div className={s.meta}>Arriving Fri for 4 nights · returning guests, {hartleyProfile.previousStays[0].split(' · ')[0]} · email</div>
      <p className={s.why}>
        The private boat they asked for is unavailable. Option A keeps their budget but is shared; option B keeps it
        private but is {eur(optB.priceEur - budgetCapEur)} over their {eur(budgetCapEur)}. The guest has to choose, and the hold on B ends Thu 18:00.
      </p>

      <div className={s.stay}>
        <span className="t-label">The stay</span>
        <span><span className={s.forest}>✓</span> Transfer · Fri 14:20 <span className={s.owner}>confirmed by Aurelia</span></span>
        <span><span className={s.forest}>✓</span> Dinner · Sat 20:30 <span className={s.owner}>confirmed by Aurelia</span></span>
        <span><span className={s.forest}>○</span> Spa <span className={s.owner}>Aurelia following up with provider</span></span>
        <span className={s.copper}>● Boat · Sun <span className={s.owner}>needs you</span></span>
      </div>

      <details className={s.request}>
        <summary>Guest request · email, Mon 16:02 <span className={s.muted}>· the phrases Aurelia relied on are underlined</span></summary>
        <blockquote><Underlined text={guestRequest} marks={relied} /></blockquote>
      </details>

      <div className={s.sectionHead}>
        <span className={s.sectionTitle}>Two options to present to the guest</span>
        <span className={s.meta}>Both go in the message. The guest decides.</span>
      </div>
      <div className={s.options}>
        {[optA, optB].map((o) => (
          <div key={o.id} className={s.opt}>
            <div className={s.optHead}>
              <span className="t-label">Option {o.id}</span>
              {o.id === 'B' && <span className={s.recTag}>Aurelia recommends leading with this</span>}
            </div>
            <div className={s.optName}>{o.name}</div>
            <div className={s.price}>{eur(o.priceEur)}</div>
            <dl className={s.facts}>
              <dt>Budget</dt><dd>{o.priceEur <= budgetCapEur ? `Within their ${eur(budgetCapEur)}` : `${eur(o.priceEur - budgetCapEur)} over their ${eur(budgetCapEur)}`}</dd>
              <dt>Privacy</dt><dd>{o.isPrivate ? 'Private · just the two of them' : 'Shared · up to 12 guests'}</dd>
              <dt>Availability</dt><dd>{o.holdUntil ? 'Held free until Thu 18:00' : 'Open, not held'}</dd>
              <dt>Needs</dt><dd className={s.needs}>{o.requires}</dd>
            </dl>
          </div>
        ))}
      </div>

      <div className={s.reason}>
        <div className={s.reasonHead}>
          <span className={`t-label ${s.forest}`}>Aurelia's recommendation</span>
          {note && <span className={s.updated}>Updated after your note · 09:20</span>}
        </div>
        <p className={s.reasonText}>
          Present both. Lead with B, because they asked for private and intimate
          {note ? <mark className={s.added}>, and Sunday is their 10th anniversary</mark> : null}.
        </p>
        <div className={s.based}>Based on: {rec.basedOn.join(' · ')}</div>
      </div>

      {note ? (
        <>
          <div className={`${s.fact} ${s.enter}`}>
            <div className={s.factTop}>
              <span className="t-label">Added by you · saved to the guest profile</span>
              <button className={s.textBtn} onClick={() => setParam({ note: null, tone: null })}>Undo</button>
            </div>
            <div className={s.factLine}><b className={s.b}>{anniversaryFact.label}</b> · {anniversaryFact.value}</div>
            <div className={s.meta}>Source: {anniversaryFact.source}</div>
            <div className={s.changes}>
              <div><span className="t-label">Changes</span><div>Recommendation · Draft frames B for the occasion · Future stays see it</div></div>
              <div><span className="t-label">Does not change</span><div>{recommendation.doesNotChange.join(' · ')}</div></div>
            </div>
          </div>
          <fieldset className={s.tone}>
            <legend className={s.sectionTitle}>Mention the anniversary in the message?</legend>
            <span className={s.meta}>Aurelia proposes; you decide the tone.</span>
            <div className={s.toneOpts}>
              {([
                ['mention', 'Mention it', 'The guest knows the hotel remembered.'],
                ['surprise', 'Keep it a surprise', 'The message stays neutral; Aurelia notes it for arrival.'],
              ] as [Tone, string, string][]).map(([k, label, hint]) => (
                <label key={k} className={`${s.toneOpt} ${tone === k ? s.toneOn : ''}`}>
                  <input type="radio" name="tone" checked={tone === k} onChange={() => setParam({ tone: k })} />
                  <span className={s.toneText}><span className={s.toneTop}><b className={s.b}>{label}</b>{k === 'mention' && <span className={s.recTag}>Aurelia suggests</span>}</span><span className={s.muted}>{hint}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
        </>
      ) : (
        <form className={s.teach} onSubmit={(ev) => { ev.preventDefault(); setParam({ note: '1' }); }}>
          <label htmlFor="know">Add what you know</label>
          <input id="know" className={s.input} value={text} onChange={(ev) => setText(ev.target.value)}
            onFocus={() => { if (!text) setText(NOTE_TEXT); }}
            placeholder="Something about the guest that Aurelia doesn't have" />
          <button className={s.btn} type="submit">Save to profile</button>
          <span className={s.teachHint}>Aurelia only knows what's in the request and the profile. Saved once, used everywhere.</span>
        </form>
      )}

      <div className={s.actions}>
        <span className={s.consequence}>{note && !tone ? 'Choose how to handle the anniversary, then review the message.' : 'Next you\'ll see the message. Nothing is sent until you send it.'}</span>
        {note && !tone
          ? <button className={`${s.btn} ${s.btnPrimary}`} disabled>Review message</button>
          : <Link to={`?step=draft${note ? `&note=1&tone=${tone}` : ''}`} className={`${s.btn} ${s.btnPrimary}`}>Review message</Link>}
      </div>
    </article>
  );
}

function Underlined({ text, marks }: { text: string; marks: string[] }) {
  const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\€]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => marks.includes(part) ? <u key={i}>{part}</u> : <Fragment key={i}>{part}</Fragment>)}</>;
}

/* ─── Moment 2 · Intervene: the message ───────────────────────────────────── */
const flat = (p: DraftParagraph) => p.map((x) => x.text).join('');

function DraftView({ note, tone, onSend }: { note: boolean; tone: Tone; onSend: () => void }) {
  const source = note && tone === 'mention' ? draft.v2Mention : draft.v1;
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState(false);
  const changedByAurelia = source.some((p) => p.some((x) => x.added));

  return (
    <article className={s.case}>
      <div className={s.caseTop}>
        <span className={`t-label ${s.copper}`}>● Needs you · review and send</span>
        <span className={s.hold}>Hold on B ends Thu 18:00 · in 2 days</span>
      </div>
      <h1 className={s.title}>Message to the Hartleys</h1>
      <div className={s.meta}>Drafted by Aurelia {note ? 'after your note' : 'from the guest request'} · you send it</div>

      <div className={s.mail}>
        <div className={s.mailHead}>
          <span className={s.muted}>To</span><span>{draft.to} · email</span>
          <span className={s.muted}>Subject</span><span>{draft.subject}</span>
        </div>
        <div className={s.mailBody}>
          {source.map((p, i) => {
            const edited = edits[i] !== undefined && edits[i] !== flat(p);
            if (editing) {
              return (
                <textarea key={i} className={s.para} value={edits[i] ?? flat(p)} rows={Math.max(1, Math.ceil(flat(p).length / 92))}
                  onChange={(ev) => setEdits({ ...edits, [i]: ev.target.value })} aria-label={`Paragraph ${i + 1}`} />
              );
            }
            return (
              <div key={i} className={s.paraWrap}>
                <p className={s.paraText}>
                  {edited ? edits[i] : p.map((x, j) => x.added ? <mark key={j} className={s.added}>{x.text}</mark> : <Fragment key={j}>{x.text}</Fragment>)}
                </p>
                {edited && (
                  <span className={s.paraNote}>Edited by you · <button className={s.textBtn} onClick={() => { const n = { ...edits }; delete n[i]; setEdits(n); }}>Revert</button></span>
                )}
                {!edited && p.some((x) => x.added) && <span className={s.paraNote}><span className={s.forest}>Changed by Aurelia</span> · source: your note</span>}
              </div>
            );
          })}
        </div>
      </div>

      {note && tone === 'surprise' && (
        <div className={s.internal}>
          <span className="t-label">Internal · not sent to the guest</span>
          <div>{draft.surpriseNote}</div>
        </div>
      )}
      {!note && (
        <div className={s.internal}>
          <span className="t-label">Before you send</span>
          <div>Aurelia doesn't know of any occasion this weekend. If you do, <Link to="?step=case">add it to the case</Link> and the draft will change.</div>
        </div>
      )}
      {changedByAurelia && <div className={s.legend}><mark className={s.added}>Highlighted</mark> = changed by Aurelia after your note.</div>}

      <div className={s.actions}>
        <Link to={`?step=case${note ? `&note=1&tone=${tone}` : ''}`} className={s.btnGhost}>← Back to case</Link>
        <span className={s.consequence}>{draft.sendConsequence}</span>
        <button className={s.btn} onClick={() => setEditing(!editing)}>{editing ? 'Done editing' : 'Edit draft'}</button>
        <button className={`${s.btn} ${s.btnPrimary}`} onClick={onSend} disabled={editing}>Send to James Hartley</button>
      </div>
    </article>
  );
}

/* ─── Moment 3 · Continue ─────────────────────────────────────────────────── */
function PlanView({ note }: { note: boolean }) {
  const [mode, setMode] = useState<'auto' | 'paused' | 'mine'>('auto');
  return (
    <article className={s.case}>
      <div className={s.caseTop}>
        <span className={`t-label ${s.forest}`}>○ Aurelia is handling · waiting on the guest</span>
        <span className={s.meta}>Hold on B ends Thu 18:00</span>
      </div>
      <h1 className={s.title}>Sunday sunset boat</h1>
      <div className={s.guest}>James &amp; Claire Hartley</div>
      <p className={s.why}>
        Message sent Tue 09:24. You'll be needed again only if the guest declines both options, or on Thu 12:00 if there's still no reply.
      </p>

      {mode !== 'auto' && (
        <div className={s.banner}>
          <span>{mode === 'paused'
            ? 'Aurelia is paused for the Hartleys. It won’t follow up or book anything until you resume.'
            : 'You’ve taken over the Hartleys. Aurelia only drafts; you own every step until you hand it back.'}</span>
          <button className={s.textBtn} onClick={() => setMode('auto')}>{mode === 'paused' ? 'Resume' : 'Hand back to Aurelia'}</button>
        </div>
      )}

      <div className={s.sectionHead}>
        <span className={s.sectionTitle}>Aurelia's plan</span>
        <span className={s.meta}>Each step has an owner and a time. Anything that needs a decision comes back to you.</span>
      </div>
      <div className={`${s.planList} ${mode !== 'auto' ? s.dim : ''}`}>
        {plan.map((p) => (
          <section key={p.id} className={s.planItem}>
            <div className={s.planHead}>
              <span className={s.optName}>{p.title}</span>
              <span className={s.meta}>Owner: {p.owner} · {p.since}</span>
            </div>
            <dl className={s.branches}>
              {p.branches.map((b) => (
                <Fragment key={b.when}>
                  <dt>{b.when}</dt>
                  <dd className={b.then.startsWith('Back') ? s.copper : undefined}>{b.then}</dd>
                </Fragment>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <div className={s.footRows}>
        <div><span className={s.forest}>✓</span> Done, no action needed · Transfer Fri 14:20 · Dinner Sat 20:30</div>
        {note && <div><span className={s.forest}>✓</span> Learned · Anniversary on Sunday added to the Hartley profile by you</div>}
      </div>

      <div className={s.actions}>
        <span className={s.consequence}>Controls for this guest only. The rest of your shift is unaffected.</span>
        <button className={s.btn} onClick={() => setMode(mode === 'paused' ? 'auto' : 'paused')}>{mode === 'paused' ? 'Resume Aurelia' : 'Pause Aurelia'}</button>
        <button className={s.btn} onClick={() => setMode(mode === 'mine' ? 'auto' : 'mine')}>{mode === 'mine' ? 'Hand back' : 'Take over'}</button>
      </div>
    </article>
  );
}


/* ─── Design notes (press A) ──────────────────────────────────────────────── */
const NOTES: Record<Step, [string, string][]> = {
  discover: [
    ['Five-second test', 'The first screen answers one question, “what needs me now?”: three items, the first due in under two hours, the Hartleys before Thursday.'],
    ['A rule, not a score', 'The order is written on screen so Sofia can challenge it. The Hartleys are third by that rule, with no special treatment.'],
    ['Routine is present but quiet', 'The 31 overnight actions and the 4 supplier follow-ups are one click away, never in the way. Copper means a person must act; forest means Aurelia has it.'],
  ],
  case: [
    ['Why it reached you', 'One sentence names the conflict (private vs. under €1,000) and the deadline. The guest request is one click away, with the phrases Aurelia relied on underlined.'],
    ['Equal options look equal', 'A and B share one structure: budget, privacy, availability and the rule each triggers. Both need the guest; neither is pre-selected.'],
    ['Recommendation, not a choice', 'Aurelia’s suggestion is a tag with its source (“Based on”). A person’s choice has its own look, the forest outline.'],
    ['Teach once, reuse everywhere', 'The anniversary is not in the system until Sofia adds it. Saved once to the profile, it changes the recommendation and the draft, and the panel says what it does not change: the budget.'],
    ['Tone is a human call', 'Mention it or keep it a surprise: Aurelia suggests, Sofia decides.'],
  ],
  draft: [
    ['See what the AI changed', 'Sentences Aurelia rewrote after the note are highlighted with their source. Sofia’s own edits say so and can be reverted.'],
    ['Only the concierge sends', 'The button names the recipient and the channel, and the line beside it says what sending sets in motion. Undo stays open for 10 seconds.'],
    ['Four actions', 'Open the case, add the note, choose the tone, send. Editing is optional.'],
  ],
  plan: [
    ['The work goes back with a plan', 'Every dependency has an owner, a time and an “if…”. Copper lines are the only moments Sofia will be called back.'],
    ['Rules hold after sending', 'Aurelia never books B without written authorization, releases the hold only after the guest chooses A, and reminders are drafts for Sofia.'],
    ['Control stays with the person', 'Pause Aurelia or take over, for this guest only. While paused or taken over, Aurelia only drafts.'],
  ],
};

function Notes({ step, onClose }: { step: Step; onClose: () => void }) {
  return (
    <aside className={s.notes} aria-label="Design notes">
      <div className={s.notesHead}>
        <span className="t-label">Design notes</span>
        <button className={s.textBtn} onClick={onClose}>Close <kbd className={s.kbd}>A</kbd></button>
      </div>
      <ol className={s.notesList}>
        {NOTES[step].map(([h, b]) => <li key={h}><b className={s.b}>{h}</b><p>{b}</p></li>)}
      </ol>
    </aside>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function Prototype() {
  const [params, setParams] = useSearchParams();
  const step = (['discover', 'case', 'draft', 'plan'].includes(params.get('step') ?? '') ? params.get('step') : 'discover') as Step;
  const note = params.get('note') === '1';
  const toneParam = params.get('tone');
  const tone: Tone | null = toneParam === 'surprise' || toneParam === 'mention' ? toneParam : null;
  const [toast, setToast] = useState<number | null>(null);
  const [notesOn, setNotesOn] = useState(false);
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const el = ev.target as HTMLElement;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === 'a' || ev.key === 'A') setNotesOn((v) => !v);
      if (ev.key === 'Escape') setNotesOn(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const setParam = (p: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(p).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    setParams(next, { replace: false });
  };

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  useEffect(() => {
    if (toast === null) return;
    if (toast <= 0) { setToast(null); return; }
    const t = setTimeout(() => setToast(toast - 1), 1000);
    return () => clearTimeout(t);
  }, [toast]);

  const send = () => { setParam({ step: 'plan' }); setToast(10); };
  const undo = () => { setToast(null); setParam({ step: 'draft' }); };

  return (
    <div className={s.page}>
      <StoryBar step={step} notesOn={notesOn} onNotes={() => setNotesOn(!notesOn)} />
      <div className={s.app}>
        <AppNav />
        {step === 'discover' ? <div className={s.enter}><Discover /></div> : (
          <div className={s.work}>
            <Rail step={step} />
            <div key={step} className={s.enter}>
              {step === 'case' && <CaseView note={note} tone={tone} setParam={setParam} />}
              {step === 'draft' && <DraftView note={note} tone={tone ?? 'mention'} onSend={send} />}
              {step === 'plan' && <PlanView note={note} />}
            </div>
          </div>
        )}
      </div>
      {notesOn && <Notes step={step} onClose={() => setNotesOn(false)} />}
      {toast !== null && step === 'plan' && (
        <div className={s.toast} role="status">
          Sent to James Hartley · <button className={s.toastBtn} onClick={undo}>Undo ({toast} s)</button>
        </div>
      )}
    </div>
  );
}

