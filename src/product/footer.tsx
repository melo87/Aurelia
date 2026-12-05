// (7) The footer of the case: fixed inside the surface, below what scrolls, never on top of the text.
// Left: who the action goes to (Para · recipient · channel) when that is already defined, otherwise where the case
// stands or what comes next. Right: the one action, named by its result (Revisar mensagem, Enviar para…, Encaminhar
// ao chef). A recipient that depends on a choice not yet made is never shown. No artificial action on a case with
// nothing to do.
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowRight, Check, Hand, Send, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CHEF } from '../data/cases';
import { useSession } from '../session';
import type { LiveCase, NakamuraStep, OkaforOption, OkaforStep } from './model';
import type { DetailTab } from './caseui';
import { dependencyOf } from './CaseDetails';
import { goToPendingNote, useNote } from './Case';
import { goToTarget, useHartleyDraft } from './Message';

// Cancelar envio takes the place of Enviar: the second click of a double click on Enviar must not cancel it (e.detail > 1).
// target: the id of a choice still to make. While none of its options is in view, the footer offers the way to it.
type Foot = { label: string; value: ReactNode; tone?: 'warning'; action?: ReactNode; target?: string };
const goToChoice = (id: string) => {
  const el = document.getElementById(id);
  el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  el?.querySelector<HTMLElement>('[role="radio"]')?.focus({ preventScroll: true });
};

// True while the first option of the choice is not wholly in the visible area of the case.
function useOffView(id?: string) {
  const [off, setOff] = useState(false);
  useEffect(() => {
    setOff(false);
    if (!id) return;
    let io: IntersectionObserver | undefined; let raf = 0; let tries = 0;
    const attach = () => {
      const el = document.getElementById(id)?.firstElementChild;
      if (!el) { if (tries++ < 60) raf = requestAnimationFrame(attach); return; }
      io = new IntersectionObserver(([e]) => setOff(!e.isIntersecting), { root: el.closest('[data-case-scroll]'), threshold: 1 });
      io.observe(el);
    };
    attach();
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [id]);
  return off;
}

function Shell({ f, expanded }: { f: Foot; expanded: boolean }) {
  const off = useOffView(f.target);
  const pointer = f.target && off;
  return (
    // The bar spans the surface; its content keeps the width of the case above it (expanded: the same 1020 px column),
    // so the action ends where the editor ends.
    <footer className="shrink-0 border-t bg-background" aria-label="Ação do caso">
      <div className={cn('flex items-center justify-between gap-3 py-3.25', expanded ? 'mx-auto w-full max-w-[1020px] px-8.5' : 'px-6')}>
      <div className="grid min-w-0 gap-0.5" id="case-footer-status" role="status">
        <span className="text-xs text-muted-foreground">{f.label}</span>
        <span className={cn('text-sm font-medium', f.tone === 'warning' && 'text-warning')}>{f.value}</span>
      </div>
      {(f.action || pointer) && (
        <div className="flex shrink-0 items-center gap-2">
          {pointer && <Button variant="ghost" onClick={() => goToChoice(f.target!)}>Ver alternativas<ArrowDown /></Button>}
          {f.action}
        </div>
      )}
      </div>
    </footer>
  );
}

function HartleyFoot({ c, tab, onTab }: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void }) {
  const { s, update, send, cancelSend, sendLeft } = useSession();
  const { pending } = useNote();
  const draft = useHartleyDraft();
  const st = s.send.status;
  if (st === 'queued') return { label: 'Aguardando envio', value: `Sai em ${sendLeft} s · ainda é sua e pode ser cancelada`, tone: 'warning',
    action: <Button variant="outline" autoFocus onClick={(e) => { if (e.detail > 1) return; cancelSend(); onTab('comunicacao'); }}><Undo2 />Cancelar envio</Button> } as Foot;
  if (st === 'sent') return { label: c.paused ? 'Aguardando · com você' : 'Aguardando', value: `${dependencyOf(c)} · sem resposta, qua 18:00`,
    action: s.owned
      ? <Button variant="outline" aria-pressed onClick={() => update({ owned: false })}><Undo2 />Devolver à Aurelia</Button>
      : <Button variant="outline" aria-pressed={false} onClick={() => update({ owned: true })}><Hand />Assumir caso</Button> } as Foot;
  if (tab === 'comunicacao' && s.leadChosen) {
    const { pendings, keptConflicts, posOf, authorship } = draft;
    const open = pendings.length;
    return {
      label: open ? 'Antes de enviar' : 'Revisão humana',
      value: open ? `${pendings[0].what[0].toUpperCase()}${pendings[0].what.slice(1)}${open > 1 ? ` e mais ${open - 1}` : ''}`
        : keptConflicts.length ? `O ${keptConflicts.map(posOf).join(' e o ')} parágrafo é seu, da versão com o aniversário; a Aurelia não o revisou` : `${authorship} · sai 10 s depois, com opção de cancelar`,
      tone: open || keptConflicts.length ? 'warning' : undefined,
      action: <>
        {open > 0 && <Button variant="outline" onClick={() => goToTarget(pendings[0].target)} className="border-warning/50 text-warning hover:bg-warning-muted hover:text-warning">Ir para a pendência{open > 1 ? ` (1 de ${open})` : ''}<ArrowRight /></Button>}
        <Button disabled={open > 0} aria-describedby="case-footer-status" onClick={() => send()}><Send />Enviar para James Hartley</Button>
      </>,
    } as Foot;
  }
  // The recipient and the channel do not depend on the choice: both alternatives go to James, by e-mail.
  if (pending) return { label: 'Próxima ação', value: 'Use ou descarte a nota antes de revisar', tone: 'warning',
    action: <Button variant="outline" onClick={goToPendingNote} className="border-warning/50 text-warning hover:bg-warning-muted hover:text-warning">Ir para a nota<ArrowRight /></Button> } as Foot;
  return {
    label: 'Para', value: 'James Hartley · E-mail',
    target: !s.leadChosen && tab === 'intervencao' ? 'case-choice' : undefined,
    action: <Button disabled={!s.leadChosen} aria-describedby="case-footer-status" onClick={() => { update({ clock: Math.max(s.clock, 2) }); onTab('comunicacao'); }}>Revisar mensagem<ArrowRight /></Button>,
  } as Foot;
}

function NakamuraFoot(): Foot {
  const { s, progress } = useSession();
  const step = (s.cases.nakamura?.step ?? 'open') as NakamuraStep;
  if (step === 'open') return { label: 'Para', value: `${CHEF} · Interno`,
    action: <Button onClick={() => progress('nakamura', { step: 'escalated', event: { who: 'sofia', text: `Encaminhou ao ${CHEF}`, result: 'Aguardando o protocolo' } })}><Send />Encaminhar ao chef</Button> };
  if (step === 'escalated') return { label: 'Aguardando', value: 'Protocolo do chef, por escrito · sem resposta, volta às 15:00' };
  if (step === 'replied') return { label: 'Próxima ação', value: 'Protocolo recebido · a confirmação é sua',
    action: <Button onClick={() => progress('nakamura', { step: 'confirmed', event: { who: 'sofia', text: 'Confirmou a mesa com o protocolo do chef', result: 'Concluído' } })}><Check />Confirmar a mesa com o protocolo</Button> };
  return { label: 'Caso concluído', value: 'Sem pendências' };
}

const GUESTS = 'Chidi & Ada Okafor · App do hotel';
function OkaforFoot({ tab, onTab }: { tab: DetailTab; onTab: (t: DetailTab) => void }): Foot {
  const { s, progress, queueCase, cancelCase, leftOf } = useSession();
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
      ? { label: 'Revisão humana', value: 'Só você envia ao hóspede · sai 10 s depois, com opção de cancelar', action: sendBtn }
      : { label: 'Para', value: GUESTS, action: review };
  }
  if (step === 'reception') return { label: 'Aguardando', value: 'Resposta da recepção sobre o 315' };
  if (step === 'ready') return tab === 'comunicacao'
    ? { label: 'Revisão humana', value: 'A meia diária só é cobrada com o aceite dos Okafor', action: sendBtn }
    : { label: 'Para', value: GUESTS, action: review };
  if (step === 'queued') return { label: 'Aguardando envio', value: `Sai em ${leftOf('okafor')} s · ainda pode ser cancelada`, tone: 'warning',
    action: <Button variant="outline" autoFocus onClick={(e) => { if (e.detail <= 1) cancelCase('okafor'); }}><Undo2 />Cancelar envio</Button> };
  if (step === 'sent') return { label: 'Aguardando', value: 'Resposta de Chidi & Ada Okafor' };
  return { label: 'Caso concluído', value: 'Sem pendências' };
}

function generic(c: LiveCase): Foot {
  if (c.state === 'done') return { label: 'Caso concluído', value: 'Sem pendências' };
  if (c.state === 'waiting') return { label: 'Aguardando', value: dependencyOf(c) ?? `Resposta de ${c.waitingOn}` };
  if (c.state === 'with-aurelia') return { label: 'Com a Aurelia', value: c.nextStep ?? c.brief.next ?? 'Acompanhamento' };
  return { label: 'Próxima ação', value: 'Intervenção não simulada nesta demonstração' };
}

function HartleyFooter(p: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) { return <Shell f={HartleyFoot(p)} expanded={p.expanded} />; }
function NakamuraFooter({ expanded }: { expanded: boolean }) { return <Shell f={NakamuraFoot()} expanded={expanded} />; }
function OkaforFooter(p: { tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) { return <Shell f={OkaforFoot(p)} expanded={p.expanded} />; }

export function CaseFooter({ c, tab, onTab, expanded }: { c: LiveCase; tab: DetailTab; onTab: (t: DetailTab) => void; expanded: boolean }) {
  if (c.workspace === 'hartley') return <HartleyFooter c={c} tab={tab} onTab={onTab} expanded={expanded} />;
  if (c.workspace === 'nakamura') return <NakamuraFooter expanded={expanded} />;
  if (c.workspace === 'okafor') return <OkaforFooter tab={tab} onTab={onTab} expanded={expanded} />;
  return <Shell f={generic(c)} expanded={expanded} />;
}
