// /prototype — the three moments of the Hartley story, concept A (decision queue).
// State lives in the URL so every moment opens directly:
//   ?step=discover | case | draft | plan   &note=1 (anniversary used in this case)
//   &profile=1 (also saved to the guest profile)   &tone=mention|surprise   &lead=B|A
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import s from './Prototype.module.css';
import {
  aureliaDoing, anniversaryFact, boatOptions, budgetCapEur, buildDraft, callbacks, draft, exceptions,
  GUEST_REPLY_WINDOW_H, guestById, guestRequest, guests, handledOvernight, hartleyProfile, isToday,
  minutesLeft, pending, plan, rankExceptions, recommendation, relied, waitingOnSuppliers,
  type DraftParagraph, type Exception, type Lead, type Tone,
} from '../data/scenario';

type Step = 'discover' | 'case' | 'draft' | 'plan';

const eur = (n: number) => `€${n.toLocaleString('pt-BR')}`;
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const clock: Record<Step, string> = { discover: '09:10', case: '09:18', draft: '09:22', plan: '09:24' };
// Demo script. The prototype only interprets this one fact (the anniversary); it does not pretend to
// understand arbitrary text. The story bar can type it in for a reviewer, outside the product.
const NOTE_TEXT = 'Domingo é o aniversário de 10 anos de casamento. O James comentou na estadia de 2024.';
const isAnniversaryNote = (t: string) => /anivers|anniversar|10 anos|dez anos|casad/i.test(t);
type Edit = { text: string; base: string }; // base = Aurelia's text when Sofia edited it
const hartley = exceptions.find((e) => e.guestId === 'hartley')!;

const hhmm = (iso: string) => new Date(iso).toTimeString().slice(0, 5);
const dayTime = (iso: string) => `${WEEKDAYS[new Date(iso).getDay()]} ${hhmm(iso)}`;
function relDue(iso: string) {
  const m = minutesLeft(iso);
  if (m < 60) return `em ${m} min`;
  if (m < 24 * 60) return m % 60 ? `em ${Math.floor(m / 60)} h ${m % 60}` : `em ${m / 60} h`;
  if (m < 48 * 60) return 'amanhã';
  return `em ${Math.floor(m / 1440)} dias`;
}
const shortName = (guestId: string) => {
  const n = guestById(guestId).name;
  return n.startsWith('Família') ? n : n.split(' ').pop()!;
};
const placeOf = (guestId: string) => {
  const g = guestById(guestId);
  return g.room ? `quarto ${g.room}` : `chega ${WEEKDAYS[new Date(g.arrival + 'T12:00').getDay()]}`;
};
const decisions = (n: number) => (n === 0 ? 'Nenhuma decisão para hoje' : n === 1 ? '1 decisão para hoje' : `${n} decisões para hoje`);

/* ─── Story bar: outside the product, lets a reviewer jump between moments ─── */
function StoryBar({ step, notesOn, onNotes, onFillNote }: { step: Step; notesOn: boolean; onNotes: () => void; onFillNote?: () => void }) {
  const items: [Step, string, string][] = [
    ['discover', '1', 'Entender'], ['case', '2', 'Intervir'], ['plan', '3', 'Continuar'],
  ];
  const active = step === 'draft' ? 'case' : step;
  return (
    <div className={s.story} aria-label="História">
      <span className={s.storyLabel}>Protótipo · terça de manhã no Palazzo Lumen</span>
      <nav className={s.storySteps}>
        {items.map(([k, n, label]) => (
          <Link key={k} to={`?step=${k}${k === 'plan' ? '&note=1&profile=1' : ''}`} className={`${s.storyStep} ${active === k ? s.storyOn : ''}`}>
            <span className={s.storyNum}>{n}</span>{label}
          </Link>
        ))}
      </nav>
      {onFillNote && <button className={s.storyNotes} onClick={onFillNote}>Digitar a nota do roteiro</button>}
      <button className={`${s.storyNotes} ${notesOn ? s.storyOn : ''}`} onClick={onNotes} aria-pressed={notesOn}>Notas de design <kbd className={s.kbdDark}>A</kbd></button>
      <Link to="/" className={s.storyLink}>Sobre este trabalho</Link>
    </div>
  );
}

function AppNav() {
  return (
    <nav className={s.nav}>
      <span className={s.navWord}>Aurelia</span>
      <span className={s.navOn}>Concierge</span>
      <span className={s.navItem}>Hóspedes</span>
      <span className={s.navItem}>Operações</span>
      <span className={s.hotel}>Palazzo Lumen · Sofia Marchetti</span>
    </nav>
  );
}

function SafetyTag() {
  return <span className={s.safety}>Segurança · vem primeiro</span>;
}

/* ─── Moment 1 · Discover ─────────────────────────────────────────────────── */
function Discover() {
  const ranked = rankExceptions();
  const today = ranked.filter((e) => isToday(e));
  const week = ranked.filter((e) => !isToday(e));
  const [showWeek, setShowWeek] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);

  return (
    <main className={s.discover}>
      <div className={s.meta}>Terça · turno da manhã · {clock.discover}</div>
      <h1 className={s.display}>{decisions(today.length)}</h1>
      <p className={s.summary}>
        {guests.length} hóspedes no hotel ou chegando esta semana. Desde ontem à noite a Aurelia concluiu {handledOvernight.length} tarefas
        e acompanha outras {waitingOnSuppliers.length}.
      </p>

      <section className={s.block}>
        <div className={s.blockHead}>
          <span className={`t-label ${s.copper}`}>● Precisa de você</span>
          <span className={`t-label ${s.colHead}`}>Decidir até</span>
        </div>
        <ol className={s.rows}>
          {today.map((e, i) => <QueueRow key={e.id} e={e} n={i + 1} />)}
        </ol>
        <button className={s.disclosure} aria-expanded={showWeek} onClick={() => setShowWeek(!showWeek)}>
          {showWeek ? '−' : '+'} {week.length} nesta semana
        </button>
        {showWeek && (
          <ol className={s.rows}>
            {week.map((e, i) => <QueueRow key={e.id} e={e} n={today.length + i + 1} quiet />)}
          </ol>
        )}
      </section>

      <section className={s.block}>
        <div className={s.blockHead}>
          <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
          <span className={s.meta}>Para você conferir quando quiser. Nada aqui precisa de você.</span>
        </div>
        <div className={s.autoGrid}>
          <div className={s.autoCard}>
            <div className={s.autoTop}>
              <span className={s.autoTitle}><span className={s.forest}>✓</span> {handledOvernight.length} concluídas desde seg 22:00</span>
              <button className={s.textBtn} aria-expanded={showLog} onClick={() => setShowLog(!showLog)}>{showLog ? 'Ocultar' : 'Ver registro'}</button>
            </div>
            <div className={s.meta}>Transfers, reservas de jantar, cobranças a fornecedores</div>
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
              <span className={s.autoTitle}><span className={s.forest}>○</span> {waitingOnSuppliers.length} aguardando fornecedores</span>
              <button className={s.textBtn} aria-expanded={showWaiting} onClick={() => setShowWaiting(!showWaiting)}>{showWaiting ? 'Ocultar' : 'Ver'}</button>
            </div>
            <div className={s.meta}>Spa dos Hartley · pedido seg 17:40, cobrando a cada 3 h · +3</div>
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
        <span className={s.rowTitle}>{e.title}{e.safety && <SafetyTag />}</span>
        <span className={s.rowName}>{g.name} · {placeOf(e.guestId)}</span>
        <span className={s.rowReason}>{e.reason}</span>
      </span>
      <span className={s.rowDue}>
        <span className={quiet ? s.ink : s.copper}>{quiet ? dayTime(e.actBy) : hhmm(e.actBy)}</span>
        <span className={s.rowDueSub}>{e.expires ? `${e.expires.label} vence ${dayTime(e.expires.at)}` : relDue(e.actBy)}</span>
      </span>
      <span className={s.rowGo} aria-hidden>{isDemo ? '→' : ''}</span>
    </>
  );
  return (
    <li>
      {isDemo
        ? <Link to="?step=case" className={`${s.row} ${s.rowLink}`} aria-label={`Abrir: ${g.name}, ${e.title}`}>{body}</Link>
        : <div className={s.row} title="Esta demonstração acompanha o caso dos Hartley">{body}</div>}
    </li>
  );
}

/* ─── Rail (Moments 2–3): the same queue, same order ──────────────────────── */
function Rail({ step }: { step: Step }) {
  const ranked = rankExceptions();
  const sent = step === 'plan';
  const today = ranked.filter((e) => isToday(e) && !(sent && e.guestId === 'hartley'));
  const week = ranked.filter((e) => !isToday(e));
  return (
    <aside className={s.rail}>
      <div className={s.meta}>Terça · turno da manhã · {clock[step]}</div>
      <div className={s.railTitle}>{decisions(today.length)}</div>
      <div className={s.railSection}>
        <span className={`t-label ${s.copper}`}>● Precisa de você</span>
        <ul className={s.queue}>
          {today.map((e) => {
            const on = e.guestId === 'hartley';
            const inner = (
              <>
                <span className={s.itemName}>{e.title}</span>
                <span className={s.due}>{hhmm(e.actBy)}</span>
                <span className={s.itemWhy}>{shortName(e.guestId)} · {placeOf(e.guestId)}{e.safety ? ' · segurança' : ''}</span>
              </>
            );
            return (
              <li key={e.id}>
                {on
                  ? <Link to="?step=case" className={`${s.item} ${s.itemOn}`} aria-current="true">{inner}</Link>
                  : <div className={s.item} title="Esta demonstração acompanha o caso dos Hartley">{inner}</div>}
              </li>
            );
          })}
        </ul>
        <div className={s.laterRow}>+ {week.length} nesta semana</div>
      </div>
      <div className={s.railSection}>
        <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
        <div className={s.autoList}>
          {sent && <><span className={s.forest}>○</span><span className={s.ink}>Hartley · aguardando resposta</span></>}
          <span className={s.forest}>✓</span><span>{handledOvernight.length} concluídas durante a noite</span>
          <span className={s.forest}>○</span><span>{waitingOnSuppliers.length} aguardando fornecedores</span>
        </div>
      </div>
      <Link to="?step=discover" className={s.railBack}>← Visão do turno</Link>
    </aside>
  );
}

function Deadline() {
  return (
    <span className={s.hold}>Enviar até hoje {hhmm(hartley.actBy)} <span className={s.holdSub}>· pré-reserva vence {dayTime(hartley.expires!.at)}</span></span>
  );
}

/* ─── Moment 2 · Intervene: the case ──────────────────────────────────────── */
type SetParam = (p: Record<string, string | null>) => void;

function CaseView({ note, profile, keep, setParam, text, setText, noteText, onSubmitNote }: {
  note: boolean; profile: boolean; keep: string; setParam: SetParam;
  text: string; setText: (v: string) => void; noteText: string; onSubmitNote: () => void;
}) {
  const [optA, optB] = boatOptions;
  const rec = note ? recommendation.after : recommendation.before;

  return (
    <article className={s.case}>
      <div className={s.caseTop}>
        <span className={`t-label ${s.copper}`}>● Precisa de você</span>
        <Deadline />
      </div>
      <h1 className={s.title}>Barco ao pôr do sol no domingo</h1>
      <div className={s.guestLine}>
        <span className={s.guest}>James &amp; Claire Hartley</span>
        <span className={s.meta}>Chegam sex para 4 noites · segunda estadia ({hartleyProfile.previousStays[0].split(' · ')[0]})</span>
      </div>
      <p className={s.why}>
        O barco privativo esgotou. A opção A cabe no orçamento que eles preferem, mas é compartilhada; a B é privativa,
        mas passa {eur(optB.priceEur - budgetCapEur)} da preferência de até {eur(budgetCapEur)}.
      </p>

      <div className={s.stay}>
        <span className="t-label">A estadia</span>
        <span><span className={s.forest}>✓</span> Transfer sex 14:20</span>
        <span><span className={s.forest}>✓</span> Jantar sáb 20:30</span>
        <span><span className={s.forest}>○</span> Spa <span className={s.muted}>aguardando o fornecedor</span></span>
        <span><span className={s.copper}>●</span> Barco dom <span className={s.muted}>este caso</span></span>
        <details className={s.request}>
          <summary>Pedido original</summary>
          <blockquote>
            <Underlined text={guestRequest} marks={relied} />
            <footer className={s.meta}>E-mail de James Hartley, seg 16:02, em inglês. Sublinhado: o que a Aurelia usou.</footer>
          </blockquote>
        </details>
      </div>

      <div className={s.sectionHead}>
        <span className={s.sectionTitle}>As alternativas</span>
        <span className={s.meta}>Quem escolhe é o hóspede. Você decide como apresentar.</span>
      </div>
      <div className={s.options}>
        {[optA, optB].map((o) => (
          <div key={o.id} className={s.opt}>
            <div className={s.optTop}>
              <div>
                <span className="t-label">Opção {o.id}</span>
                <div className={s.optName}>{o.name}</div>
              </div>
              <div className={s.price}>{eur(o.priceEur)}</div>
            </div>
            <dl className={s.facts}>
              <dt>Orçamento</dt><dd>{o.priceEur <= budgetCapEur ? `Dentro da preferência de ${eur(budgetCapEur)}` : `${eur(o.priceEur - budgetCapEur)} acima da preferência de ${eur(budgetCapEur)}`}</dd>
              <dt>Privacidade</dt><dd>{o.isPrivate ? 'Privativo · só os dois' : 'Compartilhado · até 12 pessoas'}</dd>
              <dt>Disponível</dt><dd>{o.holdUntil ? `Pré-reservado sem custo até ${dayTime(o.holdUntil)}` : 'Sim, sem pré-reserva'}</dd>
              <dt>Para reservar</dt><dd className={s.b}>{o.requires}</dd>
            </dl>
          </div>
        ))}
      </div>

      <div className={s.reason}>
        <div className={s.reasonHead}>
          <span className={`t-label ${s.forest}`}>Sugestão da Aurelia para a mensagem</span>
          {note && <span className={s.updated}>Atualizada com a sua nota</span>}
        </div>
        <p className={s.reasonText}>
          Apresentar as duas, começando pela B, porque pediram algo privativo e íntimo
          {note ? <mark className={s.added}>, e domingo é o aniversário de 10 anos de casamento</mark> : null}.
        </p>
        <div className={s.based}>Com base em: {rec.basedOn.join(' · ')} · Você pode mudar a abordagem na mensagem.</div>
      </div>

      {note ? (
        <div className={`${s.fact} ${s.enter}`}>
          <div className={s.factTop}>
            <span className="t-label">Adicionado por você · usado neste caso</span>
            <button className={s.textBtn} onClick={() => setParam({ note: null, profile: null, tone: null })}>Remover</button>
          </div>
          <div className={s.factLine}><span className={s.b}>{anniversaryFact.label}</span> · {anniversaryFact.value}</div>
          <div className={s.meta}>Fonte: sua nota · “{noteText}”</div>
          <div className={s.changes}>
            <div>
              <span className="t-label">Muda</span>
              <ul>
                <li>O motivo da sugestão</li>
                <li>O rascunho, se você quiser mencionar a data</li>
                {profile && <li>As próximas estadias passam a saber</li>}
              </ul>
            </div>
            <div>
              <span className="t-label">Não muda</span>
              <ul>{recommendation.doesNotChange.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
          </div>
          <div className={s.save}>
            {profile ? (
              <span><span className={s.forest}>✓</span> Salvo no perfil dos Hartley, com você como fonte · <button className={s.textBtn} onClick={() => setParam({ profile: null })}>Desfazer</button></span>
            ) : (
              <>
                <button className={s.btnSmall} onClick={() => setParam({ profile: '1' })}>Salvar no perfil dos Hartley</button>
                <span className={s.meta}>Opcional. Fica para as próximas estadias e para toda a equipe.</span>
              </>
            )}
          </div>
        </div>
      ) : (
        <form className={s.teach} onSubmit={(ev) => { ev.preventDefault(); onSubmitNote(); }}>
          <label htmlFor="know">Adicione o que você sabe</label>
          <input id="know" className={s.input} value={text} onChange={(ev) => setText(ev.target.value)}
            placeholder="Algo sobre os Hartley que a Aurelia não tem como saber" />
          <button className={s.btn} type="submit" disabled={!text.trim()}>Usar neste caso</button>
          <span className={s.teachHint}>A Aurelia só sabe o que está no pedido e no perfil. Salvar no perfil é uma decisão à parte.</span>
        </form>
      )}

      <div className={s.actions}>
        <span className={s.consequence}>A seguir você revisa a mensagem. Nada é enviado até você enviar.</span>
        <Link to={`?step=draft${keep}`} className={`${s.btn} ${s.btnPrimary}`}>Revisar mensagem</Link>
      </div>
    </article>
  );
}

function Underlined({ text, marks }: { text: string; marks: string[] }) {
  const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\€]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => marks.includes(part) ? <u key={i}>{part}</u> : <Fragment key={i}>{part}</Fragment>)}</>;
}

/* ─── Moment 2 · Intervene: the message ───────────────────────────────────── */
const flat = (p: DraftParagraph) => p.parts.map((x) => x.text).join('');

function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: [T, string, boolean][]; onChange: (v: T) => void;
}) {
  return (
    <div className={s.approachRow} role="radiogroup" aria-label={label}>
      <span className={s.approachLabel}>{label}</span>
      <div className={s.segmented}>
        {options.map(([v, text, suggested]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v}
            className={`${s.seg} ${value === v ? s.segOn : ''}`} onClick={() => onChange(v)}>
            {text}{suggested && <span className={s.segHint}>sugestão da Aurelia</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

function Paragraph({ p, edit, onEdit, onRevert }: {
  p: DraftParagraph; edit?: Edit; onEdit: (v: string) => void; onRevert: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const current = flat(p);
  const isEdited = !!edit && edit.text !== edit.base;
  const value = isEdited ? edit!.text : current;
  // Sofia's words win, but if Aurelia's text changed underneath (new approach), say so and offer the new one.
  const stale = isEdited && edit!.base !== current;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${el.scrollHeight}px`;
  }, [editing, value]);

  return (
    <div className={s.paraWrap} id={`para-${p.id}`}>
      {editing ? (
        <textarea ref={ref} className={s.para} value={value} autoFocus aria-label="Editar parágrafo"
          onChange={(ev) => onEdit(ev.target.value)} onBlur={() => setEditing(false)}
          onKeyDown={(ev) => { if (ev.key === 'Escape') (ev.target as HTMLTextAreaElement).blur(); }} />
      ) : (
        <div className={s.paraText} role="button" tabIndex={0} aria-label="Editar este parágrafo"
          onClick={() => setEditing(true)} onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); setEditing(true); } }}>
          {isEdited ? edit!.text : p.parts.map((x, j) => x.added ? <mark key={j} className={s.added}>{x.text}</mark> : <Fragment key={j}>{x.text}</Fragment>)}
          <span className={s.editCue} aria-hidden>Editar</span>
        </div>
      )}
      {isEdited && !editing && (stale
        ? <span className={s.paraNote}><span className={s.copper}>Sua edição é anterior à nova abordagem</span> · <button className={s.textBtn} onClick={onRevert}>Usar o texto novo da Aurelia</button></span>
        : <span className={s.paraNote}>Editado por você · <button className={s.textBtn} onClick={onRevert}>Voltar ao texto da Aurelia</button></span>)}
    </div>
  );
}

function DraftView({ note, tone, lead, keep, setParam, onSend, edits, setEdits }: {
  note: boolean; tone: Tone; lead: Lead; keep: string; setParam: SetParam; onSend: () => void;
  edits: Record<string, Edit>; setEdits: (e: Record<string, Edit>) => void;
}) {
  const paragraphs = buildDraft({ note, tone, lead });
  const edited = (p: DraftParagraph) => !!edits[p.id] && edits[p.id].text !== edits[p.id].base;
  const reduce = useReducedMotion();
  const aureliaChanged = paragraphs.some((p) => p.parts.some((x) => x.added) && !edited(p));
  // Same signal as the paragraph note, repeated next to Send so it can't be missed from the bottom of the page.
  const stale = paragraphs.filter((p) => edited(p) && edits[p.id].base !== flat(p));
  const reviewStale = () => {
    const el = document.getElementById(`para-${stale[0].id}`);
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    el?.querySelector<HTMLElement>('[role="button"]')?.focus({ preventScroll: true });
  };

  return (
    <article className={s.case}>
      <div className={s.caseTop}>
        <span className={`t-label ${s.copper}`}>● Precisa de você · revisar e enviar</span>
        <Deadline />
      </div>
      <h1 className={s.title}>Mensagem para os Hartley</h1>
      <div className={s.meta}>Rascunho da Aurelia · em inglês, o idioma dos hóspedes · só você envia</div>

      <div className={s.approach}>
        <Segmented<Lead> label="Começar por" value={lead} onChange={(v) => setParam({ lead: v === 'B' ? null : v })}
          options={[['B', 'B · privativo, €1.400', true], ['A', 'A · compartilhado, €700', false]]} />
        {note && (
          <Segmented<Tone> label="Aniversário" value={tone} onChange={(v) => setParam({ tone: v === 'mention' ? null : v })}
            options={[['mention', 'Mencionar', true], ['surprise', 'Guardar como surpresa', false]]} />
        )}
      </div>

      <div className={s.mail}>
        <div className={s.mailHead}>
          <span className={s.muted}>Para</span><span>{draft.to} · e-mail</span>
          <span className={s.muted}>Assunto</span><span>{draft.subject}</span>
        </div>
        <div className={s.mailBody}>
          <div className={s.mailHint}>
            Clique em qualquer parágrafo para editar.
            {aureliaChanged && <> <mark className={s.added}>Destacado</mark>: o que a Aurelia escreveu a partir da sua nota.</>}
          </div>
          {paragraphs.map((p) => (
            <motion.div key={p.id} layout={reduce ? false : 'position'} transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}>
              <Paragraph p={p} edit={edits[p.id]}
                onEdit={(v) => setEdits({ ...edits, [p.id]: { text: v, base: flat(p) } })}
                onRevert={() => { const n = { ...edits }; delete n[p.id]; setEdits(n); }} />
            </motion.div>
          ))}
        </div>
      </div>

      {note && tone === 'surprise' && (
        <div className={s.internal}>
          <span className="t-label">Interno · não vai para o hóspede</span>
          <div>{draft.surpriseNote}</div>
        </div>
      )}

      <div className={s.actions}>
        <Link to={`?step=case${keep}`} className={s.btnGhost}>← Voltar ao caso</Link>
        <span className={s.consequence}>
          {stale.length > 0 && (
            <span className={s.staleLine}>
              <span className={s.copper}>{stale.length === 1 ? 'Uma edição sua é anterior' : `${stale.length} edições suas são anteriores`} à nova abordagem</span> · <button className={s.textBtn} onClick={reviewStale}>Revisar</button>
            </span>
          )}
          {draft.sendConsequence}
        </span>
        <button className={`${s.btn} ${s.btnPrimary}`} onClick={onSend}>Enviar para James Hartley</button>
      </div>
    </article>
  );
}

/* ─── Moment 3 · Continue ─────────────────────────────────────────────────── */
function PlanView({ note, profile }: { note: boolean; profile: boolean }) {
  const [mine, setMine] = useState(false);
  return (
    <article className={s.case}>
      <div className={s.caseTop}>
        <span className={`t-label ${s.forest}`}>○ A Aurelia está cuidando · aguardando os Hartley</span>
        <span className={s.meta}>Mensagem enviada ter 09:24</span>
      </div>
      <h1 className={s.title}>Barco ao pôr do sol no domingo</h1>
      <div className={s.guestLine}><span className={s.guest}>James &amp; Claire Hartley</span></div>

      {mine && (
        <div className={s.banner}>
          <span>Você assumiu os Hartley. A Aurelia para de agir neste caso e só prepara rascunhos até você devolver.</span>
          <button className={s.textBtn} onClick={() => setMine(false)}>Devolver para a Aurelia</button>
        </div>
      )}

      <dl className={`${s.status} ${mine ? s.dim : ''}`}>
        <dt>Pendente</dt>
        <dd>
          <ul className={s.plain}>
            {pending.map((p) => <li key={p.what}>{p.what} <span className={s.muted}>· {p.detail}</span></li>)}
          </ul>
        </dd>
        <dt>A Aurelia está</dt>
        <dd>{aureliaDoing}</dd>
        <dt>Você volta a agir</dt>
        <dd>
          <ul className={s.callbacks}>
            {callbacks.map((c) => (
              <li key={c.when} className={c.decide ? s.cbDecide : undefined}>
                <span className={c.decide ? s.cbTagDecide : s.cbTag}>{c.decide ? 'Para decidir' : 'Só para enviar'}</span>
                <span><span className={s.b}>{c.when}.</span> {c.then}</span>
              </li>
            ))}
          </ul>
        </dd>
      </dl>

      <details className={s.detail}>
        <summary>Ver o plano detalhado da Aurelia</summary>
        <div className={s.planList}>
          {plan.map((p) => (
            <section key={p.id} className={s.planItem}>
              <div className={s.planHead}><span className={s.b}>{p.title}</span><span className={s.meta}>{p.waitingOn}</span></div>
              <dl className={s.branches}>
                {p.branches.map((b) => <Fragment key={b.when}><dt>{b.when}</dt><dd>{b.then}</dd></Fragment>)}
              </dl>
            </section>
          ))}
        </div>
      </details>

      <div className={s.footRows}>
        <div><span className={s.forest}>✓</span> Já confirmados, nada a fazer · Transfer sex 14:20 · Jantar sáb 20:30</div>
        {note && (profile
          ? <div><span className={s.forest}>✓</span> Salvo no perfil · Aniversário de 10 anos no domingo, informado por você</div>
          : <div><span className={s.muted}>○</span> Aniversário usado só neste caso, não salvo no perfil</div>)}
      </div>

      <div className={s.actions}>
        <span className={s.consequence}>Vale só para os Hartley. O resto do seu turno não muda.</span>
        <button className={s.btn} onClick={() => setMine(!mine)}>{mine ? 'Devolver para a Aurelia' : 'Assumir este caso'}</button>
      </div>
    </article>
  );
}

/* ─── Design notes (press A) ──────────────────────────────────────────────── */
const NOTES: Record<Step, [string, string][]> = {
  discover: [
    ['Teste dos cinco segundos', 'A primeira tela responde a uma pergunta, “o que precisa de mim hoje?”: três decisões, cada uma com até quando ainda dá para resolver.'],
    ['Segurança primeiro, depois o tempo que resta para corrigir', 'Uma alergia sobe para o topo mesmo com mais tempo, porque o erro não se desfaz. O resto segue o último momento em que ainda dá para agir, que já junta urgência e possibilidade de recuperação. Não há pontuação escondida.'],
    ['Prazo de intervenção ≠ prazo do fornecedor', `A pré-reserva da B vence qui 18:00, mas o casal precisa de tempo para responder. Neste cenário suponho ${GUEST_REPLY_WINDOW_H} h, então a mensagem precisa sair hoje até 18:00. É uma hipótese do cenário, não uma regra fixa.`],
    ['Limite desta demonstração', 'A demo acompanha o 3º item, o caso do briefing. É um recorte do protótipo, não uma orientação: na operação, a Sofia começaria pela alergia dos Nakamura e pelo late checkout.'],
    ['A rotina está presente, mas quieta', 'As 31 tarefas da noite e as 4 cobranças a fornecedores ficam a um clique. Cobre quer dizer que uma pessoa precisa agir; verde-floresta quer dizer que a Aurelia está cuidando.'],
  ],
  case: [
    ['Por que chegou até você', 'Uma frase nomeia o conflito: privativo ou dentro da preferência de €1.000. A estadia inteira cabe numa linha; o pedido original fica a um clique, com o que a Aurelia usou sublinhado.'],
    ['Opções equivalentes parecem equivalentes', 'A e B têm a mesma estrutura e o mesmo peso. Nenhuma é selecionável aqui: quem escolhe o passeio é o hóspede. O que a Sofia decide é como apresentar.'],
    ['A sugestão é uma estratégia, com fonte', 'A Aurelia sugere como apresentar e diz em que se baseou. A Sofia muda a abordagem na mensagem, onde vê o efeito.'],
    ['A Sofia escreve com as próprias palavras', 'O campo começa vazio. Este protótipo só interpreta a nota do aniversário; para agilizar a apresentação, a barra escura da demo pode digitá-la, fora do produto.'],
    ['Usar e guardar são decisões diferentes', 'O aniversário entra no caso com um clique. Salvar no perfil é um segundo gesto, opcional, porque fica para toda a equipe e para as próximas estadias. O painel diz o que muda e o que não muda. Em produção, o perfil guardaria a data do casamento, não “domingo”, com a fonte e quem pode usar.'],
  ],
  draft: [
    ['Mudar a abordagem e ver o efeito', 'Começar pela A ou pela B, mencionar o aniversário ou guardar como surpresa: cada escolha reescreve a mensagem na hora. As sugestões da Aurelia vêm marcadas, nunca como etapa obrigatória.'],
    ['Editar no lugar', 'Qualquer parágrafo vira texto editável com um clique. As edições da Sofia continuam ao voltar ao caso, ao trocar a abordagem e ao desfazer o envio.'],
    ['A palavra da Sofia vence, mas não em silêncio', 'Se ela editou um parágrafo e depois muda a abordagem, a edição fica e o parágrafo avisa que é anterior à mudança, com um clique para usar o texto novo da Aurelia.'],
    ['Só a concierge envia', 'O botão nomeia o destinatário, e a linha ao lado diz o que o envio põe em movimento. O desfazer fica aberto por 10 segundos.'],
    ['Interface em português, mensagem em inglês', 'A Sofia trabalha em português; os Hartley escreveram em inglês, então o rascunho segue o idioma deles.'],
  ],
  plan: [
    ['Três perguntas, não uma agenda', 'O que está pendente, o que a Aurelia está fazendo e quando a Sofia volta a agir. Toda volta da Sofia aparece no resumo; o plano recolhido só detalha como a Aurelia chega lá.'],
    ['Enviar não é decidir', 'Confirmações, lembretes e pedidos de autorização voltam só para a Sofia revisar e enviar. Ela volta a decidir quando surge uma escolha nova, marcada em cobre. O que é só informação, como o spa confirmado, não a chama: fica em “A Aurelia está cuidando”.'],
    ['As regras valem depois do envio', 'A Aurelia nunca reserva a B sem autorização por escrito, e autorizar não garante a vaga: antes de reservar qualquer opção, ela confirma que segue disponível nas condições combinadas, e se não seguir, volta para a Sofia. Só libera a pré-reserva depois que o hóspede escolhe a A e não muda o pedido do spa por conta própria.'],
    ['O controle fica com a pessoa', '“Assumir este caso” faz a Aurelia parar de agir nos Hartley e só preparar rascunhos.'],
  ],
};

function Notes({ step, onClose }: { step: Step; onClose: () => void }) {
  return (
    <aside className={s.notes} aria-label="Notas de design">
      <div className={s.notesHead}>
        <span className="t-label">Notas de design</span>
        <button className={s.textBtn} onClick={onClose}>Fechar <kbd className={s.kbd}>A</kbd></button>
      </div>
      <ol className={s.notesList}>
        {NOTES[step].map(([h, b]) => <li key={h}><span className={s.b}>{h}</span><p>{b}</p></li>)}
      </ol>
    </aside>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function Prototype() {
  const [params, setParams] = useSearchParams();
  const step = (['discover', 'case', 'draft', 'plan'].includes(params.get('step') ?? '') ? params.get('step') : 'discover') as Step;
  const note = params.get('note') === '1';
  const profile = note && params.get('profile') === '1';
  const tone: Tone = params.get('tone') === 'surprise' ? 'surprise' : 'mention';
  const lead: Lead = params.get('lead') === 'A' ? 'A' : 'B';
  const keep = ['note', 'profile', 'tone', 'lead'].map((k) => (params.get(k) ? `&${k}=${params.get(k)}` : '')).join('');
  const [toast, setToast] = useState<number | null>(null);
  const [notesOn, setNotesOn] = useState(false);
  // Session state shared across moments, so going back to the case or undoing the send keeps Sofia's work.
  const [noteInput, setNoteInput] = useState('');
  const [noteText, setNoteText] = useState('');
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [demoMsg, setDemoMsg] = useState(false);
  const submitNote = () => {
    const t = noteInput.trim();
    if (!t) return;
    if (!isAnniversaryNote(t)) { setDemoMsg(true); return; }
    setNoteText(t); setDemoMsg(false); setParam({ note: '1' });
  };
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

  const setParam: SetParam = (p) => {
    const next = new URLSearchParams(params);
    Object.entries(p).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    setParams(next, { replace: true, preventScrollReset: true });
  };

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  useEffect(() => {
    if (toast === null) return;
    if (toast <= 0) { setToast(null); return; }
    const t = setTimeout(() => setToast(toast - 1), 1000);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (next: Step) => {
    const q = new URLSearchParams(params);
    q.set('step', next);
    setParams(q);
  };
  const send = () => { go('plan'); setToast(10); };
  const undo = () => { setToast(null); go('draft'); };

  return (
    <div className={s.page}>
      <StoryBar step={step} notesOn={notesOn} onNotes={() => setNotesOn(!notesOn)}
        onFillNote={step === 'case' && !note ? () => { setNoteInput(NOTE_TEXT); setDemoMsg(false); document.getElementById('know')?.focus(); } : undefined} />
      <div className={s.app}>
        <AppNav />
        {step === 'discover' ? <div className={s.enter}><Discover /></div> : (
          <div className={s.work}>
            <Rail step={step} />
            <div key={step} className={s.enter}>
              {step === 'case' && <CaseView note={note} profile={profile} keep={keep} setParam={setParam}
                text={noteInput} setText={(v) => { setNoteInput(v); setDemoMsg(false); }} noteText={noteText || NOTE_TEXT} onSubmitNote={submitNote} />}
              {step === 'draft' && <DraftView note={note} tone={tone} lead={lead} keep={keep} setParam={setParam} onSend={send} edits={edits} setEdits={setEdits} />}
              {step === 'plan' && <PlanView note={note} profile={profile} />}
            </div>
          </div>
        )}
      </div>
      {notesOn && <Notes step={step} onClose={() => setNotesOn(false)} />}
      {demoMsg && step === 'case' && !note && (
        <div className={`${s.toast} ${s.demoToast}`} role="status">
          Esta demonstração só interpreta a nota do aniversário dos Hartley. <button className={s.toastBtn} onClick={() => { setNoteInput(NOTE_TEXT); setDemoMsg(false); }}>Usar a nota do roteiro</button>
        </div>
      )}
      {toast !== null && step === 'plan' && (
        <div className={s.toast} role="status">
          Enviada para James Hartley · <button className={s.toastBtn} onClick={undo}>Desfazer ({toast} s)</button>
        </div>
      )}
    </div>
  );
}
