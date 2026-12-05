import { Link } from 'react-router';
import { ArrowRight, MinusCircle, PlusCircle, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PageIntro, SectionTitle, SiteFrame } from './Site';
import { CONTEXTS, FitCell, PERSPECTIVE_DOCS } from './perspectives';

function List({ icon: Icon, title, items }: { icon: typeof Target; title: string; items: string[] }) {
  return (
    <div className="grid content-start gap-2">
      <h3 className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Icon className="size-3.5" aria-hidden />{title}</h3>
      <ul className="grid gap-1.5 text-sm">{items.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  );
}

export default function Explore() {
  return (
    <SiteFrame title="Explorar" next={{ to: '/decide', label: 'Decidir o padrão' }}>
      <PageIntro eyebrow="Explorar · três conceitos, três perspectivas" title="Três formas de olhar a mesma manhã">
        <p>Cada conceito muda a unidade de trabalho e o ponto de entrada, não as regras. Em vez de descartar dois, eles convivem como perspectivas do mesmo workspace. A coexistência é uma hipótese de produto, não um resultado de pesquisa.</p>
      </PageIntro>

      {/* Structured comparison first: the shape of the three, side by side */}
      <section aria-labelledby="lado-a-lado" className="grid gap-6">
        <SectionTitle id="lado-a-lado" title="Lado a lado" />
        <div className="grid grid-cols-3 gap-4">
          {PERSPECTIVE_DOCS.map((p) => (
            <Card key={p.id} className="gap-4 py-5">
              <CardHeader className="px-5">
                <span className="flex items-center gap-2 text-xs text-muted-foreground">{p.concept}{p.isDefault && <Badge className="ml-auto">Padrão</Badge>}</span>
                <CardTitle className="flex items-center gap-2 text-lg"><p.icon className="size-5 text-primary" aria-hidden />{p.name}</CardTitle>
              </CardHeader>
              <CardContent className="px-5">
                <dl className="grid gap-3 text-sm">
                  <div className="grid gap-0.5"><dt className="text-xs text-muted-foreground">Unidade de trabalho</dt><dd className="font-medium">{p.unit}</dd></div>
                  <div className="grid gap-0.5"><dt className="text-xs text-muted-foreground">Primeira pergunta</dt><dd className="font-medium">{p.entry}</dd></div>
                  <div className="grid gap-0.5"><dt className="text-xs text-muted-foreground">Organizada por</dt><dd className="font-medium">{p.orderedBy}</dd></div>
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {PERSPECTIVE_DOCS.map((p) => (
        <section key={p.id} id={p.id} aria-labelledby={`h-${p.id}`} className="grid gap-6">
          <div className="flex items-end justify-between gap-6">
            <div className="grid gap-1.5">
              <span className="flex items-center gap-2 text-sm text-muted-foreground"><p.icon className="size-4 text-primary" aria-hidden />{p.concept}</span>
              <h2 id={`h-${p.id}`} className="text-2xl font-semibold tracking-tight">{p.name} <span className="font-normal text-muted-foreground">· {p.tagline}</span></h2>
            </div>
            <Button variant="outline" asChild><Link to={p.path}>Abrir {p.name} na Aurelia<ArrowRight /></Link></Button>
          </div>
          <figure className="overflow-hidden rounded-xl border bg-muted/40 shadow-sm">
            <img src={p.shot} alt={`A perspectiva ${p.name} na Aurelia, com o turno da Sofia`} width={1440} height={900} loading="lazy" className="block w-full" />
          </figure>
          <div className="grid grid-cols-3 gap-8 rounded-xl border px-6 py-5">
            <List icon={Target} title="Vale mais quando" items={p.bestFor} />
            <List icon={PlusCircle} title="Favorece" items={p.favours} />
            <List icon={MinusCircle} title="Custa em outros contextos" items={p.costs} />
          </div>
        </section>
      ))}

      <section aria-labelledby="contextos" className="grid gap-6">
        <SectionTitle id="contextos" title="Qual perspectiva para qual momento">Adequação ao contexto, não um placar. Para decidir e escrever ao hóspede, as três levam ao mesmo caso.</SectionTitle>
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[34%] pl-5">Momento do trabalho</TableHead>
                {PERSPECTIVE_DOCS.map((p) => <TableHead key={p.id}><span className="flex items-center gap-1.5"><p.icon className="size-4" aria-hidden />{p.name}</span></TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {CONTEXTS.map((c) => (
                <TableRow key={c.context} className="hover:bg-transparent">
                  <TableCell className="pl-5 font-medium">{c.context}</TableCell>
                  {PERSPECTIVE_DOCS.map((p) => <TableCell key={p.id}><FitCell fit={c.fit[p.id]} /></TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>
    </SiteFrame>
  );
}
