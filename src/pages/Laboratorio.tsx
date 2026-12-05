// Laboratório: prova visual dos padrões que o Léo vai replicar na revisão pessoal. Página isolada: fora da
// navegação, tokens escopados em .lab (lab/lab.css). Não muda o produto nem o case study.
import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle, ArrowRight, CheckCircle2, CircleDot, Clock, Hourglass, Lock, Send, ShieldAlert, Sparkles,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { cases } from '../data/cases';
import { exceptions } from '../data/scenario';
import { LabLadder } from './lab/LabLadder';
import { ApproachDemo, Note, RiskDemo } from './lab/LabMotion';
import { LabTable } from './lab/LabTable';
import './lab/lab.css';

const SECTIONS: [string, string][] = [
  ['fundacao', 'Fundação'], ['tabela', 'Tabela'], ['autonomia', 'Autonomia'], ['fundamentos', 'Fundamentos de IA'], ['motion', 'Motion'],
];
const DONE_N = cases.filter((c) => c.base === 'done').length;

export default function Laboratorio() {
  // Portais (tooltip, popover) saem da árvore: o body leva a classe enquanto a página está aberta.
  useEffect(() => {
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    document.title = 'Laboratório · Aurelia'; document.body.classList.add('lab');
    return () => document.body.classList.remove('lab');
  }, []);
  return (
    <TooltipProvider delayDuration={200}>
    <div className="lab min-h-svh">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-8">
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground" aria-hidden>A</span>
            <span className="font-semibold tracking-tight">Laboratório</span>
            <Badge variant="outline" className="font-normal text-muted-foreground">fora da apresentação</Badge>
          </span>
          <nav aria-label="Seções" className="flex items-center gap-1">
            {SECTIONS.map(([id, label], i) => (
              <a key={id} href={`#${id}`} className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">
                <span className="tabular text-xs" aria-hidden>{i + 1}</span>{label}
              </a>
            ))}
          </nav>
          <Button size="sm" variant="ghost" asChild className="ml-auto text-muted-foreground"><Link to="/fundamentos">Ver a Fundamentação atual<ArrowRight /></Link></Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-24 px-8 pt-14 pb-24">
        <div className="grid max-w-3xl gap-3">
          <h1 className="text-4xl font-semibold tracking-tight text-balance">Padrões para a revisão</h1>
          <p className="text-lg text-pretty text-muted-foreground">Uma direção para cada problema, com os dados reais da Aurelia. Os tokens desta página valem só aqui: nada do produto ou da apresentação mudou.</p>
        </div>

        <Section id="fundacao" n={1} title="O shadcn como está, com três exceções que significam algo"
          lead="Base oficial Stone, raio padrão, escala do Tailwind. Ficam fora do padrão só a marca, a voz da IA e os estados operacionais."
          rules={[
            'Uma escala: text-xs, text-sm, text-base e os títulos do Tailwind. Nenhum tamanho em pixel.',
            'Cor de estado é sempre ícone + palavra, em tinta de 10% da própria cor.',
            'Sombra só no que flutua. Superfície de trabalho é borda, não sombra.',
            'Movimento de 150 a 300 ms, saída suave, e nada quando o sistema pede menos movimento.',
          ]}>
          <Foundation />
        </Section>

        <Section id="tabela" n={2} title="Uma tabela que se lê na ordem da decisão"
          lead="A Inbox real, na linguagem do Data Table do shadcn. Clique numa linha para ver o estado selecionado."
          rules={[
            'Título do caso em peso médio; resumo, hóspede e responsável no mesmo tamanho, em tom secundário.',
            'Só segurança vira badge. O resto da natureza é texto, para a cor continuar significando algo.',
            'O cabeçalho diz o que a coluna promete: “Agir até”, “Responsável”. Linha sem ação sua fica vazia.',
            'Grupo é faixa de fundo neutro com contagem em badge, não título solto.',
          ]}>
          <LabTable />
        </Section>

        <Section id="autonomia" n={3} title="A Aurelia age sozinha só onde o erro tem conserto"
          lead="Cinco níveis com nome próprio. Quanto mais caro errar e mais difícil desfazer, mais acima fica quem decide."
          rules={[
            'O nome do nível diz o tipo de controle; a coluna “quem” diz o ator. Nunca só o ator.',
            'A regra vem antes do exemplo, e o exemplo é sempre de um caso real.',
            'Proibido aparece como proibido também na interface: o botão existe, travado, com o motivo.',
          ]}>
          <LabLadder />
        </Section>

        <Section id="fundamentos" n={4} title="O nome técnico entra como legenda da evidência, nunca como título"
          lead="O título diz o efeito em português. O termo de design para IA aparece pequeno, ao lado, e só onde há uma decisão real por trás."
          rules={[
            'Um fundamento por bloco, no máximo. Se não aponta para algo visível na tela, sai.',
            'Termo em inglês, como a área usa; a definição em português cabe numa linha.',
            'Visão geral não nomeia fundamentos. Eles entram em Explorar, Decidir e Fundamentação.',
          ]}>
          <Principles />
        </Section>

        <Section id="motion" n={5} title="Destacar, apagar o resto e escrever ao lado"
          lead="As anotações substituem os marcadores numerados. Cada demonstração toca uma vez ao entrar na tela e termina na versão estática completa."
          rules={[
            'Movimento só para relação, mudança de estado ou consequência. O resto é estático.',
            'Uma região por vez. O que não está em foco cai para 28% e perde a cor, mas continua no lugar.',
            'A anotação é tinta escura, fora da paleta do produto, e fica colada no que explica.',
            'Em repouso e com movimento reduzido, a figura mostra tudo ao mesmo tempo.',
          ]}>
          <div className="grid gap-16">
            <Demo title="Risco e urgência são sinais diferentes">
              <RiskDemo />
            </Demo>
            <Demo title="A abordagem escolhida reescreve a mensagem">
              <ApproachDemo />
            </Demo>
          </div>
        </Section>
      </main>
    </div>
    </TooltipProvider>
  );
}

function Section({ id, n, title, lead, rules, children }: { id: string; n: number; title: string; lead: string; rules: string[]; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`h-${id}`} className="grid scroll-mt-20 gap-8 border-t pt-10">
      <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-start gap-12">
        <div className="grid gap-2.5">
          <span className="text-sm font-medium text-muted-foreground">{n} · {SECTIONS[n - 1][1]}</span>
          <h2 id={`h-${id}`} className="text-3xl font-semibold tracking-tight text-balance">{title}</h2>
          <p className="text-pretty text-muted-foreground">{lead}</p>
        </div>
        <div className="grid gap-2 rounded-lg border bg-muted/40 p-4">
          <span className="text-xs font-medium text-muted-foreground">Regra para replicar</span>
          <ul className="grid gap-1.5 text-sm">
            {rules.map((r) => <li key={r} className="grid grid-cols-[12px_1fr] gap-x-2 text-pretty"><span className="mt-2 size-1 rounded-full bg-foreground/50" aria-hidden />{r}</li>)}
          </ul>
        </div>
      </div>
      {children}
    </section>
  );
}

function Demo({ title, children }: { title: string; children: ReactNode }) {
  return <div className="grid gap-4"><h3 className="text-xl font-semibold tracking-tight">{title}</h3>{children}</div>;
}

function Block({ title, note, children, className }: { title: string; note?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('grid content-start gap-3', className)}>
      <div className="grid gap-0.5">
        <h3 className="text-sm font-semibold">{title}</h3>
        {note && <p className="text-xs text-pretty text-muted-foreground">{note}</p>}
      </div>
      {children}
    </div>
  );
}

// ─── 1 · Fundação ───────────────────────────────────────────────────────────
const SWATCHES: { group: string; why: string; items: [string, string][] }[] = [
  { group: 'Neutros', why: 'Stone oficial do shadcn, sem ajuste', items: [['background', 'bg-background border'], ['muted', 'bg-muted'], ['border', 'bg-border'], ['muted-foreground', 'bg-muted-foreground'], ['foreground', 'bg-foreground']] },
  { group: 'Marca', why: 'Mantida: identidade e a ação que só ela faz', items: [['primary', 'bg-primary']] },
  { group: 'IA', why: 'Mantida: tudo o que a Aurelia faz ou diz', items: [['ai', 'bg-ai'], ['ai/10', 'bg-ai/10']] },
  { group: 'Estados', why: 'Mantidos: segurança, atenção, concluído', items: [['destructive', 'bg-destructive'], ['warning', 'bg-warning'], ['success', 'bg-success']] },
];
const CHANGES: [string, string, string][] = [
  ['Neutros', 'Hex próprios, quentes', 'Stone oficial (oklch)'],
  ['Raio', '0.5rem', '0.625rem, padrão do shadcn'],
  ['Foco', 'Anel verde da marca', 'Anel neutro do shadcn (ring/50)'],
  ['Fundos de estado', '4 tokens *-muted', 'Tinta de 10% da cor (bg-ai/10)'],
  ['Tamanhos de texto', '15, 13, 10, 9 e 7 px', 'Só a escala do Tailwind'],
  ['Mantidos', '', 'primary, ai, warning, success, destructive 6:1, input 3:1'],
];

function Foundation() {
  return (
    <div className="grid gap-12">
      <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-12">
        <Block title="Tokens e paleta semântica" note="O que muda em relação ao main publicado.">
          <div className="grid grid-cols-4 gap-4">
            {SWATCHES.map((g) => (
              <div key={g.group} className="grid content-start gap-2">
                <span className="text-xs font-medium">{g.group}</span>
                <div className="flex flex-wrap gap-1.5">
                  {g.items.map(([name, cls]) => (
                    <Tooltip key={name}><TooltipTrigger asChild><span tabIndex={0} className={cn('size-8 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', cls)} aria-label={name} /></TooltipTrigger><TooltipContent>--{name}</TooltipContent></Tooltip>
                  ))}
                </div>
                <span className="text-xs text-pretty text-muted-foreground">{g.why}</span>
              </div>
            ))}
          </div>
        </Block>
        <div className="overflow-hidden rounded-lg border">
          <Table className="table-fixed">
            <TableHeader><TableRow className="hover:bg-transparent"><TableHead className="w-[28%] pl-4 text-muted-foreground">Aspecto</TableHead><TableHead className="w-[30%] text-muted-foreground">Hoje</TableHead><TableHead className="text-muted-foreground">Proposta</TableHead></TableRow></TableHeader>
            <TableBody>
              {CHANGES.map(([a, b, c]) => <TableRow key={a}><TableCell className="pl-4 font-medium">{a}</TableCell><TableCell className="whitespace-normal text-muted-foreground">{b || '—'}</TableCell><TableCell className="pr-4 whitespace-normal">{c}</TableCell></TableRow>)}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-12">
        <Block title="Tipografia" note="Inter, escala do Tailwind. Quatro papéis na interface, um na anotação.">
          <div className="grid gap-3 rounded-lg border p-4">
            <div className="grid gap-0.5"><span className="text-xl font-semibold tracking-tight">Barco ao pôr do sol no domingo</span><span className="text-xs text-muted-foreground">Título · text-xl semibold</span></div>
            <div className="grid gap-0.5"><span className="text-sm font-medium">Late checkout</span><span className="text-xs text-muted-foreground">Rótulo · text-sm medium</span></div>
            <div className="grid gap-0.5"><span className="text-sm text-muted-foreground">Pediram saída às 15:00 · próxima hóspede do 214 chega às 14:30</span><span className="text-xs text-muted-foreground">Corpo · text-sm, tom secundário</span></div>
            <div className="grid gap-0.5"><span className="tabular text-sm font-medium">11:00 <span className="text-xs font-medium text-warning">em 1 h 50</span></span><span className="text-xs text-muted-foreground">Número · tabular</span></div>
            <Note kicker="Anotação · só na defesa" caret="none">Tinta escura, 13 px, sempre ao lado do que explica.</Note>
          </div>
        </Block>

        <Block title="Iconografia" note="Lucide, 16 px, traço 2. Ícone acompanha a palavra; nunca a substitui.">
          <ul className="grid gap-2.5 rounded-lg border p-4 text-sm">
            {([[ShieldAlert, 'Segurança', 'text-destructive'], [Clock, 'Prazo abaixo de 3 h', 'text-warning'], [Sparkles, 'Aurelia', 'text-ai'], [CircleDot, 'Precisa de você', 'text-warning'], [Hourglass, 'Aguardando alguém', 'text-muted-foreground'], [CheckCircle2, 'Concluído', 'text-success'], [Lock, 'Bloqueado, com motivo', 'text-muted-foreground']] as const).map(([I, l, c]) => (
              <li key={l} className="flex items-center gap-2.5"><I className={cn('size-4', c)} aria-hidden />{l}</li>
            ))}
          </ul>
        </Block>

        <Block title="Superfícies e elevação" note="Três planos. A sombra diz que algo flutua sobre o trabalho.">
          <div className="relative grid gap-3 rounded-lg bg-muted/60 p-4">
            <span className="text-xs text-muted-foreground">Página · bg-muted/background</span>
            <div className="grid gap-1 rounded-lg border bg-card p-3"><span className="text-sm font-medium">Superfície de trabalho</span><span className="text-xs text-muted-foreground">border, sem sombra · tabela, detalhes</span></div>
            <div className="grid gap-1 rounded-xl border bg-card p-3 shadow-sm"><span className="text-sm font-medium">Card</span><span className="text-xs text-muted-foreground">rounded-xl, shadow-sm · bloco autônomo</span></div>
            <div className="grid gap-1 rounded-md border bg-popover p-3 shadow-lg"><span className="text-sm font-medium">Sobreposição</span><span className="text-xs text-muted-foreground">shadow-lg · painel, popover, busca</span></div>
          </div>
        </Block>
      </div>

      <div className="grid grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-12">
        <Block title="Componentes e variantes" note="Variantes oficiais. Estado operacional usa a mesma forma do badge, com a tinta da cor.">
          <div className="grid gap-4 rounded-lg border p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button><Send />Enviar ao hóspede</Button>
              <Button variant="outline">Abrir o caso</Button>
              <Button variant="secondary">Usar a nota</Button>
              <Button variant="ghost">Descartar</Button>
              <Button variant="link" className="px-0">Ir para a pendência</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="destructive" className="border-destructive/20 bg-destructive/10 text-destructive"><ShieldAlert />Segurança</Badge>
              <Badge variant="warning"><CircleDot />Precisa de você</Badge>
              <Badge variant="ai"><Sparkles />Com a Aurelia</Badge>
              <Badge variant="outline" className="font-normal"><Hourglass />Aguardando Thermae Spa</Badge>
              <Badge variant="success"><CheckCircle2 />Concluído</Badge>
              <Badge variant="secondary">VIP</Badge>
            </div>
            <Tabs defaultValue="intervencao">
              <TabsList><TabsTrigger value="contexto">Contexto</TabsTrigger><TabsTrigger value="atividades">Atividades</TabsTrigger><TabsTrigger value="intervencao">Intervenção</TabsTrigger><TabsTrigger value="comunicacao">Comunicação</TabsTrigger></TabsList>
            </Tabs>
            <Alert variant="warning"><AlertTriangle /><AlertTitle>Nota ainda não usada</AlertTitle><AlertDescription>O aniversário de 10 anos está no caso, mas a mensagem ainda não reflete a nota.</AlertDescription></Alert>
          </div>
        </Block>
        <Block title="Estados de interação" note="Os do shadcn, sem variação própria. Indisponível sempre diz o motivo.">
          <div className="grid gap-3 rounded-lg border p-4 text-sm">
            {([
              ['Padrão', <Button size="sm" variant="outline" key="a">Abrir o caso</Button>],
              ['Hover', <Button size="sm" variant="outline" className="bg-accent" key="b">Abrir o caso</Button>],
              ['Foco pelo teclado', <Button size="sm" variant="outline" className="border-ring ring-[3px] ring-ring/50" key="c">Abrir o caso</Button>],
              ['Indisponível, com motivo', <span key="d" className="flex items-center gap-2"><Button size="sm" disabled><Send />Enviar</Button><span className="text-xs text-muted-foreground">Nota ainda não usada</span></span>],
              ['Atalho', <span key="e" className="flex items-center gap-1 text-muted-foreground">Buscar <Kbd>⌘</Kbd><Kbd>K</Kbd></span>],
            ] as [string, ReactNode][]).map(([l, el]) => (
              <div key={l} className="grid grid-cols-[150px_1fr] items-center justify-items-start gap-3"><span className="text-xs text-muted-foreground">{l}</span>{el}</div>
            ))}
            <div className="grid grid-cols-[150px_1fr] items-start gap-3 border-t pt-3">
              <span className="text-xs text-muted-foreground">Motion</span>
              <span className="grid gap-1 text-xs"><span><span className="tabular font-medium">150 ms</span> cor e hover</span><span><span className="tabular font-medium">200 ms</span> abrir e fechar camadas (tw-animate)</span><span><span className="tabular font-medium">300 ms</span> destaque explicativo, só na defesa</span></span>
            </div>
          </div>
        </Block>
      </div>
    </div>
  );
}

// ─── 4 · Fundamentos ────────────────────────────────────────────────────────
const PRINCIPLES: { term: string; meaning: string; evidence: string; where: string }[] = [
  { term: 'Exception-based management', meaning: 'A pessoa só vê o que a automação não resolve.', evidence: `${DONE_N} pedidos fechados pela Aurelia à noite; ${exceptions.length} sobem para a Sofia.`, where: 'Explorar · Entender' },
  { term: 'Risk and reversibility', meaning: 'Custo de errar e facilidade de desfazer decidem quem age.', evidence: 'Segurança sobe primeiro. A B, irreversível no gasto, pede autorização por escrito.', where: 'Entender · Limites' },
  { term: 'Graduated autonomy', meaning: 'A autonomia varia por ação, não por caso.', evidence: 'Os cinco limites de autonomia valem igual para Hartley, Nakamura e Okafor.', where: 'Limites' },
  { term: 'Human-in-the-loop', meaning: 'Nada chega ao hóspede sem uma pessoa.', evidence: 'Só a Sofia envia, e o Enviar diz o que sai.', where: 'Decidir · Intervir' },
  { term: 'Mixed-initiative interaction', meaning: 'IA e pessoa contribuem com o que cada uma sabe.', evidence: 'A nota do aniversário muda a sugestão, que passa a citar a nota como fonte.', where: 'Intervir' },
  { term: 'Progressive disclosure', meaning: 'O detalhe aparece quando é pedido.', evidence: 'Linha → painel do caso → quatro abas; o plano operacional começa recolhido.', where: 'Entender' },
  { term: 'Error prevention and recovery', meaning: 'Evitar o erro antes; desfazer depois.', evidence: 'Enviar trava com pendência aberta; depois, 10 s para cancelar.', where: 'Intervir · Continuar' },
  { term: 'Human oversight', meaning: 'A pessoa vê e pode retomar o que a IA faz.', evidence: 'Cada ação vai para Atividades; “Assumir este caso” faz a Aurelia parar.', where: 'Continuar' },
];

function Term({ children }: { children: ReactNode }) {
  return <Badge variant="secondary" className="rounded-md font-medium">{children}</Badge>;
}

function Principles() {
  return (
    <div className="grid gap-10">
      {/* Como entra na página: dois blocos reais da Fundamentação, reescritos. */}
      <div className="grid grid-cols-2 gap-6">
        {[
          { kicker: '1 · Entender', title: 'Só sobe o que pede julgamento', body: `A Aurelia fechou ${DONE_N} pedidos durante a noite. Seis precisam da Sofia hoje ou nesta semana, e só esses estão na Inbox.`, term: 'Exception-based management' },
          { kicker: '2 · Intervir', title: 'O que só ela sabe muda a sugestão da Aurelia', body: 'Ao registrar o aniversário, a sugestão passa a começar pela B e a mencionar a data, citando a nota como fonte.', term: 'Mixed-initiative interaction' },
        ].map((b) => (
          <div key={b.title} className="grid content-start gap-3 rounded-xl border bg-card p-6 shadow-sm">
            <span className="text-xs font-medium text-muted-foreground">{b.kicker}</span>
            <h3 className="text-xl font-semibold tracking-tight text-balance">{b.title}</h3>
            <p className="text-sm text-pretty text-muted-foreground">{b.body}</p>
            <div className="flex items-center gap-2 border-t pt-3"><Term>{b.term}</Term><span className="text-xs text-muted-foreground">{PRINCIPLES.find((p) => p.term === b.term)!.meaning}</span></div>
          </div>
        ))}
      </div>

      {/* O mapa: cada fundamento, a evidência e onde entra na narrativa. */}
      <div className="overflow-hidden rounded-lg border">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[25%] pl-4 text-muted-foreground">Fundamento</TableHead>
              <TableHead className="w-[27%] text-muted-foreground">Em uma linha</TableHead>
              <TableHead className="text-muted-foreground">Evidência na Aurelia</TableHead>
              <TableHead className="w-[15%] pr-4 text-muted-foreground">Onde entra</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PRINCIPLES.map((p) => (
              <TableRow key={p.term}>
                <TableCell className="pl-4"><Term>{p.term}</Term></TableCell>
                <TableCell className="whitespace-normal text-muted-foreground">{p.meaning}</TableCell>
                <TableCell className="whitespace-normal">{p.evidence}</TableCell>
                <TableCell className="pr-4 whitespace-normal text-muted-foreground">{p.where}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
