// Shared vocabulary of the product: formatters, people, and the few compositions every surface reuses.
// Everything visual here is a composition of shadcn/ui components (see DESIGN.md). Nothing is styled from scratch.
import type { ReactNode } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { NOW, exceptions, guestById, isToday, minutesLeft, rankExceptions } from '../data/scenario';
import { useSession } from '../session';
import { AureliaMark } from '@/components/aurelia-mark';

export const hartley = exceptions.find((e) => e.guestId === 'hartley')!;
export const UNAVAILABLE = 'Indisponível nesta demonstração.';
export const URGENT_MIN = 180; // under 3 h the remaining time itself becomes the signal

export const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
export const ORDINAL = ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º', '9º'];
export const eur = (n: number) => `€${n.toLocaleString('pt-BR')}`;
export const hhmm = (iso: string) => new Date(iso).toTimeString().slice(0, 5);
export const dayTime = (iso: string) => `${WEEKDAYS[new Date(iso).getDay()]} ${hhmm(iso)}`;
// `now` is the simulation's time reference (simNow / useNow in session.tsx). The default, the start of the shift, is only
// for the case study's static pieces, which always show the morning at 09:10.
export function relDue(iso: string, now = NOW) {
  const m = minutesLeft(iso, now);
  if (m < 60) return `em ${m} min`;
  if (m < 24 * 60) return m % 60 ? `em ${Math.floor(m / 60)} h ${m % 60}` : `em ${m / 60} h`;
  if (m < 48 * 60) return 'amanhã';
  return `em ${Math.floor(m / 1440)} dias`;
}
export const isUrgent = (iso: string, now = NOW) => minutesLeft(iso, now) < URGENT_MIN;
export const decisions = (n: number) => (n === 0 ? 'Nenhuma decisão para hoje' : n === 1 ? '1 decisão para hoje' : `${n} decisões para hoje`);
export const initials = (name: string) =>
  name.replace('Família ', '').split(/ & | /).filter((w) => /^[A-ZÀ-Ý]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
export const placeOf = (guestId: string) => {
  const g = guestById(guestId);
  return g.room ? `Quarto ${g.room}` : `Chega ${WEEKDAYS[new Date(g.arrival + 'T12:00').getDay()]}`;
};
// The prototype only interprets one fact (the anniversary); it does not pretend to understand arbitrary text.
export const isAnniversaryNote = (t: string) => /anivers|anniversar|10 anos|dez anos|casad/i.test(t);

/* ─── People ────────────────────────────────────────────────────────────────
   Three kinds of author, always told apart the same way:
   Aurelia = forest disc with the sparkle · Sofia = ink disc with her initials · guests = neutral disc. */
const SIZES = { xs: 'size-4', sm: 'size-5', md: 'size-6', lg: 'size-8' } as const;
const TEXT = { xs: 'text-[7px]', sm: 'text-[9px]', md: 'text-[10px]', lg: 'text-xs' } as const;
type Size = keyof typeof SIZES;

export function AureliaAvatar({ size = 'sm', className }: { size?: Size; className?: string }) {
  return (
    <Avatar className={cn(SIZES[size], className)} aria-label="Aurelia">
      <AvatarFallback className="bg-ai text-primary-foreground"><AureliaMark className="size-[60%]" aria-hidden /></AvatarFallback>
    </Avatar>
  );
}
// photo: only the profile in the sidebar shows her face; lists and records keep SM (no repeated faces down a column).
export function SofiaAvatar({ size = 'sm', className, photo = false }: { size?: Size; className?: string; photo?: boolean }) {
  return (
    <Avatar className={cn(SIZES[size], className)} aria-hidden>
      {photo && <AvatarImage src="/people/sofia-marchetti.webp" alt="" className="object-cover" />}
      <AvatarFallback className={cn('bg-foreground font-medium tracking-tight text-background', TEXT[size])}>SM</AvatarFallback>
    </Avatar>
  );
}
export function GuestAvatar({ name, size = 'sm', className }: { name: string; size?: Size; className?: string }) {
  return (
    <Avatar className={cn(SIZES[size], className)} aria-hidden>
      <AvatarFallback className={cn('border bg-muted font-medium tracking-tight text-muted-foreground', TEXT[size])}>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}
export function Who({ who, size }: { who: 'aurelia' | 'sofia' | string; size?: Size }) {
  if (who === 'aurelia') return <AureliaAvatar size={size} />;
  if (who === 'sofia') return <SofiaAvatar size={size} />;
  return <GuestAvatar name={who} size={size} />;
}

/* ─── Page scaffolding ─────────────────────────────────────────────────────── */
export function SectionHeading({ title, count, description, action, id }: {
  title: ReactNode; count?: number; description?: ReactNode; action?: ReactNode; id?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 id={id} className="flex items-center gap-2 text-sm font-semibold">
          {title}
          {count !== undefined && <span className="tabular-nums rounded-md bg-muted px-1.5 text-xs font-medium text-muted-foreground">{count}</span>}
        </h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export const srOnly = 'sr-only';

/* ─── One reading of the shared state, for every perspective ─────────────────────
   Inbox, Timeline and Briefing never compute the Hartley status on their own: they all ask here, so a change
   made in one is the same change in the others. */
export type CaseStage = 'needs-you' | 'queued' | 'with-aurelia' | 'owned';
export function useShift() {
  const { s, sendLeft } = useSession();
  const stage: CaseStage = s.send.status === 'queued' ? 'queued'
    : s.send.status === 'sent' ? (s.owned ? 'owned' : 'with-aurelia') : 'needs-you';
  const sent = s.send.status === 'sent';
  const ranked = rankExceptions();
  const today = ranked.filter((e) => isToday(e) && !(sent && e.guestId === 'hartley'));
  const week = ranked.filter((e) => !isToday(e));
  const next = today.filter((e) => !e.safety).sort((a, b) => minutesLeft(a.actBy) - minutesLeft(b.actBy))[0];
  const stageLabel = stage === 'owned' ? 'Com você' : stage === 'with-aurelia' ? 'Com a Aurelia'
    : stage === 'queued' ? `Aguardando envio · ${sendLeft} s` : 'Precisa de você';
  return { s, sendLeft, stage, stageLabel, sent, today, week, next };
}
