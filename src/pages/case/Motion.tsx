// Motion explicativo: substitui os marcadores numerados. Duas demonstrações, cada uma sobre um recorte real:
// 1. Risco × urgência: destaca uma região de cada vez, apaga o resto e escreve a anotação ao lado do que explica.
// 2. Intenção antes do resultado: a escolha de abordagem e a mudança correspondente na mensagem, lado a lado.
// Toca uma vez quando entra na tela; em repouso (e sem movimento) fica a composição estática completa.
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { Mail, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TableCell, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import { buildDraft, draft, type Lead, type Tone } from '../../data/scenario';
import { CaseRow, CasesTable, TODAY, type Spot } from './CasesDemo';
import { AureliaMark } from '@/components/aurelia-mark';

const EASE = [0.22, 1, 0.36, 1] as const;

// Plays a list of steps once, the first time the figure is mostly on screen, and ends on the last step (the
// complete static composition). One demonstration at a time on the page: if another one is playing, this one
// waits at rest instead of starting too. Never under reduced motion.
let playingNow: symbol | null = null;
function useSequence(count: number, dwell: number) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const me = useRef(Symbol('demo'));
  const [step, setStep] = useState(count - 1);
  const [playing, setPlaying] = useState(false);
  const timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = []; if (playingNow === me.current) playingNow = null; setPlaying(false); };
  const play = () => {
    stop();
    if (reduce) { setStep(count - 1); return; }
    playingNow = me.current; setPlaying(true); setStep(0);
    timers.current = Array.from({ length: count - 1 }, (_, i) => window.setTimeout(() => {
      setStep(i + 1); if (i + 1 === count - 1) stop();
    }, dwell * (i + 1)));
  };
  useEffect(() => {
    const el = ref.current; if (!el || reduce) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !playingNow) { play(); io.disconnect(); }
    }, { threshold: 0.7 });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);
  const go = (s: number) => { stop(); setStep(s); };
  return { ref, step, playing, play, go };
}

// The annotation layer: gray paper with a hairline, never a colour of the product, always beside what it explains.
export function Note({ children, kicker, caret = 'left', className }: { children: ReactNode; kicker?: string; caret?: 'left' | 'right' | 'side' | 'none'; className?: string }) {
  return (
    <span className={cn('relative block rounded-md border border-annotation-line/40 bg-annotation px-3 py-2 text-sm leading-snug text-annotation-foreground shadow-sm', className)}>
      {caret !== 'none' && <span aria-hidden className={cn('absolute size-2.5 rotate-45 border-annotation-line/40 bg-annotation', caret === 'side' ? 'top-3 -left-[5px] border-b border-l' : caret === 'left' ? '-top-[5px] left-5 border-t border-l' : '-top-[5px] right-5 border-t border-l')} />}
      {kicker && <span className="mb-0.5 block text-xs font-medium text-muted-foreground">{kicker}</span>}
      {children}
    </span>
  );
}

// An annotation row that opens under the row it explains, its caret on the column it points at.
function NoteRow({ show, align, kicker, children }: { show: boolean; align: 'kind' | 'due'; kicker: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <TableRow className="border-0 hover:bg-transparent">
      <TableCell colSpan={5} className="p-0">
        <AnimatePresence initial={false}>
          {show && (
            <motion.div key="n" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: EASE }} className="overflow-hidden">
              <div className={cn('flex px-4 pt-1 pb-3', align === 'due' ? 'justify-end' : 'pl-4')}>
                <Note kicker={kicker} caret={align === 'due' ? 'right' : 'left'} className="max-w-[340px] whitespace-normal">{children}</Note>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </TableCell>
    </TableRow>
  );
}

const RISK_STEPS = ['O turno', 'Risco', 'Urgência', 'Risco e urgência'] as const;

export function RiskDemo({ controls }: { controls?: boolean }) {
  const { ref, step, playing, play, go } = useSequence(RISK_STEPS.length, 3200);
  const [nk, ok] = [TODAY.find((c) => c.id === 'nakamura')!, TODAY.find((c) => c.id === 'okafor')!];
  const spot: Spot = step === 1 ? [{ row: nk.id, cell: 'kind' }] : step === 2 ? [{ row: ok.id, cell: 'due' }] : step === 3 ? [{ row: nk.id, cell: 'kind' }, { row: ok.id, cell: 'due' }] : [];
  return (
    <div ref={ref} className="grid gap-4">
      <Stepper steps={RISK_STEPS} step={step} go={go} playing={playing} play={play} controls={controls} />
      <CasesTable>
        {TODAY.map((c) => (
          <Fragment key={c.id}>
            <CaseRow c={c} spot={spot} />
            {c.id === 'nakamura' && (
              <NoteRow show={step === 1 || step === 3} align="kind" kicker="Risco · natureza do caso">
                Só segurança recebe cor e vai ao topo, mesmo com prazo posterior ao do caso seguinte.
              </NoteRow>
            )}
            {c.id === 'okafor' && (
              <NoteRow show={step === 2 || step === 3} align="due" kicker="Urgência · tempo">
                Abaixo de 3 h, o prazo passa a âmbar. A natureza do caso não muda.
              </NoteRow>
            )}
          </Fragment>
        ))}
      </CasesTable>
    </div>
  );
}

function Stepper({ steps, step, go, playing, play, controls }: { steps: readonly string[]; step: number; go: (s: number) => void; playing: boolean; play: () => void; controls?: boolean }) {
  if (!controls) return (
    <div className="flex items-center justify-end">
      <Button variant="ghost" size="sm" onClick={play} disabled={playing} className="text-muted-foreground"><RotateCcw />{playing ? steps[step] : 'Rever a demonstração'}</Button>
    </div>
  );
  return (
    <div className="flex items-center justify-between gap-4">
      <ToggleGroup type="single" variant="outline" size="sm" value={String(step)} onValueChange={(v) => v && go(Number(v))} aria-label="Etapa da demonstração">
        {steps.map((s, i) => <ToggleGroupItem key={s} value={String(i)} className="px-3 text-xs">{s}</ToggleGroupItem>)}
      </ToggleGroup>
      <Button variant="ghost" size="sm" onClick={play} disabled={playing} className="text-muted-foreground"><RotateCcw />{playing ? 'Reproduzindo' : 'Rever'}</Button>
    </div>
  );
}

// ─── Intenção antes do resultado ─────────────────────────────────────────────
type Approach = { lead: Lead; tone: Tone };
const APPROACH_STEPS: { label: string; a: Approach }[] = [
  { label: 'Sugestão da Aurelia', a: { lead: 'B', tone: 'mention' } },
  { label: 'Guardar a surpresa', a: { lead: 'B', tone: 'surprise' } },
  { label: 'Compartilhado primeiro', a: { lead: 'A', tone: 'surprise' } },
  { label: 'De volta à sugestão', a: { lead: 'B', tone: 'mention' } },
];

function noteFor(prev: Approach, next: Approach): { at: string; kicker: string; text: string } | null {
  if (prev.tone !== next.tone) return next.tone === 'mention'
    ? { at: 'welcome', kicker: 'Mencionar', text: 'Os parabéns entram na saudação e no Privativo, marcados como texto da Aurelia.' }
    : { at: 'welcome', kicker: 'Guardar como surpresa', text: 'A data sai da mensagem. A recepção recebe uma nota interna para a chegada.' };
  if (prev.lead !== next.lead) return { at: next.lead === 'A' ? 'optA' : 'optB', kicker: `${next.lead === 'A' ? 'Compartilhado' : 'Privativo'} primeiro`, text: 'A ordem das opções acompanha a escolha. O conteúdo de cada opção não muda.' };
  return null;
}

// `essential` keeps only what the approach changes (greeting, welcome, the two options); the rest is elided.
const ESSENTIAL = new Set(['greeting', 'welcome', 'optA', 'optB']);

export function ApproachDemo({ controls, essential }: { controls?: boolean; essential?: boolean }) {
  const reduce = useReducedMotion();
  const seq = useSequence(APPROACH_STEPS.length, 3000);
  const [manual, setManual] = useState<Approach | null>(null);
  const a = manual ?? APPROACH_STEPS[seq.step].a;
  const prev = useRef<Approach>(a);
  const [note, setNote] = useState<ReturnType<typeof noteFor>>(null);
  useEffect(() => {
    const n = noteFor(prev.current, a);
    if (n) setNote(n);
    prev.current = a;
  }, [a.lead, a.tone]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (patch: Partial<Approach>) => setManual({ ...a, ...patch });
  const replay = () => { setManual(null); setNote(null); seq.play(); };
  const all = buildDraft({ note: true, tone: a.tone, lead: a.lead });
  // Elided runs collapse into one "…" row, so the reader sees that the message goes on.
  const paragraphs = essential
    ? all.reduce<typeof all>((acc, p) => ESSENTIAL.has(p.id) ? [...acc, p] : acc.at(-1)?.id.startsWith('gap') ? acc : [...acc, { id: `gap-${p.id}`, parts: [{ text: '…' }] }], [])
    : all;

  return (
    <div ref={seq.ref} className="grid gap-4">
      <Stepper steps={APPROACH_STEPS.map((s) => s.label)} step={manual ? -1 : seq.step} go={(s) => { setManual(null); seq.go(s); }} playing={seq.playing} play={replay} controls={controls} />
      <div className="grid grid-cols-[300px_minmax(0,1fr)] items-start gap-6">
        {/* A intenção: os mesmos controles do produto, nas mesmas palavras. */}
        <section aria-label="Abordagem" className="grid gap-5 rounded-xl border bg-card p-5 shadow-sm">
          <h4 className="text-sm font-semibold">Abordagem</h4>
          <Choice label="Apresentar primeiro" value={a.lead} onChange={(v) => set({ lead: v as Lead })}
            options={[['B', 'Privativo'], ['A', 'Compartilhado']]} suggested="B" />
          <Choice label="Aniversário de 10 anos" value={a.tone} onChange={(v) => set({ tone: v as Tone })}
            options={[['mention', 'Mencionar'], ['surprise', 'Surpresa']]} suggested="mention" />
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground"><AureliaMark className="mt-0.5 size-3 shrink-0 text-ai" aria-hidden />Sugestão da Aurelia: abrir pelo Privativo e mencionar a data, com base na nota da Sofia.</p>
        </section>

        {/* O resultado: a mensagem, com a anotação na margem, na altura do parágrafo que mudou. */}
        <section aria-label="Mensagem ao hóspede" className="overflow-hidden rounded-xl border bg-card shadow-sm">
          <div className="flex items-center gap-2 border-b px-5 py-3 text-sm">
            <Mail className="size-4 text-muted-foreground" aria-hidden />
            <span className="text-muted-foreground">Para</span><span className="font-medium">{draft.to}</span>
            <span className="text-muted-foreground">·</span><span className="truncate text-muted-foreground">{draft.subject}</span>
          </div>
          <LayoutGroup>
            <div className="grid gap-3 px-5 py-4 text-sm leading-relaxed">
              {paragraphs.map((p) => (
                <motion.div key={p.id} layout={reduce ? false : 'position'} transition={{ duration: 0.36, ease: EASE }}
                  className="grid grid-cols-[minmax(0,1fr)_210px] items-start gap-5">
                  <p className={cn('whitespace-pre-line', p.id.startsWith('gap') && 'text-muted-foreground')}>
                    {p.parts.map((part, i) => part.added
                      ? <span key={`${i}-${a.tone}-${a.lead}`} className="explain-mark">{part.text}</span>
                      : <span key={i}>{part.text}</span>)}
                  </p>
                  <span className="relative block self-stretch">
                    <span className="explain-note absolute inset-x-0 top-0 z-10 block" data-show={note?.at === p.id}>
                      {note?.at === p.id && <Note kicker={note.kicker} caret="side" className="text-xs">{note.text}</Note>}
                    </span>
                  </span>
                </motion.div>
              ))}
            </div>
          </LayoutGroup>
          <AnimatePresence initial={false}>
            {a.tone === 'surprise' && (
              <motion.div key="s" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE }} className="overflow-hidden">
                <p className="border-t bg-muted/50 px-5 py-3 text-xs text-muted-foreground"><span className="font-medium text-foreground">Vai para a recepção, não para o hóspede · </span>{draft.surpriseNote.replace('Nota de chegada para a recepção: ', '')}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  );
}

function Choice({ label, value, onChange, options, suggested }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; suggested: string }) {
  return (
    <div className="grid gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <ToggleGroup type="single" variant="outline" size="sm" value={value} onValueChange={(v) => v && onChange(v)} className="w-full">
        {options.map(([v, l]) => (
          <ToggleGroupItem key={v} value={v} className="flex-1 gap-1 text-xs">
            {l}{v === suggested && <AureliaMark className="size-3 text-ai" aria-label="sugerido pela Aurelia" />}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
