// Hartley's boat, inside the shared case surface (Intervenção). Reading order = the decision:
// Aurelia's analysis (CaseDetails) → the evidence: the two options side by side → what Sofia knows (additional context)
// → how to present them (the routing: one choice, the suggestion marked, never preselected) → the rule next to it.
// The footer carries the one action: Revisar encaminhamento. The message itself is in Comunicação.
import { Fragment, useState, type ReactNode } from 'react';
import { Check, Clock, EyeOff, Lock, Plus, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { anniversaryFact, boatOptions, budgetCapEur, draft, recommendation, type Lead, type Tone } from '../data/scenario';
import { NOTE_TEXT, useSession } from '../session';
import { SofiaAvatar, dayTime, eur, isAnniversaryNote } from './shared';
import type { LiveCase } from './model';
import type { DetailTab } from './caseui';
import { Block, HartleyBrief } from './interventions';

export function Underlined({ text, marks }: { text: string; marks: string[] }) {
  const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\€]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => marks.includes(part)
    ? <mark key={i} className="rounded-sm bg-ai-muted px-0.5 text-foreground underline decoration-ai/40 underline-offset-2">{part}</mark>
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

function Meets({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={cn('flex items-center gap-1.5 text-xs', ok ? 'text-muted-foreground' : 'text-foreground')}>
      {ok ? <Check className="size-3.5 text-success" aria-hidden /> : <X className="size-3.5 text-warning" aria-hidden />}
      <span><span className="sr-only">{ok ? 'Atende: ' : 'Não atende: '}</span>{children}</span>
    </span>
  );
}

// The evidence: the two options against the request, side by side. Reading, not choosing: the guest chooses.
function Options() {
  const [optA, optB] = boatOptions;
  return (
    <section className="grid gap-2" aria-label="Alternativas disponíveis">
      <div className="grid grid-cols-2 gap-2.5">
        {[optA, optB].map((o) => (
          <div key={o.id} className="grid min-w-0 content-start gap-1 rounded-lg border px-3 py-2.5">
            <span className="flex items-baseline justify-between gap-2"><span className="text-xs text-muted-foreground">Opção {o.id} · {o.isPrivate ? 'Privativo' : 'Compartilhado'}</span><span className="tabular-nums text-2xl font-semibold tracking-tight">{eur(o.priceEur)}</span></span>
            {o.isPrivate
              ? <><Meets ok>Privacidade · só os dois</Meets><Meets ok={false}>{eur(o.priceEur - budgetCapEur)} acima da preferência</Meets></>
              : <><Meets ok>Dentro da preferência de preço</Meets><Meets ok={false}>Não é privativo · até 12 pessoas</Meets></>}
            <Separator className="my-0.5" />
            {o.isPrivate
              ? <span className="flex items-center gap-1.5 text-xs font-medium text-warning"><Lock className="size-3.5" aria-hidden />Autorização por escrito</span>
              : <span className="text-xs text-muted-foreground">Confirmação do hóspede</span>}
          </div>
        ))}
      </div>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Clock className="size-3.5" aria-hidden />Pré-reserva gratuita e não vinculante da B até {dayTime(optB.holdUntil!)}.</p>
    </section>
  );
}

// Additional context: what Sofia knows and Aurelia cannot. An annotation with its author, never an edit of the request.
function Note() {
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
    <section className="grid gap-2 border-y py-1.5" aria-label="Contexto adicional">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-baseline gap-2 text-sm font-semibold">{showEditor ? <label htmlFor="know">Contexto adicional</label> : 'Contexto adicional'}
          {!s.note && !showEditor && !removed && <span className="truncate text-sm font-normal text-muted-foreground">Algo que a Aurelia ainda não conhece?</span>}</h3>
        {s.note
          ? <Button variant="ghost" size="sm" className="h-7 text-muted-foreground" onClick={remove}>Remover</Button>
          : !showEditor && <Button variant="outline" size="sm" onClick={() => { setEditing(true); setTimeout(() => document.getElementById('know')?.focus(), 0); }}><Plus />Adicionar</Button>}
      </div>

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
            <Sparkles className="size-3.5" aria-hidden />{anniversaryFact.label} · {anniversaryFact.value}: reforça apresentar a privativa primeiro.
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="link" size="sm" className="h-auto gap-1 p-0 text-xs text-muted-foreground"><Lock className="size-3" />O que não muda ({recommendation.doesNotChange.length})</Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80 text-sm">
                <ul className="grid gap-1.5">{recommendation.doesNotChange.map((d) => <li key={d} className="flex items-start gap-2"><Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />{d}</li>)}</ul>
              </PopoverContent>
            </Popover>
          </p>
        </div>
      ) : showEditor ? (
        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); use(); }}>
          <Textarea id="know" rows={2} value={s.noteInput} aria-invalid={pending ? undefined : undefined}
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

/* ─── The routing: how to present the two options, and the anniversary ─── */
// Shared by Intervenção and the review in Comunicação: changing it in one place changes it everywhere.
export function HartleyIntent({ idPrefix }: { idPrefix: string }) {
  const { s, update } = useSession();
  const chosen = s.leadChosen || s.send.status !== 'draft';
  const options: { v: Lead; title: string; effect: string; suggested?: boolean }[] = [
    { v: 'B', title: 'Apresentar ambas · Privativo primeiro', effect: s.note ? 'Prioriza a privacidade pedida e o aniversário; a B pede autorização por escrito' : 'Prioriza a privacidade pedida; a B pede autorização por escrito', suggested: true },
    { v: 'A', title: 'Apresentar ambas · Compartilhado primeiro', effect: 'Prioriza a preferência de preço; uma resposta curta confirma a A' },
  ];
  return (
    <div className="grid gap-4">
      <RadioGroup id="case-choice" value={chosen ? s.lead : ''} onValueChange={(v) => update({ lead: v as Lead, leadChosen: true })} aria-label="Como apresentar" className="gap-2">
        {options.map((o) => (
          <FieldLabel key={o.v} htmlFor={`${idPrefix}-lead-${o.v}`} className="cursor-pointer bg-background hover:bg-accent/50">
            <Field orientation="horizontal" className="gap-3 !p-2.5">
              <RadioGroupItem value={o.v} id={`${idPrefix}-lead-${o.v}`} aria-label={o.title} />
              <FieldContent className="gap-0.5">
                <FieldTitle className="w-full">{o.title}
                  {o.suggested && <span className="ml-auto flex shrink-0 items-center gap-1 self-start text-xs font-normal whitespace-nowrap text-ai"><Sparkles className="size-3" aria-hidden />Sugerida</span>}
                </FieldTitle>
                <FieldDescription className="text-xs">{o.effect}</FieldDescription>
              </FieldContent>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
      {s.note && (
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
      )}
    </div>
  );
}

export function HartleyIntervention({ c }: { c: LiveCase; onTab?: (t: DetailTab) => void }) {
  const { s } = useSession();
  // Once the message left the draft, the intervention is a reading of what was decided; the follow-up is in Contexto.
  if (s.send.status !== 'draft') return <HartleyBrief />;
  return (
    <div className="grid gap-5" data-case={c.id}>
      <Options />
      <Note />
      <Block label="Como avançar">
        <HartleyIntent idPrefix="int" />
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground"><Lock className="mt-0.5 size-3 shrink-0" aria-hidden />O hóspede escolhe; nada é reservado antes da resposta. A B exige autorização por escrito e revalidação de disponibilidade; a A, a confirmação do hóspede.</p>
      </Block>
    </div>
  );
}

