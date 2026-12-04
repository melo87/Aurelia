// /sistema — internal component sheet. Every specimen is the real component used by the product, in the real
// tokens, so this page cannot drift from the implementation. Documented in DESIGN.md.
import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, Check, CheckCircle2, Clock, Hourglass, Lock, Send, ShieldAlert, X, XCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Kbd } from '@/components/ui/kbd';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { Spinner } from '@/components/ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { AureliaAvatar, GuestAvatar, SofiaAvatar } from '../product/shared';

const COLORS: [string, string, string][] = [
  ['primary', 'Forest · ação principal, seleção, foco', 'bg-primary'],
  ['foreground', 'Tinta · texto', 'bg-foreground'],
  ['muted-foreground', 'Texto secundário · 6,4:1', 'bg-muted-foreground'],
  ['border', 'Divisores e contornos de cartão', 'bg-border'],
  ['input', 'Contorno de controle · 3:1', 'bg-input'],
  ['sidebar', 'Moldura marfim do app', 'bg-sidebar'],
  ['muted', 'Superfície neutra', 'bg-muted'],
  ['ai / ai-muted', 'Voz e trabalho da Aurelia', 'bg-ai-muted'],
  ['warning', 'Cobre · precisa de você', 'bg-warning'],
  ['warning-muted', 'Fundo de aviso', 'bg-warning-muted'],
  ['success', 'Feito ou confirmado', 'bg-success'],
  ['destructive', 'Segurança do hóspede · ação destrutiva', 'bg-destructive'],
];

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
              <p className="font-serif text-xl text-primary">Aurelia</p>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight">Sistema de interface</h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Folha interna de componentes. Fundação: shadcn/ui (Radix, estilo clássico new-york, ícones Lucide, Inter). Cada exemplo é o componente que o produto usa. Regras em DESIGN.md.</p>
            </div>
            <Button variant="outline" asChild><Link to="/aurelia">Abrir a Aurelia</Link></Button>
          </header>

          <Block title="Cor" note="Uma cor, um sentido, em todas as superfícies. Cobre nunca é decoração: só condição quebrada, prazo abaixo de 3 h, divergência e autorização. Vermelho só para segurança do hóspede e ação destrutiva.">
            <div className="grid grid-cols-4 gap-3">
              {COLORS.map(([name, use, cls]) => (
                <div key={name} className="overflow-hidden rounded-lg border">
                  <div className={`h-14 ${cls}`} />
                  <div className="grid gap-0.5 p-3"><code className="text-xs font-medium">--{name}</code><span className="text-xs text-muted-foreground">{use}</span></div>
                </div>
              ))}
            </div>
          </Block>

          <Block title="Tipografia" note="Inter em todo o produto. A serifa (Source Serif 4) ficou só na marca e no case study.">
            <div className="grid gap-3">
              <p className="text-2xl font-semibold tracking-tight">Título de página · 24/600</p>
              <p className="text-base font-semibold">Título de cartão · 16/600</p>
              <p className="text-sm font-semibold">Título de seção · 14/600</p>
              <p className="text-sm">Corpo e células de tabela · 14/400</p>
              <p className="text-xs text-muted-foreground">Meta, legendas e cabeçalhos de painel · 12/400–500</p>
              <p className="tabular text-xl font-semibold">€1.400 · 18:00 · números tabulares</p>
              <p className="font-serif text-xl text-primary">Aurelia · marca</p>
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
              <Button className="bg-primary/60 hover:bg-primary/60"><AlertTriangle />Retido por pendência</Button>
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

          <Block title="Autoria" note="Três autores, sempre distintos: Aurelia (disco floresta com faísca), Sofia (disco tinta com iniciais), hóspedes (disco neutro).">
            <Spec label="Avatares">
              <span className="flex items-center gap-2 text-sm"><AureliaAvatar size="md" />Aurelia</span>
              <span className="flex items-center gap-2 text-sm"><SofiaAvatar size="md" />Sofia</span>
              <span className="flex items-center gap-2 text-sm"><GuestAvatar name="James Hartley" size="md" />Hóspede</span>
            </Spec>
            <Spec label="Texto que veio da nota da Sofia, no rascunho da Aurelia">
              <p className="text-[15px]">We look forward to welcoming you back on Friday<mark className="rounded-sm bg-ai-muted px-0.5">, and wish you a very happy tenth anniversary on Sunday.</mark></p>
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

          <Block title="Formulários" note="Contorno de controle com 3:1. Foco com anel floresta de 3 px. Escolhas com consequência usam cartões de rádio: título, valor e efeito ficam visíveis antes de escolher.">
            <div className="grid grid-cols-3 gap-6">
              <Spec label="Textarea · vazio"><Textarea placeholder="Algo sobre os Hartley que a Aurelia não tem como saber" /></Spec>
              <Spec label="Textarea · inválido"><Textarea aria-invalid defaultValue="Eles preferem champanhe" /></Spec>
              <Spec label="Textarea · desabilitado"><Textarea disabled defaultValue="Indisponível" /></Spec>
            </div>
            <RadioGroup defaultValue="B" className="max-w-sm gap-2" aria-label="Começar por">
              {[['B', 'B · Privativo', '€1.400', 'Acima da preferência; pede autorização por escrito'], ['A', 'A · Compartilhado', '€700', 'Dentro da preferência; uma resposta curta confirma']].map(([v, t, p, d]) => (
                <FieldLabel key={v} htmlFor={`s-${v}`} className="cursor-pointer hover:bg-accent/50">
                  <Field orientation="horizontal" className="gap-3 !p-3">
                    <RadioGroupItem value={v} id={`s-${v}`} />
                    <FieldContent className="gap-1"><FieldTitle className="w-full">{t}<span className="tabular ml-auto font-semibold">{p}</span></FieldTitle><FieldDescription className="text-xs">{d}</FieldDescription></FieldContent>
                  </Field>
                </FieldLabel>
              ))}
            </RadioGroup>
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

          <Block title="Padrões de composição" note="Composições recorrentes. Usam só os componentes acima.">
            <div className="grid grid-cols-2 gap-6">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b px-5 py-4 [.border-b]:pb-4"><CardTitle>Comparação contra condições</CardTitle><CardDescription>Atende com check verde; não atende com X e texto em cobre.</CardDescription></CardHeader>
                <Table>
                  <TableHeader><TableRow><TableHead className="pl-5">Condição</TableHead><TableHead>A</TableHead><TableHead>B</TableHead></TableRow></TableHeader>
                  <TableBody>
                    <TableRow><TableCell className="pl-5 font-medium">Privativo</TableCell><TableCell><span className="flex items-center gap-1.5 font-medium text-warning"><X className="size-4" />Até 12</span></TableCell><TableCell><span className="flex items-center gap-1.5"><Check className="size-4 text-success" />Só os dois</span></TableCell></TableRow>
                  </TableBody>
                </Table>
              </Card>
              <Card className="gap-3 border-ai/15 bg-ai-muted/60 py-5">
                <CardHeader className="px-5"><CardTitle className="flex items-center gap-2"><AureliaAvatar size="sm" />Voz da Aurelia</CardTitle></CardHeader>
                <CardContent className="px-5 text-sm">Sugestões da Aurelia ficam em superfície sálvia. A contribuição humana fica em cartão branco, ao lado e antes, porque é a causa.</CardContent>
              </Card>
            </div>
            <Separator />
            <div className="grid gap-2">
              <span className="text-xs font-medium text-muted-foreground">Barra de envio · presa ao conteúdo que sai</span>
              <div className="flex items-center gap-4 rounded-xl border px-5 py-3">
                <div className="grid flex-1 gap-0.5 text-sm"><span className="font-medium">1 parágrafo seu, o resto da Aurelia</span><span className="text-xs text-muted-foreground">Sai 10 s depois, com opção de cancelar.</span></div>
                <Button><Send />Enviar para James Hartley</Button>
              </div>
            </div>
          </Block>
        </div>
      </div>
    </TooltipProvider>
  );
}
