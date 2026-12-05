import { CalendarRange, Columns3, FlaskConical, Inbox, Repeat2, ShieldCheck, Sparkles } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageIntro, SectionTitle, SiteFrame } from './Site';
import { PERSPECTIVE_DOCS } from './perspectives';

const WHY = [
  { t: 'A atenção é o recurso escasso', b: 'Com cerca de 40 hóspedes e seis exceções, a primeira tela precisa responder “o que precisa de mim?” sem leitura.' },
  { t: 'O briefing descreve supervisão por exceção', b: 'A Aurelia opera; a concierge intervém. A decisão como unidade de trabalho segue esse desenho.' },
  { t: 'O contexto decisivo mora na decisão', b: 'O aniversário não está em sistema nenhum. A Inbox leva a Sofia ao caso, onde dizê-lo muda a sugestão na hora.' },
];

// What each perspective trades, in one line each. Constructive on purpose: gains first, then cost.
const TRADE: { id: string; gain: string; cost: string; when: string }[] = [
  { id: 'inbox', gain: 'Ordem clara por risco e prazo; uma decisão por vez.', cost: 'A estadia inteira fica num painel, não na visão por dia.', when: 'Padrão: operação do dia.' },
  { id: 'timeline', gain: 'Conflitos entre dias e a antecedência de cada prazo à vista.', cost: 'Para achar as decisões de hoje, é preciso varrer a grade.', when: 'Planejar a semana, preparar chegadas.' },
  { id: 'briefing', gain: 'O porquê de cada item, na ordem certa, em frases.', cost: 'Mais lenta de escanear; não compara opções.', when: 'Começar o turno, retomar contexto.' },
];

// How the explorations became the product. Told as an evolution, not as a fourth concept: Kanban was not explored first.
const EVOLUTION = [
  { icon: Inbox, t: 'Inbox, escolhida', b: 'A fila de decisões ficou como padrão: responde o que precisa de mim, por risco e prazo.' },
  { icon: CalendarRange, t: 'Timeline, complementar', b: 'O tempo das estadias continua como outra porta: dependências entre dias, prazo para agir separado da data da experiência.' },
  { icon: Sparkles, t: 'Briefing, virou síntese', b: 'Como tela, repetia a Inbox em prosa. O que ela tinha de único, a síntese do turno e de cada caso, passou a estar em qualquer visualização.' },
  { icon: Columns3, t: 'Kanban, evolução por estado', b: 'Com um modelo único de casos, o estado operacional virou uma visualização: quem tem o próximo passo. Sem arrastar, porque mover à mão pularia uma autorização.' },
];

const SWITCH = [
  'Se cada concierge cuidasse de 8 a 12 VIPs com pedidos quase sempre ligados entre dias, a Timeline seria o padrão.',
  'Se o momento principal fosse a passagem de turno, ou o trabalho fosse por voz ou no celular, a síntese da Aurelia seria a entrada, não um apoio.',
  'Se a maioria das exceções fosse pré-reserva e janela de pagamento, um radar de prazos (não desenhado) ganharia espaço.',
];

const RISKS = [
  ['A Inbox pode virar máquina de aprovar', 'Só sobe o que exige julgamento, cada item diz por que chegou, e o Enviar descreve o que sai. Reduz o risco, não o elimina.'],
  ['A ordem depende do prazo que a Aurelia calcula', 'O prazo aparece com a origem (a pré-reserva vence qui 18:00). A janela de 48 h para responder é hipótese.'],
  ['Três visualizações podem dividir a atenção', 'Uma só é padrão; as outras são escolha da concierge, lembradas por ela, e todas abrem os mesmos detalhes do caso.'],
];

const AUTONOMY: [string, string, string][] = [
  ['Age', 'Contatar fornecedores, checar disponibilidade, cobrar a cada 3 h, reservar rotina dentro do pedido, pedir extensão de pré-reserva sem custo.', 'Reversível, sem compromisso além do pedido.'],
  ['Age e avisa', 'Ordenar a fila; seguir cobrando o spa e avisar. Trocar tratamento ou lugar é decisão da concierge.', 'Ordem e atraso são informação.'],
  ['Propõe', 'Como apresentar as opções, o tom, todo rascunho. Salvar um fato no perfil só quando a concierge pede.', 'Relacionamento. Só a concierge envia.'],
  ['Hóspede decide', 'Reservar a A (compartilhado) ou a B (€1.400, acima da preferência de €1.000).', 'Muda o pedido ou o gasto.'],
  ['Nunca', 'Descontos, upgrades ou extras para cobrir a diferença de €400.', 'Não há verba discricionária.'],
];

export default function Decide() {
  return (
    <SiteFrame title="Decidir" next={{ to: '/fundamentos', label: 'Como cada momento foi desenhado' }}>
      <PageIntro eyebrow="Decidir" title="A Inbox como padrão. As outras explorações viraram outras formas de ver o mesmo caso.">
        <p>Para uma concierge com cerca de 40 hóspedes, a perspectiva padrão é a de decisões e exceções. Explorei três; o produto ficou com Inbox, Timeline e Kanban sobre um modelo único de casos, e a síntese da Aurelia em todas.</p>
      </PageIntro>

      <section aria-labelledby="por-que" className="grid gap-6">
        <SectionTitle id="por-que" title={<span className="flex items-center gap-2"><Inbox className="size-6 text-primary" aria-hidden />Por que a Inbox é o padrão</span>} />
        <div className="grid grid-cols-3 gap-4">
          {WHY.map((w) => (
            <Card key={w.t} className="gap-2 py-5">
              <CardHeader className="px-5"><CardTitle>{w.t}</CardTitle></CardHeader>
              <CardContent className="px-5 text-sm text-muted-foreground">{w.b}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="trocas" className="grid gap-6">
        <SectionTitle id="trocas" title="O que cada perspectiva ganha e custa" />
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[18%] pl-5">Perspectiva</TableHead>
                <TableHead>Ganha</TableHead>
                <TableHead>Custa</TableHead>
                <TableHead className="w-[22%]">Melhor momento</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TRADE.map((t) => {
                const p = PERSPECTIVE_DOCS.find((x) => x.id === t.id)!;
                return (
                  <TableRow key={t.id} className="hover:bg-transparent">
                    <TableCell className="pl-5 align-top"><span className="flex items-center gap-2 font-medium"><p.icon className="size-4 text-primary" aria-hidden />{p.name}{p.isDefault && <Badge>Padrão</Badge>}</span></TableCell>
                    <TableCell className="align-top whitespace-normal">{t.gain}</TableCell>
                    <TableCell className="align-top whitespace-normal text-muted-foreground">{t.cost}</TableCell>
                    <TableCell className="align-top whitespace-normal">{t.when}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <Alert>
          <FlaskConical />
          <AlertTitle>Hipótese de produto, não validada</AlertTitle>
          <AlertDescription>
            <p>Nada aqui foi testado com concierges. Em produção, eu acompanharia em que momento do turno cada perspectiva é aberta, se as decisões saem na mesma ordem de prioridade em todas, e se alguém deixa de usar as outras duas.</p>
          </AlertDescription>
        </Alert>
      </section>

      <section aria-labelledby="evolucao" className="grid gap-6">
        <SectionTitle id="evolucao" title="Como a solução evoluiu">As três explorações continuam acima como foram feitas. Depois da escolha, a arquitetura passou a girar em torno do caso.</SectionTitle>
        <ol className="grid grid-cols-2 gap-4">
          {EVOLUTION.map((e, i) => (
            <li key={e.t}>
              <Card className="h-full gap-2 py-5">
                <CardHeader className="px-5"><CardTitle className="flex items-center gap-2"><span className="tabular text-sm text-muted-foreground">{i + 1}</span><e.icon className="size-4 text-primary" aria-hidden />{e.t}</CardTitle></CardHeader>
                <CardContent className="px-5 text-sm text-muted-foreground">{e.b}</CardContent>
              </Card>
            </li>
          ))}
        </ol>
        <p className="text-sm text-muted-foreground">Troca deliberada: o Kanban não mostra prazo nem dia tão bem quanto Inbox e Timeline. Ele existe para responder de quem é o próximo passo, e por isso não aceita arrastar.</p>
      </section>

      <section className="grid grid-cols-2 gap-6">
        <Card className="gap-3 py-5">
          <CardHeader className="px-5"><CardTitle className="flex items-center gap-2"><Repeat2 className="size-4 text-primary" aria-hidden />O que mudaria o padrão</CardTitle></CardHeader>
          <CardContent className="px-5"><ul className="grid gap-2 text-sm">{SWITCH.map((x) => <li key={x}>{x}</li>)}</ul></CardContent>
        </Card>
        <Card className="gap-3 py-5">
          <CardHeader className="px-5"><CardTitle className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" aria-hidden />Riscos que aceito</CardTitle></CardHeader>
          <CardContent className="px-5">
            <dl className="grid gap-3 text-sm">{RISKS.map(([t, b]) => <div key={t} className="grid gap-0.5"><dt className="font-medium">{t}</dt><dd className="text-muted-foreground">{b}</dd></div>)}</dl>
          </CardContent>
        </Card>
      </section>

      <section aria-labelledby="autonomia" className="grid gap-6">
        <SectionTitle id="autonomia" title="Quanto a Aurelia faz sozinha">Uma regra só: o custo de um erro, e se ele pode ser desfeito. Vale igual em todas as visualizações.</SectionTitle>
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow><TableHead className="w-[16%] pl-5">Nível</TableHead><TableHead>Neste cenário</TableHead><TableHead className="w-[26%]">Por quê</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {AUTONOMY.map(([lvl, what, why]) => (
                <TableRow key={lvl} className="hover:bg-transparent">
                  <TableCell className="pl-5 align-top font-medium">{lvl}</TableCell>
                  <TableCell className="align-top whitespace-normal">{what}</TableCell>
                  <TableCell className="align-top whitespace-normal text-muted-foreground">{why}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </SiteFrame>
  );
}
