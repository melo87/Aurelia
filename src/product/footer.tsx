// (7) The footer of the case: fixed inside the surface, below what scrolls, never on top of the text.
// Left: who the action goes to (Para · recipient · channel) when that is already defined, otherwise where the case
// stands or what comes next. Right: the one action, named by its result (Revisar mensagem, Enviar para…, Encaminhar
// ao chef). A recipient that depends on a choice not yet made is never shown. No artificial action on a case with
// nothing to do.
import { type ReactNode } from 'react';
import { ArrowRight, Check, Send, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CHEF } from '../data/cases';
import { SEND_WINDOW_S, useSession } from '../session';
import type { LiveCase, NakamuraStep, OkaforOption, OkaforStep } from './model';
import type { DetailTab } from './caseui';
import { goToPendingNote, useNote } from './Case';
import { goToTarget, useHartleyDraft } from './Message';

// Cancelar envio takes the place of Enviar: the second click of a double click on Enviar must not cancel it (e.detail > 1).
// target: the id of the choice still to make (kept on the model; the footer no longer offers a shortcut to it, 10/12).
// progress: the send window (0–100). The footer's own top edge fills with it, no card and no text on it (Léo, 10/12).
type Foot = { label?: string; value?: ReactNode; tone?: 'warning'; action?: ReactNode; target?: string; progress?: number };
function Shell({ f, expanded }: { f: Foot; expanded: boolean }) {
  return (
    // The bar spans the surface; its content keeps the width of the case above it (expanded: the same 1020 px column),
    // so the action ends where the editor ends.
    <footer className={cn('relative shrink-0 bg-background', f.progress === undefined && 'border-t')} aria-label="Ação do caso">
      {f.progress !== undefined && (
        <div className="absolute inset-x-0 top-0 h-0.5 bg-primary/15" role="progressbar" aria-label="Tempo até o envio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(f.progress)}>
          <div className="h-full bg-primary transition-[width] duration-1000 ease-linear motion-reduce:transition-none" style={{ width: `${f.progress}%` }} />
        </div>
      )}
      <div className={cn('flex items-center justify-between gap-3 py-3.25', expanded ? 'mx-auto w-full max-w-[1020px] px-8.5' : 'px-6')}>
      <div className="grid min-w-0 gap-0.5" id="case-footer-status" role="status">
        {f.label && <span className="text-xs text-muted-foreground">{f.label}</span>}
        {f.value && <span className={cn('text-sm font-medium', f.tone === 'warning' && 'text-warning')}>{f.value}</span>}
      </div>
      {f.action && (
        <div className="flex shrink-0 items-center gap-2">
          {f.action}
        </div>
      )}
      </div>
    </footer>
  );
}

// A case she just closed (any live case, 11/12): from where she closed it (Intervenção, Comunicação) the footer leads on
// to Atividades, where the timeline shows what the closing set off. Contexto and Atividades have none. The notice and
// the return to the top (the Concluído chip) come from Notices, one rule for every case.
const closedFoot = (tab: DetailTab, onTab: (t: DetailTab) => void): Foot | null => (tab === 'atividades' || tab === 'contexto' ? null : {
  action: <Button variant="outline" onClick={() => onTab('atividades')}>Ver atividades<ArrowRight /></Button> } as Foot);
const windowDone = (left: number | null) => (left === null ? 100 : ((SEND_WINDOW_S - left + 1) / SEND_WINDOW_S) * 100);

function HartleyFoot({ tab, onTab }: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void }): Foot | null {
  const { s, update, send, cancelSend, sendLeft, sendConfirm, cancelConfirm, confirmLeft } = useSession();
  const { pending } = useNote();
  const draft = useHartleyDraft();
  const st = s.send.status;
  if (st === 'queued') return { label: sendLeft !== null ? `Aguardando envio · sai em ${sendLeft} s` : 'Aguardando envio', value: 'Ainda é sua e pode ser cancelada', progress: windowDone(sendLeft),
    action: <Button variant="outline" autoFocus onClick={(e) => { if (e.detail > 1) return; cancelSend(); onTab('comunicacao'); }}><Undo2 />Cancelar envio</Button> } as Foot;
  // Waiting: the header and Contexto say on whom; the footer keeps only the control.
  // Sent: the message is the last thing read in Comunicação, so its footer leads on to Atividades, the next tab
  // (11/12, Léo). Elsewhere no footer: the header says on whom it waits.
  // The Hartleys answered (11/12): their written approval is in; the booking waits on her confirmation.
  // Confirming books it and has the Aurelia draft the confirmation; Comunicação opens on it (11/12, Léo).
  if (st === 'sent' && s.hartleyReply === 'chose') return { label: 'Próxima ação', value: 'Confirmar o Privativo, €1.400',
    action: <Button onClick={() => { update({ hartleyReply: 'booked' }); onTab('comunicacao'); }}><Check />Confirmar o Privativo</Button> } as Foot;
  // The confirmation is a message to the guest: only she sends it, with the same send window as the first one.
  if (st === 'sent' && s.hartleyReply === 'booked') return tab === 'comunicacao'
    ? { label: 'Para', value: 'James Hartley · E-mail',
      action: <Button aria-describedby="case-footer-status" onClick={(e) => { if (e.detail > 1) return; sendConfirm(); }}><Send />Enviar confirmação</Button> } as Foot
    : { label: 'Próxima ação', value: 'Enviar a confirmação aos Hartley',
      action: <Button onClick={() => onTab('comunicacao')}>Revisar confirmação<ArrowRight /></Button> } as Foot;
  if (st === 'sent' && s.hartleyReply === 'queued') return { label: confirmLeft !== null ? `Aguardando envio · sai em ${confirmLeft} s` : 'Aguardando envio', value: 'Ainda é sua e pode ser cancelada', progress: windowDone(confirmLeft),
    action: <Button variant="outline" autoFocus onClick={(e) => { if (e.detail > 1) return; cancelConfirm(); onTab('comunicacao'); }}><Undo2 />Cancelar envio</Button> } as Foot;
  // Closed (11/12, Léo): from where she confirmed (Intervenção, Comunicação) the footer leads on to Atividades, where the
  // timeline shows what the confirmation set off. Contexto, where a closed case opens later, has no footer.
  if (st === 'sent' && s.hartleyReply === 'confirmed') return closedFoot(tab, onTab);
  if (st === 'sent') return tab === 'comunicacao' ? {
    action: <Button variant="outline" onClick={() => onTab('atividades')}>Ver atividades<ArrowRight /></Button> } as Foot : null;
  if (tab === 'comunicacao' && s.leadChosen) {
    const { pendings, keptConflicts, posOf, authorship } = draft;
    const open = pendings.length;
    return {
      label: open ? 'Antes de enviar' : `Revisão humana · sai após ${SEND_WINDOW_S} s, cancelável`,
      value: open ? `${pendings[0].what[0].toUpperCase()}${pendings[0].what.slice(1)}${open > 1 ? ` e mais ${open - 1}` : ''}`
        : keptConflicts.length ? `O ${keptConflicts.map(posOf).join(' e o ')} parágrafo é seu, da versão com o aniversário; a Aurelia não o revisou` : authorship,
      tone: open || keptConflicts.length ? 'warning' : undefined,
      action: <>
        {open > 0 && <Button variant="outline" onClick={() => goToTarget(pendings[0].target)} className="border-warning/50 text-warning hover:bg-warning-muted hover:text-warning">Ir para a pendência{open > 1 ? ` (1 de ${open})` : ''}<ArrowRight /></Button>}
        <Button disabled={open > 0} aria-describedby="case-footer-status" onClick={() => send()}><Send />Enviar para James Hartley</Button>
      </>,
    } as Foot;
  }
  // The recipient and the channel do not depend on the choice: both alternatives go to James, by e-mail.
  if (pending) return { label: 'Próxima ação', value: 'Confirme o contexto adicional antes de revisar', tone: 'warning',
    action: <Button variant="outline" onClick={goToPendingNote} className="border-warning/50 text-warning hover:bg-warning-muted hover:text-warning">Ir para o contexto<ArrowRight /></Button> } as Foot;
  return {
    label: 'Para', value: 'James Hartley · E-mail',
    target: !s.leadChosen && tab === 'intervencao' ? 'case-choice' : undefined,
    action: <Button disabled={!s.leadChosen} aria-describedby="case-footer-status" onClick={() => { update({ clock: Math.max(s.clock, 2) }); onTab('comunicacao'); }}>Revisar mensagem<ArrowRight /></Button>,
  } as Foot;
}

function NakamuraFoot({ tab, onTab }: { tab: DetailTab; onTab: (t: DetailTab) => void }): Foot | null {
  const { s, progress } = useSession();
  const step = (s.cases.nakamura?.step ?? 'open') as NakamuraStep;
  if (step === 'open') return { label: 'Para', value: `${CHEF} · Interno`,
    action: <Button onClick={() => progress('nakamura', { step: 'escalated', event: { who: 'sofia', text: `Encaminhou ao ${CHEF}`, result: 'Aguardando o protocolo' } })}><Send />Encaminhar ao chef</Button> };
  if (step === 'escalated') return null; // informative only: the notice and Contexto say it
  if (step === 'replied') return { label: 'Próxima ação', value: 'A confirmação é sua',
    action: <Button onClick={() => progress('nakamura', { step: 'confirmed', event: { who: 'sofia', text: 'Confirmou a mesa com o protocolo do chef', result: 'Concluído' } })}><Check />Confirmar a mesa com o protocolo</Button> };
  return closedFoot(tab, onTab);
}

const GUESTS = 'Chidi & Ada Okafor · App do hotel';
function OkaforFoot({ tab, onTab }: { tab: DetailTab; onTab: (t: DetailTab) => void }): Foot | null {
  const { s, progress, queueCase, cancelCase, leftOf } = useSession();
  const left = leftOf('okafor');
  const p = s.cases.okafor;
  const step = (p?.step ?? 'open') as OkaforStep;
  const option = p?.option as OkaforOption | undefined;
  const review = <Button onClick={() => onTab('comunicacao')}>Revisar mensagem<ArrowRight /></Button>;
  const sendBtn = <Button onClick={() => queueCase('okafor', option === 'keep' ? 'done' : 'sent')}><Send />Enviar para Chidi Okafor</Button>;
  if (step === 'open') {
    // Who receives depends on the choice (the reception first, for room 315): no recipient until she chooses.
    if (!option) return { label: 'Próxima ação', value: 'Escolher como responder', target: tab === 'intervencao' ? 'case-choice' : undefined, action: <Button disabled>Revisar mensagem<ArrowRight /></Button> };
    if (option === 'move') return { label: 'Para', value: 'Recepção · Interno',
      action: <Button onClick={() => progress('okafor', { step: 'reception', event: { who: 'aurelia', text: 'Pediu à recepção o 315 para a Chiara Bianchi', result: 'Aguardando a recepção' } })}><Send />Pedir à recepção</Button> };
    return tab === 'comunicacao'
      ? { label: 'Revisão humana', value: `Só você envia ao hóspede · sai ${SEND_WINDOW_S} s depois, com opção de cancelar`, action: sendBtn }
      : { label: 'Para', value: GUESTS, action: review };
  }
  if (step === 'reception') return null;
  if (step === 'ready') return tab === 'comunicacao'
    ? { label: 'Revisão humana', value: 'A meia diária só é cobrada com o aceite dos Okafor', action: sendBtn }
    : { label: 'Para', value: GUESTS, action: review };
  if (step === 'queued') return { label: left !== null ? `Aguardando envio · sai em ${left} s` : 'Aguardando envio', value: 'Ainda pode ser cancelada', progress: windowDone(left),
    action: <Button variant="outline" autoFocus onClick={(e) => { if (e.detail <= 1) cancelCase('okafor'); }}><Undo2 />Cancelar envio</Button> };
  if (step === 'done') return closedFoot(tab, onTab);
  return null; // waiting on the Okafor: nothing to do here, the header and Contexto say it
}

// Passive and closed cases have no control: a footer would only repeat the header and Contexto.
function generic(_c: LiveCase): Foot | null {
  return null; // a decision not simulated in this demo: no footer, no fictitious action (the limit is said once, in Intervenção)
}

function HartleyFooter(p: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) { const f = HartleyFoot(p); return f ? <Shell f={f} expanded={p.expanded} /> : null; }
function NakamuraFooter(p: { tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) { const f = NakamuraFoot(p); const expanded = p.expanded; return f ? <Shell f={f} expanded={expanded} /> : null; }
function OkaforFooter(p: { tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) { const f = OkaforFoot(p); return f ? <Shell f={f} expanded={p.expanded} /> : null; }

// A message she asked the Aurelia for (20/12, Léo): while it is a draft or in the send window, the footer is its own,
// the same send as every reply to a guest. In Comunicação, where the draft is; elsewhere the case keeps its footer.
function AskFoot({ c, tab, onTab }: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void }): Foot | null {
  const { s, queueAsk, cancelAsk, askLeft } = useSession();
  const a = s.asks?.[c.id];
  if (!a) return null;
  if (a.status === 'queued') { const left = askLeft(c.id); return { label: left !== null ? `Aguardando envio · sai em ${left} s` : 'Aguardando envio', value: 'Ainda é sua e pode ser cancelada', progress: windowDone(left),
    action: <Button variant="outline" autoFocus onClick={(e) => { if (e.detail > 1) return; cancelAsk(c.id); onTab('comunicacao'); }}><Undo2 />Cancelar envio</Button> }; }
  if (tab !== 'comunicacao') return null;
  return { label: 'Para', value: `${a.to} · ${a.channel === 'e-mail' ? 'E-mail' : a.channel === 'app' ? 'App do hotel' : a.channel}`,
    action: <Button aria-describedby="case-footer-status" onClick={(e) => { if (e.detail > 1) return; queueAsk(c.id); }}><Send />Enviar para {a.to.split(' ')[0] === 'Família' ? a.to : a.to.split(' ')[0]}</Button> };
}
function AskFooter(p: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) { const f = AskFoot(p); return f ? <Shell f={f} expanded={p.expanded} /> : null; }

export function CaseFooter({ c, tab, onTab, expanded }: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) {
  const { s } = useSession();
  const a = s.asks?.[c.id];
  if (a && (a.status === 'queued' || tab === 'comunicacao')) return <AskFooter c={c} tab={tab} onTab={onTab} expanded={expanded} />;
  if (c.workspace === 'hartley') return <HartleyFooter c={c} tab={tab} onTab={onTab} expanded={expanded} />;
  if (c.workspace === 'nakamura') return <NakamuraFooter tab={tab} onTab={onTab} expanded={expanded} />;
  if (c.workspace === 'okafor') return <OkaforFooter tab={tab} onTab={onTab} expanded={expanded} />;
  const f = generic(c);
  return f ? <Shell f={f} expanded={expanded} /> : null;
}
