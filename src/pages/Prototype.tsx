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

const eur = (n: number) => `€${n.toLocaleString('pt-BR')}`;
const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const clock: Record<Step, string> = { discover: '09:10', case: '09:18', draft: '09:22', plan: '09:24' };
const NOTE_TEXT = 'Domingo é o aniversário de 10 anos de casamento. O James comentou na estadia de 2024.';

function relDue(iso: string) {
  const m = minutesLeft(iso);
  if (m < 24 * 60) return `em ${Math.floor(m / 60)} h ${m % 60} min`;
  if (m < 48 * 60) return `em ${Math.floor(m / 60)} h`;
  return `em ${Math.floor(m / 1440)} dias`;
}
function absDue(iso: string) {
  const d = new Date(iso);
  return `${WEEKDAYS[d.getDay()]} ${d.toTimeString().slice(0, 5)}`;
}
const shortName = (guestId: string) => {
  const n = guestById(guestId).name;
  return n.startsWith('Família') ? n : n.split(' ').pop()!;
};
const placeOf = (guestId: string) => {
  const g = guestById(guestId);
  return g.room ? `Quarto ${g.room}` : `Chega ${absDue(g.arrival + 'T12:00').split(' ')[0]}`;
};

/* ─── Story bar: outside the product, lets a reviewer jump between moments ─── */
function StoryBar({ step, notesOn, onNotes }: { step: Step; notesOn: boolean; onNotes: () => void }) {
  const items: [Step, string, string][] = [
    ['discover', '1', 'Entender'], ['case', '2', 'Intervir'], ['plan', '3', 'Continuar'],
  ];
  const active = step === 'draft' ? 'case' : step;
  return (
    <div className={s.story} aria-label="História">
      <span className={s.storyLabel}>Protótipo · terça de manhã no Palazzo Lumen</span>
      <nav className={s.storySteps}>
        {items.map(([k, n, label]) => (
          <Link key={k} to={`?step=${k}${k === 'plan' ? '&note=1&tone=mention' : ''}`} className={`${s.storyStep} ${active === k ? s.storyOn : ''}`}>
            <span className={s.storyNum}>{n}</span>{label}
          </Link>
        ))}
      </nav>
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
  const now = ranked.filter((e) => needsYouNow(e));
  const later = ranked.filter((e) => !needsYouNow(e));
  const [showLater, setShowLater] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showWaiting, setShowWaiting] = useState(false);

  return (
    <main className={s.discover}>
      <div className={s.meta}>Terça · turno da manhã · {clock.discover}</div>
      <h1 className={s.display}>{now.length} precisam da sua atenção</h1>
      <p className={s.summary}>
        {guests.length} hóspedes no hotel ou chegando esta semana. A Aurelia resolveu {handledOvernight.length} coisas durante a noite
        e está acompanhando mais {waitingOnSuppliers.length}.
      </p>

      <section className={s.block}>
        <div className={s.blockHead}>
          <span className={`t-label ${s.copper}`}>● Precisa de você · {now.length}</span>
          <span className={s.meta}>{RANKING_RULE}</span>
        </div>
        <ol className={s.rows}>
          {now.map((e, i) => <QueueRow key={e.id} e={e} n={i + 1} />)}
        </ol>
        <button className={s.disclosure} aria-expanded={showLater} onClick={() => setShowLater(!showLater)}>
          {showLater ? '−' : '+'} mais {later.length}, sem urgência
        </button>
        {showLater && (
          <ol className={s.rows}>
            {later.map((e, i) => <QueueRow key={e.id} e={e} n={now.length + i + 1} quiet />)}
          </ol>
        )}
      </section>

      <section className={s.block}>
        <div className={s.blockHead}>
          <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
          <span className={s.meta}>Visível para você conferir. Nada aqui precisa de você.</span>
        </div>
        <div className={s.autoGrid}>
          <div className={s.autoCard}>
            <div className={s.autoTop}>
              <span className={s.autoTitle}><span className={s.forest}>✓</span> {handledOvernight.length} feitas desde seg 22:00</span>
              <button className={s.textBtn} aria-expanded={showLog} onClick={() => setShowLog(!showLog)}>{showLog ? 'Ocultar registro' : 'Ver registro'}</button>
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
        <span className={s.rowName}>{g.name} <span className={s.muted}>· {placeOf(e.guestId)}</span></span>
        <span className={s.rowTitle}>{e.title}</span>
        <span className={s.rowReason}>{e.reason}</span>
      </span>
      <span className={s.rowRisk}>{e.risk === 'high' ? 'Alto' : e.risk === 'medium' ? 'Médio' : 'Baixo'} · {e.riskLabel.toLowerCase()}</span>
      <span className={s.rowDue}>
        <span className={quiet ? s.muted : s.copper}>{relDue(e.actBy)}</span>
        <span className={s.meta}>{absDue(e.actBy)}</span>
      </span>
      <span className={s.rowGo}>{isDemo ? 'Abrir →' : ''}</span>
    </>
  );
  return (
    <li>
      {isDemo
        ? <Link to="?step=case" className={`${s.row} ${s.rowLink}`}>{body}</Link>
        : <div className={s.row} title="Este protótipo acompanha os Hartley">{body}</div>}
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
      <div className={s.meta}>Terça · turno da manhã · {clock[step]}</div>
      <div className={s.railTitle}>{open.length === 0 ? 'Nada urgente' : `${open.length} precisa da sua atenção`}</div>
      <div className={s.railSection}>
        <span className={`t-label ${s.copper}`}>● Precisa de você · {open.length}</span>
        <ul className={s.queue}>
          {open.map((e) => (
            <li key={e.id} className={`${s.item} ${s.itemOn}`}>
              <span className={s.itemName}>{guestById(e.guestId).name}</span>
              <span className={s.due}>{absDue(e.actBy)}</span>
              <span className={s.itemWhy}>{placeOf(e.guestId)} · {e.title}</span>
            </li>
          ))}
          {sent && <li className={s.next}>Próximo: {shortName(later[0].guestId)} · {later[0].title.toLowerCase()}, {absDue(later[0].actBy)}</li>}
        </ul>
        <div className={s.resolved}>
          {resolved.map((e) => <div key={e.id}><span className={s.forest}>✓</span> {shortName(e.guestId)} · resolvido por você</div>)}
          {sent && <div><span className={s.forest}>✓</span> Hartley · mensagem enviada 09:24</div>}
        </div>
        <div className={s.laterRow}>Mais adiante na semana · {later.length}</div>
      </div>
      <div className={s.railSection}>
        <span className={`t-label ${s.forest}`}>A Aurelia está cuidando</span>
        <div className={s.autoList}>
          <span className={s.forest}>✓</span><span>{handledOvernight.length} feitas durante a noite</span>
          <span className={s.forest}>○</span><span>{waitingOnSuppliers.length} aguardando fornecedores</span>
          {sent && <><span className={s.forest}>○</span><span>Hartley · aguardando resposta do hóspede</span></>}
        </div>
      </div>
      <Link to="?step=discover" className={s.railBack}>← Visão do turno</Link>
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
        <span className={`t-label ${s.copper}`}>● Precisa de você · exigência do hóspede</span>
        <span className={s.hold}>Pré-reserva da B vence qui 18:00 · em 2 dias</span>
      </div>
      <h1 className={s.title}>Barco ao pôr do sol no domingo</h1>
      <div className={s.guest}>James &amp; Claire Hartley</div>
      <div className={s.meta}>Chegam sex para 4 noites · já se hospedaram aqui, {hartleyProfile.previousStays[0].split(' · ')[0]} · e-mail</div>
      <p className={s.why}>
        O barco privativo que pediram está indisponível. A opção A respeita o orçamento, mas é compartilhada; a opção B é
        privativa, mas passa {eur(optB.priceEur - budgetCapEur)} dos {eur(budgetCapEur)} deles. Quem escolhe é o hóspede, e a pré-reserva da B vence qui 18:00.
      </p>

      <div className={s.stay}>
        <span className="t-label">A estadia</span>
        <span><span className={s.forest}>✓</span> Transfer · sex 14:20 <span className={s.owner}>confirmado pela Aurelia</span></span>
        <span><span className={s.forest}>✓</span> Jantar · sáb 20:30 <span className={s.owner}>confirmado pela Aurelia</span></span>
        <span><span className={s.forest}>○</span> Spa <span className={s.owner}>Aurelia cobrando o fornecedor</span></span>
        <span className={s.copper}>● Barco · dom <span className={s.owner}>precisa de você</span></span>
      </div>

      <details className={s.request}>
        <summary>Pedido do hóspede · e-mail original em inglês, seg 16:02 <span className={s.muted}>· os trechos em que a Aurelia se baseou estão sublinhados</span></summary>
        <blockquote><Underlined text={guestRequest} marks={relied} /></blockquote>
      </details>

      <div className={s.sectionHead}>
        <span className={s.sectionTitle}>Duas opções para apresentar ao hóspede</span>
        <span className={s.meta}>As duas vão na mensagem. O hóspede decide.</span>
      </div>
      <div className={s.options}>
        {[optA, optB].map((o) => (
          <div key={o.id} className={s.opt}>
            <div className={s.optHead}>
              <span className="t-label">Opção {o.id}</span>
              {o.id === 'B' && <span className={s.recTag}>A Aurelia recomenda começar por esta</span>}
            </div>
            <div className={s.optName}>{o.name}</div>
            <div className={s.price}>{eur(o.priceEur)}</div>
            <dl className={s.facts}>
              <dt>Orçamento</dt><dd>{o.priceEur <= budgetCapEur ? `Dentro dos ${eur(budgetCapEur)} deles` : `${eur(o.priceEur - budgetCapEur)} acima dos ${eur(budgetCapEur)} deles`}</dd>
              <dt>Privacidade</dt><dd>{o.isPrivate ? 'Privativo · só os dois' : 'Compartilhado · até 12 pessoas'}</dd>
              <dt>Disponibilidade</dt><dd>{o.holdUntil ? 'Pré-reservado sem custo até qui 18:00' : 'Disponível, sem pré-reserva'}</dd>
              <dt>Exige</dt><dd className={s.needs}>{o.requires}</dd>
            </dl>
          </div>
        ))}
      </div>

      <div className={s.reason}>
        <div className={s.reasonHead}>
          <span className={`t-label ${s.forest}`}>Recomendação da Aurelia</span>
          {note && <span className={s.updated}>Atualizada após sua nota · 09:20</span>}
        </div>
        <p className={s.reasonText}>
          Apresentar as duas. Começar pela B, porque pediram algo privativo e íntimo
          {note ? <mark className={s.added}>, e domingo é o aniversário de 10 anos de casamento</mark> : null}.
        </p>
        <div className={s.based}>Com base em: {rec.basedOn.join(' · ')}</div>
      </div>

      {note ? (
        <>
          <div className={`${s.fact} ${s.enter}`}>
            <div className={s.factTop}>
              <span className="t-label">Adicionado por você · salvo no perfil do hóspede</span>
              <button className={s.textBtn} onClick={() => setParam({ note: null, tone: null })}>Desfazer</button>
            </div>
            <div className={s.factLine}><b className={s.b}>{anniversaryFact.label}</b> · {anniversaryFact.value}</div>
            <div className={s.meta}>Fonte: {anniversaryFact.source}</div>
            <div className={s.changes}>
              <div><span className="t-label">Muda</span><div>A recomendação · O rascunho apresenta a B pensando na data · As próximas estadias passam a saber</div></div>
              <div><span className="t-label">Não muda</span><div>{recommendation.doesNotChange.join(' · ')}</div></div>
            </div>
          </div>
          <fieldset className={s.tone}>
            <legend className={s.sectionTitle}>Mencionar o aniversário na mensagem?</legend>
            <span className={s.meta}>A Aurelia propõe; você decide o tom.</span>
            <div className={s.toneOpts}>
              {([
                ['mention', 'Mencionar', 'O hóspede sabe que o hotel lembrou.'],
                ['surprise', 'Guardar como surpresa', 'A mensagem fica neutra; a Aurelia registra para a chegada.'],
              ] as [Tone, string, string][]).map(([k, label, hint]) => (
                <label key={k} className={`${s.toneOpt} ${tone === k ? s.toneOn : ''}`}>
                  <input type="radio" name="tone" checked={tone === k} onChange={() => setParam({ tone: k })} />
                  <span className={s.toneText}><span className={s.toneTop}><b className={s.b}>{label}</b>{k === 'mention' && <span className={s.recTag}>A Aurelia sugere</span>}</span><span className={s.muted}>{hint}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
        </>
      ) : (
        <form className={s.teach} onSubmit={(ev) => { ev.preventDefault(); setParam({ note: '1' }); }}>
          <label htmlFor="know">Adicione o que você sabe</label>
          <input id="know" className={s.input} value={text} onChange={(ev) => setText(ev.target.value)}
            onFocus={() => { if (!text) setText(NOTE_TEXT); }}
            placeholder="Algo sobre o hóspede que a Aurelia não sabe" />
          <button className={s.btn} type="submit">Salvar no perfil</button>
          <span className={s.teachHint}>A Aurelia só sabe o que está no pedido e no perfil. Salvo uma vez, usado em todo lugar.</span>
        </form>
      )}

      <div className={s.actions}>
        <span className={s.consequence}>{note && !tone ? 'Escolha como tratar o aniversário e depois revise a mensagem.' : 'A seguir você vê a mensagem. Nada é enviado até você enviar.'}</span>
        {note && !tone
          ? <button className={`${s.btn} ${s.btnPrimary}`} disabled>Revisar mensagem</button>
          : <Link to={`?step=draft${note ? `&note=1&tone=${tone}` : ''}`} className={`${s.btn} ${s.btnPrimary}`}>Revisar mensagem</Link>}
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
        <span className={`t-label ${s.copper}`}>● Precisa de você · revisar e enviar</span>
        <span className={s.hold}>Pré-reserva da B vence qui 18:00 · em 2 dias</span>
      </div>
      <h1 className={s.title}>Mensagem para os Hartley</h1>
      <div className={s.meta}>Rascunho da Aurelia {note ? 'após sua nota' : 'a partir do pedido do hóspede'} · em inglês, idioma do hóspede · quem envia é você</div>

      <div className={s.mail}>
        <div className={s.mailHead}>
          <span className={s.muted}>Para</span><span>{draft.to} · e-mail</span>
          <span className={s.muted}>Assunto</span><span>{draft.subject}</span>
        </div>
        <div className={s.mailBody}>
          {source.map((p, i) => {
            const edited = edits[i] !== undefined && edits[i] !== flat(p);
            if (editing) {
              return (
                <textarea key={i} className={s.para} value={edits[i] ?? flat(p)} rows={Math.max(1, Math.ceil(flat(p).length / 92))}
                  onChange={(ev) => setEdits({ ...edits, [i]: ev.target.value })} aria-label={`Parágrafo ${i + 1}`} />
              );
            }
            return (
              <div key={i} className={s.paraWrap}>
                <p className={s.paraText}>
                  {edited ? edits[i] : p.map((x, j) => x.added ? <mark key={j} className={s.added}>{x.text}</mark> : <Fragment key={j}>{x.text}</Fragment>)}
                </p>
                {edited && (
                  <span className={s.paraNote}>Editado por você · <button className={s.textBtn} onClick={() => { const n = { ...edits }; delete n[i]; setEdits(n); }}>Reverter</button></span>
                )}
                {!edited && p.some((x) => x.added) && <span className={s.paraNote}><span className={s.forest}>Alterado pela Aurelia</span> · fonte: sua nota</span>}
              </div>
            );
          })}
        </div>
      </div>

      {note && tone === 'surprise' && (
        <div className={s.internal}>
          <span className="t-label">Interno · não vai para o hóspede</span>
          <div>{draft.surpriseNote}</div>
        </div>
      )}
      {!note && (
        <div className={s.internal}>
          <span className="t-label">Antes de enviar</span>
          <div>A Aurelia não sabe de nenhuma data especial neste fim de semana. Se você souber, <Link to="?step=case">adicione ao caso</Link> e o rascunho muda.</div>
        </div>
      )}
      {changedByAurelia && <div className={s.legend}><mark className={s.added}>Destacado</mark> = alterado pela Aurelia após sua nota.</div>}

      <div className={s.actions}>
        <Link to={`?step=case${note ? `&note=1&tone=${tone}` : ''}`} className={s.btnGhost}>← Voltar ao caso</Link>
        <span className={s.consequence}>{draft.sendConsequence}</span>
        <button className={s.btn} onClick={() => setEditing(!editing)}>{editing ? 'Concluir edição' : 'Editar rascunho'}</button>
        <button className={`${s.btn} ${s.btnPrimary}`} onClick={onSend} disabled={editing}>Enviar para James Hartley</button>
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
        <span className={`t-label ${s.forest}`}>○ A Aurelia está cuidando · aguardando o hóspede</span>
        <span className={s.meta}>Pré-reserva da B vence qui 18:00</span>
      </div>
      <h1 className={s.title}>Barco ao pôr do sol no domingo</h1>
      <div className={s.guest}>James &amp; Claire Hartley</div>
      <p className={s.why}>
        Mensagem enviada ter 09:24. Você só volta a ser chamada se o hóspede recusar as duas opções, ou na qui 12:00 se ainda não houver resposta.
      </p>

      {mode !== 'auto' && (
        <div className={s.banner}>
          <span>{mode === 'paused'
            ? 'A Aurelia está pausada para os Hartley. Não cobra nem reserva nada até você retomar.'
            : 'Você assumiu os Hartley. A Aurelia só prepara rascunhos; cada passo é seu até você devolver.'}</span>
          <button className={s.textBtn} onClick={() => setMode('auto')}>{mode === 'paused' ? 'Retomar' : 'Devolver para a Aurelia'}</button>
        </div>
      )}

      <div className={s.sectionHead}>
        <span className={s.sectionTitle}>Plano da Aurelia</span>
        <span className={s.meta}>Cada passo tem um responsável e um horário. O que exigir decisão volta para você.</span>
      </div>
      <div className={`${s.planList} ${mode !== 'auto' ? s.dim : ''}`}>
        {plan.map((p) => (
          <section key={p.id} className={s.planItem}>
            <div className={s.planHead}>
              <span className={s.optName}>{p.title}</span>
              <span className={s.meta}>Responsável: {p.owner} · {p.since}</span>
            </div>
            <dl className={s.branches}>
              {p.branches.map((b) => (
                <Fragment key={b.when}>
                  <dt>{b.when}</dt>
                  <dd className={b.then.startsWith('Volta') ? s.copper : undefined}>{b.then}</dd>
                </Fragment>
              ))}
            </dl>
          </section>
        ))}
      </div>

      <div className={s.footRows}>
        <div><span className={s.forest}>✓</span> Feito, nada a fazer · Transfer sex 14:20 · Jantar sáb 20:30</div>
        {note && <div><span className={s.forest}>✓</span> Aprendido · Aniversário no domingo, adicionado por você ao perfil dos Hartley</div>}
      </div>

      <div className={s.actions}>
        <span className={s.consequence}>Controles só para este hóspede. O resto do seu turno não muda.</span>
        <button className={s.btn} onClick={() => setMode(mode === 'paused' ? 'auto' : 'paused')}>{mode === 'paused' ? 'Retomar a Aurelia' : 'Pausar a Aurelia'}</button>
        <button className={s.btn} onClick={() => setMode(mode === 'mine' ? 'auto' : 'mine')}>{mode === 'mine' ? 'Devolver' : 'Assumir'}</button>
      </div>
    </article>
  );
}


/* ─── Design notes (press A) ──────────────────────────────────────────────── */
const NOTES: Record<Step, [string, string][]> = {
  discover: [
    ['Teste dos cinco segundos', 'A primeira tela responde a uma pergunta, “o que precisa de mim agora?”: três itens, o primeiro vence em menos de duas horas, os Hartley antes de quinta.'],
    ['Uma regra, não uma pontuação', 'A ordem está escrita na tela para a Sofia poder contestar. Os Hartley ficam em terceiro por essa regra, sem tratamento especial.'],
    ['A rotina está presente, mas quieta', 'As 31 ações da noite e as 4 cobranças a fornecedores ficam a um clique, sem atrapalhar. Cobre quer dizer que uma pessoa precisa agir; verde-floresta quer dizer que a Aurelia está cuidando.'],
  ],
  case: [
    ['Por que chegou até você', 'Uma frase nomeia o conflito (privativo vs. até €1.000) e o prazo. O pedido do hóspede fica a um clique, com os trechos em que a Aurelia se baseou sublinhados.'],
    ['Opções equivalentes parecem equivalentes', 'A e B têm a mesma estrutura: orçamento, privacidade, disponibilidade e a regra que cada uma aciona. As duas dependem do hóspede; nenhuma vem pré-selecionada.'],
    ['Recomendação, não escolha', 'A sugestão da Aurelia é uma etiqueta com a fonte (“Com base em”). A escolha de uma pessoa tem visual próprio, o contorno verde-floresta.'],
    ['Ensinar uma vez, usar em todo lugar', 'O aniversário não está no sistema até a Sofia adicionar. Salvo uma vez no perfil, ele muda a recomendação e o rascunho, e o painel diz o que não muda: o orçamento.'],
    ['Tom é decisão humana', 'Mencionar ou guardar como surpresa: a Aurelia sugere, a Sofia decide.'],
  ],
  draft: [
    ['Ver o que a IA mudou', 'As frases que a Aurelia reescreveu após a nota aparecem destacadas, com a fonte. As edições da própria Sofia são indicadas e podem ser revertidas.'],
    ['Só a concierge envia', 'O botão nomeia o destinatário e o canal, e a linha ao lado diz o que o envio põe em movimento. O desfazer fica aberto por 10 segundos.'],
    ['Quatro ações', 'Abrir o caso, adicionar a nota, escolher o tom, enviar. Editar é opcional.'],
    ['Interface em português, mensagem em inglês', 'A Sofia trabalha em português; os Hartley são hóspedes internacionais e escreveram em inglês, então o rascunho segue o idioma do hóspede.'],
  ],
  plan: [
    ['O trabalho volta com um plano', 'Cada dependência tem responsável, horário e um “se…”. As linhas em cobre são os únicos momentos em que a Sofia será chamada de volta.'],
    ['As regras valem depois do envio', 'A Aurelia nunca reserva a B sem autorização por escrito, só libera a pré-reserva depois que o hóspede escolhe a A, e os lembretes são rascunhos para a Sofia.'],
    ['O controle fica com a pessoa', 'Pausar a Aurelia ou assumir, só para este hóspede. Pausada ou com o caso assumido, a Aurelia só prepara rascunhos.'],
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
          Enviada para James Hartley · <button className={s.toastBtn} onClick={undo}>Desfazer ({toast} s)</button>
        </div>
      )}
    </div>
  );
}

