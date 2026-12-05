// The Hartley case as a decision workspace.
// Reading order = the decision: the conflict → the alternatives against the request → what Sofia knows (cause) →
// what Aurelia suggests (effect) → the next action. Properties, limits and history sit in the side panel.
import { Fragment, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight, Check, Clock, FileText, Lock, Mail, User, X, XCircle,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import {
  anniversaryFact, boatOptions, budgetCapEur, guestRequest, recommendation, relied,
} from '../data/scenario';
import { NOTE_TEXT, PATHS, useSession } from '../session';
import { AureliaAvatar, SofiaAvatar, dayTime, eur } from './shared';
import { useCases } from './model';
import { CaseSide, CaseTitle, KeyFacts, Synthesis } from './CaseDetails';

/* ─── Header shared by every view of the Hartley workspace: the same title and key facts as the details panel ─── */
export function WorkspaceHeader({ title, actions }: { title?: string; actions?: ReactNode }) {
  const { byId } = useCases();
  const c = byId('hartley')!;
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-8 pt-5 pb-4">
      <CaseTitle c={c} as="h1" title={title} />
      <div className="flex items-start gap-3">
        {actions && <div className="flex shrink-0 items-center gap-2 pt-1">{actions}</div>}
        <KeyFacts c={c} className="w-[600px]" />
      </div>
    </header>
  );
}

function Underlined({ text, marks }: { text: string; marks: string[] }) {
  const re = new RegExp(`(${marks.map((m) => m.replace(/[.*+?^${}()|[\]\\€]/g, '\\$&')).join('|')})`, 'g');
  return <>{text.split(re).map((part, i) => marks.includes(part)
    ? <mark key={i} className="rounded-sm bg-ai-muted px-0.5 text-foreground underline decoration-ai/40 underline-offset-2">{part}</mark>
    : <Fragment key={i}>{part}</Fragment>)}</>;
}

// The source behind a claim, one click away: the guest's own words, with what Aurelia relied on.
export function RequestPopover({ children, variant = 'outline' }: { children: ReactNode; variant?: 'outline' | 'ghost' | 'secondary' }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant={variant} size="sm" className="h-7 gap-1.5 px-2 text-xs font-normal">{children}</Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[26rem] text-sm">
        <div className="grid gap-3">
          <p className="flex items-center gap-2 font-medium"><Mail className="size-4" aria-hidden />Pedido original <span className="font-normal text-muted-foreground">· James Hartley, seg 16:02</span></p>
          <blockquote lang="en" className="border-l-2 pl-3 leading-relaxed"><Underlined text={guestRequest} marks={relied} /></blockquote>
          <p className="text-xs text-muted-foreground">Em destaque, o que a Aurelia usou. Em inglês, como recebido.</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ─── Decision view ─────────────────────────────────────────────────────────── */
function Meets({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={cn('flex items-center gap-1.5', !ok && 'font-medium text-warning')}>
      {ok ? <Check className="size-4 text-success" aria-hidden /> : <X className="size-4" aria-hidden />}
      <span><span className="sr-only">{ok ? 'Atende: ' : 'Não atende: '}</span>{children}</span>
    </span>
  );
}

export function CaseView({ unrecognized, onSubmitNote, onDiscardNote, setText }: {
  unrecognized: boolean; onSubmitNote: () => void; onDiscardNote: () => void; setText: (v: string) => void;
}) {
  const { s: sess, update } = useSession();
  const live = useCases().byId('hartley')!;
  const { note, profile } = sess;
  const text = sess.noteInput;
  const noteText = sess.noteText || NOTE_TEXT;
  const [optA, optB] = boatOptions;
  const pendingNote = !note && text.trim().length > 0;
  // Removing the note never rewrites a decision she already took: the approach (mention or surprise) stays as she
  // left it, and the removal itself can be undone in place, like saving to the profile.
  const [removed, setRemoved] = useState<{ noteText: string; profile: boolean } | null>(null);
  const remove = () => { setRemoved({ noteText, profile }); update({ note: false, profile: false }); };
  const undoRemove = () => { if (removed) update({ note: true, noteText: removed.noteText, profile: removed.profile }); setRemoved(null); };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-h-0 flex-col">
       <div className="min-h-0 flex-1 overflow-y-auto">
        <WorkspaceHeader />

        <div className="grid gap-5 px-8 pb-8">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1"><Synthesis c={live} /></div>
            <RequestPopover><FileText className="size-3.5" />Pedido original</RequestPopover>
          </div>

          <Card className="gap-0 py-0">
            <CardHeader className="border-b px-5 py-3.5 [.border-b]:pb-3.5">
              <CardTitle>Alternativas</CardTitle>
              <CardAction className="self-center"><span className="flex items-center gap-1.5 text-xs text-muted-foreground"><User className="size-3.5" aria-hidden />O hóspede escolhe · nada é reservado antes da resposta</span></CardAction>
            </CardHeader>
            <Table aria-label="Alternativas comparadas com as condições do pedido" className="table-fixed">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="h-auto w-[30%] py-3 pl-5 align-bottom text-xs font-normal text-muted-foreground">Condição do pedido</TableHead>
                  {[optA, optB].map((o) => (
                    <TableHead key={o.id} className="h-auto py-3 align-bottom">
                      <span className="grid gap-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-foreground">
                          <Badge variant="secondary" className="size-5 rounded-sm p-0 font-semibold">{o.id}</Badge>{o.isPrivate ? 'Privativo' : 'Compartilhado'}
                          {o.id === 'B' && <Badge variant="ai" className="font-normal" title="Sugestão da Aurelia para a mensagem: apresentar a B primeiro. Quem escolhe o passeio é o hóspede."><AureliaAvatar size="xs" className="-ml-1" />Apresentar primeiro na mensagem</Badge>}
                        </span>
                        <span className="tabular-nums text-xl font-semibold tracking-tight text-foreground">{eur(o.priceEur)}</span>
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="pl-5 font-medium">Privativo</TableCell>
                  <TableCell><Meets ok={false}>Até 12 pessoas</Meets></TableCell>
                  <TableCell><Meets ok>Só os dois</Meets></TableCell>
                </TableRow>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="pl-5 font-medium">Até {eur(budgetCapEur)} <span className="font-normal text-muted-foreground">· preferência</span></TableCell>
                  <TableCell><Meets ok>Dentro</Meets></TableCell>
                  <TableCell><Meets ok={false}>{eur(optB.priceEur - budgetCapEur)} acima</Meets></TableCell>
                </TableRow>
                <TableRow className="hover:bg-transparent">
                  <TableCell className="pl-5 font-medium">Disponível</TableCell>
                  <TableCell><Meets ok>Sim</Meets></TableCell>
                  <TableCell className="whitespace-normal"><span className="flex items-center gap-1.5"><Clock className="size-4 shrink-0 text-success" aria-hidden />Pré-reservado, sem custo, até {dayTime(optB.holdUntil!)}</span></TableCell>
                </TableRow>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableCell className="pl-5 align-top whitespace-normal"><span className="flex items-center gap-1.5 font-medium"><Lock className="size-3.5" aria-hidden />Para reservar</span></TableCell>
                  <TableCell className="whitespace-normal">
                    <span className="grid gap-1"><Badge variant="outline">Confirmação do hóspede</Badge><span className="text-xs text-muted-foreground">Uma resposta curta aceitando o compartilhado</span></span>
                  </TableCell>
                  <TableCell className="whitespace-normal">
                    <span className="grid gap-1"><Badge variant="warning"><Lock />Autorização por escrito</Badge><span className="text-xs text-muted-foreground">Aceitando os {eur(optB.priceEur)}, {eur(optB.priceEur - budgetCapEur)} acima</span></span>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>

          <section aria-labelledby="how" className="grid gap-3">
            <h2 id="how" className="text-sm font-semibold">Como apresentar</h2>
            <div className="grid grid-cols-2 items-start gap-4">
              {note ? (
                <Card className="gap-4 py-5" aria-label="Sua contribuição">
                  <CardHeader className="px-5">
                    <CardTitle className="flex items-center gap-2"><SofiaAvatar size="sm" />{anniversaryFact.label}</CardTitle>
                    <CardDescription>Você · usado neste caso</CardDescription>
                    <CardAction><Button variant="ghost" size="sm" className="h-7 text-muted-foreground" onClick={remove}>Remover</Button></CardAction>
                  </CardHeader>
                  <CardContent className="grid gap-3 px-5">
                    <p className="text-base font-medium">{anniversaryFact.value}</p>
                    <p className="text-sm text-muted-foreground">“{noteText}”</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="h-7 w-fit gap-1.5 px-2 text-xs font-normal"><Lock className="size-3" />O que não muda<Badge variant="secondary" className="tabular-nums h-4 px-1">{recommendation.doesNotChange.length}</Badge></Button>
                      </PopoverTrigger>
                      <PopoverContent align="start" className="w-80 text-sm">
                        <ul className="grid gap-1.5">{recommendation.doesNotChange.map((d) => <li key={d} className="flex items-start gap-2"><Lock className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />{d}</li>)}</ul>
                      </PopoverContent>
                    </Popover>
                  </CardContent>
                  <CardFooter className="gap-2 px-5">
                    {profile
                      ? <span className="flex items-center gap-1.5 text-sm"><Check className="size-4 text-success" aria-hidden />Salvo no perfil dos Hartley, com você como fonte · <Button variant="link" size="sm" className="h-auto p-0" onClick={() => update({ profile: false })}>Desfazer</Button></span>
                      : <><Button variant="outline" size="sm" onClick={() => update({ profile: true })}>Salvar no perfil dos Hartley</Button><span className="text-xs text-muted-foreground">Opcional · fica para as próximas estadias</span></>}
                  </CardFooter>
                </Card>
              ) : (
                <Card className={cn('gap-3 py-5', pendingNote && 'border-warning/60 ring-[3px] ring-warning/15')}>
                  <form className="contents" onSubmit={(ev) => { ev.preventDefault(); setRemoved(null); onSubmitNote(); }}>
                    <CardHeader className="px-5">
                      <CardTitle className="flex items-center gap-2"><SofiaAvatar size="sm" /><label htmlFor="know">O que você sabe</label></CardTitle>
                      <CardDescription>A Aurelia só conhece o pedido e o perfil.</CardDescription>
                    </CardHeader>
                    <CardContent className="px-5">
                      <Textarea id="know" rows={3} value={text} className="min-h-20 resize-none"
                        onChange={(ev) => setText(ev.target.value)}
                        onKeyDown={(ev) => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); onSubmitNote(); } }}
                        placeholder="Algo sobre os Hartley que a Aurelia não tem como saber" />
                    </CardContent>
                    <CardFooter className="justify-between gap-3 px-5">
                      <span className="text-sm" role="status">
                        {unrecognized
                          ? 'Nesta demonstração, a Aurelia só reconhece o aniversário dos Hartley. O texto continua no campo.'
                          : removed && !text.trim()
                            ? <>Nota removida{sess.tone === 'surprise' ? '; a surpresa continua escolhida' : ''}. <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={undoRemove}>Desfazer</Button></>
                            : pendingNote ? <span className="text-warning">Ainda não usada</span> : null}
                      </span>
                      <Button type="submit" size="sm" variant={text.trim() ? 'default' : 'outline'} disabled={!text.trim()}>Usar neste caso</Button>
                    </CardFooter>
                  </form>
                </Card>
              )}

              <Card className="gap-3 border-ai/20 bg-ai-muted/60 py-5" aria-label="Sugestão da Aurelia">
                <CardHeader className="px-5">
                  <CardTitle className="flex items-center gap-2"><AureliaAvatar size="sm" />Sugestão da Aurelia</CardTitle>
                  {note && <CardAction><Badge variant="ai" className="bg-background/70">Com a sua nota</Badge></CardAction>}
                </CardHeader>
                <CardContent className="grid gap-3 px-5">
                  <p className="text-base font-medium">Oferecer as duas, começando pela B</p>
                  <dl className="grid grid-cols-[88px_1fr] gap-x-3 gap-y-2 text-sm">
                    <dt className="text-muted-foreground">Porque</dt>
                    <dd className="flex flex-wrap items-center gap-1.5">
                      <RequestPopover variant="outline"><FileText className="size-3" />pediram algo privativo e íntimo</RequestPopover>
                      {note && <Badge variant="outline" className="h-7 gap-1.5 bg-background px-2 font-normal"><SofiaAvatar size="xs" />10 anos de casamento no domingo</Badge>}
                    </dd>
                    {note && (<><dt className="text-muted-foreground">Aniversário</dt><dd>Citar e dar os parabéns</dd></>)}
                    <dt className="text-muted-foreground">Pedir</dt>
                    <dd className="grid gap-0.5"><span>B: autorização por escrito dos {eur(optB.priceEur)}</span><span>A: uma resposta curta confirmando</span></dd>
                  </dl>
                </CardContent>
                <CardFooter className="px-5 text-xs text-muted-foreground">
                  {sess.lead !== 'B' || (note && sess.tone === 'surprise')
                    ? <span className="flex items-center gap-1.5 text-foreground"><SofiaAvatar size="xs" />Na mensagem, você escolheu {[sess.lead !== 'B' && 'começar pela A', note && sess.tone === 'surprise' && 'guardar o aniversário como surpresa'].filter(Boolean).join(' e ')}.</span>
                    : 'A ordem e o tom são seus: você confirma ou muda na mensagem.'}
                </CardFooter>
              </Card>
            </div>
          </section>
        </div>
       </div>

        {/* The action bar sits below the scroll area, never on top of the content. */}
        <footer className="flex shrink-0 items-center justify-between gap-4 border-t bg-background px-8 py-3">
          {pendingNote ? (
            <Alert id="pending-note" tabIndex={-1} variant="warning" className="w-auto flex-1 py-2 has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr_auto]">
              <XCircle />
              <AlertTitle>Nota ainda não usada</AlertTitle>
              <AlertDescription>A mensagem será escrita sem ela.</AlertDescription>
              <div className="col-start-3 row-span-2 row-start-1 flex items-center gap-2 self-center">
                <Button size="sm" onClick={onSubmitNote}>Usar a nota</Button>
                <Button size="sm" variant="ghost" onClick={onDiscardNote}>Descartar</Button>
              </div>
            </Alert>
          ) : <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Lock className="size-3.5" aria-hidden />Nada sai sem você enviar</span>}
          <Button asChild variant={pendingNote ? 'outline' : 'default'}><Link to={PATHS.message}>Revisar mensagem <ArrowRight /></Link></Button>
        </footer>
      </div>
      <CaseSide c={live} />
    </div>
  );
}
