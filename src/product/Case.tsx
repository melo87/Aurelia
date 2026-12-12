// Hartley's boat, inside the shared case surface (Intervenção). Reading order = the decision:
// Aurelia's analysis (CaseDetails) → what Sofia knows (additional context, one line until used) → which alternative
// opens the message: two cards with the evidence and the choice together, the suggestion marked, never preselected.
// The footer carries the recipient and the one action: Revisar mensagem. The message itself is in Comunicação.
import { Fragment, useState } from 'react';
import { Check, EyeOff, Lock, Plus, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { anniversaryFact, draft, recommendation, type Lead, type Tone } from '../data/scenario';
import { NOTE_TEXT, useSession } from '../session';
import { SofiaAvatar, isAnniversaryNote } from './shared';
import type { LiveCase } from './model';
import type { DetailTab } from './caseui';
import { Alternatives, Decision, HartleyBrief, hartleyOptions } from './interventions';
import { AureliaMark } from '@/components/aurelia-mark';

export function Underlined({ text, marks }: { text: string; marks: string[] }) {
  const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\€]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => marks.includes(part)
    ? <mark key={i} className="rounded-sm bg-ai-highlight px-0.5 text-foreground underline decoration-ai-accent underline-offset-[3px]">{part}</mark>
    : <Fragment key={i}>{part}</Fragment>)}</>;
}

/* ─── The note: Sofia's knowledge, used in this case, optionally kept in the profile ─── */
// Used by the intervention, the review and the footer: one behaviour wherever the note is acted on.
export function useNote() {
  const { s, update } = useSession();
  const text = s.noteInput.trim();
  const pending = !s.note && text ? text : '';
  // Only the anniversary is recognised: the prototype does not pretend to read arbitrary text.
  const submit = () => { if (!text || !isAnniversaryNote(text)) return false; update({ noteText: text, noteInput: '', note: true }); return true; };
  const discard = () => update({ noteInput: '' });
  return { pending, submit, discard };
}

// Focus the note that is still pending, wherever it is on screen.
export const goToPendingNote = () => {
  const el = document.getElementById('know') ?? document.getElementById('pending-note');
  el?.scrollIntoView({ block: 'center' });
  el?.focus({ preventScroll: true });
};

// Additional context: what Sofia knows and Aurelia cannot. An annotation with its author, never an edit of the request.
// Empty, one button (+ Contexto adicional) reveals the field. Used, the note stays visible with its author, where it is kept,
// what it changed in the recommendation and how the message treats the anniversary.
export function Note({ inline }: { inline?: boolean } = {}) {
  const { s, update } = useSession();
  const { pending, submit, discard } = useNote();
  const [editing, setEditing] = useState(false);
  const [unrecognized, setUnrecognized] = useState(false);
  // Removing the note never rewrites a decision she already took, and it can be undone in place.
  const [removed, setRemoved] = useState<{ noteText: string; profile: boolean } | null>(null);
  const noteText = s.noteText || NOTE_TEXT;
  const use = () => { setRemoved(null); if (submit()) { setEditing(false); setUnrecognized(false); } else if (s.noteInput.trim()) setUnrecognized(true); };
  const drop = () => { discard(); setEditing(false); setUnrecognized(false); };
  const remove = () => { setRemoved({ noteText, profile: s.profile }); update({ note: false, profile: false }); };
  const undoRemove = () => { if (removed) update({ note: true, noteText: removed.noteText, profile: removed.profile }); setRemoved(null); };
  const showEditor = !s.note && (editing || !!s.noteInput);

  return (
    <section className={cn('grid gap-2', !inline && 'border-b pb-2.5', inline && (s.note || showEditor ? 'basis-full' : 'ml-auto'))} aria-label="Contexto adicional">
      {/* Empty, a single button that names what it adds (Léo, 12/12): "+ Contexto adicional", no title on the other side;
          on the right, a black link without a box, so it stays light. */}
      {!s.note && !showEditor ? (
        <Button variant="link" size="sm" className="h-auto justify-self-end p-0 text-foreground hover:text-foreground/70 hover:no-underline" onClick={() => { setEditing(true); setTimeout(() => document.getElementById('know')?.focus(), 0); }}><Plus />Contexto adicional</Button>
      ) : (
        <div className="flex min-h-8 items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-sm font-medium"><UserRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />{showEditor ? <label htmlFor="know">Contexto adicional</label> : 'Contexto adicional'}</h3>
          {s.note && <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={remove}>Remover</Button>}
        </div>
      )}

      {s.note ? (
        <div className="grid gap-2">
          <p className="text-sm">{noteText}</p>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <SofiaAvatar size="xs" />Você · usado neste caso ·
            {s.profile
              ? <span className="flex items-center gap-1"><Check className="size-3.5 text-success" aria-hidden />Salvo no perfil dos Hartley<Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => update({ profile: false })}>Desfazer</Button></span>
              : <Button variant="link" size="sm" className="h-auto p-0 text-xs" onClick={() => update({ profile: true })}>Salvar também no perfil dos Hartley</Button>}
          </span>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ai">
            <AureliaMark className="size-3.5" aria-hidden />{anniversaryFact.label} · {anniversaryFact.value}: reforça apresentar a privativa primeiro.
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="link" size="sm" className="h-auto gap-1 p-0 text-xs text-muted-foreground"><Lock className="size-3" />O que não muda ({recommendation.doesNotChange.length})</Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80 text-sm">
                <ul className="grid gap-1.5">{recommendation.doesNotChange.map((d) => <li key={d} className="flex items-start gap-2"><Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />{d}</li>)}</ul>
              </PopoverContent>
            </Popover>
          </p>
          <AnniversaryTone idPrefix="int" />
        </div>
      ) : showEditor ? (
        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); use(); }}>
          <Textarea id="know" rows={2} value={s.noteInput}
            className={cn('min-h-16 resize-none', pending && 'border-warning/60 ring-[3px] ring-warning/15')}
            placeholder="Algo sobre os Hartley que a Aurelia não tem como saber"
            onChange={(e) => { update({ noteInput: e.target.value }); setUnrecognized(false); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); use(); } if (e.key === 'Escape' && !s.noteInput.trim()) { e.preventDefault(); setEditing(false); } }} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs" role="status">
              {unrecognized
                ? 'Nesta demonstração, a Aurelia só reconhece o aniversário dos Hartley. O texto continua no campo.'
                : pending ? <span className="font-medium text-warning">Ainda não usada: use ou descarte antes de revisar.</span>
                  : <span className="text-muted-foreground">Fica neste caso; o pedido original não muda.</span>}
            </span>
            <span className="flex items-center gap-1.5">
              <Button type="button" variant="ghost" size="sm" onClick={drop}>Descartar</Button>
              <Button type="submit" size="sm" variant={s.noteInput.trim() ? 'default' : 'outline'} disabled={!s.noteInput.trim()}>Usar no caso</Button>
            </span>
          </div>
        </form>
      ) : removed && (
        <p className="text-sm text-muted-foreground" role="status">
          Nota removida{s.tone === 'surprise' ? '; a surpresa continua escolhida' : ''}. <Button variant="link" size="sm" className="h-auto p-0" onClick={undoRemove}>Desfazer</Button>
        </p>
      )}
    </section>
  );
}

/* ─── The anniversary in the message: mention it, or keep it as a surprise ─── */
// Shared by the note in Intervenção and the review in Comunicação: changing it in one place changes it everywhere.
export function AnniversaryTone({ idPrefix }: { idPrefix: string }) {
  const { s, update } = useSession();
  if (!s.note) return null;
  return (
    <div className="grid gap-1.5">
      <span id={`${idPrefix}-tone`} className="text-xs text-muted-foreground">Aniversário</span>
      <ToggleGroup type="single" variant="outline" size="sm" value={s.tone} aria-labelledby={`${idPrefix}-tone`} className="w-fit"
        onValueChange={(v) => v && update({ tone: v as Tone })}>
        <ToggleGroupItem value="mention" className="flex-none px-3">Mencionar</ToggleGroupItem>
        <ToggleGroupItem value="surprise" className="flex-none px-3">Guardar como surpresa</ToggleGroupItem>
      </ToggleGroup>
      <span className="text-xs text-muted-foreground">{s.tone === 'mention' ? 'Dá os parabéns e cita o domingo (sugerido).' : 'Não cita a data; avisa a recepção.'}</span>
      {s.tone === 'surprise' && (
        <p className="grid gap-0.5 rounded-md border border-dashed px-3 py-2 text-sm">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><EyeOff className="size-3.5" aria-hidden />Só para a equipe · não vai para o hóspede</span>
          <span>{draft.surpriseNote}</span>
        </p>
      )}
    </div>
  );
}

/* ─── Which alternative opens the message ─── */
// The guest receives both and decides. Choosing here only sets the order in the message: not the boat, not the
// authorization, not a booking. Aurelia's suggestion is marked, never preselected. Shared by Intervenção and the review.
export function HartleyIntent({ idPrefix, labelledBy, label, dense }: { idPrefix: string; labelledBy?: string; label?: string; dense?: boolean }) {
  const { s, update } = useSession();
  const chosen = s.leadChosen || s.send.status !== 'draft';
  return (
    <Alternatives idPrefix={`${idPrefix}-lead`} labelledBy={labelledBy} label={label} dense={dense} options={hartleyOptions()}
      value={chosen ? s.lead : ''} onChange={(v) => update({ lead: v as Lead, leadChosen: true })} />
  );
}

export function HartleyIntervention({ c }: { c: LiveCase; onTab?: (t: DetailTab) => void }) {
  const { s } = useSession();
  // Once the message left the draft, the intervention is a reading of what was decided; the follow-up is in Contexto.
  if (s.send.status !== 'draft') return <HartleyBrief />;
  return (
    <div className="grid gap-5" data-case={c.id}>
      <Decision id="int-choice-q" kind="options">
        <HartleyIntent idPrefix="int" labelledBy="int-choice-q" />
      </Decision>
    </div>
  );
}
