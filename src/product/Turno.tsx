// The shift, seen through one of three perspectives. Everything above the switch is shared: the same title, the
// same summary computed from the same session, the same switch. Only the body changes, and the change never
// touches the work: decisions, notes, edits and the send queue live in the session, not in a view.
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CalendarRange, Clock, Inbox, ScrollText } from 'lucide-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { guests } from '../data/scenario';
import { PERSPECTIVES, type Perspective } from '../session';
import { decisions, hhmm, isUrgent, relDue, useShift } from './shared';

const ICONS: Record<Perspective, typeof Inbox> = { inbox: Inbox, timeline: CalendarRange, briefing: ScrollText };
const HINT: Record<Perspective, string> = {
  inbox: 'Decisões e exceções, por risco e prazo',
  timeline: 'Hóspedes e estadias, no tempo',
  briefing: 'Síntese do turno, para retomar o contexto',
};

export function PerspectiveSwitch({ view }: { view: Perspective }) {
  const navigate = useNavigate();
  return (
    <ToggleGroup type="single" variant="outline" size="sm" value={view} aria-label="Perspectiva do turno"
      onValueChange={(v) => { if (v) navigate(PERSPECTIVES[v as Perspective].path); }}>
      {(Object.keys(PERSPECTIVES) as Perspective[]).map((k) => {
        const Icon = ICONS[k];
        return (
          <ToggleGroupItem key={k} value={k} title={HINT[k]} aria-label={PERSPECTIVES[k].label}
            className="gap-1.5 px-3 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary/90">
            <Icon />{PERSPECTIVES[k].label}
          </ToggleGroupItem>
        );
      })}
    </ToggleGroup>
  );
}

export function TurnoFrame({ view, children }: { view: Perspective; children: ReactNode }) {
  const { today, next } = useShift();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-8 pt-6 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Turno da manhã</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{decisions(today.length)}</span>
            {next && (
              <span className={cn('flex items-center gap-1', isUrgent(next.actBy) && 'font-medium text-warning')}>
                <Clock className="size-3.5" aria-hidden />Próximo prazo às {hhmm(next.actBy)}, {relDue(next.actBy)}
              </span>
            )}
            <span>{guests.length} hóspedes no hotel ou chegando</span>
          </p>
        </div>
        <PerspectiveSwitch view={view} />
      </header>
      <div key={view} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 slide-in-from-bottom-1 duration-200 motion-reduce:animate-none">
        {children}
      </div>
    </div>
  );
}
