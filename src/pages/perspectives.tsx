// The three perspectives, as the case study presents them. One source for Visão geral, Explorar and Decidir, so
// the argument is told the same way everywhere. Each one came from one of the three concepts explored first.
import { CalendarRange, CircleCheckBig, CircleDot, CircleMinus, GitMerge, Inbox, ScrollText, type LucideIcon } from 'lucide-react';
import { PERSPECTIVES } from '../session';

// The three explorations the brief asked for. They keep their names: Kanban came later, as an evolution (Decidir).
export type Perspective = 'inbox' | 'timeline' | 'briefing';

export interface PerspectiveDoc {
  id: Perspective;
  icon: LucideIcon;
  name: string;
  tagline: string;
  concept: string;       // where it came from
  unit: string;          // unit of work
  entry: string;         // the question it answers first
  orderedBy: string;
  bestFor: string[];     // when it adds the most value
  favours: string[];     // what it favours
  costs: string[];       // what it costs in other contexts
  path: string;
  shot: string;
  isDefault?: boolean;
}

export const PERSPECTIVE_DOCS: PerspectiveDoc[] = [
  {
    id: 'inbox', icon: Inbox, name: 'Inbox', tagline: 'Decisões e exceções', concept: 'Conceito A · fila de decisões', isDefault: true,
    unit: 'Uma decisão', entry: 'O que precisa de mim agora?', orderedBy: 'Segurança, depois o prazo para agir',
    bestFor: ['Operação cotidiana', 'Alto volume de hóspedes', 'Exceções que chegam ao longo do dia'],
    favours: ['Priorizar por risco e prazo', 'Achar a exceção sem ler', 'Resolver uma decisão de cada vez'],
    costs: ['Fatia um hóspede em itens separados', 'Quem não tem exceção fica fora de vista', 'Pouco apoio para planejar a semana'],
    path: PERSPECTIVES.inbox.path, shot: '/perspectivas/inbox.png',
  },
  {
    id: 'timeline', icon: CalendarRange, name: 'Timeline', tagline: 'Hóspedes e estadias', concept: 'Conceito B · dossiê do hóspede',
    unit: 'Uma estadia', entry: 'O que vem por aí, e onde colide?', orderedBy: 'Hóspede e calendário',
    bestFor: ['Planejar a semana e as chegadas', 'Supervisionar várias estadias', 'Pedidos ligados entre dias'],
    favours: ['Antecipar conflitos', 'Ver a distância entre o prazo para agir e a experiência', 'Coordenar serviços de uma mesma estadia'],
    costs: ['Com 40 hóspedes, achar as decisões do dia exige varrer a grade', 'Comparar opções não cabe numa linha do tempo', 'Mais densa para a primeira olhada do turno'],
    path: PERSPECTIVES.timeline.path, shot: '/perspectivas/timeline.png',
  },
  {
    id: 'briefing', icon: ScrollText, name: 'Briefing', tagline: 'Síntese contextual', concept: 'Conceito C · briefing do turno',
    unit: 'Uma passagem de turno', entry: 'O que mudou e o que importa hoje?', orderedBy: 'Ordem da Inbox, contada em frases',
    bestFor: ['Início e passagem de turno', 'Retomar o contexto depois de uma pausa', 'Entender um caso complexo'],
    favours: ['Síntese do que aconteceu', 'Orientação antes de agir', 'Por que cada item importa'],
    costs: ['Prosa é mais lenta de escanear e comparar', 'Uma frase fluente pode soar mais certa que os fatos', 'Não serve para agir em lote'],
    path: '/aurelia?sintese=1', shot: '/perspectivas/briefing.png',
  },
];

export type Fit = 'strong' | 'ok' | 'costly' | 'same';
// Contextual fit, not a score: where each perspective adds the most, where it still helps, where it costs.
export const CONTEXTS: { context: string; fit: Record<Perspective, Fit> }[] = [
  { context: 'Começar ou passar o turno', fit: { inbox: 'ok', timeline: 'ok', briefing: 'strong' } },
  { context: 'Operar o dia com 40 hóspedes', fit: { inbox: 'strong', timeline: 'costly', briefing: 'ok' } },
  { context: 'Priorizar por risco e prazo', fit: { inbox: 'strong', timeline: 'ok', briefing: 'ok' } },
  { context: 'Planejar a semana e as chegadas', fit: { inbox: 'costly', timeline: 'strong', briefing: 'ok' } },
  { context: 'Pedidos ligados entre dias', fit: { inbox: 'costly', timeline: 'strong', briefing: 'ok' } },
  { context: 'Retomar um caso complexo', fit: { inbox: 'ok', timeline: 'ok', briefing: 'strong' } },
  { context: 'Decidir, escrever e enviar', fit: { inbox: 'same', timeline: 'same', briefing: 'same' } },
];

// What all three share. The point of the structure: three entry points, one functional core.
export const SHARED = ['Os mesmos hóspedes e casos', 'Os mesmos estados e prioridades', 'As mesmas regras e autorizações', 'O mesmo caso, mensagem e acompanhamento'];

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
