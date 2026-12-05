import { Link } from 'react-router';
import { ArrowRight, Check, CornerDownRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PageIntro, SectionTitle, SiteFrame } from './Site';
import { PERSPECTIVE_DOCS, SHARED } from './perspectives';

const MOMENTS = [
  { n: 1, name: 'Entender', q: 'O que precisa de mim hoje?', line: 'Só sobe o que exige julgamento: segurança primeiro, depois o que deixa de ter conserto antes.' },
  { n: 2, name: 'Intervir', q: 'O que eu decido e o que digo?', line: 'A Sofia acrescenta o que só ela sabe, o aniversário de 10 anos. A sugestão e a mensagem mudam; as regras, não.' },
  { n: 3, name: 'Continuar', q: 'O que acontece agora e quando eu volto?', line: 'Depois do envio, a Aurelia acompanha e o caso só volta em quatro situações combinadas antes.' },
];

const READ = [
  { to: '/explore', name: 'Explorar', line: 'Três conceitos que viraram três perspectivas, e quando cada uma vale mais.' },
  { to: '/decide', name: 'Decidir', line: 'Por que a Inbox é o padrão, o que cada perspectiva custa e o que mudaria a escolha.' },
  { to: '/fundamentos', name: 'Fundamentação', line: 'As decisões de interação de cada momento, com links para abri-los na Aurelia.' },
  { to: '/aurelia', name: 'A Aurelia', line: 'O produto, sem roteiro: o turno da Sofia numa terça de manhã.' },
];

export default function Home() {
  return (
    <SiteFrame title="Visão geral" next={{ to: '/explore', label: 'Explorar as três perspectivas' }}>
      <PageIntro eyebrow="Aurelia · concierge com IA para hotéis de luxo" title="A Aurelia opera. A concierge julga.">
        <p>Os agentes da Aurelia cuidam da rotina: transfers, reservas, fornecedores. Para a concierge, aqui a Sofia, sobra o julgamento. Uma terça de manhã, 40 hóspedes e um casal VIP cujo barco de domingo já não cabe nas condições que eles deram.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="lg" asChild><Link to="/aurelia">Abrir a Aurelia<ArrowRight /></Link></Button>
          <Button size="lg" variant="outline" asChild><Link to="/explore">Ver as três perspectivas</Link></Button>
        </div>
      </PageIntro>

      {/* One product, three ways in */}
      <section aria-labelledby="um-produto" className="grid gap-6">
        <SectionTitle id="um-produto" title="Um produto, três perspectivas">
          Os três conceitos explorados no começo não competem: viraram três formas de entrar no mesmo trabalho. A Inbox é o padrão para este cenário.
        </SectionTitle>
        <div className="grid gap-3">
          <div className="grid grid-cols-3 gap-4">
            {PERSPECTIVE_DOCS.map((p) => (
              <Card key={p.id} className="gap-3 py-5 transition-shadow hover:shadow-md">
                <CardHeader className="px-5">
                  <CardTitle className="flex items-center gap-2"><p.icon className="size-4 text-primary" aria-hidden />{p.name}{p.isDefault && <Badge className="ml-auto">Padrão</Badge>}</CardTitle>
                  <CardDescription>{p.tagline}</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 px-5">
                  <p className="text-sm">{p.entry}</p>
                  <Button variant="link" size="sm" asChild className="justify-self-start px-0"><Link to={p.path}>Abrir {p.name}<ArrowRight /></Link></Button>
                </CardContent>
              </Card>
            ))}
          </div>
          {/* the three arrows converge on the shared core */}
          <div aria-hidden className="grid grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="mx-auto h-6 w-px bg-border" />)}
          </div>
          <Card className="gap-3 border-primary/20 bg-muted/40 py-5">
            <CardHeader className="px-5">
              <CardTitle className="flex items-center gap-2"><CornerDownRight className="size-4 text-primary" aria-hidden />Um núcleo compartilhado</CardTitle>
              <CardDescription>Trocar de perspectiva não reinicia nada: o que a Sofia faz em uma aparece nas outras.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2 px-5">
              {SHARED.map((x) => <Badge key={x} variant="outline" className="h-7 bg-background px-2.5 font-normal"><Check className="text-primary" />{x}</Badge>)}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* The three moments of the brief */}
      <section aria-labelledby="momentos" className="grid gap-6">
        <SectionTitle id="momentos" title="Três momentos de julgamento">O briefing pede Entender, Intervir e Continuar. Inbox, Timeline e Kanban levam ao mesmo caso; o dos Hartley é o único desenvolvido de ponta a ponta, Nakamura e Okafor funcionam com os mesmos componentes.</SectionTitle>
        <div className="grid grid-cols-3 gap-4">
          {MOMENTS.map((m) => (
            <Card key={m.n} className="gap-3 py-5">
              <CardHeader className="px-5">
                <span className="tabular flex size-7 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground" aria-hidden>{m.n}</span>
                <CardTitle className="mt-2">{m.name}</CardTitle>
                <CardDescription>{m.q}</CardDescription>
              </CardHeader>
              <CardContent className="px-5 text-sm">{m.line}</CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="ler" className="grid gap-6">
        <SectionTitle id="ler" title="Como ler este trabalho" />
        <div className="grid divide-y rounded-xl border">
          {READ.map((r, i) => (
            <Link key={r.to} to={r.to} className="group grid grid-cols-[32px_180px_1fr_auto] items-center gap-4 px-5 py-4 outline-none transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <span className="tabular text-sm text-muted-foreground">{i + 1}</span>
              <span className="font-medium">{r.name}</span>
              <span className="text-sm text-muted-foreground">{r.line}</span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Pensado para desktop a partir de 1440 px. Hotel, hóspedes e fornecedores são fictícios. As regras vêm do briefing; o que eu supus está marcado como hipótese onde aparece.</p>
      </section>
    </SiteFrame>
  );
}
