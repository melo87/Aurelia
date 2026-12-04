// /aurelia — the product. Concept A (decision queue) in the product language of 04/12 ("mostrar mais, explicar
// menos"): a workspace shell (sidebar + framed work surface), an operational inbox, a case as an entity record with
// properties, a message editor, and follow-up as structured work. Behaviour (session, send queue, guards) is the
// one from PR 8: src/session.tsx is unchanged.
// Semantic grammar, used the same way everywhere:
//   copper  = only three things: a broken condition (✕), the written authorization, time under 3 h (plus alerts)
//   left rule = only "needs you": safety in the queue, "Decidir" returns, a paragraph at risk
//   forest  = Aurelia acting · sage surface = Aurelia's voice · spark only inside Aurelia's avatar
//   SM avatar = Sofia's own contribution · lock = depends on the guest or is a hard limit (neutral)
//   Badge (flat, no border) = information · Chip/Button (border, hover, focus) = something to press.
//   Tables are tables: a row is never a link; its one control covers the row (rowHit).
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Dialog, Popover } from 'radix-ui';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import s from './Product.module.css';
import { Icon } from './Icon';
import {
  anniversaryFact, boatOptions, budgetCapEur, buildDraft, draft, exceptions, guestById, guestRequest, guests,
  handledOvernight, isToday, limits, minutesLeft, plan, rankExceptions, recommendation, relied,
  returns, waitingOnSuppliers, workstreams, type DraftParagraph, type Exception, type Lead, type Tone,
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
const URGENT_MIN = 180; // under 3 h the remaining time itself becomes the signal

const hhmm = (iso: string) => new Date(iso).toTimeString().slice(0, 5);
const dayTime = (iso: string) => `${WEEKDAYS[new Date(iso).getDay()]} ${hhmm(iso)}`;
function relDue(iso: string) {
  const m = minutesLeft(iso);
  if (m < 60) return `em ${m} min`;
  if (m < 24 * 60) return m % 60 ? `em ${Math.floor(m / 60)} h ${m % 60}` : `em ${m / 60} h`;
  if (m < 48 * 60) return 'amanhã';
  return `em ${Math.floor(m / 1440)} dias`;
}
const initials = (name: string) => name.replace('Família ', '').split(/ & | /).filter((w) => /^[A-ZÀ-Ý]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
const placeOf = (guestId: string) => {
  const g = guestById(guestId);
  return g.room ? `Quarto ${g.room}` : `Chega ${WEEKDAYS[new Date(g.arrival + 'T12:00').getDay()]}`;
};
const decisions = (n: number) => (n === 0 ? 'Nenhuma decisão para hoje' : n === 1 ? '1 decisão para hoje' : `${n} decisões para hoje`);
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/* ─── Small grammar ───────────────────────────────────────────────────────── */
type Tone4 = 'copper' | 'forest' | 'neutral' | 'solid';
function Badge({ tone = 'neutral', icon, children, title }: { tone?: Tone4; icon?: Parameters<typeof Icon>[0]['name']; children: ReactNode; title?: string }) {
  return <span className={cx(s.badge, s[`badge_${tone}`])} title={title}>{icon && <Icon name={icon} size={12} />}{children}</span>;
}
function Avatar({ who, size = 20 }: { who: 'sofia' | 'aurelia' | string; size?: number }) {
  if (who === 'aurelia') return <span className={cx(s.avatar, s.avatarAi)} style={{ width: size, height: size }} aria-label="Aurelia"><Icon name="spark" size={Math.round(size * 0.6)} /></span>;
  if (who === 'sofia') return <span className={cx(s.avatar, s.avatarMe)} style={{ width: size, height: size }} aria-hidden>SM</span>;
  return <span className={cx(s.avatar, s.avatarGuest)} style={{ width: size, height: size }} aria-hidden>{initials(who)}</span>;
}
function Section({ title, count, aside, children, id }: { title: ReactNode; count?: number; aside?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className={s.section} id={id}>
      <header className={s.sectionHead}>
        <h2 className={s.sectionTitle}>{title}{count !== undefined && <span className={s.count}>{count}</span>}</h2>
        {aside && <span className={s.sectionAside}>{aside}</span>}
      </header>
      {children}
    </section>
  );
}
// An alert Sofia must resolve. Never colour alone: icon + a sentence that names the consequence + actions.
function Alert({ id, children, actions, compact }: { id?: string; children: ReactNode; actions: ReactNode; compact?: boolean }) {
  return (
    <div className={cx(s.alert, compact && s.alertCompact)} role="alert" id={id} tabIndex={-1}>
      <Icon name="alert" size={16} />
      <div className={s.alertText}>{children}</div>
      <div className={s.alertActions}>{actions}</div>
    </div>
  );
}

// Cases outside this environment answer in place, in an extra line under the case: what the row says (above all a
// safety reason) is never replaced or hidden. The line stays until her next interaction, not on a timer.
function useUnavailable() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    if (!id) return;
    const clear = () => setId(null);
    const t = setTimeout(() => {
      document.addEventListener('pointerdown', clear, { once: true });
      document.addEventListener('keydown', clear, { once: true });
    }, 0);
    return () => { clearTimeout(t); document.removeEventListener('pointerdown', clear); document.removeEventListener('keydown', clear); };
  }, [id]);
  return [id, setId] as const;
}

/* ─── Shell ───────────────────────────────────────────────────────────────── */
// Navigation only. The queue lives in the table; the sidebar never repeats it. "Recentes" is the way back to
// a case Sofia already opened, with its state, so she can leave and return without losing her place.
function Sidebar({ view }: { view: View }) {
  const { s: sess, sendLeft } = useSession();
  const sent = sess.send.status === 'sent';
  const queued = sess.send.status === 'queued';
  const today = rankExceptions().filter((e) => isToday(e) && !(sent && e.guestId === 'hartley'));
  const visited = sess.clock >= 1 || view !== 'shift';
  const inCase = view !== 'shift';
  return (
    <aside className={s.sidebar} aria-label="Navegação">
      <div className={s.brand}>
        <Link to={PATHS.shift} className={s.wordmark} aria-label="Aurelia · turno">Aurelia</Link>
        <span className={s.workspace}>Palazzo Lumen</span>
      </div>
      <nav className={s.nav}>
        <Link to={PATHS.shift} className={cx(s.navItem, view === 'shift' && s.navOn)} aria-current={view === 'shift' ? 'page' : undefined}>
          <Icon name="inbox" size={16} /><span>Turno</span>
          <span className={cx(s.navCount, today.length > 0 && s.navCountHot)} aria-label={decisions(today.length)}>{today.length}</span>
        </Link>
      </nav>

      {visited && (
        <div className={s.navGroup}>
          <span className={s.navLabel}>Recentes</span>
          <Link to={PATHS.case} className={cx(s.navCase, inCase && s.navCaseOn)} aria-current={inCase ? 'true' : undefined}>
            <span className={s.navDot}>{sent ? <Avatar who="aurelia" size={14} /> : queued ? <Icon name="hourglass" size={12} /> : <span className={s.dot} />}</span>
            <span className={s.navText}>
              <span className={s.navTitle}>Hartley · {hartley.title}</span>
              <span className={cx(s.navSub, sent ? s.forest : s.copper)}>{sent ? 'Com a Aurelia' : queued ? `Aguardando envio · ${sendLeft} s` : 'Precisa de você'}</span>
            </span>
          </Link>
        </div>
      )}

      <div className={s.sideFoot}>
        <span className={s.me}><Avatar who="sofia" size={24} /><span><span className={s.meName}>Sofia Marchetti</span><span className={s.meRole}>Concierge · 08:00–16:00</span></span></span>
        <DemoBadge />
      </div>
    </aside>
  );
}

function Topbar({ view }: { view: View }) {
  const { s: sess } = useSession();
  const crumbs: [string, string | null][] = [['Turno', view === 'shift' ? null : PATHS.shift]];
  if (view !== 'shift') crumbs.push([`Hartley · ${hartley.title}`, view === 'case' ? null : PATHS.case]);
  if (view === 'message') crumbs.push(['Mensagem', null]);
  return (
    <div className={s.topbar}>
      <nav className={s.crumbs} aria-label="Você está em">
        {crumbs.map(([label, to], i) => (
          <Fragment key={label}>
            {i > 0 && <Icon name="chevron" size={12} className={s.crumbSep} />}
            {to ? <Link to={to} className={s.crumb}>{label}</Link> : <span className={s.crumbOn} aria-current="page">{label}</span>}
          </Fragment>
        ))}
      </nav>
      <span className={s.clock}><Icon name="clock" size={12} /> ter {CLOCK[sess.clock]}</span>
    </div>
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
        <Popover.Content className={s.pop} side="top" align="start" sideOffset={8}>
          <span className={s.popTitle}>Ambiente de demonstração</span>
          <p>Hotel, hóspedes e fornecedores são fictícios. Só o caso dos Hartley abre, e a Aurelia só reconhece a nota sobre o aniversário deles.</p>
          <p className={s.muted}>O que você faz fica guardado nesta aba até recomeçar.</p>
          {confirm ? (
            <div className={s.popConfirm} role="group" aria-label="Recomeçar a demonstração">
              <span>Recomeçar apaga {lost.join(', ')}.</span>
              <span className={s.popActions}>
                <button className={cx(s.btn, s.btnSm, s.btnDanger)} onClick={restart}>Recomeçar do início</button>
                <button className={cx(s.btn, s.btnSm, s.btnQuiet)} onClick={() => setConfirm(false)}>Manter</button>
              </span>
            </div>
          ) : (
            <div className={s.popActions}>
              <button className={cx(s.btn, s.btnSm)} onClick={() => (lost.length ? setConfirm(true) : restart())}>Recomeçar a demonstração</button>
              <Link to="/" className={s.link}>Sobre este estudo</Link>
            </div>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* ─── Turno: an operational inbox ─────────────────────────────────────────── */
function Shift() {
  const { s: sess, sendLeft } = useSession();
  const { hash } = useLocation();
  const sent = sess.send.status === 'sent';
  const ranked = rankExceptions();
  const today = ranked.filter((e) => isToday(e) && !(sent && e.guestId === 'hartley'));
  const week = ranked.filter((e) => !isToday(e));
  const [showWeek, setShowWeek] = useState(hash === '#semana');
  const [log, setLog] = useState(false);
  const [unavailable, setUnavailable] = useUnavailable();
  const next = today.filter((e) => !e.safety).sort((a, b) => minutesLeft(a.actBy) - minutesLeft(b.actBy))[0];

  return (
    <div className={s.shift}>
      <header className={s.pageHead}>
        <div>
          <h1 className={s.h1}>Turno da manhã</h1>
          <div className={s.pageMeta}>
            <span>{decisions(today.length)}</span>
            {next && <span className={s.copper}><Icon name="clock" size={12} /> próximo prazo {hhmm(next.actBy)}, {relDue(next.actBy)}</span>}
            <span>{guests.length} hóspedes no hotel ou chegando</span>
          </div>
        </div>
      </header>

      <div className={s.shiftGrid}>
        <div className={s.inbox} role="table" aria-label="Casos que precisam de você">
          <div className={s.tHead} role="row">
            <span role="columnheader">Caso</span>
            <span role="columnheader">Hóspede</span>
            <span role="columnheader">Natureza</span>
            <span role="columnheader" className={s.right}>Decidir até</span>
            <span aria-hidden />
          </div>
          <div className={s.group} role="row">
            <span role="cell" aria-colspan={5} className={s.groupCell}>
              <span className={s.groupName}>Hoje</span><span className={s.count}>{today.length}</span>
              <span className={s.groupRule}>Ordem: segurança, depois o prazo mais curto</span>
            </span>
          </div>
          {today.map((e) => <InboxRow key={e.id} e={e} sendLeft={e.guestId === 'hartley' ? sendLeft : null}
            unavailable={unavailable === e.id} onUnavailable={() => setUnavailable(e.id)} />)}
          <div className={s.group} role="row" id="semana">
            <span role="cell" aria-colspan={5} className={s.groupCell}>
              <button className={s.groupToggle} aria-expanded={showWeek} onClick={() => setShowWeek(!showWeek)}>
                <Icon name="chevron" size={12} className={showWeek ? s.rot : ''} /><span className={s.groupName}>Esta semana</span><span className={s.count}>{week.length}</span>
              </button>
              <span className={s.groupRule}>decidir até qua–sex</span>
            </span>
          </div>
          {showWeek && week.map((e) => <InboxRow key={e.id} e={e} quiet unavailable={unavailable === e.id} onUnavailable={() => setUnavailable(e.id)} />)}
        </div>

        <aside className={s.aiPanel} aria-label="Com a Aurelia">
          <header className={s.aiHead}>
            <Avatar who="aurelia" size={24} />
            <span className={s.aiTitleWrap}><span className={s.aiTitle}>Com a Aurelia</span><span className={s.aiCaption}>Nada aqui precisa de você</span></span>
          </header>
          <div className={s.aiBlock}>
            <span className={s.label}>Em andamento <span className={s.count}>{waitingOnSuppliers.length + (sent ? 1 : 0)}</span></span>
            <ul className={s.aiList}>
              {sent && (
                <li><Link to={PATHS.case} className={cx(s.aiItem, s.aiItemLink, s.justMoved)}>
                  <Icon name="hourglass" size={14} className={s.forest} />
                  <span className={s.aiText}><span className={s.ink}>Hartley · aguardando resposta</span><span className={s.aiSub}>Mensagem enviada 09:24 · <span className={s.movedTag}>saiu da sua fila</span></span></span>
                  <Icon name="chevron" size={12} className={s.muted} />
                </Link></li>
              )}
              {waitingOnSuppliers.map((w) => (
                <li key={w.guestId + w.what} className={s.aiItem}>
                  <Icon name="hourglass" size={14} className={s.forest} />
                  <span className={s.aiText}><span className={s.ink}>{w.what}</span><span className={s.aiSub}>{guestById(w.guestId).name} · {w.step}</span></span>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.aiBlock}>
            <button className={s.aiToggle} aria-expanded={log} onClick={() => setLog(!log)}>
              <Icon name="check" size={14} className={s.forest} />
              <span className={s.ink}>{handledOvernight.length} concluídas</span><span className={s.muted}>desde seg 22:00</span>
              <span className={s.aiToggleCue}>{log ? 'Ocultar' : 'Ver'}<Icon name="chevron" size={12} className={log ? s.rotUp : s.rotDown} /></span>
            </button>
            <AnimatePresence initial={false}>
              {log && (
                <motion.ol className={s.log} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }}>
                  {[...handledOvernight].reverse().map((l) => (
                    <li key={l.at + l.guestId}><span className={s.logAt}>{l.at.slice(4)}</span><span><span className={s.ink}>{l.text}</span><span className={s.aiSub}>{guestById(l.guestId).name}</span></span></li>
                  ))}
                </motion.ol>
              )}
            </AnimatePresence>
          </div>
        </aside>
      </div>
    </div>
  );
}

function InboxRow({ e, quiet, sendLeft = null, unavailable, onUnavailable }: {
  e: Exception; quiet?: boolean; sendLeft?: number | null; unavailable: boolean; onUnavailable: () => void;
}) {
  const g = guestById(e.guestId);
  const isOpen = e.guestId === 'hartley';
  const urgent = !quiet && minutesLeft(e.actBy) < URGENT_MIN;
  // A row of a table, not a link: the case title is the one interactive element, and its hit area covers the row.
  const label = `Abrir: ${g.name}, ${e.title}`;
  const title = isOpen
    ? <Link to={PATHS.case} className={cx(s.caseTitle, s.rowHit)} aria-label={label}>{e.title}</Link>
    : <button type="button" className={cx(s.caseTitle, s.rowHit)} onClick={onUnavailable} aria-label={label}>{e.title}</button>;
  return (
    <div role="row" className={cx(s.tRow, e.safety && s.tRowSafety, !isOpen && s.tRowClosed)}>
      <span role="cell" className={s.caseCell}>
        {title}
        {sendLeft !== null
          ? <span className={cx(s.caseSub, s.forest)}><Icon name="hourglass" size={12} /> Aguardando envio · sai em {sendLeft} s · cancelável</span>
          : <span className={s.caseSub}>{e.short}</span>}
        {unavailable && <span className={s.unavailable} role="status"><Icon name="lock" size={12} /> {UNAVAILABLE}</span>}
      </span>
      <span role="cell" className={s.guestCell}><Avatar who={g.name} size={20} /><span className={s.guestText}><span className={s.ink}>{g.name}</span><span className={s.guestSub}>{placeOf(e.guestId)}{g.vip ? ' · VIP' : ''}</span></span></span>
      <span role="cell">{e.safety ? <Badge tone="copper" icon="shield">Segurança</Badge> : <Badge>{e.kind}</Badge>}</span>
      <span role="cell" className={s.dueCell}>
        <span className={s.dueTime}>{quiet ? dayTime(e.actBy) : hhmm(e.actBy)}</span>
        {urgent
          ? <span className={s.dueUrgent}><Icon name="clock" size={12} /><span className={s.srOnly}>Urgente: </span>{relDue(e.actBy)}</span>
          : <span className={s.dueRel}>{relDue(e.actBy)}</span>}
        {e.expires && <span className={s.dueSub}>{e.expires.label}<br />vence {dayTime(e.expires.at)}</span>}
      </span>
      <span role="cell" className={s.go} aria-hidden><Icon name="chevron" size={14} /></span>
    </div>
  );
}

/* ─── The case as an entity record ────────────────────────────────────────── */
function RecordHeader({ badges, actions }: { badges: ReactNode; actions?: ReactNode }) {
  return (
    <header className={s.record}>
      <div className={s.recordMain}>
        <span className={s.recordGuest}><Avatar who="James & Claire Hartley" size={20} /> James &amp; Claire Hartley <span className={s.muted}>· chegam sex · 4 noites</span></span>
        <h1 className={s.h1}>Barco ao pôr do sol no domingo</h1>
        <div className={s.badges}>{badges}</div>
      </div>
      {actions && <div className={s.recordActions}>{actions}</div>}
    </header>
  );
}

function DeadlineBadges() {
  const urgent = minutesLeft(hartley.actBy) < URGENT_MIN;
  return (
    <>
      <Badge tone={urgent ? 'solid' : 'neutral'} icon="clock">Enviar até {hhmm(hartley.actBy)} · {relDue(hartley.actBy)}</Badge>
      <Badge icon="lock">Pré-reserva da B vence {dayTime(hartley.expires!.at)}</Badge>
    </>
  );
}

function Underlined({ text, marks }: { text: string; marks: string[] }) {
  const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\€]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => marks.includes(part) ? <u key={i}>{part}</u> : <Fragment key={i}>{part}</Fragment>)}</>;
}

function RequestPopover({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger className={className}>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content className={cx(s.pop, s.popWide)} side="bottom" align="start" sideOffset={6}>
          <span className={s.popTitle}><Icon name="mail" size={14} /> Pedido original · James Hartley, seg 16:02</span>
          <blockquote className={s.quote}><Underlined text={guestRequest} marks={relied} /></blockquote>
          <span className={s.muted}>Sublinhado: o que a Aurelia usou. Em inglês, como recebido.</span>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

// Properties, limits and history: the same side panel on every view of the case.
function CasePanel() {
  const { s: sess } = useSession();
  const sent = sess.send.status === 'sent';
  const queued = sess.send.status === 'queued';
  const activity: [string, 'aurelia' | 'sofia' | 'guest', ReactNode][] = [];
  if (sent) activity.push(['ter 09:24', 'sofia', <><b>Sofia</b> <span className={s.muted}>enviou a mensagem</span></>]);
  if (queued) activity.push(['ter 09:24', 'sofia', <><b>Sofia</b> <span className={s.muted}>pôs a mensagem na fila de envio</span></>]);
  if (sess.note) activity.push(['ter 09:18', 'sofia', <><b>Sofia</b> <span className={s.muted}>adicionou o aniversário{sess.profile ? ', salvo no perfil' : ''}</span></>]);
  activity.push(
    ['seg 23:30', 'aurelia', <><b>Aurelia</b> <span className={s.muted}>reservou o jantar, sáb 20:30</span></>],
    ['seg 22:18', 'aurelia', <><b>Aurelia</b> <span className={s.muted}>confirmou o transfer, sex 14:20</span></>],
    ['seg 17:40', 'aurelia', <><b>Aurelia</b> <span className={s.muted}>pediu o tratamento ao spa</span></>],
    ['seg 16:02', 'guest', <><b>James Hartley</b> <span className={s.muted}>enviou o pedido</span></>],
  );
  const g = guestById('hartley');
  const d = (iso: string) => { const x = new Date(iso + 'T12:00'); return `${WEEKDAYS[x.getDay()]}, ${x.getDate()} jun`; };
  return (
    <aside className={s.panel} aria-label="Detalhes do caso">
      <section className={s.panelBlock}>
        <h2 className={s.panelTitle}>Estadia</h2>
        <dl className={s.props}>
          <dt>Chegada</dt><dd>{d(g.arrival)}</dd>
          <dt>Saída</dt><dd>{d(g.departure)} <span className={s.valMeta}>4 noites</span></dd>
          <dt>Quarto</dt><dd className={s.muted}>A atribuir</dd>
          <dt>Histórico</dt><dd>2ª estadia <span className={s.valMeta}>jun 2024 · 5 noites</span></dd>
          <dt>Contato</dt><dd>E-mail <span className={s.valMeta}>em inglês</span></dd>
        </dl>
      </section>
      <section className={s.panelBlock}>
        <h2 className={s.panelTitle}>Serviços</h2>
        <ul className={s.services}>
          <li><Icon name="check" size={14} className={s.forest} /><span>Transfer</span><span>sex 14:20</span></li>
          <li><Icon name="check" size={14} className={s.forest} /><span>Jantar</span><span>sáb 20:30</span></li>
          <li><Icon name="hourglass" size={14} className={s.forest} /><span>Spa</span><span>Aguardando fornecedor</span></li>
          <li>{sent ? <Icon name="hourglass" size={14} className={s.forest} /> : <span className={s.dotWrap}><span className={s.dot} /></span>}<span>Barco</span><span className={sent ? '' : s.ink}>{sent ? 'Aguardando os Hartley' : 'Este caso'}</span></li>
        </ul>
      </section>
      <section className={s.panelBlock}>
        <h2 className={s.panelTitle}>Perfil</h2>
        <dl className={s.props}>
          <dt>Prefere</dt><dd>Tranquilo e íntimo <RequestPopover className={s.srcChip}>pedido</RequestPopover></dd>
          <dt>Barco até</dt><dd>{eur(budgetCapEur)} <span className={s.valMeta}>preferência, não limite</span></dd>
          {sess.note && <><dt>Aniversário</dt><dd>
            <span>{anniversaryFact.value} <span className={cx(s.srcChip, s.srcMe)}>Sofia</span></span>
            {sess.profile ? <span className={cx(s.valMeta, s.forest)}><Icon name="check" size={12} /> Salvo no perfil</span> : <span className={s.valMeta}>Só neste caso</span>}
          </dd></>}
        </dl>
      </section>
      <section className={cx(s.panelBlock, s.limitsBlock)}>
        <h2 className={s.panelTitle}>A Aurelia nunca, neste caso</h2>
        <ul className={s.limits}>{limits.map((l) => <li key={l}><Icon name="lock" size={12} />{l}</li>)}</ul>
      </section>
      <section className={s.panelBlock}>
        <h2 className={s.panelTitle}>Atividade</h2>
        <ol className={s.feed}>
          {activity.map(([at, who, what]) => (
            <li key={at + who}><Avatar who={who === 'guest' ? 'James Hartley' : who} size={18} /><span className={s.feedText}><span>{what}</span><span className={s.feedAt}>{at}</span></span></li>
          ))}
        </ol>
      </section>
    </aside>
  );
}

function Cond({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={cx(s.cond, ok ? s.condOk : s.condBad)}>
      <Icon name={ok ? 'check' : 'x'} size={14} />
      <span><span className={s.srOnly}>{ok ? 'Atende: ' : 'Não atende: '}</span>{children}</span>
    </span>
  );
}

function CaseView({ unrecognized, onSubmitNote, onDiscardNote, setText }: {
  unrecognized: boolean; onSubmitNote: () => void; onDiscardNote: () => void; setText: (v: string) => void;
}) {
  const { s: sess, update } = useSession();
  const { note, profile } = sess;
  const text = sess.noteInput;
  const noteText = sess.noteText || NOTE_TEXT;
  const [optA, optB] = boatOptions;
  const pendingNote = !note && text.trim().length > 0;
  // Removing the note never rewrites a decision she already took: the approach (mention or surprise) stays as she
  // left it, and the removal itself can be undone in place, like saving to the profile.
  const [removed, setRemoved] = useState<{ noteText: string; profile: boolean } | null>(null);
  const remove = () => { setRemoved({ noteText, profile }); update({ note: false, profile: false }); };
  const undoRemove = () => { if (removed) update({ note: true, noteText: removed.noteText, profile: removed.profile }); setRemoved(null); };

  return (
    <div className={s.caseLayout}>
      <div className={s.caseMain}>
        <RecordHeader badges={<><Badge tone="copper"><span className={s.dot} /> Precisa de você</Badge><DeadlineBadges /></>} />

        <div className={s.caseBody}>
          <div className={s.situation}>
            <span className={s.situationIcon}><Icon name="x" size={14} /></span>
            <span><b>Barco privativo esgotado no domingo.</b> <span className={s.muted}>Cada alternativa quebra uma condição do pedido.</span></span>
            <RequestPopover className={s.chip}><Icon name="doc" size={12} /> Pedido original</RequestPopover>
          </div>

          <Section title="Alternativas" aside={<span className={s.iconLabel}><Icon name="user" size={12} /> O hóspede escolhe. Você decide como apresentar.</span>}>
            <div className={s.compare} role="table" aria-label="Alternativas comparadas com as condições do pedido">
              <div className={s.cmpHead} role="row">
                <span role="columnheader" className={s.cmpCorner}>Condição do pedido</span>
                {[optA, optB].map((o) => (
                  <span key={o.id} role="columnheader" className={s.cmpOpt}>
                    <span className={s.cmpTop}><span className={s.optKey}>{o.id}</span>{o.isPrivate ? 'Privativo' : 'Compartilhado'}{o.id === 'B' && <span className={s.aiTag}>1º na mensagem</span>}</span>
                    <span className={s.price}>{eur(o.priceEur)}</span>
                  </span>
                ))}
              </div>
              <div className={s.cmpRow} role="row">
                <span role="rowheader" className={s.cmpCond}>Privativo</span>
                <span role="cell"><Cond ok={false}>Até 12 pessoas</Cond></span>
                <span role="cell"><Cond ok>Só os dois</Cond></span>
              </div>
              <div className={s.cmpRow} role="row">
                <span role="rowheader" className={s.cmpCond}>Até {eur(budgetCapEur)} <span className={s.muted}>preferência</span></span>
                <span role="cell"><Cond ok>Dentro</Cond></span>
                <span role="cell"><Cond ok={false}>{eur(optB.priceEur - budgetCapEur)} acima</Cond></span>
              </div>
              <div className={s.cmpRow} role="row">
                <span role="rowheader" className={s.cmpCond}>Disponível</span>
                <span role="cell"><Cond ok>Sim</Cond></span>
                <span role="cell"><span className={cx(s.cond, s.condOk)}><Icon name="clock" size={14} /><span>Pré-reservado sem custo até {dayTime(optB.holdUntil!)}</span></span></span>
              </div>
              <div className={cx(s.cmpRow, s.cmpLock)} role="row">
                <span role="rowheader" className={s.cmpCond}><Icon name="lock" size={14} /> Para reservar<span className={s.cmpCondSub}>nada é reservado antes</span></span>
                <span role="cell" className={s.reqCell}><Badge>Confirmação do hóspede</Badge><span className={s.muted}>Uma resposta curta aceitando o compartilhado</span></span>
                <span role="cell" className={s.reqCell}><Badge tone="solid" icon="lock">Autorização por escrito</Badge><span className={s.muted}>Aceitando os {eur(optB.priceEur)}, {eur(optB.priceEur - budgetCapEur)} acima</span></span>
              </div>
            </div>
          </Section>

          <div className={s.duo}>
            <section className={s.aiCard} aria-label="Sugestão da Aurelia">
              <header className={s.cardHead}>
                <Avatar who="aurelia" size={18} /><span className={s.cardKicker}>Sugestão da Aurelia · como apresentar</span>
                {note && <Badge tone="forest">Atualizada com a sua nota</Badge>}
              </header>
              <p className={s.aiSay}>Apresentar as duas, começando pela B</p>
              <div className={s.because}>
                <span className={s.muted}>Porque</span>
                <RequestPopover className={s.reasonChip}><Icon name="doc" size={12} /> pediram algo privativo e íntimo</RequestPopover>
                {note && <span className={cx(s.reasonChip, s.reasonMe)}><Icon name="user" size={12} /> 10 anos de casamento no domingo</span>}
              </div>
              <span className={s.cardFoot}>Você confirma ou troca na mensagem.</span>
            </section>

            {note ? (
              <section className={s.meCard} aria-label="Sua contribuição">
                <header className={s.cardHead}>
                  <Avatar who="sofia" size={18} /><span className={s.cardKicker}>Adicionado por você · usado neste caso</span>
                  <button className={cx(s.btn, s.btnSm, s.btnQuiet)} onClick={remove}>Remover</button>
                </header>
                <p className={s.meSay}>{anniversaryFact.label} · {anniversaryFact.value}</p>
                <span className={s.muted}>“{noteText}”</span>
                <div className={s.changes}>
                  <div><span className={s.label}>Muda</span>
                    <ul><li><Icon name="pencil" size={12} />O motivo da sugestão</li><li><Icon name="pencil" size={12} />O rascunho, se você mencionar</li></ul></div>
                  <div><span className={s.label}>Não muda</span>
                    <ul>{recommendation.doesNotChange.map((d) => <li key={d}><Icon name="lock" size={12} />{d}</li>)}</ul></div>
                </div>
                <div className={s.saveRow}>
                  {profile
                    ? <span className={s.iconLabel}><Icon name="check" size={14} className={s.forest} /> Salvo no perfil dos Hartley, com você como fonte · <button className={s.link} onClick={() => update({ profile: false })}>Desfazer</button></span>
                    : <><button className={cx(s.btn, s.btnSm)} onClick={() => update({ profile: true })}>Salvar no perfil dos Hartley</button><span className={s.muted}>Opcional · fica para as próximas estadias</span></>}
                </div>
              </section>
            ) : (
              <form className={cx(s.meCard, s.teach, pendingNote && s.teachPending)} onSubmit={(ev) => { ev.preventDefault(); setRemoved(null); onSubmitNote(); }}>
                <header className={s.cardHead}><Avatar who="sofia" size={18} /><label htmlFor="know" className={s.cardKicker}>Adicione o que você sabe</label></header>
                <textarea id="know" className={s.input} rows={2} value={text} onChange={(ev) => setText(ev.target.value)}
                  onKeyDown={(ev) => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); onSubmitNote(); } }}
                  placeholder="Algo sobre os Hartley que a Aurelia não tem como saber" />
                <div className={s.teachFoot}>
                  {unrecognized
                    ? <span className={s.ink} role="status">Nesta demonstração, a Aurelia só reconhece o aniversário dos Hartley. O texto continua no campo.</span>
                    : removed && !text.trim()
                      ? <span className={s.ink} role="status">Nota removida{sess.tone === 'surprise' ? '; a surpresa continua escolhida' : ''}. <button type="button" className={s.link} onClick={undoRemove}>Desfazer</button></span>
                      : <span className={s.muted}>A Aurelia só sabe o pedido e o perfil.</span>}
                  <button className={cx(s.btn, s.btnSm, text.trim() && s.btnReady)} type="submit" disabled={!text.trim()}>Usar neste caso</button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className={s.actionBar}>
          {pendingNote ? (
            <Alert id="pending-note" compact actions={<>
              <button className={cx(s.btn, s.btnSm, s.btnAlert)} onClick={onSubmitNote}>Usar a nota</button>
              <button className={cx(s.btn, s.btnSm, s.btnQuiet)} onClick={onDiscardNote}>Descartar a nota</button>
            </>}>
              <b>Nota ainda não usada.</b> A mensagem será escrita sem ela.
            </Alert>
          ) : <span className={s.iconLabel}><Icon name="lock" size={12} /> Nada sai sem você enviar</span>}
          <Link to={PATHS.message} className={cx(s.btn, s.btnPrimary)}>Revisar mensagem <Icon name="chevron" size={14} /></Link>
        </div>
      </div>
      <CasePanel />
    </div>
  );
}

/* ─── The message editor ──────────────────────────────────────────────────── */
const flat = (p: DraftParagraph) => p.parts.map((x) => x.text).join('');
const isEdited = (e?: Edit) => !!e && e.text !== e.base;
const isStale = (e: Edit | undefined, p: DraftParagraph) => isEdited(e) && e!.base !== flat(p) && !e!.kept;

function Paragraph({ p, n, edit, onEdit, onRevert, onKeep, conflict }: {
  p: DraftParagraph; n: number; edit?: Edit; onEdit: (v: string) => void; onRevert: () => void; onKeep: () => void; conflict: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const current = flat(p);
  const edited = isEdited(edit);
  const value = edited ? edit!.text : current;
  const stale = isStale(edit, p);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${el.scrollHeight}px`;
  }, [editing, value]);

  return (
    <div className={cx(s.para, edited && s.paraEdited, conflict && s.paraConflict, stale && !conflict && s.paraStale)} id={`para-${p.id}`}>
      {edited && <span className={s.paraGutter} aria-hidden><Avatar who="sofia" size={16} /></span>}
      {editing ? (
        <textarea ref={ref} className={s.paraInput} value={value} autoFocus aria-label={`Editar o ${ORDINAL[n]} parágrafo`}
          onChange={(ev) => onEdit(ev.target.value)} onBlur={() => setEditing(false)}
          onKeyDown={(ev) => { if (ev.key === 'Escape') (ev.target as HTMLTextAreaElement).blur(); }} />
      ) : (
        <div className={s.paraText} role="button" tabIndex={0} aria-label={`Editar o ${ORDINAL[n]} parágrafo`}
          onClick={() => setEditing(true)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setEditing(true); } }}>
          {edited ? edit!.text : p.parts.map((x, j) => x.added ? <mark key={j} className={s.added}>{x.text}</mark> : <Fragment key={j}>{x.text}</Fragment>)}
          <span className={s.editCue} aria-hidden><Icon name="pencil" size={12} /></span>
        </div>
      )}
      {edited && !editing && (conflict ? (
        <Alert compact actions={<>
          <button className={cx(s.btn, s.btnSm, s.btnAlert)} onClick={onRevert}>Usar o texto da Aurelia</button>
          <button className={cx(s.btn, s.btnSm, s.btnQuiet)} onClick={onKeep}>Manter minha edição</button>
        </>}>
          <b>Este parágrafo pode revelar a surpresa.</b> Você o editou quando a mensagem citava o aniversário.
        </Alert>
      ) : stale ? (
        <Alert compact actions={<>
          <button className={cx(s.btn, s.btnSm, s.btnAlert)} onClick={onRevert}>Usar o texto da Aurelia</button>
          <button className={cx(s.btn, s.btnSm, s.btnQuiet)} onClick={onKeep}>Manter minha edição</button>
        </>}>
          <b>Sua edição é anterior à nova abordagem.</b> A Aurelia não reescreve o que você escreveu.
        </Alert>
      ) : (
        <span className={s.paraNote}>{edit!.kept ? 'Editado e mantido por você' : 'Editado por você'} · <button className={s.link} onClick={onRevert}>Voltar ao texto da Aurelia</button></span>
      ))}
    </div>
  );
}

// Compact radio list: each alternative keeps its meaning (what it is, what it costs, what it causes) visible.
function Options<T extends string>({ label, value, options, onChange }: {
  label: string; value: T;
  options: { v: T; aria: string; title: ReactNode; aside?: string; suggested?: boolean; effect: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className={s.field}>
      <span className={s.fieldLabel}>{label}</span>
      <div className={s.options} role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} aria-label={o.aria} aria-describedby={`opt-${o.v}`}
            className={cx(s.option, value === o.v && s.optionOn)} onClick={() => onChange(o.v)}>
            <span className={s.radio} aria-hidden />
            <span className={s.optionText}>
              <span className={s.optionTop}>
                <span className={s.optionTitle}>{o.title}</span>
                {o.suggested && <span className={s.aiTag}>Sugestão</span>}
                {o.aside && <span className={s.optionAside}>{o.aside}</span>}
              </span>
              <span className={s.optionEffect} id={`opt-${o.v}`}>{o.effect}</span>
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
  const [blocked, setBlocked] = useState(false);
  const surprise = note && tone === 'surprise';
  const stale = paragraphs.filter((p) => isStale(edits[p.id], p));
  // Known divergence: Sofia chose the surprise, but kept or left a paragraph she wrote from the version that
  // cited the anniversary. The prototype knows where her text came from; it does not read what she wrote.
  const conflicts = surprise ? paragraphs.filter((p) => isEdited(edits[p.id]) && edits[p.id].fromMention) : [];
  const openConflicts = conflicts.filter((p) => !edits[p.id].kept);
  const keptConflicts = conflicts.filter((p) => edits[p.id].kept);
  const otherStale = stale.filter((p) => !openConflicts.includes(p));
  const nEdited = paragraphs.filter((p) => isEdited(edits[p.id])).length;
  const posOf = (p: DraftParagraph) => ORDINAL[paragraphs.indexOf(p)];
  // Every open divergence, in reading order, with where it lives. Sending waits for all of them.
  const pendings = [
    ...(pendingNote ? [{ what: 'nota ainda não usada', target: 'pending-note-draft' }] : []),
    ...paragraphs.filter((p) => openConflicts.includes(p) || otherStale.includes(p)).map((p) => ({
      what: openConflicts.includes(p) ? `o ${posOf(p)} parágrafo pode ainda citar o aniversário` : `o ${posOf(p)} parágrafo é anterior à nova abordagem`,
      target: `para-${p.id}`,
    })),
  ];
  const unresolved = pendings.length;
  const aureliaChanged = paragraphs.some((p) => p.parts.some((x) => x.added) && !isEdited(edits[p.id]));
  const showBlocked = blocked && unresolved > 0;

  const goTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    (el?.querySelector<HTMLElement>('[role="alert"]') ?? el?.querySelector<HTMLElement>('[role="button"]') ?? el)?.focus({ preventScroll: true });
  };
  const revert = (id: string) => { const n = { ...edits }; delete n[id]; setEdits(n); };
  const keepEdit = (p: DraftParagraph) => setEdits({ ...edits, [p.id]: { ...edits[p.id], base: flat(p), kept: true } });
  const trySend = () => {
    if (unresolved > 0) { setBlocked(true); return; }
    onSend();
  };

  return (
    <div className={cx(s.caseLayout, s.solo)}>
      <div className={s.caseMain}>
        <RecordHeader badges={<><Badge tone="copper"><span className={s.dot} /> Revisar e enviar</Badge><DeadlineBadges /></>} />
        <div className={s.editorGrid}>
          <div className={s.editorCol}>
            {pendingNote && (
              <Alert id="pending-note-draft" actions={<>
                <button className={cx(s.btn, s.btnSm, s.btnAlert)} onClick={onUseNote}>Usar a nota</button>
                <button className={cx(s.btn, s.btnSm, s.btnQuiet)} onClick={onDiscardNote}>Descartar a nota</button>
              </>}>
                <b>Nota ainda não usada.</b> A mensagem foi escrita sem ela: “{pendingNote.length > 48 ? pendingNote.slice(0, 48) + '…' : pendingNote}”
              </Alert>
            )}
            <div className={s.composer}>
              <dl className={s.mailFields}>
                <dt>Para</dt><dd><Avatar who="James Hartley" size={18} /> James Hartley <span className={s.muted}>· e-mail</span></dd>
                <dt>De</dt><dd><Avatar who="sofia" size={18} /> Sofia Marchetti <span className={s.draftBy}><Avatar who="aurelia" size={14} /> rascunho da Aurelia</span></dd>
                <dt>Assunto</dt><dd>{draft.subject}</dd>
              </dl>
              <div className={s.mailBody}>
                {paragraphs.map((p, i) => (
                  <motion.div key={p.id} layout={reduce ? false : 'position'} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
                    <Paragraph p={p} n={i} edit={edits[p.id]} conflict={openConflicts.includes(p)}
                      onEdit={(v) => setEdits({ ...edits, [p.id]: { text: v, base: flat(p), fromMention: (edits[p.id]?.fromMention ?? false) || p.parts.some((x) => x.added), kept: false } })}
                      onRevert={() => revert(p.id)} onKeep={() => keepEdit(p)} />
                  </motion.div>
                ))}
              </div>
              <div className={s.composerFoot}>
                {aureliaChanged && <span className={s.iconLabel}><mark className={s.added}>Destaque</mark> veio da sua nota · a marcação não vai no e-mail</span>}
                <span className={s.iconLabel}><Icon name="doc" size={12} /> Em inglês, o idioma dos hóspedes</span>
              </div>
            </div>
            {surprise && (
              <div className={s.internal}>
                <span className={s.iconLabel}><Icon name="eyeOff" size={12} /> Só para a equipe · não vai para o hóspede</span>
                <div>{draft.surpriseNote}</div>
              </div>
            )}
          </div>

          <aside className={s.approach} aria-label="Sua abordagem">
            <span className={s.approachHead}><h2 className={s.panelTitle}>Sua abordagem</h2><span>Cada escolha reescreve a mensagem.</span></span>
            <Options<Lead> label="Começar por" value={lead} onChange={(v) => update({ lead: v })} options={[
              { v: 'B', aria: 'B · privativo, €1.400', title: <><span className={s.optKey}>B</span> Privativo</>, aside: eur(1400), suggested: true, effect: 'Acima da preferência; pede autorização por escrito' },
              { v: 'A', aria: 'A · compartilhado, €700', title: <><span className={s.optKey}>A</span> Compartilhado</>, aside: eur(700), effect: 'Dentro da preferência; uma resposta curta confirma' },
            ]} />
            {note && <Options<Tone> label="Aniversário" value={tone} onChange={(v) => update({ tone: v })} options={[
              { v: 'mention', aria: 'Mencionar', title: 'Mencionar', suggested: true, effect: 'A mensagem dá os parabéns e cita o domingo' },
              { v: 'surprise', aria: 'Guardar como surpresa', title: 'Guardar como surpresa', effect: 'Sem citar a data; nota interna para a recepção' },
            ]} />}
            <h2 className={s.panelTitle}>Ao enviar</h2>
            <dl className={s.props}>
              <dt>Quem envia</dt><dd><Avatar who="sofia" size={16} /> Você</dd>
              <dt>Saída</dt><dd>{SEND_WINDOW_S} s depois · cancelável</dd>
              <dt>Depois</dt><dd><Avatar who="aurelia" size={16} /> Aurelia acompanha</dd>
            </dl>
          </aside>
        </div>

        <div className={s.sendBar}>
          <Link to={PATHS.case} className={cx(s.btn, s.btnQuiet)}><Icon name="chevron" size={14} className={s.flip} /> Caso</Link>
          <div className={s.sendWhat}>
            {/* Intent and content stated apart. The summary never promises a result the text may not carry. */}
            <span className={s.sendIntent}>Sua escolha: começar pela {lead}{note && (surprise ? ' e guardar o aniversário como surpresa' : ' e citar o aniversário')}</span>
            {pendings.length > 0 ? (
              <span className={cx(s.issues, showBlocked && s.issuesHot)} id="send-blocked" role="status">
                <Icon name="alert" size={12} />
                <span>{showBlocked && <b>Nada foi enviado. </b>}Pendente: {pendings[0].what}{pendings.length > 1 && ` e mais ${pendings.length - 1}`}.</span>
                <button className={s.link} onClick={() => goTo(pendings[0].target)}>Ir para o aviso</button>
              </span>
            ) : keptConflicts.length > 0 ? (
              <span className={s.copper}>No texto: o {keptConflicts.map(posOf).join(' e o ')} parágrafo é seu, da versão com o aniversário. A Aurelia não o revisou.</span>
            ) : (
              <span className={s.muted}>No texto: {nEdited === 0 ? 'como a Aurelia escreveu' : nEdited === 1 ? '1 parágrafo seu, o resto da Aurelia' : `${nEdited} parágrafos seus, o resto da Aurelia`}</span>
            )}
          </div>
          <button className={cx(s.btn, s.btnPrimary, unresolved > 0 && s.btnHeld)} onClick={trySend} aria-describedby={unresolved > 0 ? 'send-blocked' : undefined}>
            <Icon name={unresolved > 0 ? 'alert' : 'send'} size={14} /> Enviar para James Hartley
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Follow-up: delegated work, supervised ──────────────────────────────── */
function PlanView({ onCancel }: { onCancel: () => void }) {
  const { s: sess, update, sendLeft } = useSession();
  const { owned: mine } = sess;
  const queued = sess.send.status === 'queued';
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className={s.caseLayout}>
      <div className={s.caseMain}>
        <RecordHeader
          badges={queued
            ? <><Badge tone="copper" icon="hourglass">Aguardando envio · ainda com você</Badge><DeadlineBadges /></>
            : <><Badge tone="forest">Com a Aurelia</Badge><Badge icon="hourglass">Aguardando os Hartley</Badge><Badge icon="lock">Pré-reserva da B vence {dayTime(hartley.expires!.at)}</Badge></>}
          actions={!queued && <button className={cx(s.btn, mine && s.btnOn)} aria-pressed={mine} onClick={() => update({ owned: !mine })}>{mine ? 'Devolver para a Aurelia' : 'Assumir este caso'}</button>} />

        <div className={s.caseBody}>
          <div className={cx(s.event, queued && s.eventQueued)} role="status">
            {queued ? (
              <>
                <Icon name="hourglass" size={14} /><span><b>Aguardando envio</b> · a mensagem para James Hartley sai em {sendLeft} s</span>
                <span className={s.muted}>Ao sair, o caso passa para a Aurelia</span>
                <button className={cx(s.btn, s.btnSm)} onClick={onCancel}><Icon name="undo" size={14} /> Cancelar envio</button>
              </>
            ) : (
              <>
                <Icon name="check" size={14} /><span><b>Enviada para James Hartley</b> · ter 09:24 · e-mail</span>
                <span className={s.muted}>Você volta quando a Aurelia chamar</span>
              </>
            )}
          </div>

          {mine && (
            <div className={s.ownBanner}>
              <Avatar who="sofia" size={18} /><span><b>Você assumiu os Hartley.</b> A Aurelia para de agir neste caso e só prepara rascunhos.</span>
              <button className={cx(s.btn, s.btnSm)} onClick={() => update({ owned: false })}>Devolver para a Aurelia</button>
            </div>
          )}

          <div className={cx(s.planStack, mine && s.dim)}>
            <Section title="Em andamento" count={workstreams.length} aside={<span className={s.iconLabel}><Avatar who="aurelia" size={16} /> {mine ? 'Pausado enquanto o caso é seu' : queued ? 'Começa quando a mensagem sair' : 'A Aurelia executa'}</span>}>
              <div className={s.workTable} role="table" aria-label="O que a Aurelia está acompanhando">
                <div className={cx(s.workRow, s.workHead)} role="row">
                  <span role="columnheader">Frente</span><span role="columnheader">Estado</span><span role="columnheader">Próximo passo</span><span role="columnheader">Volta para você</span><span aria-hidden />
                </div>
                {workstreams.map((w) => {
                  const p = plan.find((x) => x.id === w.id)!;
                  const isOpen = open === w.id;
                  return (
                    <div key={w.id} className={s.workItem} role="rowgroup">
                      <div className={cx(s.workRow, s.workBtn)} role="row">
                        <span role="cell" className={s.ink}>
                          <button type="button" className={s.rowHit} aria-expanded={isOpen} aria-controls={`work-${w.id}`} onClick={() => setOpen(isOpen ? null : w.id)}>
                            <Icon name="chevron" size={12} className={isOpen ? s.rot : ''} /> {w.title}
                          </button>
                        </span>
                        <span role="cell" className={s.stackCell}>
                          <Badge icon={w.expires ? 'lock' : 'hourglass'}>{w.id === 'reply' && queued ? `Sai em ${sendLeft} s` : w.status}</Badge>
                          {w.expires && <span className={s.cellMeta}>{w.expires}</span>}
                        </span>
                        <span role="cell" className={s.stackCell}><span>{w.next}</span><span className={s.cellMeta}>{w.nextAt}</span></span>
                        <span role="cell" className={s.stackCell}>
                          <span className={s.backAt}>{w.back.type === 'decide' ? <span className={s.dot} /> : <Icon name="send" size={12} />}{w.back.at}
                            <span className={s.srOnly}>{w.back.type === 'decide' ? ', para decidir' : ', só revisar e enviar'}</span></span>
                          {w.back.why && <span className={s.cellMeta}>{w.back.why}</span>}
                        </span>
                        <span role="cell" className={s.muted} aria-hidden>{isOpen ? 'Ocultar' : 'Detalhes'}</span>
                      </div>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div role="row" id={`work-${w.id}`} className={s.branchRow} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                            <dl role="cell" aria-colspan={5} className={s.branches}>
                              {p.branches.map((b) => <Fragment key={b.when}><dt>{b.when}</dt><dd>{b.then}</dd></Fragment>)}
                            </dl>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </Section>

            <Section title="Quando volta para você" count={returns.length} aside={<span className={s.muted}>Fora destas situações, nada chega até você.</span>}>
              <ul className={s.returns}>
                {returns.map((c) => (
                  <li key={c.trigger} className={cx(s.ret, c.type === 'decide' && s.retDecide)}>
                    <span className={s.retType}>{c.type === 'decide' ? <Badge tone="copper"><span className={s.dot} /> Decidir</Badge> : <Badge icon="send">Revisar e enviar</Badge>}</span>
                    <span className={s.retText}><span className={s.ink}>{c.trigger}</span><span className={s.muted}>{c.then}</span></span>
                    <span className={s.retAt}>{c.at}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Concluído">
              <ul className={s.done}>
                <li><Icon name="check" size={14} className={s.forest} /> Transfer <span className={s.muted}>sex 14:20</span></li>
                <li><Icon name="check" size={14} className={s.forest} /> Jantar <span className={s.muted}>sáb 20:30</span></li>
                {!queued && <li><Icon name="check" size={14} className={s.forest} /> Mensagem <span className={s.muted}>ter 09:24</span></li>}
              </ul>
            </Section>
          </div>
        </div>
      </div>
      <CasePanel />
    </div>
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
  useEffect(() => { if (!hash) document.getElementById('work')?.scrollTo(0, 0); }, [view, hash]);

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
  // From the message, "Usar a nota" applies it right there; only a note the demo can't read sends her back to the case.
  const useNoteFromDraft = () => {
    if (isAnniversaryNote(sess.noteInput.trim())) { submitNote(); return; }
    navigate(PATHS.case); setTimeout(() => document.getElementById('pending-note')?.focus(), 400);
  };

  const showPlan = view === 'case' && status !== 'draft';
  return (
    <div className={s.app}>
      <Sidebar view={view} />
      <div className={s.frame}>
        <Topbar view={view} />
        <main className={s.work} id="work">
          <div key={showPlan ? 'plan' : view} className={s.enter}>
            {view === 'shift' && <Shift />}
            {view === 'case' && !showPlan && <CaseView unrecognized={unrecognized} onSubmitNote={submitNote} onDiscardNote={discardNote}
              setText={(v) => { update({ noteInput: v }); setUnrecognized(false); }} />}
            {showPlan && <PlanView onCancel={onCancel} />}
            {view === 'message' && <DraftView onSend={onSend} pendingNote={pendingNote} onUseNote={useNoteFromDraft} onDiscardNote={discardNote} />}
          </div>
        </main>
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
            <button className={cx(s.btn, s.btnPrimary)} onClick={keep} autoFocus>Continuar de onde parei</button>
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
