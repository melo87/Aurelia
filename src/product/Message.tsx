// The review of the message, in Comunicação. Order on screen = order of the work:
// intention (the routing and the anniversary, left) → result (the full e-mail, right; stacked in the drawer) →
// review and edit in place → resolve divergences where they are. Sending is the footer's one action.
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, Check, Hourglass, Pencil, Undo2, X } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { buildDraft, draft, hartleyConfirmation, suggestionFor, type DraftParagraph } from '../data/scenario';
import { NOTE_TEXT, useSession, type Edit } from '../session';
import { GuestAvatar, ORDINAL, SofiaAvatar } from './shared';
import type { DetailTab } from './caseui';
import { AnniversaryTone, HartleyIntent, useNote } from './Case';
import { HartleyRecord } from './interventions';
import { AureliaMark } from '@/components/aurelia-mark';

const flat = (p: DraftParagraph) => p.parts.map((x) => x.text).join('');
const isEdited = (e?: Edit) => !!e && e.text !== e.base;
const isStale = (e: Edit | undefined, p: DraftParagraph) => isEdited(e) && e!.base !== flat(p) && !e!.kept;

/* ─── The draft, editable in place, divergences resolved where they are ── */
function Paragraph({ p, n, edit, onEdit, onRevert, onKeep, conflict }: {
  p: DraftParagraph; n: number; edit?: Edit; onEdit: (v: string) => void; onRevert: () => void; onKeep: () => void; conflict: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const current = flat(p);
  const edited = isEdited(edit);
  const value = edited ? edit!.text : current;
  const stale = isStale(edit, p);
  // Aurelia's better wording for this paragraph as it stands; none for the greeting, the signature or her own edit.
  const suggestion = suggestionFor(value);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${el.scrollHeight}px`;
  }, [editing, value]);
  const label = `Editar o ${ORDINAL[n]} parágrafo`;

  return (
    <div id={`para-${p.id}`} className={cn('group/para relative grid gap-2 border-l-2 border-transparent py-1 pl-4', edited && 'border-foreground/70', (conflict || stale) && 'border-warning')}>
      {edited && <span className="absolute top-1.5 -left-[11px]" title="Editado por você"><SofiaAvatar size="sm" className="ring-2 ring-background" /></span>}
      {editing ? (
        <Textarea ref={ref} value={value} autoFocus aria-label={label} lang="en"
          className="min-h-0 resize-none bg-background text-sm leading-relaxed"
          onChange={(ev) => onEdit(ev.target.value)} onBlur={() => setEditing(false)}
          onKeyDown={(ev) => { if (ev.key === 'Escape') (ev.target as HTMLTextAreaElement).blur(); }} />
      ) : (
        <div role="button" tabIndex={0} aria-label={label} lang="en"
          className={cn('relative -mx-2 cursor-text rounded-md px-2 py-1 text-sm leading-relaxed whitespace-pre-line transition-colors outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50', suggestion ? 'pr-28' : 'pr-9')}
          onClick={() => setEditing(true)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setEditing(true); } }}>
          {edited ? edit!.text : p.parts.map((x, j) => x.added
            ? <mark key={j} className="rounded-sm bg-ai-highlight px-0.5 text-foreground underline decoration-ai-accent underline-offset-[3px]">{x.text}</mark>
            : <Fragment key={j}>{x.text}</Fragment>)}
        </div>
      )}
      {/* The tools of a paragraph (20/12, feedback da apresentação): hidden at rest, so the e-mail reads as an e-mail;
          they appear on hover or keyboard focus of the paragraph. On touch screens, with no hover, they stay visible. */}
      {!editing && !suggesting && (
        <span className="absolute top-1.5 right-0 flex items-center gap-0.5 opacity-0 transition-opacity group-hover/para:opacity-100 group-focus-within/para:opacity-100 [@media(hover:none)]:opacity-100">
          {suggestion && (
            <Button type="button" variant="ghost" size="sm" className="h-6 gap-1 rounded-md bg-ai-muted px-1.5 text-xs text-ai hover:bg-ai-muted/70 hover:text-ai [&_svg:not([class*='size-'])]:size-3.5"
              aria-label={`Sugerir melhoria no ${ORDINAL[n]} parágrafo`} title="A Aurelia sugere outra redação para este trecho"
              onClick={() => setSuggesting(true)}>
              <AureliaMark />Melhorar
            </Button>
          )}
          <Button type="button" variant="ghost" size="icon" className="size-6 text-muted-foreground" aria-label={label} title="Editar" onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" />
          </Button>
        </span>
      )}
      {suggesting && suggestion && (
        <div className="grid gap-2 rounded-md border border-ai-border bg-ai-muted/40 p-3" role="group" aria-label="Sugestão da Aurelia">
          <span className="flex items-center gap-1.5 text-xs font-medium text-ai"><AureliaMark className="size-3.5" />Sugestão da Aurelia</span>
          <p lang="en" className="text-sm leading-relaxed whitespace-pre-line">{suggestion}</p>
          <span className="flex gap-2">
            <Button size="sm" variant="outline" className="h-7 gap-1 bg-background" autoFocus
              onClick={() => { onEdit(suggestion); setSuggesting(false); }}><Check className="size-3.5" />Usar sugestão</Button>
            <Button size="sm" variant="ghost" className="h-7 gap-1" onClick={() => setSuggesting(false)}><X className="size-3.5" />Manter o texto</Button>
          </span>
        </div>
      )}
      {edited && !editing && (conflict || stale ? (
        <Alert variant="warning" className="py-2.5" tabIndex={-1}>
          <AlertTriangle />
          <AlertTitle>{conflict ? 'Este parágrafo pode revelar a surpresa' : 'Sua edição é anterior à nova abordagem'}</AlertTitle>
          <AlertDescription>
            <span>{conflict ? 'Você o editou quando a mensagem citava o aniversário.' : 'A Aurelia não reescreve o que você escreveu.'}</span>
            <span className="mt-1 flex gap-2">
              <Button size="sm" variant="outline" className="h-7 bg-background" onClick={onRevert}>Usar o texto da Aurelia</Button>
              <Button size="sm" variant="ghost" className="h-7" onClick={onKeep}>Manter minha edição</Button>
            </span>
          </AlertDescription>
        </Alert>
      ) : (
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          {edit!.kept ? 'Editado e mantido por você' : 'Editado por você'} ·
          <Button variant="link" size="sm" className="h-auto gap-1 p-0 text-xs" onClick={onRevert}><Undo2 className="size-3" />Voltar ao texto da Aurelia</Button>
        </span>
      ))}
    </div>
  );
}

// The confirmation to the Hartleys (11/12, Léo): the Aurelia's draft, editable in place like the first message.
// In the send window it stays in view as it will leave, read-only.
export function ConfirmationDraft() {
  const { s, update } = useSession();
  const edits = s.confirmEdits ?? {};
  if (s.hartleyReply === 'queued') return <div lang="en" className="whitespace-pre-line" data-message-locked>{s.confirmBody}</div>;
  const set = (e: Record<string, Edit>) => update({ confirmEdits: e });
  return (
    <div className="-ml-1 grid gap-1 whitespace-normal">
      {hartleyConfirmation.paragraphs.map((p, i) => (
        <Paragraph key={p.id} p={p} n={i} edit={edits[p.id]} conflict={false}
          onEdit={(v) => set({ ...edits, [p.id]: { text: v, base: flat(p), fromMention: false } })}
          onRevert={() => { const n = { ...edits }; delete n[p.id]; set(n); }}
          onKeep={() => set({ ...edits, [p.id]: { ...edits[p.id], kept: true } })} />
      ))}
    </div>
  );
}

// The state of the draft, read by the review and by the footer that sends it. Every open divergence, in reading order,
// with where it lives. Sending waits for all of them.
export function useHartleyDraft() {
  const { s } = useSession();
  const { note, tone, lead, edits } = s;
  const { pending: pendingNote } = useNote();
  const paragraphs = buildDraft({ note, tone, lead });
  const surprise = note && tone === 'surprise';
  const stale = paragraphs.filter((p) => isStale(edits[p.id], p));
  // Known divergence: Sofia chose the surprise, but kept or left a paragraph she wrote from the version that
  // cited the anniversary. The prototype knows where her text came from; it does not read what she wrote.
  const conflicts = surprise ? paragraphs.filter((p) => isEdited(edits[p.id]) && edits[p.id].fromMention) : [];
  const openConflicts = conflicts.filter((p) => !edits[p.id].kept);
  const keptConflicts = conflicts.filter((p) => edits[p.id].kept);
  const otherStale = stale.filter((p) => !openConflicts.includes(p));
  const nEdited = paragraphs.filter((p) => isEdited(edits[p.id])).length;
  const posOf = (p: DraftParagraph) => ORDINAL[paragraphs.indexOf(p)];
  const pendings = [
    ...(pendingNote ? [{ what: 'nota ainda não usada', target: 'pending-note' }] : []),
    ...paragraphs.filter((p) => openConflicts.includes(p) || otherStale.includes(p)).map((p) => ({
      what: openConflicts.includes(p) ? `o ${posOf(p)} parágrafo pode ainda citar o aniversário` : `o ${posOf(p)} parágrafo é anterior à nova abordagem`,
      target: `para-${p.id}`,
    })),
  ];
  // What the e-mail carries, stated from the text, never from the intent alone.
  const authorship = nEdited === 0 ? 'Texto da Aurelia, sem edições' : nEdited === 1 ? '1 parágrafo seu, o resto da Aurelia' : `${nEdited} parágrafos seus, o resto da Aurelia`;
  return { paragraphs, pendings, openConflicts, keptConflicts, posOf, authorship, pendingNote };
}

export const goToTarget = (id: string) => {
  const el = document.getElementById(id);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  (el?.querySelector<HTMLElement>('[role="alert"]') ?? el?.querySelector<HTMLElement>('[role="button"]') ?? el)?.focus({ preventScroll: true });
};

export function HartleyReview({ expanded, onTab }: { expanded: boolean; onTab: (t: DetailTab) => void }) {
  const { s, update } = useSession();
  const { edits } = s;
  const reduce = useReducedMotion();
  const { submit, discard } = useNote();
  const { paragraphs, openConflicts, pendingNote } = useHartleyDraft();
  const chosen = s.leadChosen;
  // In the send window the message stays in view, as it will leave (Léo, 11/12): read-only, with the countdown and
  // Cancelar envio on the footer. Only once it has left does Comunicação move on to the conversation.
  const locked = s.send.status === 'queued';
  const setEdits = (e: Record<string, Edit>) => update({ edits: e });
  const revert = (id: string) => { const n = { ...edits }; delete n[id]; setEdits(n); };
  const keepEdit = (p: DraftParagraph) => setEdits({ ...edits, [p.id]: { ...edits[p.id], base: flat(p), kept: true } });
  const aureliaChanged = paragraphs.some((p) => p.parts.some((x) => x.added) && !isEdited(edits[p.id]));
  // "Usar a nota" applies it right here; only a note the demo can't read sends her back to Intervenção.
  // The decision taken in Intervenção is read back compactly; changing it stays available, on demand.
  const [changing, setChanging] = useState(false);
  // Entering the review puts the editor first: its top in view, the draft as the protagonist.
  const editorRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!chosen) return;
    // The anchor is the tab strip (Léo, 10/12): the case header scrolls out, the tabs and "Opção selecionada" sit on top.
    const el = editorRef.current;
    const sc = el?.closest<HTMLElement>('[data-case-scroll]');
    const tabs = sc?.querySelector<HTMLElement>('[role="tablist"]');
    if (sc && tabs) sc.scrollTop += tabs.getBoundingClientRect().top - sc.getBoundingClientRect().top - 12;
    else el?.scrollIntoView({ block: 'nearest' });
    editorRef.current?.focus({ preventScroll: true }); // keyboard and screen reader land on the message being reviewed
  }, [chosen]);
  const useNoteHere = () => { if (!submit()) { onTab('intervencao'); setTimeout(() => document.getElementById('know')?.focus(), 200); } };

  return (
    <div className={cn('grid gap-5.5', expanded && 'grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] items-start')}>
      {/* 1 · Intention */}
      <section aria-label="Opção selecionada" className="grid content-start gap-3">
        {/* No "Ver pedido" (Léo, 10/12): the guest's own words are right below, in Histórico. */}
        <h3 className="text-sm font-semibold">Opção selecionada</h3>
        {pendingNote && !locked && (
          <Alert id="pending-note" variant="warning" tabIndex={-1}>
            <AlertTriangle />
            <AlertTitle>Nota ainda não usada</AlertTitle>
            <AlertDescription>
              <span>A mensagem foi escrita sem ela: “{pendingNote.length > 48 ? pendingNote.slice(0, 48).replace(/[\s.,;:]+$/, '') + '…' : pendingNote}”</span>
              <span className="mt-1 flex gap-2">
                <Button size="sm" className="h-7" onClick={useNoteHere}>Usar a nota</Button>
                <Button size="sm" variant="ghost" className="h-7" onClick={discard}>Descartar</Button>
              </span>
            </AlertDescription>
          </Alert>
        )}
        {locked ? <HartleyRecord />
        : chosen && !changing
          ? <HartleyRecord action={<Button variant="link" size="sm" className="-my-1 h-7 shrink-0 px-0" onClick={() => setChanging(true)} aria-expanded={false}>Alterar</Button>} />
          : <>
              <HartleyIntent idPrefix="rev" label="Opções" dense />
              {chosen && <span className="flex justify-end"><Button variant="ghost" size="sm" className="h-7" onClick={() => setChanging(false)} aria-expanded>Concluir</Button></span>}
            </>}
        {!locked && <AnniversaryTone idPrefix="rev" />}
        {s.note && <p className="grid gap-0.5 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><SofiaAvatar size="xs" />Contexto adicional · você</span><span className="text-foreground">{s.noteText || NOTE_TEXT}</span></p>}
      </section>

      {/* 2–4 · Result, review, divergences */}
      <section ref={editorRef} tabIndex={-1} aria-label="Mensagem" className="grid min-w-0 scroll-mt-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 content-start overflow-hidden rounded-lg border">
        <div className="flex items-center justify-between gap-3 px-4 pt-3.5 pb-1">
          <h3 className="text-sm font-semibold">Mensagem</h3>
          {locked
            ? <span className="flex items-center gap-1 text-xs text-muted-foreground" data-sending><Hourglass className="size-3.5" aria-hidden />Na fila de envio</span>
            : <span className="flex items-center gap-1 text-xs text-ai"><AureliaMark className="size-3.5" aria-hidden />Rascunho da Aurelia</span>}
        </div>
        {chosen ? (
          <>
            <dl className="grid grid-cols-[72px_1fr] px-4 text-sm [&>dd]:flex [&>dd]:min-h-11 [&>dd]:items-center [&>dd]:border-b [&>dd]:py-2 [&>dt]:flex [&>dt]:items-center [&>dt]:border-b [&>dt]:py-2 [&>dt]:text-xs [&>dt]:text-muted-foreground">
              <dt>De</dt><dd className="flex items-center gap-2"><SofiaAvatar size="sm" />Sofia Marchetti</dd>
              <dt>Para</dt><dd className="flex items-center gap-2"><GuestAvatar name="James Hartley" size="sm" />James Hartley <span className="text-muted-foreground">· e-mail</span></dd>
              <dt>Assunto</dt><dd className="font-medium" lang="en">{draft.subject}</dd>
            </dl>
            {locked ? <div lang="en" className="px-4 py-4 text-sm leading-relaxed whitespace-pre-line" data-message-locked>{s.send.status === 'queued' ? s.send.body : ''}</div> : <>
            <div className="grid gap-1 px-4 py-4">
              {paragraphs.map((p, i) => (
                <motion.div key={p.id} layout={reduce ? false : 'position'} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
                  <Paragraph p={p} n={i} edit={edits[p.id]} conflict={openConflicts.includes(p)}
                    onEdit={(v) => setEdits({ ...edits, [p.id]: { text: v, base: flat(p), fromMention: (edits[p.id]?.fromMention ?? false) || p.parts.some((x) => x.added), kept: false } })}
                    onRevert={() => revert(p.id)} onKeep={() => keepEdit(p)} />
                </motion.div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t px-4 py-2.5 text-xs text-muted-foreground">
              {aureliaChanged && <span className="flex items-center gap-1.5"><mark className="rounded-sm bg-ai-highlight px-1 text-foreground underline decoration-ai-accent underline-offset-[3px]">Destaque</mark>veio da sua nota · a marcação não vai no e-mail</span>}
              <span>Só você envia mensagens aos hóspedes.</span>
            </div>
            </>}
          </>
        ) : (
          <p className="px-4 pt-2 pb-4 text-sm text-muted-foreground">A Aurelia escreve o rascunho depois que você escolher qual alternativa abre a mensagem.</p>
        )}
      </section>
    </div>
  );
}
