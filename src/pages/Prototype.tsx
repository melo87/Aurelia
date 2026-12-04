// /prototype — the three moments of the Hartley story, concept A (decision queue), visual direction B
// (Quiet Intelligence with semantic differentiation and intentional surfaces; Léo, 03/12 20h57).
// State lives in the URL so every moment opens directly:
//   ?step=discover | case | draft | plan   &note=1 (anniversary used in this case)
//   &profile=1 (also saved to the guest profile)   &tone=mention|surprise   &lead=B|A
// Semantic system: copper = needs a person / broken condition / time running out · forest = Aurelia acting,
// available action · sage = Aurelia's voice (recommendation, text it wrote) · ink line + SM = Sofia's own
// contribution · lock = depends on the guest. Every signal pairs colour with an icon and words.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import s from './Prototype.module.css';
import r from './Refine.module.css';
import { Icon } from './Icon';
import {
  anniversaryFact, boatOptions, budgetCapEur, buildDraft, callbacks, draft, exceptions,
  GUEST_REPLY_WINDOW_H, guestById, guestRequest, guests, handledOvernight, hartleyProfile, isToday,
  minutesLeft, pending, plan, rankExceptions, recommendation, relied, waitingOnSuppliers,
  type DraftParagraph, type Exception, type Lead, type Tone,
} from '../data/scenario';

type Step = 'discover' | 'case' | 'draft' | 'plan';

const eur = (n: number) => `€${n.toLocaleString('pt-BR')}`;
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const ORDINAL = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º', '9º'];
const clock: Record<Step, string> = { discover: '09:10', case: '09:18', draft: '09:22', plan: '09:24' };
const SEND_WINDOW_S = 10;
// Demo script. The prototype only interprets this one fact (the anniversary); it does not pretend to
// understand arbitrary text. The story bar can type it in for a reviewer, outside the product.
const NOTE_TEXT = 'Domingo é o aniversário de 10 anos de casamento. O James comentou na estadia de 2024.';
const isAnniversaryNote = (t: string) => /anivers|anniversar|10 anos|dez anos|casad/i.test(t);
// A Sofia edit. base = Aurelia's text when she edited it. fromMention = she edited a version that
// mentioned the anniversary (a structural fact the prototype knows, not a reading of her words).
// kept = she chose to keep her text after the approach changed.
type Edit = { text: string; base: string; fromMention: boolean; kept?: boolean };
const hartley = exceptions.find((e) => e.guestId === 'hartley')!;
const DEMO_ONLY = 'aurelia:demo-only';
const demoOnly = () => window.dispatchEvent(new Event(DEMO_ONLY));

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
const URGENT_MIN = 180; // under 3 h the remaining time itself becomes the signal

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

/* ─── Moment 1 · Discover ─────────────────────────────────────────────────── */
function Discover() {
  const ranked = rankExceptions();
  const today = ranked.filter((e) => isToday(e));
  const week = ranked.filter((e) => !isToday(e));
  const [showWeek, setShowWeek] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);

  return (
    <main className={`${s.discover} ${r.discoverB}`}>
      <div className={s.meta}>Terça · turno da manhã · {clock.discover}</div>
      <h1 className={s.display}>{decisions(today.length)}</h1>
      <p className={s.summary}>
        {guests.length} hóspedes no hotel ou chegando esta semana. Desde ontem à noite a Aurelia concluiu {handledOvernight.length} tarefas
        e acompanha outras {waitingOnSuppliers.length}.
      </p>

      <section className={`${s.block} ${r.queuePanel}`}>
        <div className={`${s.blockHead} ${r.queuePanelHead}`}>
          <span className={`t-label ${s.copper}`}>● Precisa de você</span>
          <span className={r.rule}>Segurança primeiro; depois, o prazo mais curto para ainda resolver</span>
          <span className={`t-label ${s.colHead}`}>Decidir até</span>
        </div>
        <ol className={s.rows}>
          {today.map((e, i) => <QueueRow key={e.id} e={e} n={i + 1} />)}
        </ol>
        <button className={`${s.disclosure} ${r.disclosure}`} aria-expanded={showWeek} onClick={() => setShowWeek(!showWeek)}>
          <Icon name="chevron" size={14} className={showWeek ? r.rot : ''} /> {week.length} nesta semana<span className={s.muted}> · decidir até qua–sex</span>
        </button>
        {showWeek && (
          <ol className={s.rows}>
            {week.map((e, i) => <QueueRow key={e.id} e={e} n={today.length + i + 1} quiet />)}
          </ol>
        )}
      </section>

      <section className={r.autoStrip}>
        <span className={r.aureliaMark}><Icon name="spark" size={14} /></span>
        <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
        <span className={r.autoItem}><Icon name="check" size={14} className={s.forest} /> {handledOvernight.length} concluídas desde seg 22:00 · <button className={s.textBtn} aria-expanded={showLog} onClick={() => { setShowLog(!showLog); setShowWaiting(false); }}>{showLog ? 'Ocultar' : 'Ver registro'}</button></span>
        <span className={r.autoItem}><Icon name="hourglass" size={14} className={s.forest} /> {waitingOnSuppliers.length} aguardando fornecedores · <button className={s.textBtn} aria-expanded={showWaiting} onClick={() => { setShowWaiting(!showWaiting); setShowLog(false); }}>{showWaiting ? 'Ocultar' : 'Ver'}</button></span>
        <span className={r.autoNote}>Nada aqui precisa de você.</span>
        {(showLog || showWaiting) && (
          <div className={r.autoLog}>
            <ul className={s.log}>
              {showLog && handledOvernight.map((l) => (
                <li key={l.at + l.guestId}><span className={s.logAt}>{l.at}</span><span>{guestById(l.guestId).name}</span><span className={s.muted}>{l.text}</span></li>
              ))}
              {showWaiting && waitingOnSuppliers.map((w) => (
                <li key={w.guestId + w.what}><span className={s.logAt}>{w.since}</span><span>{guestById(w.guestId).name} · {w.what}</span><span className={s.muted}>{w.step}</span></li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </main>
  );
}

// Every row looks and behaves like what it is in the product: something to open. The prototype only
// follows the Hartley case, so other rows say so (outside the product) instead of looking inert.
function QueueRow({ e, n, quiet }: { e: Exception; n: number; quiet?: boolean }) {
  const g = guestById(e.guestId);
  const isDemo = e.guestId === 'hartley';
  const urgent = !quiet && minutesLeft(e.actBy) < URGENT_MIN;
  const body = (
    <>
      <span className={s.rowNum}>{n}</span>
      <span className={s.rowMain}>
        <span className={s.rowTitle}>{e.title}{e.safety && <span className={`${s.safety} ${r.safety}`}><Icon name="shield" size={12} /> Segurança · vem primeiro</span>}</span>
        <span className={s.rowName}>{g.name} · {placeOf(e.guestId)}</span>
        <span className={s.rowReason}>{e.reason}</span>
      </span>
      <span className={s.rowDue}>
        <span className={s.ink}>{quiet ? dayTime(e.actBy) : hhmm(e.actBy)}</span>
        <span className={`${r.dueChip} ${urgent ? r.dueUrgent : ''}`}><Icon name="clock" size={12} />{urgent && <span className={r.srOnly}>Urgente: </span>}{relDue(e.actBy)}</span>
        {e.expires && <span className={r.dueSubB}>{e.expires.label} vence {dayTime(e.expires.at)}</span>}
      </span>
      <span className={`${s.rowGo} ${r.go}`} aria-hidden><Icon name="chevron" size={16} /></span>
    </>
  );
  const cls = `${s.row} ${s.rowLink} ${r.rowB} ${r.rowOpen} ${e.safety ? r.rowSafety : ''}`;
  return (
    <li>
      {isDemo
        ? <Link to="?step=case" className={cls} aria-label={`Abrir: ${g.name}, ${e.title}`}>{body}</Link>
        : <button type="button" className={`${cls} ${r.rowBtn}`} onClick={demoOnly} aria-label={`Abrir: ${g.name}, ${e.title}`}>{body}</button>}
    </li>
  );
}

/* ─── Rail (Moments 2–3): the same queue, same order ──────────────────────── */
function Rail({ step, sendLeft }: { step: Step; sendLeft: number | null }) {
  const ranked = rankExceptions();
  const queued = step === 'plan' && sendLeft !== null; // still Sofia's: she can cancel
  const left = step === 'plan' && sendLeft === null;   // sent: now with Aurelia
  const today = ranked.filter((e) => isToday(e) && !(left && e.guestId === 'hartley'));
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
            const urgent = minutesLeft(e.actBy) < URGENT_MIN;
            const sending = on && queued;
            const inner = (
              <>
                <span className={s.itemName}>{e.title}</span>
                <span className={`${s.due} ${urgent ? '' : s.ink}`}>{urgent && <Icon name="clock" size={12} className={r.inlineIcon} />}{hhmm(e.actBy)}</span>
                <span className={s.itemWhy}>{sending
                  ? <span className={r.withIcon}><Icon name="hourglass" size={12} /> Aguardando envio · {sendLeft} s</span>
                  : <>{shortName(e.guestId)} · {placeOf(e.guestId)}{e.safety ? ' · segurança' : ''}</>}</span>
              </>
            );
            return (
              <li key={e.id}>
                {sending
                  ? <div className={`${s.item} ${s.itemOn} ${r.railItem}`} aria-current="true">{inner}</div>
                  : on
                  ? <Link to="?step=case" className={`${s.item} ${s.itemOn} ${r.railItem}`} aria-current="true">{inner}</Link>
                  : <button type="button" className={`${s.item} ${r.railItem} ${r.railBtn}`} onClick={demoOnly}>{inner}</button>}
              </li>
            );
          })}
        </ul>
        <div className={s.laterRow}>+ {week.length} nesta semana</div>
      </div>
      <div className={s.railSection}>
        <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
        <div className={s.autoList}>
          {left && <><span className={s.forest}><Icon name="hourglass" size={14} /></span><span className={`${s.ink} ${r.justMoved}`}>
            Hartley · aguardando resposta
            <span className={r.movedTag}>saiu da sua fila</span></span></>}
          <span className={s.forest}><Icon name="check" size={14} /></span><span>{handledOvernight.length} concluídas durante a noite</span>
          <span className={s.forest}><Icon name="hourglass" size={14} /></span><span>{waitingOnSuppliers.length} aguardando fornecedores</span>
        </div>
      </div>
      <Link to="?step=discover" className={s.railBack}>← Visão do turno</Link>
    </aside>
  );
}

function Deadline() {
  return (
    <span className={`${r.deadline} ${r.deadlineB}`}>
      <Icon name="clock" size={14} />
      <span>Enviar até hoje <b>{hhmm(hartley.actBy)}</b> · {relDue(hartley.actBy)}</span>
      <span className={s.holdSub}>· pré-reserva vence {dayTime(hartley.expires!.at)}</span>
    </span>
  );
}

function Cond({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={`${r.cond} ${ok ? r.condOk : r.condBad}`}>
      <Icon name={ok ? 'check' : 'x'} size={14} />
      <span><span className={r.srOnly}>{ok ? 'Atende: ' : 'Não atende: '}</span>{children}</span>
    </span>
  );
}

// An alert Sofia must resolve. Never colour alone: icon + a sentence that names the consequence + actions.
function Alert({ id, children, actions }: { id?: string; children: ReactNode; actions: ReactNode }) {
  return (
    <div className={r.alert} role="alert" id={id} tabIndex={-1}>
      <Icon name="alert" size={16} />
      <div className={r.alertText}>{children}</div>
      <div className={r.alertActions}>{actions}</div>
    </div>
  );
}

/* ─── Moment 2 · Intervene: the case ──────────────────────────────────────── */
type SetParam = (p: Record<string, string | null>) => void;

function CaseView({ note, profile, keep, setParam, text, setText, noteText, onSubmitNote, onDiscardNote }: {
  note: boolean; profile: boolean; keep: string; setParam: SetParam;
  text: string; setText: (v: string) => void; noteText: string; onSubmitNote: () => void; onDiscardNote: () => void;
}) {
  const [optA, optB] = boatOptions;
  const rec = note ? recommendation.after : recommendation.before;
  const pendingNote = !note && text.trim().length > 0;

  return (
    <article className={`${s.case} ${r.caseB}`}>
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
        <span className={r.stayItem}><Icon name="check" size={14} className={s.forest} /> Transfer sex 14:20</span>
        <span className={r.stayItem}><Icon name="check" size={14} className={s.forest} /> Jantar sáb 20:30</span>
        <span className={r.stayItem}><Icon name="hourglass" size={14} className={s.forest} /> Spa <span className={s.muted}>Aurelia aguardando o fornecedor</span></span>
        <span className={r.stayItem}><span className={s.copper}>●</span> Barco dom <span className={s.muted}>este caso</span></span>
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
        <span className={`${s.meta} ${r.withIcon}`}><Icon name="user" size={12} /> Quem escolhe o passeio é o hóspede. Você decide como apresentar.</span>
      </div>

      <div className={r.compare} role="table" aria-label="Alternativas comparadas com as condições do pedido">
        <div className={r.cmpHead} role="row">
          <span className={r.cmpCorner} role="columnheader">O que pediram</span>
          {[optA, optB].map((o) => (
            <span key={o.id} className={r.cmpOpt} role="columnheader">
              <span className="t-label">Opção {o.id}</span>
              <span className={r.cmpName}>{o.name}</span>
              <span className={s.price}>{eur(o.priceEur)}</span>
            </span>
          ))}
        </div>
        <div className={r.cmpRow} role="row">
          <span className={r.cmpCond} role="rowheader">Privativo<span className={s.meta}>“private”, “intimate”</span></span>
          <span role="cell"><Cond ok={false}>Compartilhado · até 12 pessoas</Cond></span>
          <span role="cell"><Cond ok>Só os dois</Cond></span>
        </div>
        <div className={r.cmpRow} role="row">
          <span className={r.cmpCond} role="rowheader">Até {eur(budgetCapEur)}<span className={s.meta}>preferência, não limite</span></span>
          <span role="cell"><Cond ok>Dentro da preferência</Cond></span>
          <span role="cell"><Cond ok={false}>{eur(optB.priceEur - budgetCapEur)} acima</Cond></span>
        </div>
        <div className={r.cmpRow} role="row">
          <span className={r.cmpCond} role="rowheader">Disponível</span>
          <span role="cell"><Cond ok>Sim, sem pré-reserva</Cond></span>
          <span role="cell"><span className={`${r.cond} ${r.condOk}`}><Icon name="clock" size={14} /><span>Pré-reservado sem custo até {dayTime(optB.holdUntil!)}</span></span></span>
        </div>
        <div className={`${r.cmpRow} ${r.cmpLock}`} role="row">
          <span className={r.cmpCond} role="rowheader"><span className={r.withIcon}><Icon name="lock" size={14} /> Depende do hóspede</span><span className={r.lockSub}>Nada é reservado antes disso</span></span>
          <span role="cell" className={r.lockCell}><span className={r.reqConfirm}>Confirmação</span><span>Uma resposta curta aceitando o barco compartilhado</span></span>
          <span role="cell" className={r.lockCell}><span className={r.reqAuth}><Icon name="lock" size={12} /> Autorização expressa</span><span>Por escrito, aceitando os {eur(optB.priceEur)}, {eur(optB.priceEur - budgetCapEur)} acima da preferência</span></span>
        </div>
        <div className={`${r.cmpRow} ${r.cmpMsg}`} role="row">
          <span className={r.cmpCond} role="rowheader"><span className={r.withIcon}><Icon name="spark" size={14} /> Na mensagem</span><span className={r.msgSub}>Sugestão da Aurelia: ordem, não escolha</span></span>
          <span role="cell" className={r.msgCell}><span className={r.orderNum}>2º</span> Apresentar depois</span>
          <span role="cell" className={r.msgCell}><span className={r.orderNum}>1º</span> Apresentar primeiro</span>
        </div>
      </div>

      {note ? (
        <div className={`${s.fact} ${s.enter} ${r.factB}`}>
          <div className={s.factTop}>
            <span className={`t-label ${r.withIcon}`}><span className={r.avatar}>SM</span>Adicionado por você · usado neste caso</span>
            <button className={s.textBtn} onClick={() => setParam({ note: null, profile: null, tone: null })}>Remover</button>
          </div>
          <div className={s.factLine}><span className={s.b}>{anniversaryFact.label}</span> · {anniversaryFact.value}</div>
          <div className={s.meta}>Fonte: sua nota · “{noteText}”</div>
          <div className={s.changes}>
            <div>
              <span className="t-label">Muda</span>
              <ul className={r.changeList}>
                <li><Icon name="pencil" size={12} />O motivo da sugestão</li>
                <li><Icon name="pencil" size={12} />O rascunho, se você quiser mencionar a data</li>
                {profile && <li><Icon name="pencil" size={12} />As próximas estadias passam a saber</li>}
              </ul>
            </div>
            <div>
              <span className="t-label">Não muda</span>
              <ul className={`${r.changeList} ${r.keepList}`}>{recommendation.doesNotChange.map((d) => <li key={d}><Icon name="lock" size={12} />{d}</li>)}</ul>
            </div>
          </div>
          <div className={s.save}>
            {profile ? (
              <span className={r.withIcon}><Icon name="check" size={14} className={s.forest} /> Salvo no perfil dos Hartley, com você como fonte · <button className={s.textBtn} onClick={() => setParam({ profile: null })}>Desfazer</button></span>
            ) : (
              <>
                <button className={s.btnSmall} onClick={() => setParam({ profile: '1' })}>Salvar no perfil dos Hartley</button>
                <span className={s.meta}>Opcional. Fica para as próximas estadias e para toda a equipe.</span>
              </>
            )}
          </div>
        </div>
      ) : (
        <form className={`${s.teach} ${r.teachB} ${pendingNote ? r.teachPending : ''}`} onSubmit={(ev) => { ev.preventDefault(); onSubmitNote(); }}>
          <label htmlFor="know" className={r.withIcon}><span className={r.avatar}>SM</span>Adicione o que você sabe</label>
          <input id="know" className={s.input} value={text} onChange={(ev) => setText(ev.target.value)}
            placeholder="Algo sobre os Hartley que a Aurelia não tem como saber" />
          <button className={`${s.btn} ${text.trim() ? r.btnReady : ''}`} type="submit" disabled={!text.trim()}>Usar neste caso</button>
          <span className={s.teachHint}>Opcional. A Aurelia só sabe o que está no pedido e no perfil. Salvar no perfil é uma decisão à parte.</span>
        </form>
      )}

      <div className={`${s.reason} ${r.reasonB}`}>
        <div className={s.reasonHead}>
          <span className={`t-label ${s.forest} ${r.withIcon}`}><span className={r.aureliaMark}><Icon name="spark" size={12} /></span>Sugestão da Aurelia · como apresentar</span>
          {note && <span className={s.updated}>Atualizada com a sua nota</span>}
        </div>
        <p className={s.reasonText}>
          Apresentar as duas, começando pela B, porque pediram algo privativo e íntimo
          {note ? <mark className={s.added}>, e domingo é o aniversário de 10 anos de casamento</mark> : null}.
        </p>
        <div className={s.based}>
          <span className={r.basedRow}>Com base em {rec.basedOn.map((b) => <span key={b} className={r.sourceChip}>{b === 'Nota da Sofia' && <Icon name="user" size={12} />}{b}</span>)}<span className={r.basedHint}>Você aceita ou muda isso no próximo passo, vendo a mensagem.</span></span>
        </div>
      </div>

      <div className={`${s.actions} ${r.actionsB}`}>
        {pendingNote ? (
          <Alert id="pending-note" actions={<>
            <button className={`${s.btnSmall} ${r.alertPrimary}`} onClick={onSubmitNote}>Usar a nota</button>
            <button className={s.textBtn} onClick={onDiscardNote}>Descartar a nota</button>
          </>}>
            <b>Sua nota ainda não foi usada.</b> Se seguir agora, a mensagem é escrita sem ela. O texto continua guardado no campo acima até você decidir.
          </Alert>
        ) : <span className={s.consequence}>A seguir você revisa a mensagem. Nada é enviado até você enviar.</span>}
        <Link to={`?step=draft${keep}`} className={`${s.btn} ${s.btnPrimary} ${r.withIcon}`}>Revisar mensagem <Icon name="chevron" size={14} /></Link>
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
const isEdited = (e?: Edit) => !!e && e.text !== e.base;
const isStale = (e: Edit | undefined, p: DraftParagraph) => isEdited(e) && e!.base !== flat(p) && !e!.kept;

function Paragraph({ p, n, edit, onEdit, onRevert, onKeep, surpriseConflict }: {
  p: DraftParagraph; n: number; edit?: Edit; onEdit: (v: string) => void; onRevert: () => void; onKeep: () => void; surpriseConflict: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const current = flat(p);
  const edited = isEdited(edit);
  const value = edited ? edit!.text : current;
  // Sofia's words win, but if Aurelia's text changed underneath (new approach), say so and let her decide.
  const stale = isStale(edit, p);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${el.scrollHeight}px`;
  }, [editing, value]);

  return (
    <div className={`${s.paraWrap} ${r.paraR} ${r.paraB} ${edited ? r.paraEdited : ''} ${surpriseConflict && stale ? r.paraConflict : ''}`} id={`para-${p.id}`}>
      {editing ? (
        <textarea ref={ref} className={s.para} value={value} autoFocus aria-label={`Editar o ${ORDINAL[n]} parágrafo`}
          onChange={(ev) => onEdit(ev.target.value)} onBlur={() => setEditing(false)}
          onKeyDown={(ev) => { if (ev.key === 'Escape') (ev.target as HTMLTextAreaElement).blur(); }} />
      ) : (
        <div className={s.paraText} role="button" tabIndex={0} aria-label={`Editar o ${ORDINAL[n]} parágrafo`}
          onClick={() => setEditing(true)} onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); setEditing(true); } }}>
          {edited ? edit!.text : p.parts.map((x, j) => x.added ? <mark key={j} className={s.added}>{x.text}</mark> : <Fragment key={j}>{x.text}</Fragment>)}
          <span className={r.editCue} aria-hidden><Icon name="pencil" size={14} /></span>
        </div>
      )}
      {edited && !editing && (stale
        ? <span className={`${s.paraNote} ${r.paraNoteAlert}`}><Icon name="alert" size={12} /> {surpriseConflict ? 'Sua edição foi feita quando a mensagem citava o aniversário' : 'Sua edição é anterior à nova abordagem'} · <button className={s.textBtn} onClick={onRevert}>Usar o texto da Aurelia</button> · <button className={s.textBtn} onClick={onKeep}>Manter minha edição</button></span>
        : <span className={s.paraNote}><Icon name="user" size={12} className={r.inlineIcon} />{edit!.kept ? 'Editado e mantido por você' : 'Editado por você'} · <button className={s.textBtn} onClick={onRevert}>Voltar ao texto da Aurelia</button></span>)}
    </div>
  );
}

function Choice<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: [T, string, boolean, string][]; onChange: (v: T) => void;
}) {
  return (
    <div className={r.choiceStack} role="radiogroup" aria-label={label}>
      <span className={`t-label ${r.choiceLabel}`}>{label}</span>
      <div className={r.choiceList}>
        {options.map(([v, text, suggested, effect]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v}
            className={`${r.choiceOpt} ${value === v ? r.choiceOn : ''}`} onClick={() => onChange(v)}>
            <span className={r.radio} aria-hidden />
            <span className={r.choiceText}>
              <span className={r.choiceTop}><span className={r.choiceMain}>{text}</span>{suggested && <span className={r.recTagSmall}><Icon name="spark" size={12} /> sugestão</span>}</span>
              <span className={r.choiceEffect}>{effect}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function DraftView({ note, tone, lead, keep, setParam, onSend, edits, setEdits, pendingNote, onUseNote, onDiscardNote }: {
  note: boolean; tone: Tone; lead: Lead; keep: string; setParam: SetParam; onSend: () => void;
  edits: Record<string, Edit>; setEdits: (e: Record<string, Edit>) => void;
  pendingNote: string; onUseNote: () => void; onDiscardNote: () => void;
}) {
  const paragraphs = buildDraft({ note, tone, lead });
  const reduce = useReducedMotion();
  const barRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const [blocked, setBlocked] = useState(false);
  const aureliaChanged = paragraphs.some((p) => p.parts.some((x) => x.added) && !isEdited(edits[p.id]));
  const surprise = note && tone === 'surprise';
  const stale = paragraphs.filter((p) => isStale(edits[p.id], p));
  // Known divergence: Sofia chose the surprise, but kept or left a paragraph she wrote from the version that
  // cited the anniversary. The prototype knows where her text came from; it does not read what she wrote.
  const conflicts = surprise ? paragraphs.filter((p) => isEdited(edits[p.id]) && edits[p.id].fromMention) : [];
  const openConflicts = conflicts.filter((p) => !edits[p.id].kept);
  const keptConflicts = conflicts.filter((p) => edits[p.id].kept);
  const otherStale = stale.filter((p) => !openConflicts.includes(p));
  const nEdited = paragraphs.filter((p) => isEdited(edits[p.id])).length;
  const unresolved = openConflicts.length + otherStale.length + (pendingNote ? 1 : 0);
  const posOf = (p: DraftParagraph) => ORDINAL[paragraphs.indexOf(p)];

  // The bar's height is published as a CSS variable (scroll padding), and the approach panel is capped so its
  // bottom always ends above the bar, stuck or not, alerts or not. Its own content scrolls if it must.
  useLayoutEffect(() => {
    const bar = barRef.current, panel = panelRef.current;
    if (!bar) return;
    const fit = () => {
      document.documentElement.style.setProperty('--send-bar-h', `${bar.offsetHeight}px`);
      if (!panel) return;
      panel.style.maxHeight = `${Math.max(160, bar.getBoundingClientRect().top - Math.max(panel.getBoundingClientRect().top, 16) - 16)}px`;
      const f = document.activeElement as HTMLElement | null;
      if (f && panel.contains(f)) {
        const pr = panel.getBoundingClientRect(), fr = f.getBoundingClientRect();
        if (fr.bottom > pr.bottom) panel.scrollTop += fr.bottom - pr.bottom + 12;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(bar);
    window.addEventListener('scroll', fit, { passive: true });
    window.addEventListener('resize', fit);
    return () => { ro.disconnect(); window.removeEventListener('scroll', fit); window.removeEventListener('resize', fit); document.documentElement.style.removeProperty('--send-bar-h'); };
  }, []);
  const showBlocked = blocked && unresolved > 0;

  const goTo = (p: DraftParagraph) => {
    const el = document.getElementById(`para-${p.id}`);
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    el?.querySelector<HTMLElement>('[role="button"]')?.focus({ preventScroll: true });
  };
  const revert = (id: string) => { const n = { ...edits }; delete n[id]; setEdits(n); };
  const keepEdit = (p: DraftParagraph) => setEdits({ ...edits, [p.id]: { ...edits[p.id], base: flat(p), kept: true } });
  const keepAll = (ps: DraftParagraph[]) => { const n = { ...edits }; ps.forEach((p) => { n[p.id] = { ...n[p.id], base: flat(p), kept: true }; }); setEdits(n); };
  const trySend = () => {
    if (unresolved > 0) { setBlocked(true); barRef.current?.querySelector<HTMLElement>('[role="alert"]')?.focus(); return; }
    onSend();
  };

  const leadOpts: [Lead, string, boolean, string][] = [
    ['B', 'B · privativo, €1.400', true, 'Acima da preferência; pede autorização por escrito'],
    ['A', 'A · compartilhado, €700', false, 'Dentro da preferência; uma resposta curta confirma'],
  ];
  const toneOpts: [Tone, string, boolean, string][] = [
    ['mention', 'Mencionar', true, 'A mensagem dá os parabéns e cita o domingo'],
    ['surprise', 'Guardar como surpresa', false, 'O texto da Aurelia não cita a data; nota interna para a recepção'],
  ];

  return (
    <article className={`${s.case} ${r.caseB} ${r.draftCase}`}>
      <div className={s.caseTop}>
        <span className={`t-label ${s.copper}`}>● Precisa de você · revisar e enviar</span>
        <Deadline />
      </div>
      <h1 className={s.title}>Mensagem para os Hartley</h1>
      <div className={s.meta}>Rascunho da Aurelia · em inglês, o idioma dos hóspedes · só você envia</div>

      <div className={r.draftGrid}>
        <aside ref={panelRef} className={r.approachPanel}>
          <span className={r.panelTitle}>Sua abordagem</span>
          <span className={r.panelSub}>Cada escolha reescreve a mensagem.</span>
          <Choice<Lead> label="Começar por" value={lead} onChange={(v) => setParam({ lead: v === 'B' ? null : v })} options={leadOpts} />
          {note && <Choice<Tone> label="Aniversário" value={tone} onChange={(v) => setParam({ tone: v === 'mention' ? null : v })} options={toneOpts} />}
        </aside>
        <div className={r.preview}>
          <span className={`t-label ${r.withIcon}`}><Icon name="mail" size={12} /> O que James Hartley vai receber</span>
          <div className={`${s.mail} ${r.paper}`}>
            <div className={s.mailHead}>
              <span className={s.muted}>Para</span><span>{draft.to} · e-mail</span>
              <span className={s.muted}>Assunto</span><span>{draft.subject}</span>
            </div>
            <div className={s.mailBody}>
              <div className={s.mailHint}>
                <Icon name="pencil" size={12} className={r.inlineIcon} />Clique em qualquer parágrafo para editar.
                {aureliaChanged && <> <mark className={s.added}>Destacado</mark>: escrito pela Aurelia a partir da sua nota. O destaque não vai no e-mail.</>}
              </div>
              {paragraphs.map((p, i) => (
                <motion.div key={p.id} layout={reduce ? false : 'position'} transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}>
                  <Paragraph p={p} n={i} edit={edits[p.id]} surpriseConflict={openConflicts.includes(p)}
                    onEdit={(v) => setEdits({ ...edits, [p.id]: { text: v, base: flat(p), fromMention: (edits[p.id]?.fromMention ?? false) || p.parts.some((x) => x.added), kept: false } })}
                    onRevert={() => revert(p.id)} onKeep={() => keepEdit(p)} />
                </motion.div>
              ))}
            </div>
          </div>
          {surprise && (
            <div className={`${s.internal} ${r.internal}`}>
              <span className={`t-label ${r.withIcon}`}><Icon name="eyeOff" size={12} /> Só para a equipe · não vai para o hóspede</span>
              <div>{draft.surpriseNote}</div>
            </div>
          )}
        </div>
      </div>

      <div ref={barRef} className={r.sendBar}>
        {pendingNote && (
          <Alert actions={<>
            <button className={`${s.btnSmall} ${r.alertPrimary}`} onClick={onUseNote}>Voltar e usar a nota</button>
            <button className={s.textBtn} onClick={onDiscardNote}>Descartar a nota</button>
          </>}>
            <b>Sua nota não foi usada.</b> A mensagem foi escrita sem “{pendingNote.length > 48 ? pendingNote.slice(0, 48) + '…' : pendingNote}”
          </Alert>
        )}
        {openConflicts.map((p) => (
          <Alert key={p.id} actions={<>
            <button className={`${s.btnSmall} ${r.alertPrimary}`} onClick={() => goTo(p)}>Revisar o trecho</button>
            <button className={s.textBtn} onClick={() => revert(p.id)}>Usar o texto da Aurelia</button>
            <button className={s.textBtn} onClick={() => keepEdit(p)}>Manter minha edição</button>
          </>}>
            <b>Você escolheu a surpresa, mas o {posOf(p)} parágrafo é uma edição sua da versão que citava o aniversário.</b> Se ainda citar, os Hartley leem antes de domingo e a surpresa acaba.
          </Alert>
        ))}
        {otherStale.length > 0 && (
          <Alert actions={<>
            <button className={`${s.btnSmall} ${r.alertPrimary}`} onClick={() => goTo(otherStale[0])}>Revisar o trecho</button>
            <button className={s.textBtn} onClick={() => keepAll(otherStale)}>Manter minha edição</button>
          </>}>
            <b>{otherStale.length === 1 ? `O ${posOf(otherStale[0])} parágrafo é uma edição sua anterior à nova abordagem.` : `${otherStale.length} edições suas são anteriores à nova abordagem.`}</b> A Aurelia não reescreve o que você escreveu.
          </Alert>
        )}
        <div className={r.sendRow}>
          <Link to={`?step=case${keep}`} className={s.btnGhost}>← Voltar ao caso</Link>
          <div className={r.sendWhat}>
            <span className={r.sendTo}><Icon name="mail" size={14} /><span>Para <b>James Hartley</b>, por e-mail</span></span>
            {keptConflicts.length > 0 ? (
              // Intent and content stated apart: what Sofia chose, and what the message actually carries. Nothing claims the surprise holds.
              <>
                <span className={r.sendApproach}>Sua escolha: começar pela {lead} e guardar o aniversário como surpresa</span>
                <span className={`${r.sendApproach} ${r.sendCaveat}`}>No texto: o {keptConflicts.map(posOf).join(' e o ')} parágrafo é seu, mantido da versão que citava o aniversário. A Aurelia não confere o que ele diz.</span>
              </>
            ) : (
              <span className={r.sendApproach}>
                Abordagem: começa pela {lead}{note && (surprise ? ' · aniversário guardado como surpresa' : ' · cita o aniversário')}
                {nEdited > 0 && <> · {nEdited === 1 ? '1 parágrafo seu' : `${nEdited} parágrafos seus`}</>}
              </span>
            )}
          </div>
          <span className={r.sendWindow}>Sai {SEND_WINDOW_S} s depois; dá para cancelar até lá</span>
          <button className={`${s.btn} ${s.btnPrimary} ${r.withIcon}`} onClick={trySend} aria-describedby={showBlocked ? 'send-blocked' : undefined}><Icon name="send" size={14} /> Enviar para James Hartley</button>
        </div>
        {showBlocked && <span id="send-blocked" className={r.blocked} role="status"><Icon name="alert" size={12} /> Resolva {unresolved === 1 ? 'o aviso acima' : 'os avisos acima'} antes de enviar. Nada foi enviado.</span>}
      </div>
    </article>
  );
}

/* ─── Moment 3 · Continue ─────────────────────────────────────────────────── */
function PlanView({ note, profile, sendLeft, onCancel }: { note: boolean; profile: boolean; sendLeft: number | null; onCancel: () => void }) {
  const [mine, setMine] = useState(false);
  const queued = sendLeft !== null;
  return (
    <article className={`${s.case} ${r.caseB}`}>
      <div className={`${r.sent} ${queued ? r.sentQueued : ''}`} role="status">
        {queued ? (
          <>
            <span className={r.withIcon}><Icon name="hourglass" size={14} /> <b>Aguardando envio</b> · a mensagem para James Hartley sai em {sendLeft} s</span>
            <button className={`${s.textBtn} ${r.withIcon}`} onClick={onCancel}><Icon name="undo" size={14} /> Cancelar envio</button>
            <span className={r.handoff}>Ao sair, o caso passa para a Aurelia</span>
          </>
        ) : (
          <>
            <span className={r.withIcon}><Icon name="check" size={14} /> <b>Enviada para James Hartley</b> · ter 09:24 · e-mail</span>
            <span className={r.handoff}><span className={r.aureliaMark}><Icon name="spark" size={12} /></span>Agora com a Aurelia · você volta quando ela chamar</span>
          </>
        )}
      </div>
      <div className={s.caseTop}>
        {queued
          ? <span className={`t-label ${r.withIcon}`}><Icon name="hourglass" size={12} /> Aguardando envio · ainda com você até sair</span>
          : <span className={`t-label ${s.forest} ${r.withIcon}`}><Icon name="hourglass" size={12} /> A Aurelia está cuidando · aguardando os Hartley</span>}
      </div>
      <h1 className={s.title}>Barco ao pôr do sol no domingo</h1>
      <div className={s.guestLine}><span className={s.guest}>James &amp; Claire Hartley</span></div>

      {mine && (
        <div className={s.banner}>
          <span>Você assumiu os Hartley. A Aurelia para de agir neste caso e só prepara rascunhos até você devolver.</span>
          <button className={s.textBtn} onClick={() => setMine(false)}>Devolver para a Aurelia</button>
        </div>
      )}

      <div className={`${r.planB} ${mine ? s.dim : ''}`}>
        <div className={r.planCols}>
          <section className={r.planCol}>
            <span className={`t-label ${r.withIcon}`}><Icon name="hourglass" size={12} /> Pendente</span>
            <ul className={r.pendList}>
              {pending.map((p, i) => <li key={p.what}><span className={s.b}>{p.what}</span><span className={s.meta}>{i === 0 && queued ? `A mensagem sai em ${sendLeft} s, por e-mail` : p.detail}</span></li>)}
            </ul>
          </section>
          <section className={`${r.planCol} ${r.planAi}`}>
            <span className={`t-label ${s.forest} ${r.withIcon}`}><span className={r.aureliaMark}><Icon name="spark" size={12} /></span>{queued ? 'Quando a mensagem sair, a Aurelia' : 'A Aurelia está fazendo'}</span>
            <ul className={r.pendList}>
              <li>{queued ? 'Acompanha a resposta dos Hartley' : 'Acompanhando a resposta dos Hartley'}</li>
              <li>{queued ? 'Segue cobrando o spa a cada 3 h' : 'Cobrando o spa a cada 3 h'}</li>
              <li>{queued ? 'Pede, qua 10:00, extensão da pré-reserva até sex 12:00' : 'Pedindo, qua 10:00, extensão da pré-reserva até sex 12:00'}</li>
            </ul>
          </section>
        </div>
        <div className={r.cbHead}>
          <span className="t-label">Quando você volta a agir</span>
          <span className={s.meta}>Todas as {callbacks.length} situações em que a Aurelia devolve o caso para você</span>
        </div>
        <ul className={r.cbList}>
          {callbacks.map((c) => (
            <li key={c.when} className={c.decide ? r.cbDecide : r.cbSend}>
              <span className={c.decide ? r.pillDecide : r.pillSend}>{c.decide ? <><span className={r.dot} /> Para decidir</> : <><Icon name="send" size={12} /> Só revisar e enviar</>}</span>
              <span><span className={s.b}>{c.when}.</span> {c.then}</span>
            </li>
          ))}
        </ul>
      </div>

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
        <div className={r.withIcon}><Icon name="check" size={14} className={s.forest} /> Já confirmados, nada a fazer · Transfer sex 14:20 · Jantar sáb 20:30</div>
        {note && (profile
          ? <div className={r.withIcon}><Icon name="check" size={14} className={s.forest} /> Salvo no perfil · Aniversário de 10 anos no domingo, informado por você</div>
          : <div className={r.withIcon}><span className={s.muted}>–</span> Aniversário usado só neste caso, não salvo no perfil</div>)}
      </div>

      <div className={s.actions}>
        <span className={s.consequence}>Pausa a Aurelia só nos Hartley. O resto do seu turno não muda.</span>
        <button className={s.btn} onClick={() => setMine(!mine)}>{mine ? 'Devolver para a Aurelia' : 'Assumir este caso'}</button>
      </div>
    </article>
  );
}

/* ─── Design notes (press A) ──────────────────────────────────────────────── */
const NOTES: Record<Step, [string, string][]> = {
  discover: [
    ['Teste dos cinco segundos', 'A primeira tela responde a uma pergunta, “o que precisa de mim hoje?”. O que precisa da Sofia é a única superfície branca da tela; o que a Aurelia está cuidando cabe numa faixa de uma linha.'],
    ['Segurança primeiro, depois o tempo que resta para corrigir', 'Uma alergia sobe para o topo mesmo com mais tempo, porque o erro não se desfaz. O resto segue o último momento em que ainda dá para agir. A regra está escrita no cabeçalho da fila; não há pontuação escondida.'],
    ['Cobre só quando o tempo aperta', 'O horário fica em tinta. O tempo restante ganha cobre, preenchido e com relógio, só abaixo de 3 h, para que cor e urgência signifiquem a mesma coisa.'],
    ['Prazo de intervenção ≠ prazo do fornecedor', `A pré-reserva da B vence qui 18:00, mas o casal precisa de tempo para responder. Neste cenário suponho ${GUEST_REPLY_WINDOW_H} h, então a mensagem precisa sair hoje até 18:00. É uma hipótese do cenário, não uma regra fixa.`],
    ['Limite desta demonstração', 'Toda linha abre um caso no produto. A demo acompanha só o 3º, o caso do briefing; as outras avisam isso, fora do produto. Na operação, a Sofia começaria pela alergia dos Nakamura e pelo late checkout.'],
  ],
  case: [
    ['O conflito tem forma', 'As alternativas são comparadas contra as condições do pedido. ✓ e ✕ mostram o que cada uma cumpre; o dilema aparece como uma diagonal, sem precisar reler as fichas.'],
    ['Confirmar não é autorizar', 'A linha “Depende do hóspede” separa a confirmação simples da A da autorização expressa, por escrito, da B. Nada é reservado antes disso.'],
    ['A sugestão é uma ordem, não uma escolha', 'A Aurelia sugere apresentar a B primeiro. A tabela diz isso numa linha própria, “Na mensagem”, e não destaca nenhuma coluna: quem escolhe o passeio é o hóspede.'],
    ['A contribuição da Sofia é dela', 'O campo e o fato adicionado têm superfície própria, com as iniciais SM; sage fica só para a voz da Aurelia. A nota vem antes da sugestão, porque a muda.'],
    ['Nada se perde em silêncio', 'Se a Sofia escreve a nota e não a usa, um aviso com ícone e texto diz que a mensagem sairia sem ela, guarda o texto e oferece usar ou descartar.'],
  ],
  draft: [
    ['Abordagem à esquerda, efeito à direita', 'O painel mostra o efeito de cada escolha antes do clique; o e-mail ao lado é exatamente o que James Hartley vai receber.'],
    ['A palavra da Sofia vence, mas não em silêncio', 'A Aurelia nunca reescreve um parágrafo editado. Se a abordagem muda depois da edição, o parágrafo e a barra de envio avisam, e a Sofia escolhe: revisar, usar o texto novo ou manter o dela.'],
    ['O resumo não promete o que não verificou', 'A barra diz a abordagem escolhida, não o conteúdo. Quando há uma divergência conhecida, como guardar a surpresa com um parágrafo editado da versão que citava o aniversário, ela diz a consequência concreta. Se a Sofia mantém a edição, a barra separa a escolha dela do que o texto contém e não afirma que a surpresa está garantida. O protótipo sabe de onde veio o texto, não lê o que ela escreveu.'],
    ['Só a concierge envia, e há uma janela para cancelar', 'O botão nomeia o destinatário. Avisos não resolvidos impedem o envio e levam a eles. A mensagem fica 10 s na fila de envio antes de sair; depois disso, não há como recuperar.'],
    ['Interface em português, mensagem em inglês', 'A Sofia trabalha em português; os Hartley escreveram em inglês, então o rascunho segue o idioma deles.'],
  ],
  plan: [
    ['A passagem de responsabilidade é visível', 'Durante os 10 s o estado é “Aguardando envio”: o caso continua com a Sofia, na fila dela, e pode ser cancelado. Só quando a mensagem sai ele vira “Enviada” e “Agora com a Aurelia”, e os Hartley saem da fila da Sofia.'],
    ['Três perguntas, não uma agenda', 'O que está pendente, o que a Aurelia está fazendo e quando a Sofia volta a agir. As quatro situações de retorno ficam sempre visíveis; o plano recolhido só detalha como a Aurelia chega lá.'],
    ['Enviar não é decidir', 'Confirmações, lembretes e pedidos de autorização voltam só para a Sofia revisar e enviar. Escolhas novas vêm marcadas como “Para decidir”, com filete cobre e texto.'],
    ['As regras valem depois do envio', 'A Aurelia nunca reserva a B sem autorização por escrito, e autorizar não garante a vaga: antes de reservar, ela confirma disponibilidade e valor, e se não seguir, volta para a Sofia. Só libera a pré-reserva depois que o hóspede escolhe a A.'],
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
  const [sendLeft, setSendLeft] = useState<number | null>(null); // seconds until the queued message leaves
  const [notesOn, setNotesOn] = useState(false);
  // Session state shared across moments, so going back to the case or cancelling the send keeps Sofia's work.
  const [noteInput, setNoteInput] = useState('');
  const [noteText, setNoteText] = useState('');
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [demoMsg, setDemoMsg] = useState(false);
  const [demoOnlyMsg, setDemoOnlyMsg] = useState(false);
  const pendingNote = !note && noteInput.trim() ? noteInput.trim() : '';

  const setParam: SetParam = (p) => {
    const next = new URLSearchParams(params);
    Object.entries(p).forEach(([k, v]) => (v === null ? next.delete(k) : next.set(k, v)));
    setParams(next, { replace: true, preventScrollReset: true });
  };
  const submitNote = () => {
    const t = noteInput.trim();
    if (!t) return;
    if (!isAnniversaryNote(t)) { setDemoMsg(true); return; }
    setNoteText(t); setNoteInput(''); setDemoMsg(false); setParam({ note: '1' });
  };
  const discardNote = () => { setNoteInput(''); setDemoMsg(false); };

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const el = ev.target as HTMLElement;
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.key === 'a' || ev.key === 'A') setNotesOn((v) => !v);
      if (ev.key === 'Escape') setNotesOn(false);
    };
    const onDemo = () => setDemoOnlyMsg(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(DEMO_ONLY, onDemo);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(DEMO_ONLY, onDemo); };
  }, []);
  useEffect(() => {
    if (!demoOnlyMsg) return;
    const t = setTimeout(() => setDemoOnlyMsg(false), 4000);
    return () => clearTimeout(t);
  }, [demoOnlyMsg]);

  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  useEffect(() => {
    if (sendLeft === null) return;
    const t = setTimeout(() => setSendLeft(sendLeft <= 1 ? null : sendLeft - 1), 1000);
    return () => clearTimeout(t);
  }, [sendLeft]);

  const go = (next: Step) => {
    const q = new URLSearchParams(params);
    q.set('step', next);
    setParams(q);
  };
  const send = () => { go('plan'); setSendLeft(SEND_WINDOW_S); };
  const cancelSend = () => { setSendLeft(null); go('draft'); };
  const useNoteFromDraft = () => { go('case'); setTimeout(() => document.getElementById('pending-note')?.focus(), 400); };

  return (
    <div className={s.page}>
      <StoryBar step={step} notesOn={notesOn} onNotes={() => setNotesOn(!notesOn)}
        onFillNote={step === 'case' && !note ? () => { setNoteInput(NOTE_TEXT); setDemoMsg(false); document.getElementById('know')?.focus(); } : undefined} />
      <div className={`${s.app} ${step === 'discover' ? r.appB : ''}`}>
        <AppNav />
        {step === 'discover' ? <div className={s.enter}><Discover /></div> : (
          <div className={s.work}>
            <Rail step={step} sendLeft={sendLeft} />
            <div key={step} className={s.enter}>
              {step === 'case' && <CaseView note={note} profile={profile} keep={keep} setParam={setParam}
                text={noteInput} setText={(v) => { setNoteInput(v); setDemoMsg(false); }} noteText={noteText || NOTE_TEXT}
                onSubmitNote={submitNote} onDiscardNote={discardNote} />}
              {step === 'draft' && <DraftView note={note} tone={tone} lead={lead} keep={keep} setParam={setParam} onSend={send}
                edits={edits} setEdits={setEdits} pendingNote={pendingNote} onUseNote={useNoteFromDraft} onDiscardNote={discardNote} />}
              {step === 'plan' && <PlanView note={note} profile={profile} sendLeft={sendLeft} onCancel={cancelSend} />}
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
      {demoOnlyMsg && (
        <div className={`${s.toast} ${s.demoToast}`} role="status">
          No produto, cada item abre o seu caso. Esta demonstração acompanha só o dos Hartley. <Link className={s.toastBtn} to="?step=case" onClick={() => setDemoOnlyMsg(false)}>Abrir os Hartley</Link>
        </div>
      )}
    </div>
  );
}
