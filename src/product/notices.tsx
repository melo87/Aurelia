// Change awareness (Léo, 11/12): something changed in a case while the concierge was working on another. Three layers,
// each with its own meaning, so urgency is never a colour alone:
// 1. Não lido: the case that changed since she last opened it carries a dot and a bold title in the views, and the
//    count sits on Casos in the sidebar. Any change, no interruption. Opening the case clears it.
// 2. Aviso: when a change brings the case back to her and she is somewhere else, one toast says what happened, with
//    "Abrir caso". It leaves on its own. On the case itself there is none: the screen already shows it.
// 3. Aviso urgente: only safety (or a deadline about to pass). It stays until she acts or dismisses it.
// Toasts sit at the bottom left, over the list: never over the case she is working on or its footer action.
import { useEffect, useRef, type ReactNode } from 'react';
import { CornerDownLeft, ShieldAlert, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/sonner';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { CHEF } from '../data/cases';
import { useSession, type Session } from '../session';
import { useCaseSheet } from './caseui';

// How long after the trigger the simulated answers arrive: long enough to be "while she was elsewhere".
export const ARRIVAL_MS = { hartley: 6000, nakamura: 8000 } as const;
const NOTICE_MS = 8000;

type Tone = 'notice' | 'urgent';
export function Notice({ id, tone, title, children, onOpen }: { id: string | number; tone: Tone; title: string; children: ReactNode; onOpen: () => void }) {
  const urgent = tone === 'urgent';
  const Icon = urgent ? ShieldAlert : CornerDownLeft;
  return (
    <div data-notice={tone} className={cn('flex w-[22rem] items-start gap-3 rounded-lg border bg-popover p-4 text-popover-foreground shadow-lg', urgent && 'border-destructive/50')}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', urgent ? 'text-destructive' : 'text-warning')} aria-hidden />
      <div className="grid min-w-0 flex-1 gap-1">
        {urgent && <span className="text-xs font-medium text-destructive">Segurança</span>}
        <p className="text-sm font-medium leading-5">{title}</p>
        <p className="text-sm leading-5 text-muted-foreground">{children}</p>
        <Button size="sm" variant={urgent ? 'default' : 'outline'} className="mt-2 w-fit" onClick={() => { toast.dismiss(id); onOpen(); }}>Abrir caso</Button>
      </div>
      <Button variant="ghost" size="icon" className="-mt-1 -mr-1 size-7 text-muted-foreground" aria-label="Dispensar aviso" onClick={() => toast.dismiss(id)}><X /></Button>
    </div>
  );
}

const addUnread = (p: Session, id: string) => (p.unread.includes(id) ? p.unread : [...p.unread, id]);

export function Notices() {
  const { s, update, progress } = useSession();
  const { id: openId, open } = useCaseSheet();
  const { open: sideOpen, isMobile } = useSidebar();
  const sRef = useRef(s); sRef.current = s;
  const openRef = useRef(open); openRef.current = open;

  // Opening a case reads it.
  useEffect(() => {
    if (openId && s.unread.includes(openId)) update((p) => ({ unread: p.unread.filter((x) => x !== openId) }));
  }, [openId, s.unread, update]);

  const notify = (caseId: string, tone: Tone, title: string, text: string) =>
    toast.custom((t) => <Notice id={t} tone={tone} title={title} onOpen={() => openRef.current(caseId)}>{text}</Notice>,
      { id: `notice-${caseId}`, duration: tone === 'urgent' ? Infinity : NOTICE_MS });

  // The Hartleys answer while she is on another case (or on the list): it comes back to her.
  const hartleyDue = s.send.status === 'sent' && !s.hartleyReply && !s.owned && openId !== 'hartley';
  useEffect(() => {
    if (!hartleyDue) return;
    const t = window.setTimeout(() => {
      const p = sRef.current;
      if (p.send.status !== 'sent' || p.hartleyReply) return;
      update((x) => ({ hartleyReply: 'chose', clock: Math.max(x.clock, 4), unread: addUnread(x, 'hartley') }));
      notify('hartley', 'notice', 'Os Hartley responderam', 'Escolheram o Privativo e autorizaram os €1.400 por escrito. A confirmação é sua.');
    }, ARRIVAL_MS.hartley);
    return () => window.clearTimeout(t);
  }, [hartleyDue]); // eslint-disable-line react-hooks/exhaustive-deps

  // The chef sends the protocol while she is elsewhere: safety, so the notice stays until she acts.
  const chefDue = s.cases.nakamura?.step === 'escalated' && openId !== 'nakamura';
  useEffect(() => {
    if (!chefDue) return;
    const t = window.setTimeout(() => {
      if (sRef.current.cases.nakamura?.step !== 'escalated') return;
      progress('nakamura', { step: 'replied', event: { who: CHEF, text: 'Enviou o protocolo por escrito', simulated: true } });
      update((x) => ({ unread: addUnread(x, 'nakamura') }));
      notify('nakamura', 'urgent', 'O chef enviou o protocolo de alérgenos', 'Mesa do chef, Família Nakamura. Só você confirma a mesa, antes das 16:00.');
    }, ARRIVAL_MS.nakamura);
    return () => window.clearTimeout(t);
  }, [chefDue]); // eslint-disable-line react-hooks/exhaustive-deps

  // A case opened by any route dismisses its own notice: it has been seen.
  useEffect(() => { if (openId) toast.dismiss(`notice-${openId}`); }, [openId]);

  // Expanded: an urgent notice that stays never hides the one that arrived after it.
  return <Toaster position="bottom-left" expand visibleToasts={3} offset={{ bottom: 24, left: isMobile || !sideOpen ? 'calc(3rem + 2.5rem)' : 'calc(16rem + 2rem)' }} gap={12} />;
}
