// /aurelia — the product: Sofia's shift, concept A (decision queue), visual direction B (Quiet Intelligence with
// semantic differentiation and intentional surfaces; Léo, 03/12 20h57). Nothing here addresses a reviewer:
// the case study (cover, Explore, Decide, Fundamentação) explains it. Addresses are places in the product:
//   /aurelia (the shift) · /aurelia/casos/hartley (the case; after sending, its plan) · …/mensagem (the draft)
// What Sofia did lives in the session (src/session.tsx), so navigation, reload and Back never lose or repeat it.
// Semantic system: copper = needs a person / broken condition / time running out · forest = Aurelia acting,
// available action · sage = Aurelia's voice (recommendation, text it wrote) · ink line + SM = Sofia's own
// contribution · lock = depends on the guest. Every signal pairs colour with an icon and words.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Dialog, Popover } from 'radix-ui';
import { motion, useReducedMotion } from 'motion/react';
import s from './Prototype.module.css';
import r from './Refine.module.css';
import { Icon } from './Icon';
import {
  anniversaryFact, boatOptions, budgetCapEur, buildDraft, callbacks, draft, exceptions,
  guestById, guestRequest, guests, handledOvernight, hartleyProfile, isToday,
  minutesLeft, pending, plan, rankExceptions, recommendation, relied, waitingOnSuppliers,
  type DraftParagraph, type Exception, type Lead, type Tone,
} from '../data/scenario';
import {
  CLOCK, NOTE_TEXT, PATHS, SCENES, SEND_WINDOW_S, progressOf, sceneIsSafe, useSession,
  type Edit, type SceneId,
} from '../session';

type View = 'shift' | 'case' | 'message';

const eur = (n: number) => `€${n.toLocaleString('pt-BR')}`;
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const ORDINAL = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º', '9º'];
// The prototype only interprets one fact (the anniversary); it does not pretend to understand arbitrary text.
const isAnniversaryNote = (t: string) => /anivers|anniversar|10 anos|dez anos|casad/i.test(t);
const hartley = exceptions.find((e) => e.guestId === 'hartley')!;
const UNAVAILABLE = 'Indisponível nesta demonstração.';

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

/* ─── Shell: where Sofia is, who she is, and the one honest marker of this environment ─── */
function AppNav({ view }: { view: View }) {
  const { s: sess } = useSession();
  const crumbs: [string, string | null][] = [['Turno da manhã', view === 'shift' ? null : PATHS.shift]];
  if (view !== 'shift') crumbs.push([`Hartley · ${hartley.title}`, view === 'case' ? null : PATHS.case]);
  if (view === 'message') crumbs.push(['Mensagem', null]);
  return (
    <header className={s.nav}>
      <Link to={PATHS.shift} className={s.navWord} aria-label="Aurelia · turno">Aurelia</Link>
      <span className={s.navSpace}>Concierge<span className={s.muted}> · Palazzo Lumen</span></span>
      <nav className={s.crumbs} aria-label="Você está em">
        {crumbs.map(([label, to], i) => (
          <Fragment key={label}>
            {i > 0 && <Icon name="chevron" size={12} className={s.crumbSep} />}
            {to ? <Link to={to} className={s.crumb}>{label}</Link> : <span className={s.crumbOn} aria-current="page">{label}</span>}
          </Fragment>
        ))}
        {view !== 'shift' && sess.send.status === 'sent' && <span className={s.crumbState}>com a Aurelia</span>}
      </nav>
      <DemoBadge />
      <span className={s.me}><span className={r.avatar}>SM</span>Sofia Marchetti</span>
    </header>
  );
}

// The only element that belongs to the environment rather than to the hotel, as in a sandbox or test mode.
function DemoBadge() {
  const { s: sess, reset } = useSession();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const lost = progressOf(sess);
  const restart = () => { reset(); setConfirm(false); navigate(PATHS.shift); };
  return (
    <Popover.Root onOpenChange={(o) => { if (!o) setConfirm(false); }}>
      <Popover.Trigger className={s.demoBadge}>Demonstração</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={s.demoPop} align="end" sideOffset={8}>
          <span className={s.demoTitle}>Ambiente de demonstração</span>
          <p>Hotel, hóspedes e fornecedores são fictícios. Neste ambiente só o caso dos Hartley abre, e a Aurelia só reconhece a nota sobre o aniversário deles.</p>
          <p className={s.muted}>O que você faz aqui fica guardado nesta aba até você recomeçar.</p>
          {confirm ? (
            <div className={s.demoConfirm} role="group" aria-label="Recomeçar a demonstração">
              <span>Recomeçar apaga {lost.join(', ')}.</span>
              <span className={s.demoActions}>
                <button className={`${s.btnSmall} ${s.btnDanger}`} onClick={restart}>Recomeçar do início</button>
                <button className={s.textBtn} onClick={() => setConfirm(false)}>Manter</button>
              </span>
            </div>
          ) : (
            <div className={s.demoActions}>
              <button className={s.btnSmall} onClick={() => (lost.length ? setConfirm(true) : restart())}>Recomeçar a demonstração</button>
              <Link to="/" className={s.textBtn}>Sobre este estudo</Link>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* ─── The shift: what needs Sofia today, and what she already handed to Aurelia ─── */
function Discover() {
  const { s: sess, sendLeft } = useSession();
  const { hash } = useLocation();
  const sent = sess.send.status === 'sent';
  const ranked = rankExceptions();
  const today = ranked.filter((e) => isToday(e) && !(sent && e.guestId === 'hartley'));
  const week = ranked.filter((e) => !isToday(e));
  const [showWeek, setShowWeek] = useState(hash === '#semana');
  const [showLog, setShowLog] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);
  const [unavailable, setUnavailable] = useUnavailable();

  return (
    <main className={`${s.discover} ${r.discoverB}`}>
      <div className={s.meta}>Terça · turno da manhã · {CLOCK[sess.clock]}</div>
      <h1 className={s.display}>{decisions(today.length)}</h1>
      <p className={s.summary}>
        {guests.length} hóspedes no hotel ou chegando esta semana. Desde ontem à noite a Aurelia concluiu {handledOvernight.length} tarefas
        e acompanha outras {waitingOnSuppliers.length + (sent ? 1 : 0)}.
      </p>

      <section className={`${s.block} ${r.queuePanel}`}>
        <div className={`${s.blockHead} ${r.queuePanelHead}`}>
          <span className={`t-label ${s.copper}`}>● Precisa de você</span>
          <span className={r.rule}>Segurança primeiro; depois, o prazo mais curto para ainda resolver</span>
          <span className={`t-label ${s.colHead}`}>Decidir até</span>
        </div>
        <ol className={s.rows}>
          {today.map((e, i) => <QueueRow key={e.id} e={e} n={i + 1} sendLeft={e.guestId === 'hartley' ? sendLeft : null}
            unavailable={unavailable === e.id} onUnavailable={() => setUnavailable(e.id)} />)}
        </ol>
        <button className={`${s.disclosure} ${r.disclosure}`} aria-expanded={showWeek} onClick={() => setShowWeek(!showWeek)} id="semana">
          <Icon name="chevron" size={14} className={showWeek ? r.rot : ''} /> {week.length} nesta semana<span className={s.muted}> · decidir até qua–sex</span>
        </button>
        {showWeek && (
          <ol className={s.rows}>
            {week.map((e, i) => <QueueRow key={e.id} e={e} n={today.length + i + 1} quiet
              unavailable={unavailable === e.id} onUnavailable={() => setUnavailable(e.id)} />)}
          </ol>
        )}
      </section>

      <section className={r.autoStrip}>
        <span className={r.aureliaMark}><Icon name="spark" size={14} /></span>
        <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
        {sent && (
          <Link to={PATHS.case} className={`${r.autoItem} ${s.autoCase}`}>
            <Icon name="hourglass" size={14} className={s.forest} /> <span className={s.ink}>Hartley · aguardando resposta</span>
            <span className={r.movedTag}>saiu da sua fila</span>
          </Link>
        )}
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

// Cases outside this environment answer in place, in one line, and the line clears itself.
function useUnavailable() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => setId(null), 4000);
    return () => clearTimeout(t);
  }, [id]);
  return [id, setId] as const;
}

// Every row looks and behaves like what it is: something to open.
function QueueRow({ e, n, quiet, sendLeft = null, unavailable, onUnavailable }: {
  e: Exception; n: number; quiet?: boolean; sendLeft?: number | null; unavailable: boolean; onUnavailable: () => void;
}) {
  const g = guestById(e.guestId);
  const isOpen = e.guestId === 'hartley';
  const urgent = !quiet && minutesLeft(e.actBy) < URGENT_MIN;
  const body = (
    <>
      <span className={s.rowNum}>{n}</span>
      <span className={s.rowMain}>
        <span className={s.rowTitle}>{e.title}{e.safety && <span className={`${s.safety} ${r.safety}`}><Icon name="shield" size={12} /> Segurança · vem primeiro</span>}</span>
        <span className={s.rowName}>{g.name} · {placeOf(e.guestId)}</span>
        {sendLeft !== null
          ? <span className={`${s.rowReason} ${r.withIcon}`}><Icon name="hourglass" size={12} /> Aguardando envio · sai em {sendLeft} s · ainda dá para cancelar</span>
          : <span className={s.rowReason}>{e.reason}</span>}
        {unavailable && <span className={s.rowUnavailable} role="status">{UNAVAILABLE}</span>}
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
      {isOpen
        ? <Link to={PATHS.case} className={cls} aria-label={`Abrir: ${g.name}, ${e.title}`}>{body}</Link>
        : <button type="button" className={`${cls} ${r.rowBtn}`} onClick={onUnavailable} aria-label={`Abrir: ${g.name}, ${e.title}`}>{body}</button>}
    </li>
  );
}

/* ─── Rail (case and message): the same queue, same order ─────────────────── */
function Rail() {
  const { s: sess, sendLeft } = useSession();
  const ranked = rankExceptions();
  const queued = sess.send.status === 'queued'; // still Sofia's: she can cancel
  const left = sess.send.status === 'sent';      // sent: now with Aurelia
  const today = ranked.filter((e) => isToday(e) && !(left && e.guestId === 'hartley'));
  const week = ranked.filter((e) => !isToday(e));
  const [unavailable, setUnavailable] = useUnavailable();
  return (
    <aside className={s.rail}>
      <div className={s.meta}>Terça · turno da manhã · {CLOCK[sess.clock]}</div>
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
                  : unavailable === e.id ? <span role="status">{UNAVAILABLE}</span>
                  : <>{shortName(e.guestId)} · {placeOf(e.guestId)}{e.safety ? ' · segurança' : ''}</>}</span>
              </>
            );
            return (
              <li key={e.id}>
                {on
                  ? <Link to={PATHS.case} className={`${s.item} ${s.itemOn} ${r.railItem}`} aria-current="true">{inner}</Link>
                  : <button type="button" className={`${s.item} ${r.railItem} ${r.railBtn}`} onClick={() => setUnavailable(e.id)}>{inner}</button>}
              </li>
            );
          })}
        </ul>
        <Link to={`${PATHS.shift}#semana`} className={`${s.laterRow} ${s.laterLink}`}>+ {week.length} nesta semana</Link>
      </div>
      <div className={s.railSection}>
        <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
        <div className={s.autoList}>
          {left && <><span className={s.forest}><Icon name="hourglass" size={14} /></span><Link to={PATHS.case} className={`${s.ink} ${r.justMoved} ${s.autoCaseRail}`} aria-current="true">
            Hartley · aguardando resposta
            <span className={r.movedTag}>saiu da sua fila</span></Link></>}
          <span className={s.forest}><Icon name="check" size={14} /></span><span>{handledOvernight.length} concluídas durante a noite</span>
          <span className={s.forest}><Icon name="hourglass" size={14} /></span><span>{waitingOnSuppliers.length} aguardando fornecedores</span>
        </div>
      </div>
      <Link to={PATHS.shift} className={s.railBack}>← Visão do turno</Link>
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
function CaseView({ text, setText, noteText, unrecognized, onSubmitNote, onDiscardNote }: {
  text: string; setText: (v: string) => void; noteText: string; unrecognized: boolean; onSubmitNote: () => void; onDiscardNote: () => void;
}) {
  const { s: sess, update } = useSession();
  const { note, profile } = sess;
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
            <button className={s.textBtn} onClick={() => update({ note: false, profile: false, tone: 'mention' })}>Remover</button>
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
              <span className={r.withIcon}><Icon name="check" size={14} className={s.forest} /> Salvo no perfil dos Hartley, com você como fonte · <button className={s.textBtn} onClick={() => update({ profile: false })}>Desfazer</button></span>
            ) : (
              <>
                <button className={s.btnSmall} onClick={() => update({ profile: true })}>Salvar no perfil dos Hartley</button>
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
          {unrecognized
            ? <span className={`${s.teachHint} ${s.teachUnrecognized}`} role="status">Nesta demonstração, a Aurelia só reconhece o aniversário dos Hartley. O texto continua no campo.</span>
            : <span className={s.teachHint}>Opcional. A Aurelia só sabe o que está no pedido e no perfil. Salvar no perfil é uma decisão à parte.</span>}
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
        <Link to={PATHS.message} className={`${s.btn} ${s.btnPrimary} ${r.withIcon}`}>Revisar mensagem <Icon name="chevron" size={14} /></Link>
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

function DraftView({ onSend, pendingNote, onUseNote, onDiscardNote }: {
  onSend: () => void; pendingNote: string; onUseNote: () => void; onDiscardNote: () => void;
}) {
  const { s: sess, update } = useSession();
  const { note, tone, lead, edits } = sess;
  const setEdits = (e: Record<string, Edit>) => update({ edits: e });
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
          <Choice<Lead> label="Começar por" value={lead} onChange={(v) => update({ lead: v })} options={leadOpts} />
          {note && <Choice<Tone> label="Aniversário" value={tone} onChange={(v) => update({ tone: v })} options={toneOpts} />}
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
          <Link to={PATHS.case} className={s.btnGhost}>← Voltar ao caso</Link>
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
function PlanView({ onCancel }: { onCancel: () => void }) {
  const { s: sess, update, sendLeft } = useSession();
  const { note, profile, owned: mine } = sess;
  const setMine = (v: boolean) => update({ owned: v });
  const queued = sess.send.status === 'queued';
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

/* ─── Workspace ───────────────────────────────────────────────────────────── */
const TITLES: Record<View, string> = {
  shift: 'Turno da manhã · Aurelia',
  case: `Hartley · ${hartley.title} · Aurelia`,
  message: 'Mensagem para os Hartley · Aurelia',
};

export default function Workspace({ view }: { view: View }) {
  const { s: sess, update, send: queueSend, cancelSend } = useSession();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const [params] = useSearchParams();
  const scene = params.get('cena') as SceneId | null;
  const [unrecognized, setUnrecognized] = useState(false);
  const status = sess.send.status;
  const pendingNote = !sess.note && sess.noteInput.trim() ? sess.noteInput.trim() : '';

  // Where she is, and how far the morning has gone: the clock only moves forward.
  const reached = view === 'shift' ? 0 : view === 'case' ? 1 : 2;
  useEffect(() => {
    if (scene) return;
    update((p) => ({ lastPath: pathname + hash, clock: Math.max(p.clock, reached) }));
  }, [pathname, hash, reached, scene, update]);
  useEffect(() => { document.title = TITLES[view]; }, [view]);
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [view, hash]);

  // A message already in the send queue, or already sent, is never open for sending again.
  if (view === 'message' && status !== 'draft' && !scene) return <Navigate to={PATHS.case} replace />;

  const submitNote = () => {
    const t = sess.noteInput.trim();
    if (!t) return;
    if (!isAnniversaryNote(t)) { setUnrecognized(true); return; }
    update({ noteText: t, noteInput: '', note: true });
    setUnrecognized(false);
  };
  const discardNote = () => { update({ noteInput: '' }); setUnrecognized(false); };
  const onSend = () => { if (queueSend()) navigate(PATHS.case, { replace: true }); };
  const onCancel = () => { if (cancelSend()) navigate(PATHS.message); };
  const useNoteFromDraft = () => { navigate(PATHS.case); setTimeout(() => document.getElementById('pending-note')?.focus(), 400); };

  const showPlan = view === 'case' && status !== 'draft';
  return (
    <div className={s.page}>
      <div className={`${s.app} ${view === 'shift' ? r.appB : ''}`}>
        <AppNav view={view} />
        {view === 'shift' ? <div className={s.enter} key="shift"><Discover /></div> : (
          <div className={s.work}>
            <Rail />
            <div key={showPlan ? 'plan' : view} className={s.enter}>
              {view === 'case' && !showPlan && <CaseView text={sess.noteInput}
                setText={(v) => { update({ noteInput: v }); setUnrecognized(false); }} noteText={sess.noteText || NOTE_TEXT}
                unrecognized={unrecognized} onSubmitNote={submitNote} onDiscardNote={discardNote} />}
              {showPlan && <PlanView onCancel={onCancel} />}
              {view === 'message' && <DraftView onSend={onSend} pendingNote={pendingNote} onUseNote={useNoteFromDraft} onDiscardNote={discardNote} />}
            </div>
          </div>
        )}
      </div>
      {scene && <SceneGate id={scene} />}
    </div>
  );
}

// A bridge from the case study into a specific moment. It never replaces work in progress without asking.
function SceneGate({ id }: { id: SceneId }) {
  const { s: sess, reset } = useSession();
  const navigate = useNavigate();
  const target = SCENES[id];
  const safe = target ? sceneIsSafe(sess, id) : true;
  useEffect(() => {
    if (!target) { navigate(PATHS.shift, { replace: true }); return; }
    if (safe) { reset({ ...target.state, lastPath: target.path }); navigate(target.path, { replace: true }); }
  // Only on arrival: the decision is taken once, against the session as it was.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!target || safe) return null;
  const lost = progressOf(sess);
  const keep = () => navigate(sess.lastPath || PATHS.shift, { replace: true });
  const open = () => { reset({ ...target.state, lastPath: target.path }); navigate(target.path, { replace: true }); };
  return (
    <Dialog.Root open onOpenChange={(o) => { if (!o) keep(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className={s.gateOverlay} />
        <Dialog.Content className={s.gate}>
          <Dialog.Title className={s.gateTitle}>Há uma demonstração em andamento</Dialog.Title>
          <Dialog.Description asChild>
            <div>
              <p>Você pediu para abrir {target.label}. Isso substitui o que foi feito nesta aba:</p>
              <ul className={s.gateList}>{lost.map((l) => <li key={l}>{l}</li>)}</ul>
            </div>
          </Dialog.Description>
          <div className={s.gateActions}>
            <button className={`${s.btn} ${s.btnPrimary}`} onClick={keep} autoFocus>Continuar de onde parei</button>
            <button className={s.btn} onClick={open}>Descartar e abrir este momento</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// Old /prototype?step=… links keep working: places map to places; states go through the same gate.
export function LegacyPrototype() {
  const [params] = useSearchParams();
  const step = params.get('step');
  const note = params.get('note') === '1';
  let to: string = PATHS.shift;
  if (step === 'plan') to = `${PATHS.shift}?cena=enviado`;
  else if (step === 'draft') to = note ? `${PATHS.shift}?cena=mensagem` : PATHS.message;
  else if (step === 'case') to = note ? `${PATHS.shift}?cena=caso-nota` : PATHS.case;
  return <Navigate to={to} replace />;
}

