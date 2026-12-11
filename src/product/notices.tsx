// Change awareness (Léo, 11/12): something changed in a case while the concierge was working on another. Three layers,
// each with its own meaning, so urgency is never a colour alone:
// 1. Não lido: the case that changed since she last opened it carries a dot and a bold title in the views, and the
//    count sits on Casos in the sidebar. Any change, no interruption. Opening the case clears it.
// 2. Aviso: when a change brings the case back to her, one toast says what happened, with "Abrir caso" (or, on the
//    case itself, "Ver resposta"). It leaves on its own.
// 3. Aviso urgente: only safety (or a deadline about to pass). It stays until she acts or dismisses it.
// Toasts sit at the bottom left, over the list: never over the case she is working on or its footer action.
import { useEffect, useRef, type ReactNode } from 'react';
import { CircleCheck, CornerDownLeft, ShieldAlert, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { CHEF } from '../data/cases';
import { useSession, type Session } from '../session';
import { useCaseSheet } from './caseui';

// How long after the trigger the simulated answers arrive: long enough to be "while she was elsewhere".
// The Hartleys' answer is scheduled in the session when the message leaves (REPLY_AFTER_MS); the chef's, here.
export const ARRIVAL_MS = { nakamura: 8000 } as const;
const NOTICE_MS = 8000;

type Tone = 'notice' | 'urgent' | 'done';
export function Notice({ id, tone, title, children, onOpen, action = 'Abrir caso' }: { id: string | number; tone: Tone; title: string; children: ReactNode; onOpen?: () => void; action?: string }) {
  const urgent = tone === 'urgent';
  const Icon = urgent ? ShieldAlert : tone === 'done' ? CircleCheck : CornerDownLeft;
  // Notice and done read in the brand's dark green, apart from the light list (Léo, 11/12). The urgent one stays light
  // with a red contour: the contrast between the two is itself the signal, and red on dark green would read poorly.
  return (
    <div data-notice={tone} className={cn('flex w-[22rem] items-start gap-3 rounded-lg border p-4 shadow-lg',
      urgent ? 'border-destructive/50 bg-popover text-popover-foreground' : 'border-primary bg-primary text-primary-foreground')}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', urgent ? 'text-destructive' : 'text-amber-400')} aria-hidden />
      <div className="grid min-w-0 flex-1 gap-1">
        {urgent && <span className="text-xs font-medium text-destructive">Segurança</span>}
        <p className="text-sm font-medium leading-5">{title}</p>
        <p className={cn('text-sm leading-5', urgent ? 'text-muted-foreground' : 'text-primary-foreground/80')}>{children}</p>
        {onOpen && <Button size="sm" variant={urgent ? 'default' : 'outline'} className={cn('mt-2 w-fit', !urgent && 'border-transparent bg-background text-foreground hover:bg-background/90')} onClick={() => { toast.dismiss(id); onOpen(); }}>{action}</Button>}
      </div>
      <Button variant="ghost" size="icon" className={cn('-mt-1 -mr-1 size-7', urgent ? 'text-muted-foreground' : 'text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground')} aria-label="Dispensar aviso" onClick={() => toast.dismiss(id)}><X /></Button>
    </div>
  );
}

// "Ver resposta" lands on the answer itself: the newest message, at the end of the conversation. The scroll glides
// down to it and the bubble keeps a shadow for a moment, so the eye finds what arrived (Léo, 11/12).
const ARRIVED_MS = 2600;
function showLatest() {
  window.setTimeout(() => {
    const last = [...document.querySelectorAll<HTMLElement>('[data-case-panel] [data-message-body]')].at(-1);
    if (!last) return;
    last.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    last.dataset.arrived = '';
    window.setTimeout(() => { delete last.dataset.arrived; }, ARRIVED_MS);
  }, 120);
}

// Closing the case says so once, over the list; the footer then leads on to Atividades (Léo, 11/12).
export function notifyDone(title: string, text: string) {
  toast.custom((t) => <Notice id={t} tone="done" title={title}>{text}</Notice>, { id: 'notice-done', duration: NOTICE_MS });
}

const addUnread = (p: Session, id: string) => (p.unread.includes(id) ? p.unread : [...p.unread, id]);

export function Notices() {
  const { s, update, progress } = useSession();
  const { id: openId, open, tab: openTab } = useCaseSheet();
  const tabRef = useRef(openTab); tabRef.current = openTab;
  const { open: sideOpen, isMobile } = useSidebar();
  const sRef = useRef(s); sRef.current = s;
  const openRef = useRef(open); openRef.current = open;

  // Opening a case reads it.
  useEffect(() => {
    if (openId && s.unread.includes(openId)) update((p) => ({ unread: p.unread.filter((x) => x !== openId) }));
  }, [openId, s.unread, update]);

  const idRef = useRef(openId); idRef.current = openId;
  const notify = (caseId: string, tone: Tone, title: string, text: string, tab?: 'comunicacao') =>
    toast.custom((t) => <Notice id={t} tone={tone} title={title} action={tab ? 'Ver resposta' : 'Abrir caso'} onOpen={() => { openRef.current(caseId, tab); if (tab) showLatest(); }}>{text}</Notice>,
      { id: `notice-${caseId}`, duration: tone === 'urgent' ? Infinity : NOTICE_MS });

  // The Hartleys answer a few seconds after the message left, wherever she is (Léo, 11/12). Unread only if she is
  // elsewhere; on the case itself, the notice leads to the answer in Comunicação.
  const replyAt = s.send.status === 'sent' && !s.hartleyReply ? s.replyAt : undefined;
  useEffect(() => {
    if (!replyAt) return;
    const t = window.setTimeout(() => {
      const p = sRef.current;
      if (p.send.status !== 'sent' || p.hartleyReply) return;
      const here = idRef.current === 'hartley';
      update((x) => ({ hartleyReply: 'chose', clock: Math.max(x.clock, 4), unread: here ? x.unread : addUnread(x, 'hartley') }));
      // Already reading the conversation: the answer comes into view with the notice (Léo, 11/12).
      if (here && tabRef.current === 'comunicacao') showLatest();
      notify('hartley', 'notice', 'Os Hartley responderam', 'Escolheram o Privativo e autorizaram os €1.400 por escrito.', here ? 'comunicacao' : undefined);
    }, Math.max(0, replyAt - Date.now()));
    return () => window.clearTimeout(t);
  }, [replyAt]); // eslint-disable-line react-hooks/exhaustive-deps

  // The chef sends the protocol while she is elsewhere: safety, so the notice stays until she acts.
  const chefDue = s.cases.nakamura?.step === 'escalated' && openId !== 'nakamura';
  useEffect(() => {
    if (!chefDue) return;
    const t = window.setTimeout(() => {
      if (sRef.current.cases.nakamura?.step !== 'escalated') return;
      progress('nakamura', { step: 'replied', event: { who: CHEF, text: 'Enviou o protocolo por escrito', simulated: true, msg: true } });
      update((x) => ({ unread: addUnread(x, 'nakamura') }));
      notify('nakamura', 'urgent', 'O chef enviou o protocolo de alérgenos', 'Mesa do chef, Família Nakamura. Só você confirma a mesa, antes das 16:00.');
    }, ARRIVAL_MS.nakamura);
    return () => window.clearTimeout(t);
  }, [chefDue]); // eslint-disable-line react-hooks/exhaustive-deps

  // Closing a live case (Léo, 11/12), the same in every case: one "done" notice over the list, and the case scrolls
  // back to its top, where the Concluído chip is the result to see. Only on the change, never for a seeded state.
  const okaforOption = s.cases.okafor?.option;
  const closed = { hartley: s.send.status === 'sent' && s.hartleyReply === 'confirmed', nakamura: s.cases.nakamura?.step === 'confirmed', okafor: s.cases.okafor?.step === 'done' };
  const wasClosed = useRef(closed);
  useEffect(() => {
    const before = wasClosed.current; wasClosed.current = closed;
    const DONE: Record<keyof typeof closed, [string, string]> = {
      hartley: ['Privativo reservado', 'Domingo, 19:00, só os dois. A Aurelia enviou a confirmação aos Hartley.'],
      nakamura: ['Mesa do chef confirmada', 'Hoje, 20:00, com o protocolo de alérgenos do chef.'],
      okafor: ['Late checkout resolvido', okaforOption === 'keep' ? 'Saída às 11:00, com bagagem e lounge.' : okaforOption === 'move' ? 'Saída às 15:00 com a meia diária aceita. A Chiara Bianchi fica no 315.' : 'Saída às 12:30. A governança prepara o 214 até as 14:00.'],
    };
    for (const id of Object.keys(closed) as (keyof typeof closed)[]) {
      if (!closed[id] || before[id]) continue;
      notifyDone(...DONE[id]);
      if (idRef.current === id) requestAnimationFrame(() => document.querySelector('[data-case-panel] [data-case-scroll]')?.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
    }
  }, [closed.hartley, closed.nakamura, closed.okafor]); // eslint-disable-line react-hooks/exhaustive-deps

  // Opening a case from elsewhere dismisses its own notice: it has been seen.
  const prevOpen = useRef(openId);
  useEffect(() => { if (openId && openId !== prevOpen.current) toast.dismiss(`notice-${openId}`); prevOpen.current = openId; }, [openId]);

  // Expanded: an urgent notice that stays never hides the one that arrived after it.
  return <Toaster position="bottom-left" expand visibleToasts={3} offset={{ bottom: 24, left: isMobile || !sideOpen ? 'calc(3rem + 2.5rem)' : 'calc(16rem + 2rem)' }} gap={12} />;
}
