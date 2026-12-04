// Contextual fit of the three explorations (Decidir). Kept apart from the page so the matrix is edited in one place.
import { CircleCheckBig, CircleDot, CircleMinus, GitMerge, type LucideIcon } from 'lucide-react';

// The three explorations the brief asked for. They keep their names: Kanban came later, as an evolution (Decidir).
export type Perspective = 'inbox' | 'timeline' | 'briefing';

export type Fit = 'strong' | 'ok' | 'costly' | 'same';
// Contextual fit, not a score: where each perspective adds the most, where it still helps, where it costs.
export const CONTEXTS: { context: string; fit: Record<Perspective, Fit> }[] = [
  { context: 'Começar ou passar o turno', fit: { inbox: 'ok', timeline: 'ok', briefing: 'strong' } },
  { context: 'Operar o dia com 40 hóspedes', fit: { inbox: 'strong', timeline: 'costly', briefing: 'ok' } },
  { context: 'Priorizar por risco e prazo', fit: { inbox: 'strong', timeline: 'ok', briefing: 'ok' } },
  { context: 'Planejar a semana e as chegadas', fit: { inbox: 'costly', timeline: 'strong', briefing: 'ok' } },
  { context: 'Pedidos ligados entre dias', fit: { inbox: 'costly', timeline: 'strong', briefing: 'ok' } },
  { context: 'Retomar um caso complexo', fit: { inbox: 'ok', timeline: 'ok', briefing: 'strong' } },
];

// Fit as a word with an icon, in neutral tones: contextual adequacy, not a traffic light.
const FIT: Record<Fit, { label: string; icon: LucideIcon; cls: string }> = {
  strong: { label: 'Vale mais', icon: CircleCheckBig, cls: 'font-medium text-foreground [&>svg]:text-primary' },
  ok: { label: 'Apoia', icon: CircleDot, cls: 'text-muted-foreground' },
  costly: { label: 'Custa mais', icon: CircleMinus, cls: 'text-muted-foreground' },
  same: { label: 'Mesmo caso', icon: GitMerge, cls: 'text-foreground [&>svg]:text-primary' },
};
export function FitCell({ fit }: { fit: Fit }) {
  const f = FIT[fit];
  return <span className={`flex items-center gap-1.5 text-sm ${f.cls}`}><f.icon className="size-4" aria-hidden />{f.label}</span>;
}
