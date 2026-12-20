// Hartley's boat, inside the shared case surface (Intervenção). Reading order = the decision:
// Aurelia's analysis (CaseDetails) → what Sofia knows (additional context, one line until used) → which alternative
// opens the message: two cards with the evidence and the choice together, the suggestion marked, never preselected.
// The footer carries the recipient and the one action: Revisar mensagem. The message itself is in Comunicação.
import { Fragment, useState } from 'react';
import { Check, EyeOff, Plus, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { draft, type Lead, type Tone } from '../data/scenario';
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
  // Text typed and not confirmed is simply not used (20/12, Léo): nothing blocks the review over it.
  const pending = '';
  void text;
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

// Additional context: what Sofia knows and Aurelia cannot (20/12, Léo: one simple operation). Empty, one link
// (+ Contexto adicional) opens a field; one button confirms it, and the Aurelia redoes the summary and the suggestion
// with it. Used, the text stays with its author and an Editar link. Nothing else lives here: how the message treats
// the anniversary is decided in the message itself (Comunicação).
export function Note({ inline }: { inline?: boolean } = {}) {
  const { s, update } = useSession();
  const { submit } = useNote();
  const [editing, setEditing] = useState(false);
  const [working, setWorking] = useState(false);
  const [updated, setUpdated] = useState(false);
  const noteText = s.note ? (s.noteText || NOTE_TEXT) : s.context;
  const used = s.note || !!s.context;
  const showEditor = !used && (editing || !!s.noteInput);
  const confirm = () => {
    if (!s.noteInput.trim() || working) return;
    // The Aurelia rereads the case with it: a short beat, then the summary and the suggestion change in place.
    // Any text is accepted; the anniversary is the one fact this demonstration acts on in the message.
    const text = s.noteInput.trim();
    setWorking(true);
    window.setTimeout(() => {
      if (isAnniversaryNote(text)) { submit(); update({ context: undefined }); } else update({ context: text, noteInput: '' });
      setWorking(false); setEditing(false); setUpdated(true); window.setTimeout(() => setUpdated(false), 4000);
    }, 900);
  };
  const edit = () => { update({ note: false, context: undefined, noteInput: noteText ?? '' }); setEditing(true); setTimeout(() => document.getElementById('know')?.focus(), 0); };

  return (
    <section className={cn('grid gap-2', !inline && 'border-b pb-2.5', inline && (used || showEditor ? 'basis-full' : 'ml-auto'))} aria-label="Contexto adicional">
      {!used && !showEditor ? (
        <Button variant="link" size="sm" className="h-auto justify-self-end p-0 text-foreground hover:text-foreground/70 hover:no-underline" onClick={() => { setEditing(true); setTimeout(() => document.getElementById('know')?.focus(), 0); }}><Plus />Contexto adicional</Button>
      ) : (
        <div className="flex min-h-7 items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-sm font-medium"><UserRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />{showEditor ? <label htmlFor="know">Contexto adicional</label> : 'Contexto adicional'}</h3>
          {used && <Button variant="link" size="sm" className="h-auto p-0 text-xs text-muted-foreground" onClick={edit}>Editar</Button>}
        </div>
      )}

      {used ? (
        <div className="grid gap-1.5">
          <p className="text-sm">{noteText}</p>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground" role="status">
            <SofiaAvatar size="xs" />Você
            {updated && <span className="flex items-center gap-1 text-ai"><Check className="size-3.5" aria-hidden />Resumo e sugestão atualizados</span>}
          </span>
        </div>
      ) : showEditor && (
        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); confirm(); }}>
          <Textarea id="know" rows={2} value={s.noteInput} disabled={working}
            className="min-h-16 resize-none"
            placeholder="Algo sobre os Hartley que a Aurelia não tem como saber"
            onChange={(e) => update({ noteInput: e.target.value })}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); confirm(); } if (e.key === 'Escape' && !s.noteInput.trim()) { e.preventDefault(); setEditing(false); } }} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground" role="status">
              {working ? <span className="flex items-center gap-1.5 text-ai"><Spinner className="size-3.5" />A Aurelia está refazendo o resumo e a sugestão</span>
                : null}
            </span>
            <Button type="submit" size="sm" className="gap-1.5" disabled={!s.noteInput.trim() || working}><AureliaMark className="size-3.5" />Confirmar</Button>
          </div>
        </form>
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
