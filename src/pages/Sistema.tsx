// /sistema — internal component sheet. Every specimen is the real component used by the product, in the real
// tokens, so this page cannot drift from the implementation. Documented in DESIGN.md.
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, CalendarRange, Check, CircleAlert, Columns3, FlaskConical, Inbox, Layers, List, Maximize2, Search as SearchIcon, CheckCircle2, Clock, Hourglass, Lock, Send, ShieldAlert, X, XCircle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Kbd } from '@/components/ui/kbd';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { AureliaAvatar, GuestAvatar, SofiaAvatar } from '../product/shared';
import { useCases } from '../product/model';
import { Analysis, CaseKind, KeyFacts, CaseTitle, CaseNotice, Situation } from '../product/CaseDetails';
import { Notice } from '../product/notices';
import { CaseFooter } from '../product/footer';
import { Due, KindBadge, Owner, OwnerState, SafetyBadge, SCOPES, StateBadge } from '../product/caseui';
import { Note } from './case/Motion';
import { Alternatives, Decision, DecisionRecord, EmptyState, Evidence, hartleyOptions } from '../product/interventions';
import { ConversationState, MessageItem } from '../product/communication';
import { Term } from './case/Annotated';
import { AureliaMark } from '@/components/aurelia-mark';
import { AureliaBrand } from '@/components/aurelia-brand';

// Brand and state live in separate groups: forest is the brand and the primary action, never "done".
const BRAND: [string, string, string][] = [
  ['primary', 'Forest · identidade e ação principal', 'bg-primary'],
  ['primary-foreground', 'Texto sobre forest', 'bg-primary-foreground'],
  ['annotation', 'Nota de design (case study): violeta claro da Aurelia, com contorno tracejado no destaque', 'bg-annotation'],
];
// Stone, the official shadcn base color, unchanged except for --input (3:1 contrast for form controls).
const NEUTRAL: [string, string, string][] = [
  ['foreground', 'Stone 950 · texto', 'bg-foreground'],
  ['muted-foreground', 'Stone 500 · texto secundário', 'bg-muted-foreground'],
  ['muted', 'Stone 100 · superfícies, cabeçalhos, agrupamentos', 'bg-muted'],
  ['border', 'Stone 200 · divisores e contornos', 'bg-border'],
  ['input', 'Contorno de controle · ajustado a 3:1', 'bg-input'],
];
const STATE: [string, string, string][] = [
  ['success', 'Feito ou confirmado · verde próprio, não o da marca', 'bg-success'],
  ['warning', 'Âmbar · atenção: condição quebrada, prazo < 3 h, divergência', 'bg-warning'],
  ['destructive', 'Risco: segurança do hóspede, erro, ação destrutiva', 'bg-destructive'],
  ['ai', 'Íris · atuação da Aurelia, sempre com o símbolo e o nome', 'bg-ai'],
];
const MUTED: [string, string][] = [['success-muted', 'bg-success-muted'], ['warning-muted', 'bg-warning-muted'], ['destructive-muted', 'bg-destructive-muted'], ['ai-muted', 'bg-ai-muted'], ['ai-highlight', 'bg-ai-highlight'], ['ai-border', 'bg-ai-border'], ['ai-accent', 'bg-ai-accent']];

function Swatches({ label, items }: { label: string; items: [string, string, string][] }) {
  return (
    <div className="grid gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="grid grid-cols-5 gap-3">
        {items.map(([name, use, cls]) => (
          <div key={name} className="overflow-hidden rounded-lg border">
            <div className={`h-12 ${cls}`} />
            <div className="grid gap-0.5 p-3"><code className="text-xs font-medium">--{name}</code><span className="text-xs text-muted-foreground">{use}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Block({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t py-8">
      <div><h2 className="text-lg font-semibold tracking-tight">{title}</h2>{note && <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{note}</p>}</div>
      {children}
    </section>
  );
}
function Spec({ label, children }: { label: string; children: ReactNode }) {
  return <div className="grid gap-2"><span className="text-xs font-medium text-muted-foreground">{label}</span><div className="flex flex-wrap items-center gap-3">{children}</div></div>;
}

export default function Sistema() {
  useEffect(() => { document.title = 'Sistema · Aurelia'; }, []);
  return (
    <TooltipProvider>
      <div className="min-h-svh bg-background">
        <div className="mx-auto max-w-6xl px-10 py-10">
          <header className="flex items-end justify-between gap-6 pb-6">
            <div>
              <AureliaBrand />
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">Sistema de interface</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Folha interna de componentes. Fundação única de todo o projeto, produto e case study: shadcn/ui (Radix, estilo new-york, Lucide, Inter, Tailwind). Cada exemplo é o componente em uso. Regras em DESIGN.md.</p>
            </div>
            <Button variant="outline" asChild><Link to="/aurelia">Abrir a Aurelia</Link></Button>
          </header>

          <Block title="Cor" note="Neutros: base Stone do shadcn, sem alteração exceto o contorno de controles (3:1). Fora dela, só o forest (identidade e ação principal), a íris (Aurelia) e as cores de estado operacional. Superfícies de estado são a própria cor a 10%. Cor nunca aparece sem ícone e palavra.">
            <Swatches label="Marca" items={BRAND} />
            <Swatches label="Neutros" items={NEUTRAL} />
            <Swatches label="Estado" items={STATE} />
            <Spec label="Superfícies de estado">
              {MUTED.map(([n, c]) => <span key={n} className={`flex h-9 items-center rounded-md border px-3 text-xs ${c}`}><code>--{n}</code></span>)}
            </Spec>
            <Spec label="Os quatro lado a lado, como aparecem">
              <Button size="sm"><Send />Ação principal</Button>
              <Badge variant="success"><Check />Confirmado</Badge>
              <Badge variant="warning"><Clock />em 1 h 50</Badge>
              <Badge variant="destructive"><ShieldAlert />Segurança</Badge>
              <Badge variant="ai"><AureliaMark />Aurelia</Badge>
              <Badge variant="outline"><Hourglass />Aguardando</Badge>
            </Spec>
          </Block>

          <Block title="Tipografia" note="Inter em todo o projeto: produto, marca e case study. Sem serifa.">
            <div className="grid gap-3">
              <p className="text-2xl font-semibold tracking-tight">Título de página · 24/600</p>
              <p className="text-base font-semibold">Título de cartão · 16/600</p>
              <p className="text-sm font-semibold">Título de seção · 14/600</p>
              <p className="text-sm">Corpo e células de tabela · 14/400</p>
              <p className="text-xs text-muted-foreground">Meta, legendas e cabeçalhos de painel · 12/400–500</p>
              <p className="tabular-nums text-xl font-semibold">€1.400 · 18:00 · números tabulares</p>
              <p className="text-4xl font-semibold tracking-tight">Título do case study · 36/600</p>
              <p className="text-lg text-muted-foreground">Abertura do case study · 18/400</p>
              <span className="flex items-center gap-6"><AureliaBrand /><span className="flex items-center gap-2 text-ai"><AureliaMark className="size-6" /><span className="font-brand text-[18px] leading-none font-semibold tracking-[-0.02em]">Aurelia</span></span></span>
            </div>
          </Block>

          <Block title="Botões" note="Uma ação primária por região. Outline para ações secundárias; ghost para ações de baixo peso dentro de cartões; link para desfazer e navegar no texto.">
            <Spec label="Variantes">
              <Button><Send />Enviar para James Hartley</Button>
              <Button variant="outline">Salvar no perfil dos Hartley</Button>
              <Button variant="secondary">Secundário</Button>
              <Button variant="ghost">Remover</Button>
              <Button variant="link">Desfazer</Button>
              <Button variant="destructive">Recomeçar do início</Button>
            </Spec>
            <Spec label="Tamanhos e estados">
              <Button size="sm">Pequeno</Button>
              <Button size="sm" variant="outline">Pequeno</Button>
              <Button disabled>Desabilitado</Button>
              <Button disabled><Spinner />Enviando</Button>
              <Button variant="outline" className="border-warning/50 text-warning hover:bg-warning-muted hover:text-warning">Ir para a pendência<ArrowRight /></Button>
              <Button disabled><Send />Enviar (com pendência)</Button>
            </Spec>
          </Block>

          <Block title="Badges" note="Informação, nunca ação. Estado com ícone e palavra: a cor nunca é o único sinal.">
            <Spec label="Semântica">
              <Badge variant="destructive"><ShieldAlert />Segurança</Badge>
              <Badge variant="warning"><span className="size-1.5 rounded-full bg-warning" />Precisa de você</Badge>
              <Badge variant="warning"><Lock />Autorização por escrito</Badge>
              <Badge variant="ai"><AureliaAvatar size="xs" className="-ml-1" />Com a Aurelia</Badge>
              <Badge variant="success"><Check />Confirmado</Badge>
              <Badge variant="outline"><Hourglass />Aguardando fornecedor</Badge>
              <Badge variant="outline" className="font-normal"><Clock />Enviar até 18:00 · em 8 h 50</Badge>
              <Badge variant="secondary">6</Badge>
            </Spec>
          </Block>

          <Block title="Autoria" note="Três autores, sempre distintos: Aurelia (disco íris com o símbolo), Sofia (foto só no perfil da lateral; nas listas e registros, disco tinta com iniciais, para não repetir rosto), hóspedes (disco neutro).">
            <Spec label="Avatares">
              <span className="flex items-center gap-2 text-sm"><AureliaAvatar size="md" />Aurelia</span>
              <span className="flex items-center gap-2 text-sm"><SofiaAvatar size="md" photo /><SofiaAvatar size="md" />Sofia</span>
              <span className="flex items-center gap-2 text-sm"><GuestAvatar name="James Hartley" size="md" />Hóspede</span>
            </Spec>
            <Spec label="Texto que veio da nota da Sofia, no rascunho da Aurelia">
              <p className="text-sm">We look forward to welcoming you on Friday<mark className="rounded-sm bg-ai-highlight px-0.5 underline decoration-ai-accent underline-offset-[3px]">, and wish you a very happy tenth anniversary on Sunday.</mark></p>
            </Spec>
          </Block>

          <Block title="Alertas" note="Um alerta diz o que aconteceu, a consequência e a saída, com as ações dentro dele. Nunca some por tempo.">
            <div className="grid grid-cols-2 gap-4">
              <Alert variant="warning"><XCircle /><AlertTitle>Nota ainda não usada</AlertTitle><AlertDescription>A mensagem será escrita sem ela.</AlertDescription></Alert>
              <Alert variant="success"><CheckCircle2 /><AlertTitle>Enviada para James Hartley · ter 09:24</AlertTitle><AlertDescription>Você volta quando uma das condições acontecer.</AlertDescription></Alert>
              <Alert><Hourglass /><AlertTitle>Padrão</AlertTitle><AlertDescription>Informação neutra de contexto.</AlertDescription></Alert>
              <Alert variant="destructive"><ShieldAlert /><AlertTitle>Destrutivo</AlertTitle><AlertDescription>Reservado a segurança e perda de trabalho.</AlertDescription></Alert>
            </div>
          </Block>

          <Block title="Formulários" note="Contorno de controle com 3:1. Foco com anel floresta de 3 px. Escolhas com consequência usam o componente de alternativas: um card por opção, com controle, título, sugestão da Aurelia em íris, valor, prós e limitações, condições. Borda discreta; a escolha em verde. Uma ação única é o mesmo card sem controle.">
            <div className="grid grid-cols-3 gap-6">
              <Spec label="Textarea · vazio"><Textarea placeholder="Algo sobre os Hartley que a Aurelia não tem como saber" /></Spec>
              <Spec label="Textarea · inválido"><Textarea aria-invalid defaultValue="Eles preferem champanhe" /></Spec>
              <Spec label="Textarea · desabilitado"><Textarea disabled defaultValue="Indisponível" /></Spec>
            </div>
            <AlternativesSample />
          </Block>

          <Block title="Navegação e sobreposições">
            <Tabs defaultValue="a" className="max-w-xl">
              <TabsList>
                <TabsTrigger value="a">Precisa de você <Badge variant="secondary" className="px-1.5">6</Badge></TabsTrigger>
                <TabsTrigger value="b">Com a Aurelia <Badge variant="secondary" className="px-1.5">4</Badge></TabsTrigger>
                <TabsTrigger value="c">Concluídas <Badge variant="secondary" className="px-1.5">31</Badge></TabsTrigger>
              </TabsList>
              <TabsContent value="a" className="text-sm text-muted-foreground">Abas guardam a vista na URL (?vista=).</TabsContent>
              <TabsContent value="b" className="text-sm text-muted-foreground">O que a Aurelia carrega.</TabsContent>
              <TabsContent value="c" className="text-sm text-muted-foreground">O que ela fechou sozinha.</TabsContent>
            </Tabs>
            <Spec label="Popover, tooltip, teclado, progresso">
              <Popover><PopoverTrigger asChild><Button variant="outline" size="sm">Pedido original</Button></PopoverTrigger><PopoverContent className="text-sm">A fonte de uma afirmação, a um clique.</PopoverContent></Popover>
              <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="sm">Tooltip</Button></TooltipTrigger><TooltipContent>Nome do controle recolhido</TooltipContent></Tooltip>
              <span className="text-sm text-muted-foreground"><Kbd>Enter</Kbd> usa a nota · <Kbd>Esc</Kbd> fecha a edição</span>
              <div className="w-48"><Progress value={40} className="h-1 bg-warning/20 [&>div]:bg-warning" aria-label="Tempo até o envio" /></div>
            </Spec>
          </Block>

          <CasePatterns />

          <CaseGrammar />

          <Block title="Visualizações e linha do tempo" note="A troca de visualização é o ToggleGroup outline nativo, ao lado do título, à esquerda, onde o painel de detalhes nunca a cobre; leva junto o escopo e o caso aberto. Na Timeline, o prazo para agir fica acima da estadia, a experiência sobre ela, e a antecedência entre os dois é tracejada.">
            <Spec label="Troca de visualização">
              <ToggleGroup type="single" variant="outline" size="sm" defaultValue="inbox" aria-label="Visualização">
                {[['inbox', List, 'Inbox'], ['timeline', CalendarRange, 'Timeline'], ['kanban', Columns3, 'Kanban']].map(([v, I, l]) => {
                  const Icon = I as typeof Inbox;
                  return <ToggleGroupItem key={v as string} value={v as string} className="gap-1.5 px-3"><Icon />{l as string}</ToggleGroupItem>;
                })}
              </ToggleGroup>
            </Spec>
            <Spec label="Marcadores da Timeline">
              <span className="flex items-center gap-1.5 text-xs"><span className="flex size-4 items-center justify-center rounded-full border border-foreground/40"><Clock className="size-2.5" /></span>agir até 18:00</span>
              <span className="h-0 w-16 border-t border-dashed border-foreground/40" />
              <span className="flex h-7 items-center gap-1 rounded-md border border-warning/50 bg-warning-muted px-1.5 text-xs font-medium text-warning"><CircleAlert className="size-3.5" />Barco ao pôr do sol</span>
              <span className="flex h-7 items-center gap-1 rounded-md border border-destructive/50 bg-destructive-muted px-1.5 text-xs font-medium text-destructive"><ShieldAlert className="size-3.5" />Mesa do chef</span>
              <span className="flex h-7 items-center gap-1 rounded-md border border-ai-border bg-ai-muted px-1.5 text-xs font-medium text-ai"><AureliaMark className="size-3.5" />Com a Aurelia</span>
              <span className="flex size-4 items-center justify-center rounded-full bg-success text-white"><Check className="size-2.5" /></span><span className="text-xs text-muted-foreground">serviço confirmado</span>
            </Spec>
            <Accordion type="single" collapsible className="max-w-xl rounded-lg border px-4">
              <AccordionItem value="a"><AccordionTrigger>A Aurelia nunca, neste caso</AccordionTrigger><AccordionContent className="text-muted-foreground">Accordion: o que é estável e consultável (limites, histórico) fica recolhido; o que decide fica aberto.</AccordionContent></AccordionItem>
            </Accordion>
          </Block>

          <Block title="Navegação e escopos" note="A lateral tem um destino só, Casos, a superfície inicial, com a volta ao Racional do projeto logo abaixo; no rodapé, a Demonstração. Os escopos são uma faixa de filtros dentro do workspace, compartilhada por Inbox, Timeline e Kanban, com contagens da sessão, num tamanho só, o pequeno, com ou sem caso aberto (esmaecimento na borda quando há mais itens, e o item focado rola para a vista). A Inbox abre em Precisa de você; Timeline e Kanban, em Todos. Sidebar e ToggleGroup nativos do shadcn.">
            <ScopeList />
          </Block>

          <Block title="Camada de explicação (case study)" note="Anotações de design usam a superfície violeta clara --annotation, destaque em contorno violeta tracejado, e texto em parágrafo; a interface aparece em recortes reais. Uma região por vez, perto do elemento. Termos técnicos em inglês só como legenda de um argumento em português.">
            <Spec label="Anotação e termo">
              <Note kicker="Prazo para agir">Ter 18:00. A pré-reserva vence qui 18:00.</Note>
              <Term>Exception-based management</Term>
            </Spec>
          </Block>

          <Block title="Padrões de composição" note="Composições recorrentes. Usam só os componentes acima.">
            <div className="grid grid-cols-2 gap-6">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b px-5 py-4 [.border-b]:pb-4"><CardTitle>Comparação contra condições</CardTitle><CardDescription>Atende com check verde; não atende com X e texto em âmbar.</CardDescription></CardHeader>
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-5">Condição</TableHead><TableHead>Compartilhado</TableHead><TableHead>Privativo</TableHead></TableRow></TableHeader>
                  <TableBody>
                    <TableRow><TableCell className="pl-5 font-medium">Exclusivo para o casal</TableCell><TableCell><span className="flex items-center gap-1.5 font-medium text-warning"><X className="size-4" />Até 12</span></TableCell><TableCell><span className="flex items-center gap-1.5"><Check className="size-4 text-success" />Só os dois</span></TableCell></TableRow>
                  </TableBody>
                </Table>
              </Card>
              <Card className="gap-3 border-ai-border bg-ai-muted/60 py-5">
                <CardHeader className="px-5"><CardTitle className="flex items-center gap-2"><AureliaAvatar size="sm" />Voz da Aurelia</CardTitle></CardHeader>
                <CardContent className="px-5 text-sm">Sugestões da Aurelia ficam em superfície íris, com o símbolo e o nome. A contribuição humana fica em cartão branco, ao lado e antes, porque é a causa.</CardContent>
              </Card>
            </div>
            <Separator />
            <div className="grid gap-2">
              <span className="text-xs font-medium text-muted-foreground">Barra de envio · presa ao conteúdo que sai</span>
              <div className="flex items-center gap-4 rounded-xl border px-5 py-3">
                <div className="grid flex-1 gap-0.5 text-sm"><span className="font-medium">1 parágrafo seu, o resto da Aurelia</span><span className="text-xs text-muted-foreground">Revisão humana · sai após 4 s, cancelável</span></div>
                <Button><Send />Enviar para James Hartley</Button>
              </div>
            </div>
          </Block>
        </div>
      </div>
    </TooltipProvider>
  );
}

function ScopeList() {
  const { all } = useCases();
  const n = (st: (typeof SCOPES)[number]['state']) => (st ? all.filter((c) => c.state === st).length : all.length);
  return (
    <div className="grid gap-4">
      <div className="grid w-64 gap-0.5 rounded-xl border bg-sidebar p-2 text-sm">
        <span className="flex h-8 items-center gap-2 rounded-md bg-sidebar-accent px-2 font-medium"><Layers className="size-4" aria-hidden />Casos</span>
        <span className="mt-2 flex h-8 items-center gap-2 border-t px-2 pt-2 text-muted-foreground">Demonstração</span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {SCOPES.map((sc, i) => (
          <span key={sc.id} className={`grid gap-1 rounded-lg border px-4 py-3 text-sm ${i === 0 ? 'border-foreground/15 bg-muted' : 'bg-background'}`}>
            <sc.icon className={`size-4 ${sc.tone}`} aria-hidden />
            <span className="mt-1.5 tabular-nums text-2xl leading-none font-semibold tracking-tight">{n(sc.state)}</span>{sc.label}
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        {SCOPES.map((sc, i) => (
          <span key={sc.id} className={`flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm ${i === 0 ? 'border-foreground/15 bg-muted' : 'bg-background'}`}>
            <sc.icon className={`size-4 ${sc.tone}`} aria-hidden />{sc.label}<span className="tabular-nums font-medium text-muted-foreground">{n(sc.state)}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* Patterns of the case workspace, rendered with the live cases of the session: the same components the views use. */
function CasePatterns() {
  const { byId } = useCases();
  const n = byId('nakamura')!; const o = byId('okafor')!; const h = byId('hartley')!;
  return (
    <Block title="Casos: detalhes, estado, síntese e busca" note="Um modelo, três visualizações. Toda linha, cartão ou marcador abre os mesmos Detalhes do caso, numa superfície só: drawer não modal de 574 px à direita (borda, sem sombra), expansível para a área inteira sem trocar de componente. Ordem fixa: título e estadia → três propriedades (Responsável, Agir até, data do serviço) → aviso persistente (segurança, dependência, pausa) → abas em linha (20 px entre si) → rodapé só quando há uma ação, com uma única ação. Casos passivos e concluídos não têm rodapé.">
      <div className="grid grid-cols-[574px_1fr] gap-6">
        <div className="grid content-start gap-0 self-start border-l bg-background" aria-label="Detalhes do caso (amostra)">
          <div className="grid gap-4 px-6 pt-4 pb-3">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1"><CaseKind c={n} /></div>
              <span className="flex items-center gap-1 text-muted-foreground"><Maximize2 className="size-4" aria-hidden /><X className="size-4" aria-hidden /></span>
            </div>
            <CaseTitle c={n} />
            <KeyFacts c={n} />
            <CaseNotice c={n} />
            <Tabs defaultValue="intervencao" className="mt-2.5 gap-5">
              <TabsList variant="line" className="h-auto w-full justify-start gap-5 border-b p-0"><TabsTrigger value="intervencao" className="h-auto flex-none rounded-none px-0 pt-1 pb-2.5 font-normal text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px data-[state=active]:font-semibold">Intervenção</TabsTrigger><TabsTrigger value="comunicacao" className="h-auto flex-none rounded-none px-0 pt-1 pb-2.5 font-normal text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px data-[state=active]:font-semibold">Comunicação</TabsTrigger><TabsTrigger value="contexto" className="h-auto flex-none rounded-none px-0 pt-1 pb-2.5 font-normal text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px data-[state=active]:font-semibold">Contexto</TabsTrigger><TabsTrigger value="atividades" className="h-auto flex-none rounded-none px-0 pt-1 pb-2.5 font-normal text-muted-foreground group-data-[orientation=horizontal]/tabs:after:-bottom-px data-[state=active]:font-semibold">Atividades</TabsTrigger></TabsList>
              <TabsContent value="intervencao" className="pt-3 text-sm text-muted-foreground">A primeira aba depende do estado ao abrir: Intervenção quando precisa de você; Contexto (situação atual ou resultado) nos demais. Depois disso, não muda sozinha.</TabsContent>
            </Tabs>
          </div>
          <CaseFooter c={n} tab="intervencao" onTab={() => {}} expanded={false} />
        </div>
        <div className="grid content-start gap-6">
          <Spec label="Estado e responsável · derivados do que aconteceu no caso">
            {[n, o, h].map((c) => <span key={c.id} className="flex items-center gap-2"><KindBadge c={c} /><StateBadge c={c} short /><Owner c={c} /></span>)}
          </Spec>
          <Spec label="Responsável e estado, na mesma célula"><OwnerState c={n} /><OwnerState c={h} /></Spec>
          <Spec label="Agir até · prazo da concierge; traço quando não há ação dela"><Due c={o} align="start" /><Due c={h} align="start" /><Due c={byId('weiss-concerto') ?? h} align="start" actOnly /></Spec>
          <Spec label="Segurança · único tipo de caso com cor"><SafetyBadge /></Spec>
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">Ausências · quatro estados distintos</span>
            <EmptyState kind="none" title="Nenhuma informação registrada" />
            <EmptyState kind="no-action" title="Nenhuma ação sua agora">A Aurelia executa dentro do que o hóspede pediu.</EmptyState>
            <EmptyState kind="waiting" title="Aguardando Thermae Spa">Nenhuma ação sua até haver resposta.</EmptyState>
            <EmptyState kind="not-simulated" title="Intervenção não simulada nesta demonstração" />
          </div>
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">Fim de uma conversa · quando não há resposta a escrever</span>
            <ConversationState kind="waiting">Aguardando resposta desde ter 09:24</ConversationState>
            <ConversationState kind="approach">A resposta depende da decisão em Intervenção.</ConversationState>
          </div>
          <Spec label="Dado simulado · sempre marcado">
            <Badge variant="outline" className="gap-1 border-dashed font-normal"><FlaskConical />dado simulado</Badge>
            <Button variant="outline" size="sm" className="border-dashed"><FlaskConical />Simular resposta do chef</Button>
          </Spec>
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">Command · busca por palavras e sinônimos simples, sem backend (⌘K)</span>
            <Command className="max-w-md rounded-lg border shadow-xs" shouldFilter={false}>
              <CommandInput placeholder="Buscar casos, hóspedes, quartos…" value="lancha" readOnly />
              <CommandList>
                <CommandEmpty>Nada encontrado</CommandEmpty>
                <CommandGroup heading="Casos abertos">
                  <CommandItem><SearchIcon />Barco ao pôr do sol no domingo<span className="ml-auto text-xs text-muted-foreground">barco ≈ lancha</span></CommandItem>
                  <CommandItem><SearchIcon />Barco em família para Capri<span className="ml-auto text-xs text-muted-foreground">barco ≈ lancha</span></CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </div>
          <Card className="gap-2 border-ai-border bg-ai-muted/60 py-4">
            <CardHeader className="px-5"><CardTitle className="flex items-center gap-2 text-sm"><AureliaMark className="size-4 text-ai" aria-hidden />Síntese da Aurelia</CardTitle></CardHeader>
            <CardContent className="px-5 text-sm">Popover ao lado do seletor, em qualquer visualização: uma frase, o que mudou desde o início do turno, números que levam à visualização. Não responde perguntas livres.</CardContent>
          </Card>
        </div>
      </div>
    </Block>
  );
}

// The shared alternatives, as the Hartley case uses them: a choice of order, nothing preselected, and the read-only form.
function AlternativesSample() {
  const [v, setV] = useState('');
  return (
    <div className="grid grid-cols-2 gap-6">
      <Spec label="Decision · tipo de decisão (options = Split, routing = Forward)"><div className="grid w-full gap-4"><Decision id="s-kind-options" kind="options"><span className="text-xs text-muted-foreground">Ela escolhe entre alternativas para o hóspede.</span></Decision><Decision id="s-kind-routing" kind="routing"><span className="text-xs text-muted-foreground">Ela decide quem leva o caso adiante.</span></Decision></div></Spec>
      <Spec label="Alternatives · escolha (RadioGroup), nada pré-selecionado"><div className="w-full"><Alternatives id="s-choice" idPrefix="s" label="Opções" options={hartleyOptions()} value={v} onChange={setV} /></div></Spec>
      <Spec label="Alternatives · leitura e dense (revisão)"><div className="grid w-full gap-3"><Alternatives label="Alternativas apresentadas" options={hartleyOptions().slice(0, 1)} /><Alternatives id="s-dense" idPrefix="sd" dense label="Revisão" options={hartleyOptions()} value="B" onChange={() => {}} /></div></Spec>
    </div>
  );
}

// The shared grammar of a case after the systemic polish: the same pieces in Nakamura, Okafor and Hartley.
function CaseGrammar() {
  const { byId, all } = useCases();
  const n = byId('nakamura')!; const o = byId('okafor')!; const h = byId('hartley')!;
  const passive = byId('weiss-concerto') ?? h;
  const done = all.find((c) => c.state === 'done' && c.headline);
  const pool = all.flatMap((c) => c.messages ?? []);
  const sample = pool.find((m) => m.direction === 'in') ?? pool[0];
  return (
    <Block title="Casos: evidência, registros, avisos e acompanhamento" note="Uma gramática para todos os casos. Evidência e condições numa régua de ícones: só uma condição satisfeita é verde; um fato, mesmo de risco, é neutro. Uma decisão tomada volta como registro, nunca como rádio desabilitado. O aviso persistente diz uma vez o que bloqueia (segurança) ou o que está pausado (caso assumido). O acompanhamento abre com uma linha operacional e não repete hora, ação ou dependência já ditas.">
      <div className="grid grid-cols-2 gap-6">
        <div className="grid content-start gap-6">
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">Evidence · seis tipos de linha, um ícone por tipo</span>
            <ul className="grid gap-2.5">
              <Evidence kind="fact" meta="Formulário · sex 18:20">Alergia grave a castanhas e oleaginosas</Evidence>
              <Evidence kind="satisfied" meta="Recepção · ter 09:40">Recepção confirmou o 315 para a Chiara Bianchi</Evidence>
              <Evidence kind="external">Aguardando o protocolo do chef por escrito</Evidence>
              <Evidence kind="staff">Aguardando a recepção confirmar o 315</Evidence>
              <Evidence kind="acceptance">Aguardando aceite dos Okafor</Evidence>
              <Evidence kind="authorization">Autorização por escrito necessária</Evidence>
            </ul>
          </div>
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">DecisionRecord · decisão tomada, lida de volta</span>
            <DecisionRecord title="Apresentar ambas · Privativo primeiro" detail="Privativo €1.400 · Compartilhado €700. Ambas serão apresentadas ao hóspede, que decide." action={<Button variant="ghost" size="sm" className="-my-1 h-7 shrink-0">Alterar</Button>} />
            <DecisionRecord title="Resposta escolhida · Saída às 12:30" value="Sem custo" detail="Proposta enviada aos Okafor · não confirmada" />
          </div>
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">Aurelia sugere · abertura de Intervenção, só a leitura do passo atual</span>
            <Analysis c={o} />
          </div>
        </div>
        <div className="grid content-start gap-6">
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">Notice · aviso de mudança (Sonner) e aviso urgente, de segurança</span>
            <Notice id="sistema-a" tone="notice" title="Os Hartley responderam" onOpen={() => {}}>Escolheram o Privativo e autorizaram os €1.400 por escrito.</Notice>
            <Notice id="sistema-b" tone="urgent" title="O chef enviou o protocolo de alérgenos" onOpen={() => {}}>Mesa do chef, Família Nakamura. Só você confirma a mesa, antes das 16:00.</Notice>
          </div>
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">CaseNotice · segurança e caso assumido (pausa)</span>
            <CaseNotice c={n} />
            <CaseNotice c={{ ...h, paused: true, safety: false }} />
          </div>
          <div className="grid gap-2">
            <span className="text-xs font-medium text-muted-foreground">Acompanhamento · uma linha operacional; resultado quando concluído</span>
            <Situation c={passive} />
            {done && <Situation c={done} />}
          </div>
          {sample && (
            <div className="grid gap-2">
              <span className="text-xs font-medium text-muted-foreground">MessageItem · mensagens anteriores recolhíveis durante a revisão (avatar 24 px, 24 px entre mensagens)</span>
              <ul className="grid gap-6">
                <MessageItem m={sample} collapsed />
                <MessageItem m={sample} />
              </ul>
            </div>
          )}
        </div>
      </div>
    </Block>
  );
}
