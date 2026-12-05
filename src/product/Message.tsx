// The message as an editor inside the platform. Order on screen = order of the work:
// 1 orient (approach, left) → 2 observe the result (draft, right of it) → 3 review/edit in place →
// 4 resolve divergences where they are → 5 send, from the footer of the message itself.
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, ArrowLeft, ArrowRight, EyeOff, Languages, Pencil, Send, Undo2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldLegend, FieldSet, FieldTitle } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { buildDraft, draft, type DraftParagraph, type Lead, type Tone } from '../data/scenario';
import { PATHS, SEND_WINDOW_S, useSession, type Edit } from '../session';
import { AureliaAvatar, GuestAvatar, ORDINAL, SofiaAvatar, eur } from './shared';
import { CaseHeader, DeadlineBadges } from './Case';

const flat = (p: DraftParagraph) => p.parts.map((x) => x.text).join('');
const isEdited = (e?: Edit) => !!e && e.text !== e.base;
const isStale = (e: Edit | undefined, p: DraftParagraph) => isEdited(e) && e!.base !== flat(p) && !e!.kept;

/* ─── 1 · Orient: the approach ─────────────────────────────────────────────── */
function Choice<T extends string>({ name, legend, value, onChange, options }: {
  name: string; legend: string; value: T; onChange: (v: T) => void;
  options: { v: T; aria: string; title: ReactNode; aside?: string; suggested?: boolean; effect: string }[];
}) {
  return (
    <FieldSet className="gap-2">
      <FieldLegend variant="label" className="mb-0 text-xs font-medium text-muted-foreground">{legend}</FieldLegend>
      <RadioGroup value={value} onValueChange={(v) => onChange(v as T)} aria-label={legend} className="gap-2">
        {options.map((o) => (
          <FieldLabel key={o.v} htmlFor={`${name}-${o.v}`} className="cursor-pointer bg-background hover:bg-accent/50">
            <Field orientation="horizontal" className="gap-3 !p-3">
              <RadioGroupItem value={o.v} id={`${name}-${o.v}`} aria-label={o.aria} />
              <FieldContent className="gap-1">
                <FieldTitle className="w-full whitespace-nowrap">
                  {o.title}
                  {o.suggested && <Badge variant="ai" className="h-5 px-1.5 font-normal">Sugestão</Badge>}
                  {o.aside && <span className="tabular ml-auto font-semibold">{o.aside}</span>}
                </FieldTitle>
                <FieldDescription className="text-xs">{o.effect}</FieldDescription>
              </FieldContent>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}

/* ─── 2–4 · The draft, editable in place, divergences resolved where they are ── */
function Paragraph({ p, n, edit, onEdit, onRevert, onKeep, conflict }: {
  p: DraftParagraph; n: number; edit?: Edit; onEdit: (v: string) => void; onRevert: () => void; onKeep: () => void; conflict: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const current = flat(p);
  const edited = isEdited(edit);
  const value = edited ? edit!.text : current;
  const stale = isStale(edit, p);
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
          className="min-h-0 resize-none bg-background text-[15px] leading-relaxed"
          onChange={(ev) => onEdit(ev.target.value)} onBlur={() => setEditing(false)}
          onKeyDown={(ev) => { if (ev.key === 'Escape') (ev.target as HTMLTextAreaElement).blur(); }} />
      ) : (
        <div role="button" tabIndex={0} aria-label={label} lang="en"
          className="relative -mx-2 cursor-text rounded-md px-2 py-1 pr-9 text-[15px] leading-relaxed whitespace-pre-line transition-colors outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          onClick={() => setEditing(true)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); setEditing(true); } }}>
          {edited ? edit!.text : p.parts.map((x, j) => x.added
            ? <mark key={j} className="rounded-sm bg-ai-muted px-0.5 text-foreground">{x.text}</mark>
            : <Fragment key={j}>{x.text}</Fragment>)}
          <Pencil className="absolute top-2 right-2 size-3.5 text-muted-foreground opacity-30 transition-opacity group-hover/para:opacity-100 group-focus-within/para:opacity-100" aria-hidden />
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

export function MessageView({ onSend, pendingNote, onUseNote, onDiscardNote }: {
  onSend: () => void; pendingNote: string; onUseNote: () => void; onDiscardNote: () => void;
}) {
  const { s: sess, update } = useSession();
  const { note, tone, lead, edits } = sess;
  const setEdits = (e: Record<string, Edit>) => update({ edits: e });
  const paragraphs = buildDraft({ note, tone, lead });
  const reduce = useReducedMotion();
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
  // Every open divergence, in reading order, with where it lives. Sending waits for all of them.
  const pendings = [
    ...(pendingNote ? [{ what: 'nota ainda não usada', target: 'pending-note-draft' }] : []),
    ...paragraphs.filter((p) => openConflicts.includes(p) || otherStale.includes(p)).map((p) => ({
      what: openConflicts.includes(p) ? `o ${posOf(p)} parágrafo pode ainda citar o aniversário` : `o ${posOf(p)} parágrafo é anterior à nova abordagem`,
      target: `para-${p.id}`,
    })),
  ];
  const unresolved = pendings.length;
  const aureliaChanged = paragraphs.some((p) => p.parts.some((x) => x.added) && !isEdited(edits[p.id]));

  const goTo = (id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    (el?.querySelector<HTMLElement>('[role="alert"]') ?? el?.querySelector<HTMLElement>('[role="button"]') ?? el)?.focus({ preventScroll: true });
  };
  const revert = (id: string) => { const n = { ...edits }; delete n[id]; setEdits(n); };
  const keepEdit = (p: DraftParagraph) => setEdits({ ...edits, [p.id]: { ...edits[p.id], base: flat(p), kept: true } });
  const trySend = () => {
    if (unresolved > 0) { goTo(pendings[0].target); return; }
    onSend();
  };
  // What the e-mail carries, stated from the text, never from the intent alone.
  const authorship = nEdited === 0 ? 'Texto da Aurelia, sem edições' : nEdited === 1 ? '1 parágrafo seu, o resto da Aurelia' : `${nEdited} parágrafos seus, o resto da Aurelia`;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <CaseHeader title="Mensagem para os Hartley"
        status={<><Badge variant="warning"><span className="size-1.5 rounded-full bg-warning" aria-hidden />Revisar e enviar</Badge><DeadlineBadges /></>}
        actions={<Button variant="outline" size="sm" asChild><Link to={PATHS.case}><ArrowLeft />Voltar ao caso</Link></Button>} />

      {/* Two columns that fill the screen: each scrolls on its own, so the send bar never covers the e-mail. */}
      <div className="grid min-h-0 flex-1 grid-cols-[320px_minmax(0,1fr)] gap-6 px-8 pb-6">
        {/* 1 · Intention */}
        <aside aria-label="Abordagem" className="-m-1 grid min-h-0 content-start gap-3 overflow-y-auto p-1">
          {pendingNote && (
            <Alert id="pending-note-draft" variant="warning" tabIndex={-1}>
              <AlertTriangle />
              <AlertTitle>Nota ainda não usada</AlertTitle>
              <AlertDescription>
                <span>A mensagem foi escrita sem ela: “{pendingNote.length > 48 ? pendingNote.slice(0, 48).replace(/[\s.,;:]+$/, '') + '…' : pendingNote}”</span>
                <span className="mt-1 flex gap-2">
                  <Button size="sm" className="h-7" onClick={onUseNote}>Usar a nota</Button>
                  <Button size="sm" variant="ghost" className="h-7" onClick={onDiscardNote}>Descartar</Button>
                </span>
              </AlertDescription>
            </Alert>
          )}
          <Card className="gap-4 py-4">
            <CardHeader className="px-4">
              <CardTitle>Abordagem</CardTitle>
              <CardDescription className="flex items-center gap-1 text-xs">Cada escolha reescreve o rascunho<ArrowRight className="size-3" aria-hidden /></CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 px-4">
              <Choice<Lead> name="lead" legend="Começar por" value={lead} onChange={(v) => update({ lead: v })} options={[
                { v: 'B', aria: 'B · privativo, €1.400', title: <>B · Privativo</>, aside: eur(1400), suggested: true, effect: 'Acima da preferência; pede autorização por escrito' },
                { v: 'A', aria: 'A · compartilhado, €700', title: <>A · Compartilhado</>, aside: eur(700), effect: 'Dentro da preferência; uma resposta curta confirma' },
              ]} />
              {note && (
                <>
                  <Separator />
                  <Choice<Tone> name="tone" legend="Aniversário" value={tone} onChange={(v) => update({ tone: v })} options={[
                    { v: 'mention', aria: 'Mencionar', title: 'Mencionar', suggested: true, effect: 'Dá os parabéns e cita o domingo' },
                    { v: 'surprise', aria: 'Guardar como surpresa', title: 'Guardar como surpresa', effect: 'Não cita a data; avisa a recepção' },
                  ]} />
                  {surprise && (
                    <div className="grid gap-1 rounded-md border border-dashed p-3 text-sm">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><EyeOff className="size-3.5" aria-hidden />Só para a equipe · não vai para o hóspede</span>
                      <span>{draft.surpriseNote}</span>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </aside>

        {/* 2–5 · Result, review, divergences, send */}
        <Card className="min-h-0 gap-0 overflow-hidden py-0" aria-label="Mensagem">
          <dl className="grid grid-cols-[84px_1fr] items-center text-sm [&>dd]:border-b [&>dd]:py-2.5 [&>dt]:border-b [&>dt]:py-2.5 [&>dt]:pl-5 [&>dt]:text-muted-foreground">
            <dt>Para</dt><dd className="flex items-center gap-2 pr-5"><GuestAvatar name="James Hartley" size="sm" />James Hartley <span className="text-muted-foreground">· e-mail</span></dd>
            <dt>De</dt>
            <dd className="flex items-center gap-2 pr-5"><SofiaAvatar size="sm" />Sofia Marchetti
              <Badge variant="ai" className="ml-auto font-normal"><AureliaAvatar size="xs" className="-ml-1" />Rascunho da Aurelia</Badge>
            </dd>
            <dt>Assunto</dt><dd className="pr-5 font-medium" lang="en">{draft.subject}</dd>
          </dl>

          <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid gap-1 px-6 py-5">
            {paragraphs.map((p, i) => (
              <motion.div key={p.id} layout={reduce ? false : 'position'} transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}>
                <Paragraph p={p} n={i} edit={edits[p.id]} conflict={openConflicts.includes(p)}
                  onEdit={(v) => setEdits({ ...edits, [p.id]: { text: v, base: flat(p), fromMention: (edits[p.id]?.fromMention ?? false) || p.parts.some((x) => x.added), kept: false } })}
                  onRevert={() => revert(p.id)} onKeep={() => keepEdit(p)} />
              </motion.div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 pb-4 text-xs text-muted-foreground">
            {aureliaChanged && <span className="flex items-center gap-1.5"><mark className="rounded-sm bg-ai-muted px-1 text-foreground">Destaque</mark>veio da sua nota · a marcação não vai no e-mail</span>}
            <span className="flex items-center gap-1.5"><Languages className="size-3.5" aria-hidden />Em inglês, o idioma dos hóspedes</span>
          </div>
          </div>

          <footer className="flex shrink-0 items-center gap-4 border-t bg-muted/30 px-5 py-3">
            <div className="grid min-w-0 flex-1 gap-0.5 text-sm" id="send-summary">
              {pendings.length > 0 ? (
                <span className="flex items-start gap-2 font-medium text-warning" role="status">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>Antes de enviar: {pendings[0].what}{pendings.length > 1 && ` e mais ${pendings.length - 1}`}.</span>
                </span>
              ) : keptConflicts.length > 0 ? (
                <span className="text-warning">O {keptConflicts.map(posOf).join(' e o ')} parágrafo é seu, da versão com o aniversário. A Aurelia não o revisou.</span>
              ) : (
                <span className="font-medium">{authorship}</span>
              )}
              <span className="text-xs text-muted-foreground">{pendings.length > 0 ? 'Enviar fica disponível quando não houver pendências.' : `Sai ${SEND_WINDOW_S} s depois, com opção de cancelar. Depois, a Aurelia acompanha a resposta.`}</span>
            </div>
            {/* With something open, the way forward is to resolve it: the send button is plainly unavailable, and the
                action next to it goes to the first open item. */}
            {unresolved > 0 && (
              <Button variant="outline" onClick={() => goTo(pendings[0].target)} className="border-warning/50 bg-background text-warning hover:bg-warning-muted hover:text-warning">
                Ir para a pendência{pendings.length > 1 ? ` (1 de ${pendings.length})` : ''}<ArrowRight />
              </Button>
            )}
            <Button onClick={trySend} disabled={unresolved > 0} aria-describedby="send-summary"><Send />Enviar para James Hartley</Button>
          </footer>
        </Card>
      </div>
    </div>
  );
}
